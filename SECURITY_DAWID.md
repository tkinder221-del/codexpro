# Bezpieczeństwo produktu Dawid

Dawid uruchamia lokalny serwer MCP z dostępem tylko do jawnie dozwolonych obszarów roboczych. Zachowuje istniejące mechanizmy PathGuard, uwierzytelnianie HTTP, filtrację danych wrażliwych, weryfikację tożsamości procesu i blokowanie niebezpiecznych operacji.

- Domyślny host: loopback `127.0.0.1`. Nie udostępniaj niezabezpieczonego endpointu publicznie.
- Domyślny port Dawida: `8799`. Zmień przez `DAWID_PORT`, jeśli jest zajęty.
- Katalog: `%LOCALAPPDATA%\CodexPro-Dawid`, albo jawnie wskazany `DAWID_HOME`.
- Klucze prywatne nie powinny trafiać do repozytorium, pliku npm ani wyników diagnostycznych.
- Dane CodexPro nie są automatycznie kopiowane, usuwane ani migracją nadpisywane.
- Osobne instancje Dawida i CodexPro wymagają odrębnych identyfikatorów tuneli.
- `dawid stop` odmawia zatrzymania procesu, którego własności nie może potwierdzić.
- Ustawianie `DAWID_BASH_MODE=full` jest odpowiednie wyłącznie dla zaufanych lokalnych projektów.

Kod bazuje na istniejącej implementacji i MIT; szczegóły pochodzenia oraz autorów zawiera LICENSE i CONTRIBUTORS.md.
