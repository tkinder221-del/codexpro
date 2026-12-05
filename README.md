# Dawid — samodzielna dystrybucja lokalnego serwera MCP

**Dawid** to lokalny most między ChatGPT a jawnie udostępnionymi katalogami projektów. Powstał na bazie forka CodexPro, zachowuje silnik MCP i jego kontrakty, ale udostępnia własne komendy, konfigurację `DAWID_*` i katalog stanu. Nie jest przepisaną od zera implementacją. Obecna wersja z `package.json`: **0.34.3**.

> **Stan wydania (05.12.2026):** lokalna bramka `release:check` dla 0.34.3 zakończyła się sukcesem, w tym pełny smoke, stress, audyt npm (0 podatności), pakowanie oraz izolowana instalacja. Dokumentacja silnika paginacji opisuje w większości planowane funkcje; gotowy jest tylko podstawowy moduł paginacji.

## Wymagania

- Windows 11 (testy izolowanych procesów były prowadzone na Windows); kod CLI wspiera również inne systemy, ale dla tego commita nie potwierdzono pełnego testu Linux.
- Node.js **co najmniej 20** oraz npm — deklaracja `engines.node` w `package.json`.
- Dla wykonywania poleceń Bash na Windows: Git for Windows Bash albo jawnie skonfigurowane środowisko; domyślny tryb Bash to `safe`. Nie jest wymagany Docker ani WSL do podstawowego CLI.
- Aby korzystać z ChatGPT przez Internet, potrzebny jest działający, autoryzowany tunel lub własny publiczny endpoint HTTPS. Lokalny adres `127.0.0.1` sam w sobie nie jest dostępny z usługi ChatGPT.

## Instalacja na Windows z GitHub Release

Po opublikowaniu wydania [v0.34.3](https://github.com/tkinder221-del/codexpro/releases/tag/v0.34.3) można uruchomić program bez instalowania pakietu o tej nazwie z publicznego npm:

~~~powershell
npx --yes --package=https://github.com/tkinder221-del/codexpro/releases/download/v0.34.3/dawid-0.34.3.tgz dawid --version
~~~

Lub zainstalować globalnie dokładnie archiwum z tego wydania:

~~~powershell
npm install -g https://github.com/tkinder221-del/codexpro/releases/download/v0.34.3/dawid-0.34.3.tgz
dawid --version
~~~

Nazwa `dawid` w publicznym rejestrze npm należy do innego wydawcy; samo `npx dawid` **nie** instaluje tego projektu.

Z `package.json` wynika, że paczka eksportuje **tylko** polecenia `dawid`, `dawid-mcp` i `dawid-mcp-http`. Ścieżki wskazują na `scripts/dawid.mjs`, `scripts/dawid-mcp.mjs` i `scripts/dawid-mcp-http.mjs`. Paczka zawiera `dist`, launchery, helpery oraz dokumenty; nie wymaga osobnej instalacji `codexpro-full` ani klonu repozytorium na komputerze użytkownika.

Przykład uruchomienia w **dowolnym istniejącym projekcie**:

~~~powershell
cd "E:\workspace\MojProjekt"
dawid start
~~~

Komenda `dawid start` domyślnie wybiera **katalog bieżący procesu terminala (`process.cwd()`)**. Kolejność: jawne `--root`, następnie `DAWID_ROOT`, wreszcie bieżący katalog; źródło: `scripts/dawid.mjs` w funkcji `main`. `E:\workspace\dawid` to folder źródłowy i budowania, **nie obowiązkowy workspace**. Folder globalnej instalacji npm jest lokalizacją programu, a nie automatycznie katalogiem projektu.

Do pracy z dodatkowymi katalogami:

~~~powershell
dawid start --root "E:\workspace\MojProjekt" --allow-root "D:\DrugiProjekt"
dawid start --root "E:\workspace\MojProjekt" --project "D:\DrugiProjekt"
~~~

`--allow-root` rozszerza dostęp dla uruchomienia; `--project` jest również używany przy ustawieniach zapisanych w profilu. Dostęp do katalogów nadal ograniczają mechanizmy walidacji i `PathGuard`. Sprawdzenie procesu tylko dla wybranego projektu: `dawid status --root "E:\workspace\MojProjekt"`. Zatrzymywanie: `dawid stop --root "E:\workspace\MojProjekt"` — wyłącznie dla zweryfikowanego procesu należącego do tego workspace.

### Szybki start lokalny bez publicznego tunelu

~~~powershell
cd "E:\workspace\MojProjekt"
dawid start --tunnel none
~~~

Domyślny host lokalny to `127.0.0.1`, domyślny port Dawida to `8799` (o ile ustawienia profilu lub zmienne środowiskowe go nie nadpisują). Nie dodawaj `--no-auth` dla publicznego połączenia; wyłączenie tokenu dopuszczone jest wyłącznie przy `--tunnel none` i interfejsie loopback.

## Workflow projektu bez zatrzymywania Dawida

Dawid może przygotować dokumentacyjny workflow dla wybranego workspace, bez restartu działającego serwera. Narzędzie wykrywa istniejące pliki `AGENTS.md`, `README.md`, `docs/ARCHITECTURE.md` i inne typowe instrukcje, a także sugeruje dostępne skrypty kontrolne z `package.json`. Nie uruchamia ich automatycznie.

~~~powershell
# Najpierw podgląd: niczego nie zapisuje
dawid workspace-prepare --root "E:\\workspace\\MojProjekt"

# Jawne utworzenie instrukcji, bez ingerencji w runtime
dawid workspace-prepare --root "E:\\workspace\\MojProjekt" --apply
~~~

Powstają tylko `.ai-bridge/workspace-workflow.md` i `.ai-bridge/workspace-guidance.json`; narzędzie nie nadpisuje istniejących plików. Jest to **inicjalizacja instrukcji**, a nie autonomiczny daemon wykonujący zadania: dalsza realizacja workflow korzysta z istniejących operacji MCP, Jobs i Goals oraz nadal podlega zasadom projektu, PathGuard, policy i zaufania. Zmiany aktywnego profilu, portu i tunelu nie są wykonywane.

## Interaktywna pomoc MCP w ChatGPT

Wywołaj narzędzie `help` z aplikacji **Dawid** (opcjonalnie podaj temat zadania). Panel wyświetla dostępne w danym trybie narzędzia z polskimi opisami i przykładowymi argumentami. Obsługuje:

- wielokrotny wybór narzędzi checkboxami, zachowywany podczas filtrowania;
- filtrowanie kategorii i wyszukiwanie tekstowe, zaznaczenie widocznych / wyczyszczenie;
- gotowe zestawy: analiza projektu, poprawki i testy, Git, diagnostyka;
- opis własnego zadania, podgląd/edycję instrukcji i kopiowanie jej do ChatGPT;
- kopiowanie pojedynczych komend albo listy wybranych nazw narzędzi.

Interfejs **nie wykonuje** zaznaczonych operacji i nie omija uprawnień MCP. Kopiowana instrukcja jest propozycją, a nie automatycznym workflow. Zmiana HTML widgetu jest widoczna po wdrożeniu nowego kodu serwera; nie aktualizuje działającego procesu ani nie wymaga jego przerywania podczas prac nad kodem.

## Podłączenie MCP do ChatGPT

**Wariant A — tunel OpenAI (domyślny w launcherze):**

1. Dla danego projektu uruchom `dawid setup` lub `dawid start --tunnel openai`.
2. Przygotuj wymagany identyfikator tunelu i uprawnienia do `tunnel-client`. Launcher rozpoznaje `--openai-tunnel-id` oraz `CONTROL_PLANE_TUNNEL_ID`, a klucz runtime może być zapisany przez `dawid openai-key save`. **Nie wpisuj sekretów w dokumentacji ani w repozytorium.**
3. Po potwierdzeniu gotowości odczytaj **Tunnel ID** z wyniku aplikacji i skonfiguruj połączenie typu **Tunnel** w dostępnej wersji interfejsu ChatGPT. Nazwę aplikacji ustaw na **Dawid**.
4. Wybierz Dawida w ChatGPT i sprawdź wykrycie narzędzi MCP. Samo rozpoczęcie pracy z CLI nie tworzy automatycznie wtyczki na koncie użytkownika.

**Wariant B — adres serwera HTTPS** przez Cloudflare Named Tunnel, ngrok albo Tailscale Funnel, jeśli użyta usługa udostępnia połączenie dostępne z ChatGPT. Launcher wypisuje **Server URL**; użyj wyświetlonego przez niego adresu w konfiguracji MCP, nie konstruuj adresu ani tokenu ręcznie. Obsługiwane tryby są opisane w pomocy `dawid --help` i kodzie `scripts/dawid.mjs`. Dostępność opcji w interfejsie ChatGPT może zależeć od konta i bieżącej wersji produktu; tego kroku nie wykonano w tym audycie.

Przy problemach z połączeniem dostępna jest komenda `dawid connection-test` (tryb ograniczony, bez Bash). Nie publikuj wartości adresu zawierającego token w logach ani zgłoszeniach.

## Faktyczna zgodność i ograniczenia

- **Potwierdzone w źródłach:** nazwa pakietu `dawid`, wersja `0.34.3`, trzy binaria, domyślny katalog `%LOCALAPPDATA%\CodexPro-Dawid`, domyślny port `8799`, natywne zmienne `DAWID_*` (`package.json`, `src/productRuntime.ts`, `src/config.ts`).
- **Udokumentowane testy z przebudowy:** test `scripts/dawid-identity-smoke.mjs` porównywał 84 nazwy i schematy narzędzi, `scripts/dawid-lifecycle-smoke.mjs` testował współistnienie i `stop`, `scripts/dawid-env-smoke.mjs` kontrolował izolację, a `scripts/package-install-smoke.mjs` instalację paczki. Podczas przebudowy raportowano ich poprawne zakończenie; **w tej sesji dokumentacyjnej nie uruchamiano ich ponownie**.
- **Pozostało do sprawdzenia:** spakowanie dokładnie HEAD `5dc248f`, instalacja tej konkretnej paczki w odrębnym środowisku, realne podłączenie do ChatGPT i działanie tuneli na docelowych kontach. W kodzie występują historyczne nazwy `CodexPro*` i ślady kompatybilności; nie należy twierdzić, że usunięto je wszystkie. Zobacz [Architekturę](docs/ARCHITECTURE.md) i [Migrację](docs/MIGRATION.md).

## Repozytorium, historia, autorzy

Ścieżka robocza: `E:\workspace\dawid`. Gałąź: `feature/dawid-standalone-product`, HEAD: `5dc248f0f190041fc9ed88731d274a7eaafb1884`. Bazowy commit sprzed dwóch commitów dystrybucyjnych: `c3ef5d42acfe2e2d0ef7345926a71cb4ec86952f`. Do porównania zmian użyto zakresu `c3ef5d4..5dc248f`. Ten punkt bazowy miał już tożsamość MCP „Dawid”, dlatego porównanie **nie obejmuje wcześniejszego etapu nadania nazwy serwerowi**. URL repozytorium deklarowany w `package.json`: https://github.com/tkinder221-del/codexpro — lokalnej wartości `remote.origin.url` nie udało się odczytać przy bieżącej polityce narzędzia.

Historia zmian: [CHANGELOG.md](CHANGELOG.md). Informacje o pochodzeniu i licencji: [LICENSE](LICENSE), [CONTRIBUTORS.md](CONTRIBUTORS.md). Własna dokumentacja bezpieczeństwa: [SECURITY_DAWID.md](SECURITY_DAWID.md).
