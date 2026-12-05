# Testy i akceptacja
## Wykonane 2026-12-05
npm run build: exit 0. node scripts/pagination-smoke.mjs: exit 0. git diff --check: exit 0 (ostrzeżenia LF/CRLF istniejących plików). Smoke obejmuje limit, checkpoint callback, wznowienie, deduplikację i zapętlenie. Nie testuje trwałości po restarcie ani sieci.
## Plan testów
FR-001: wszystkie adaptery, ostatnia strona, pusta strona z kontynuacją, cykl, wygasły kursor, anulowanie, limity bajtów.
FR-002–005: sitemap, kolejka, restart, brak duplikatów, 429/5xx, Retry-After, trwały błąd, ucięte drzewo GitHub.
FR-006–009: formaty, wersje, aktualizacja, wyszukiwanie i stabilna paginacja.
FR-010–013: cytowania, status dowodów, niepełne pokrycie, manifest i checksum.
FR-014–015: kontrakty integracji, odmowa domeny/adresu/narzędzia, izolacja.
Regresje: npm run smoke; stress dla współbieżności; release:check przed wydaniem. Nie uruchomiono pełnych zestawów.
Cele PRD: P95 <2 s dla referencyjnego indeksu, zero utraconych zatwierdzonych rekordów, zero identycznych duplikatów, zero nieautoryzowanych operacji. Brak benchmarków.
