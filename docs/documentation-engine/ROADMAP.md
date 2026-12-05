# Plan wdrożenia i ryzyka
| Faza | Zakres | Status / bramka |
|---|---|---|
| 0 | Baseline, SDK, Jobs, Hub | częściowa; zatwierdzić architekturę |
| 1 | FR-001 adaptery i trwałe kursory | rdzeń działa; adaptery i storage oczekują |
| 2 | FR-002/004/005 discovery, crawl, retry | test restartu i coverage |
| 3 | FR-003 GitHub | test paginacji i uciętych drzew |
| 4 | FR-006–009 ekstrakcja, wersje, indeks | test wersji i aktualizacji |
| 5 | FR-010–013 evidence, coverage, generator, eksport | manifest i cytowania |
| 6 | FR-014–015 Hub i downstream | kontrakty, allowlista, testy negatywne |
| 7 | release | pełne testy, benchmark, audyt, rollback |
## Ryzyka i alternatywy
Niepełne wyniki: jawne coverage i checkpoint. Nadmierne zużycie pamięci: strumieniowanie zamiast gromadzenia wszystkich items (obecny rdzeń gromadzi dane). Niezgodność Node/SQLite: porównać magazyn plikowy i FTS5. SSRF: izolowany adapter i fail-closed. Konflikt z dotychczasową architekturą: rozszerzać Jobs, nie dodawać schedulera; odrębna decyzja dla crawla sieciowego i przeglądarki. Utrata danych: transakcje, backup, migracja.
## Decyzje otwarte
Magazyn, limity, retencja, zakres Hub, domeny, serwery MCP, JS rendering, formaty pierwszego wydania, synchronizacja. Nie zatwierdzono ich samodzielnie.
## Definition of Done
Wszystkie P0, testy akceptacyjne, zapis wyników, dokumentacja zgodna z kodem, pełna paginacja, recovery, mierzalne pokrycie, źródła, bezpieczeństwo, rollback, paczka zgodna z zatwierdzonym SHA. Obecnie niespełnione.
