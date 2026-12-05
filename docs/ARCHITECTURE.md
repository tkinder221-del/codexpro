# Architektura Dawida — audyt stanu na 21.11.2026

## Status i zakres dowodowy

| Pole | Ustalenie |
|---|---|
| Katalog repozytorium | `E:\workspace\dawid` — potwierdzony przez MCP workspace |
| Gałąź | `feature/dawid-standalone-product` — `git branch --show-current` |
| HEAD przed edycją dokumentacji | `5dc248f0f190041fc9ed88731d274a7eaafb1884` — `git rev-parse HEAD` |
| Punkt sprzed przebudowy dystrybucji | `c3ef5d42acfe2e2d0ef7345926a71cb4ec86952f` — bezpośredni rodzic `8e05494` |
| Zakres porównania | `c3ef5d4..5dc248f`; `git diff --stat`: 43 pliki, 7590 dodanych i 1808 usuniętych wierszy (liczy także przeniesioną dokumentację) |
| Commity | `8e05494` „Build standalone Dawid npm distribution with isolated runtime state”; `5dc248f` „Separate Dawid native runtime, environment, state, and distribution” |
| Zmiany lokalne przed dokumentacją | brak w `show_changes` |
| Repozytorium URL | zadeklarowane w `package.json`: https://github.com/tkinder221-del/codexpro; rzeczywisty `remote.origin.url` pozostał **niezweryfikowany**, ponieważ lokalne polecenie `git config --get remote.origin.url` jest blokowane |

**Ograniczenie porównania:** commit `c3ef5d4` już zmieniał identyfikację serwera MCP na „Dawid” (`src/packageIdentity.ts`, `src/server.ts`). Zakres `c3ef5d4..HEAD` dokumentuje stworzenie samodzielnej *dystrybucji*, nie wszystkie zmiany nazw w historii forka. W repozytorium nie ma dowodu przepisania całego silnika MCP od podstaw.

## Ścieżka wykonania

~~~mermaid
flowchart TD
    A["PowerShell / terminal<br/>bieżący katalog projektu"] --> B["dawid start<br/>scripts/dawid.mjs"]
    B --> C["Wybór --root / DAWID_ROOT / process.cwd()"]
    B --> D["Profil workspace<br/>CodexPro-Dawid/profiles"]
    B --> E["Konfiguracja DAWID_*<br/>port, host, Bash, tryb, token"]
    C --> F["Sprawdzenie dozwolonych katalogów"]
    D --> E
    E --> G["Proces Node.js<br/>dist/http.js"]
    F --> G
    G --> H["Express /mcp<br/>Streamable HTTP"]
    G --> I["createCodexProServer<br/>src/server.ts"]
    I --> J["PathGuard, tryby narzędzi,<br/>operacje i polityki"]
    J --> K["Workspace użytkownika<br/>otwierany przez MCP"]
    B --> L{"Tryb połączenia"}
    L -->|none| H
    L -->|openai| M["OpenAI Secure MCP Tunnel<br/>tunnel-client"]
    L -->|cloudflare/ngrok/tailscale| N["Tunel HTTPS / Funnel"]
    M --> H
    N --> H
    O["ChatGPT / klient MCP"] <--> M
    O <--> N
    B --> P["Rejestr runtime, PID,<br/>tożsamość procesu i dzierżawy tuneli"]
    P --> Q["dawid status / dawid stop<br/>konkretne --root"]
    R["dawid-mcp<br/>scripts/dawid-mcp.mjs"] --> S["dist/stdio.js<br/>MCP przez stdio"]
    S --> I
~~~

Diagram jest uproszczeniem przepływu: nie stanowi dowodu, że konkretne połączenie ChatGPT zostało uruchomione.

### Warstwa CLI

**Własne dla Dawida:** `scripts/dawid.mjs` uruchamia polecenia `dawid`, `dawid-mcp` i `dawid-mcp-http` są zdefiniowane przez `bin` w `package.json`. Launcher ustawia `DAWID_PRODUCT=1`, przekazuje `DAWID_ROOT`, `DAWID_ALLOWED_ROOTS`, `DAWID_PORT`, tryby dostępu i pozostałe opcje do serwera; źródło `scripts/dawid.mjs`, okolice `main` i `serverEnv`. Skrypty `scripts/dawid-pro-bundle.mjs` oraz `scripts/dawid-pro-apply.mjs` są lokalnymi wariantami helperów CodexPro.

**Odziedziczone:** znaczna część logiki CLI, obsługa setup/profili, zarządzanie procesami, format opcji i mechanizmy tuneli wywodzą się z `scripts/codexpro.mjs`. Nazwy w kodzie i komentarzach nie są w całości zmienione. `--root` ma pierwszeństwo przed `DAWID_ROOT`, a ten przed `process.cwd()`; `--project`/`--allow-root` poszerzają listę dozwolonych korzeni (`configuredProjectRoots`).

### Runtime, HTTP i MCP

- `scripts/dawid-mcp.mjs` uruchamia `dist/stdio.js` (MCP stdio), a `scripts/dawid-mcp-http.mjs` uruchamia `dist/http.js`. Oba ustawiają znacznik produktu `DAWID_PRODUCT`.
- `src/http.ts` obsługuje endpoint `/mcp`, kontrole tokenu i `/healthz`. Panel `/` i `/setup` jest na potrzeby Dawida renderowany z przekształconym tekstem, zamiast całkowicie nowego, niezależnego frontendu.
- `src/server.ts` rejestruje istniejący zestaw narzędzi; nadal zawiera m.in. funkcję `createCodexProServer` i typy pochodzące z CodexPro. `src/packageIdentity.ts` zawiera stare nazwy stałych (`CODEXPRO_PACKAGE_NAME`, `CODEXPRO_VERSION`), lecz wartość nazwy serwera MCP to **`Dawid`**.
- Zasady dostępu do ścieżek, odczytu i zapisu, bezpieczeństwa tokenów, Git, zadań, Goals i checkpointów opierają się na odziedziczonym silniku, a nie na nowym protokole.

**Wynik udokumentowanego testu:** `scripts/dawid-identity-smoke.mjs` łączy się przez stdio, pobiera tożsamość i porównuje w trybie `full` nazwy oraz `inputSchema`/`outputSchema` z uruchomieniem bazowym. Poprzedni wynik: **84 zgodne schematy**, serwer „Dawid”. To nie dowodzi identycznego zachowania każdego narzędzia ani niezależnej implementacji. Test porównuje uruchomienia w aktualnym drzewie `dist` i nie weryfikuje automatycznie historycznego commita osobno.

### Konfiguracja i katalogi danych

`src/productRuntime.ts` definiuje `isDawidRuntime()`, `productEnv()` i `productHome()`. Dla procesu oznaczonego jako Dawid natywne ustawienia pochodzą z `DAWID_*`. Dla `HOME` pozostał zapasowy override `CODEXPRO_HOME`. Domyślnym katalogiem Windows jest `%LOCALAPPDATA%\CodexPro-Dawid`. Na innych systemach ścieżka domyślna jest odmienna (fallback pod `~/.local/share/CodexPro-Dawid`).

| Przeznaczenie | Ścieżka względem katalogu domowego Dawida | Kod |
|---|---|---|
| Profile per workspace | `profiles/<hash>.json` | `src/profileStore.ts`, `scripts/dawid.mjs` |
| Bieżące runtime / PID | `runtime/<hash>.json` | `src/profileStore.ts`, `scripts/dawid.mjs` |
| Dzierżawy tuneli OpenAI | `runtime/openai-tunnels/<id>.json` | `scripts/dawid.mjs` |
| Ustawienia użytkownika | `user-preferences.json` | `src/profileStore.ts` |
| Klucz runtime OpenAI | `secrets/openai-runtime-key` | `scripts/openai-key-store.mjs` |
| Operacje | `operations/` | `src/config.ts`, `src/operations/store.ts` |
| Checkpointy | `checkpoints/` | `src/config.ts`, `src/checkpoints/store.ts` |
| Aktywność | `activity/` | `src/config.ts`, `src/activity/store.ts` |
| Zadania / Goals / batches | `jobs/`, `goals/`, `batches/` | `src/config.ts` |
| Zaufanie projektów | `trust/` | `src/projectTrust.ts`, `src/config.ts` |

Ścieżki `operations`, `jobs` itp. mogą być świadomie nadpisane przez `DAWID_OPERATION_DIR`, `DAWID_JOB_DIR` itd. Rozdzielenie domów produktów nie gwarantuje rozdzielenia, jeżeli użytkownik jawnie skieruje oba na tę samą ścieżkę. Pozostają także ścieżki **wewnątrz workspace**, np. `.ai-bridge`, wspólne standardy plików hooków i pewne ukryte pliki z dziedzictwem CodexPro; nie należy zakładać, że dwie aplikacje pracujące na *tym samym katalogu projektu* nigdy nie dotkną tego samego pliku.

### Tunele i sesje

`scripts/dawid.mjs` obsługuje `none`, `openai`, `cloudflare`, `cloudflare-named`, `ngrok` i `tailscale`. Dla OpenAI zapisuje dzierżawę identyfikatora w katalogu runtime Dawida i sprawdza PID / tożsamość startu procesu. Serwer HTTP działa lokalnie; tunel jest procesem transportowym wystawiającym usługę do klienta ChatGPT. Osobne porty i identyfikatory tuneli są wymagane dla równoległych instancji. W repozytorium pozostały nazwy pomocnicze, m.in. prefiks `codexpro-openai-tunnel-` w tymczasowych katalogach health — jest to **pozostałość implementacyjna**, a nie dowód współdzielenia tych samych runtime JSON.

`dawid stop` korzysta z rejestru dla wybranego korzenia, weryfikuje `pidStartKey`, a na Windows w razie potrzeby zamyka tylko wykazane drzewo procesu. Nie jest ogólnym `taskkill` dla wszystkich procesów Node.js.

### Odrębność dystrybucji npm

`package.json` na HEAD deklaruje `name=dawid`, `version=0.34.2`, `engines.node=>=20`, `license=MIT`, trzy binaria oraz listę plików do archiwum. `scripts/release-pack.mjs` weryfikuje obecność `dist/stdio.js`, `dist/http.js` i skryptów Dawida oraz blokuje dołączenie `scripts/codexpro.mjs`, dawnych adapterów i prywatnych katalogów. `scripts/package-install-smoke.mjs` instaluje nową paczkę w tymczasowym projekcie i sprawdza wersje trzech komend.

**Ważne:** `npm run release:pack` jest kontrolą manifestu archiwum (`npm pack --dry-run`), nie tworzy finalnego pliku `.tgz`. Weryfikacja konkretnego lokalnego archiwum wymaga `npm pack` i odrębnej instalacji po aktualnym commicie.

## Sprawdzenia i ograniczenia

**Potwierdzone w aktualnych źródłach:** powyższe punkty wejścia, konfiguracja, profile, stop, deklaracje paczki, izolacja katalogu i tożsamość serwera.

**Wyniki z przebudowy (historyczne, nieuruchamiane ponownie w sesji tworzenia dokumentacji):** `npm ci`, `npm run build`, `npm audit --audit-level=high`, `npm run smoke`, `npm run release:pack`, `npm run package:smoke`, testy `dawid-identity-smoke`, `dawid-env-smoke` i `dawid-lifecycle-smoke` — raportowane jako zakończone sukcesem. Dostępny w tej sesji proces serwera pracuje w trybie `safe`, dlatego nie przeprowadzano świeżego pełnego audytu wykonawczego.

**Do sprawdzenia:** zgodność lokalnego `.tgz` z HEAD `5dc248f` (plik na dysku ma wcześniejszą datę); realny tunel ChatGPT w kontach docelowych, kompletne zachowanie narzędzi oraz niezależność zmian w *tym samym* katalogu workspace. Zachowane historyczne nazwy `CodexPro*` i część pomocniczych skryptów pozostają długiem rebrandingowym.

Przejście ze starego produktu: [docs/MIGRATION.md](MIGRATION.md). Wydania i lista zmian: [CHANGELOG.md](../CHANGELOG.md). Repozytorium według metadanych `package.json`: https://github.com/tkinder221-del/codexpro.
