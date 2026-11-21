# Dawid

**Dawid** to samodzielny most MCP dla ChatGPT i lokalnych projektów programistycznych. Jest rozwijany na bazie forka projektu CodexPro, ale ma własny launcher, konfigurację, katalog danych, profile i rejestry procesów. Produkt nie wymaga zainstalowanego CodexPro ani klonu jego repozytorium.

## Instalacja na Windows

Zbudowany artefakt:

```powershell
npm install -g "E:\workspace\dawid\dawid-0.34.2.tgz"
dawid --version
dawid-mcp --version
dawid-mcp-http --version
```

Praca w dowolnym katalogu, np.:

```powershell
cd E:\workspace\ProjektA
dawid start
```

Domyślnym workspace jest **bieżący katalog**, nie lokalizacja źródeł Dawida. Dostępne są także `--root`, `--project` i `--allow-root`, a `dawid stop` działa na zarejestrowanym procesie dla wskazanego workspace i weryfikuje jego własność.

## Odseparowanie od CodexPro

| Parametr | Dawid |
|---|---|
| Pakiet npm | `dawid` |
| Komendy | `dawid`, `dawid-mcp`, `dawid-mcp-http` |
| Serwer MCP | `Dawid` |
| Katalog danych Windows | `%LOCALAPPDATA%\CodexPro-Dawid` |
| Domyślny port HTTP | `8799` |
| Zmienne środowiskowe | `DAWID_*` |
| Profile i stan | Pod katalogiem danych Dawida |
| Tunele | Osobne identyfikatory i rejestry dzierżaw |

Istniejący katalog `CodexPro-Dawid` jest **używany w miejscu**, bez kopiowania lub nadpisywania kluczy. `DAWID_HOME` umożliwia jawne wybranie innego katalogu. Dawne `CODEXPRO_HOME` jest obsługiwane wyłącznie jako jawny nadpisany katalog domowy w celu migracji; pozostałe parametry CodexPro nie sterują działaniem Dawida.

Równoległe serwery mogą działać na odrębnych portach. Dla tunelu OpenAI użyj osobnego identyfikatora tunelu dla każdej uruchomionej instancji.

## Zgodność protokołu

Tożsamość serwera jest zmieniona na `Dawid`, natomiast nazwy narzędzi i struktury argumentów MCP zostały celowo utrzymane — istniejące integracje mogą dalej wywoływać te same operacje. Zachowane są ograniczenia dostępu do workspace, uwierzytelnianie, blokowanie wrażliwych ścieżek i weryfikacja własności procesów.

## Kod źródłowy i rozwój

Repozytorium: https://github.com/tkinder221-del/codexpro

Bazowa gałąź: `feature/dawid-mcp-identity`, commit `c3ef5d42acfe2e2d0ef7345926a71cb4ec86952f`.

```powershell
cd E:\workspace\dawid
npm ci
npm run build
npm run smoke
node scripts/dawid-identity-smoke.mjs
node scripts/dawid-lifecycle-smoke.mjs
npm run release:pack
npm run package:smoke
npm pack
```

Dodatkowe informacje o konfiguracji zawiera [README_DAWID.md](README_DAWID.md). Poprzednia wersja dokumentacji technicznej jest zachowana w `docs/LEGACY_CODEXPRO_README.md` wyłącznie jako materiał historyczny.

## Licencja i autorzy

Licencja: **MIT** — szczegóły w [LICENSE](LICENSE). Dawid jest produktem pochodnym i zachowuje wymagane informacje o autorach oryginalnego projektu, w tym PracticalSwan, oraz w pliku [CONTRIBUTORS.md](CONTRIBUTORS.md).
