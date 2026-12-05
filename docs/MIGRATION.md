# Migracja i współistnienie: CodexPro → Dawid

Dokument opisuje **faktyczny stan kodu** w `E:\workspace\dawid`, gałąź `feature/dawid-standalone-product`, commit `5dc248f0f190041fc9ed88731d274a7eaafb1884` (21.11.2026). Przebudowa pochodzi z commitów `8e05494` i `5dc248f` na bazie `c3ef5d4`. Nie wykonywano przenoszenia sekretów ani profilów z działającej instalacji.

## Co jest inne i co pozostało

- **Rozdzielone:** nazwa dystrybucji npm i globalne binaria, katalog domowy profili i rejestru runtime, standardowy port, logika odczytu `DAWID_*`, rejestr dzierżaw tunelu pod domem Dawida.
- **Zachowane:** narzędzia MCP, ich schematy, logika ochrony workspace, tryby Bash/zapisu, format profili JSON i funkcje launcherów. Kod zawiera jeszcze wewnętrzne typy/stałe `CodexPro`.
- **Niepotwierdzone:** pełna równoważność *działania* każdego narzędzia, bezproblemowy import wszystkich historycznych profili w realnym środowisku oraz rzeczywiste połączenie nowego tunelu z ChatGPT.

## Mapa komend

| Funkcja | CodexPro (historycznie) | Dawid (`package.json` / `scripts/dawid.mjs`) |
|---|---|---|
| Instalacja pliku npm | `npm install -g codexpro-full-<wersja>.tgz` | `npm install -g "E:\workspace\dawid\dawid-0.34.2.tgz"` — patrz ostrzeżenie o wersji pliku |
| CLI | `codexpro` | `dawid` |
| MCP stdio | `codexpro-mcp` | `dawid-mcp` |
| MCP HTTP | `codexpro-mcp-http` | `dawid-mcp-http` |
| Konfiguracja startowa | `codexpro setup` | `dawid setup` |
| Uruchomienie | `codexpro start` | `dawid start` |
| Status | `codexpro status --root ...` | `dawid status --root ...` |
| Bezpieczne zatrzymanie | `codexpro stop --root ...` | `dawid stop --root ...` |
| Obsługa profili | `codexpro profiles ...` | `dawid profiles ...` |
| Konfiguracja | `codexpro settings ...` | `dawid settings ...` |
| Diagnostyka | `codexpro doctor` | `dawid doctor` |
| Klucz tunelu | `codexpro openai-key save` | `dawid openai-key save` |
| Tunel | `codexpro start --tunnel openai` | `dawid start --tunnel openai` |

Przy wywołaniach CLI używaj rzeczywiście istniejących poleceń z `scripts/dawid.mjs`. **Nie** zamieniaj nazw narzędzi wywoływanych przez MCP (np. `open_current_workspace`, `server_config`), ponieważ stanowią zachowany kontrakt integracyjny.

## Mapa zmiennych środowiskowych

| CodexPro | Dawid | Uwagi |
|---|---|---|
| `CODEXPRO_ROOT` | `DAWID_ROOT` | Wybór katalogu projektu; nadpisywany przez `--root` |
| `CODEXPRO_ALLOWED_ROOTS` | `DAWID_ALLOWED_ROOTS` | Dodatkowe dozwolone katalogi |
| `CODEXPRO_PORT` | `DAWID_PORT` | Domyślnie **8799** dla Dawida (`src/config.ts`) |
| `CODEXPRO_HOST` | `DAWID_HOST` | Domyślnie loopback |
| `CODEXPRO_BASH_MODE` | `DAWID_BASH_MODE` | `off` / `safe` / `full` |
| `CODEXPRO_TOOL_MODE` | `DAWID_TOOL_MODE` | `minimal` / `standard` / `full` |
| `CODEXPRO_WRITE_MODE` | `DAWID_WRITE_MODE` | `off` / `handoff` / `workspace` |
| `CODEXPRO_HTTP_TOKEN` | `DAWID_HTTP_TOKEN` | Nie umieszczaj wartości w poleceniach, plikach repo ani dokumentacji |
| `CODEXPRO_OPERATION_DIR` | `DAWID_OPERATION_DIR` | Jawna zmiana lokalizacji operacji |
| `CODEXPRO_CHECKPOINT_DIR` | `DAWID_CHECKPOINT_DIR` | Jawna zmiana lokalizacji checkpointów |
| `CODEXPRO_ACTIVITY_DIR` | `DAWID_ACTIVITY_DIR` | Jawna zmiana lokalizacji aktywności |
| `CODEXPRO_TRUST_DIR` | `DAWID_TRUST_DIR` | Zaufanie do projektów |
| `CODEXPRO_GOAL_DIR` | `DAWID_GOAL_DIR` | Zapisy Goals |
| `CODEXPRO_JOB_DIR` | `DAWID_JOB_DIR` | Zadania |
| `CODEXPRO_BATCH_DIR` | `DAWID_BATCH_DIR` | Batches |
| `CODEXPRO_HOME` | `DAWID_HOME` | **Wyjątek zgodności:** `CODEXPRO_HOME` może posłużyć jako fallback katalogu Dawida, gdy `DAWID_HOME` nie ustawiono |

Funkcja `productEnv()` w `src/productRuntime.ts` przy `DAWID_PRODUCT=1` odczytuje **natywne `DAWID_*`**, nie stare `CODEXPRO_*` (poza jawnym `CODEXPRO_HOME`). Wyjątki inne niż mapowanie prefiksu: niektóre integracje wykorzystują własne zmienne, np. `CONTROL_PLANE_TUNNEL_ID` oraz `TUNNEL_CLIENT_BIN`. Nie zakładaj, że każdy parametr starego produktu jest automatycznie przejęty.

**Uwaga dotycząca `CODEXPRO_HOME`:** jeśli zmienna jest ustawiona globalnie na stary katalog CodexPro, a nie ustawisz `DAWID_HOME`, istnieje ryzyko wskazania tego samego katalogu stanu! Bezpieczniej jawnie ustawić `DAWID_HOME` na osobną ścieżkę albo usunąć konflikt w środowisku uruchomienia. Nie usuwaj plików ręcznie bez kopii zapasowej.

## Katalogi i profile

| Przeznaczenie | Typowy CodexPro | Dawid na Windows |
|---|---|---|
| Katalog domowy | `%USERPROFILE%\.codexpro` | `%LOCALAPPDATA%\CodexPro-Dawid` |
| Profile | `<home>\profiles\<hash>.json` | `<DAWID_HOME>\profiles\<hash>.json` |
| Rejestr runtime | `<home>\runtime\<hash>.json` | `<DAWID_HOME>\runtime\<hash>.json` |
| Dzierżawy OpenAI | `<home>\runtime\openai-tunnels\` | `<DAWID_HOME>\runtime\openai-tunnels\` |
| Sekret OpenAI | `<home>\secrets\openai-runtime-key` | `<DAWID_HOME>\secrets\openai-runtime-key` |
| Historia integracji per-project | `<workspace>\.codexpro\integration-usage.jsonl` | `<workspace>\.dawid\integration-usage.jsonl` |
| Historia skills per-project | `<workspace>\.codexpro\skill-usage.jsonl` | `<workspace>\.dawid\skill-usage.jsonl` |

Inne katalogi stanu, np. `operations`, `jobs`, `goals`, `trust` i `checkpoints`, znajdują się pod domem Dawida, jeśli nie ustawiono override. Szczegóły [ARCHITECTURE.md](ARCHITECTURE.md).

### Czy stary zapis klucza i profilów będzie działał?

**Klucz:** `scripts/openai-key-store.mjs` operuje na `<home>\secrets\openai-runtime-key`, a `scripts/dawid.mjs` wybiera `dawidHome()` jako `homeDir`. Jeżeli wcześniejszy klucz Dawida znajduje się **właśnie w `%LOCALAPPDATA%\CodexPro-Dawid\secrets\openai-runtime-key`**, kod będzie próbował użyć tego samego pliku. **Nie odczytano ani nie zweryfikowano wartości klucza, jego ważności, uprawnień ani dostępności konta.** Nie ma dowodu, że dowolny klucz z katalogu oryginalnego CodexPro został przeniesiony.

**Profile:** `src/profileStore.ts` i launcher `scripts/dawid.mjs` stosują pliki JSON `profiles/<sha256(canonicalRoot).slice(0,24)>.json`. To format zgodny z istniejącym mechanizmem, więc w obrębie **tego samego katalogu Dawida i tego samego kanonicznego workspace** dotychczasowe profile powinny być rozpoznane. Możliwa jest odmowa profilu, jeśli pole `root` lub kanonizacja ścieżki uległy zmianie; zgodności wszystkich dawnych pól i zachowania przy pierwszym odczycie nie przetestowano na danych użytkownika. Użyj `dawid profiles ...` i `dawid status --root ...` bez ujawniania sekretów.

**Nie wykonuj automatycznego kopiowania** całego `%USERPROFILE%\.codexpro` do domu Dawida: może zawierać klucze, dzierżawy tuneli, PID i zapisy aktywnych procesów. Jeśli użytkownik chce przenieść profil, należy najpierw zrobić bezpieczną kopię zapasową i osobno sprawdzić pochodzenie plików.

## Równoległe uruchomienie — minimalna procedura

1. Zachowaj działające procesy i konfigurację CodexPro bez zmian.
2. Używaj własnego domu Dawida: `%LOCALAPPDATA%\CodexPro-Dawid`, najlepiej z jawnym `DAWID_HOME`, jeśli na komputerze istnieje globalny `CODEXPRO_HOME`.
3. Nadaj Dawidowi wolny port inny niż używany przez CodexPro. Domyślnie Dawid wskazuje `8799`; **nie zakładaj**, że CodexPro zawsze używa `8787` lub `8788` — odczytaj realną konfigurację konkretnego środowiska.
4. Dla jednoczesnych tuneli użyj osobnych identyfikatorów OpenAI, konfiguracji Cloudflare lub adresów ngrok/Tailscale. Oddzielne porty **nie wystarczą**, jeśli dwa procesy próbują dzierżawić ten sam tunel.
5. Uruchom Dawida w docelowym katalogu: `dawid start --root "E:\workspace\MojProjekt" --port 8799 --tunnel none` (przykład lokalny) albo wybierz autoryzowany tunel.
6. Sprawdź `dawid status --root "E:\workspace\MojProjekt"`; do zatrzymania tej instancji używaj tylko `dawid stop --root "E:\workspace\MojProjekt"`. Nie używaj ogólnych poleceń zabijających procesy Node.js.

**Test historyczny:** `scripts/dawid-lifecycle-smoke.mjs` tworzył dwa tymczasowe workspace, uruchamiał Dawida i CodexPro na osobnych portach oraz drugiego Dawida, weryfikował reakcję `stop` i zachowanie kontrolnego pliku CodexPro. Podczas przebudowy odnotowano wynik PASS; w sesji tworzenia tych dokumentów testu nie powtórzono.

## Uwaga o lokalnym archiwum

Lokalny plik `E:\workspace\dawid\dawid-0.34.2.tgz` **istnieje**, lecz ma datę modyfikacji poprzedzającą commit `5dc248f`. Weryfikacja `ls -l`: 2 853 771 bajtów. Najnowsze `package.json` i skrypty pakowania mogą różnić się od zawartości archiwum. Dla dystrybucji dokładnie aktualnego kodu należy w osobnym zadaniu build/release wykonać `npm ci`, `npm run build`, `npm run release:pack`, `npm pack` i `npm run package:smoke`, a następnie policzyć sumę kontrolną konkretnego wygenerowanego pliku. **W tym zadaniu wykonywano wyłącznie zmiany dokumentacyjne, bez odświeżania paczki.**

## Zachowane i łamane kontrakty

- **Zachowane według testu kontraktu:** 84 nazwy i schematy MCP w porównaniu testowym (`scripts/dawid-identity-smoke.mjs`).
- **Zmiany łamiące integrację zewnętrzną:** inne nazwy binariów, pakiet npm, domyślna lokalizacja danych i port, wymaganie `DAWID_*` zamiast `CODEXPRO_*`, inna nazwa serwera MCP (`Dawid`). Klient wyszukujący serwer po starej nazwie może wymagać rekonfiguracji.
- **Pozostałości wspólne:** odziedziczone klasy `CodexPro*`, część nazw w logach/pomocy i wspólne nazwy plików w workspace (`.ai-bridge`, hooki). Pełnej izolacji *wszystkich* zasobów przy współdzielonym root projektu nie udowodniono.

Zobacz [README](../README.md), [Architekturę](ARCHITECTURE.md) i [Changelog](../CHANGELOG.md).
