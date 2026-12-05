# Backlog implementacyjny
Status: open poza DPE-001A (zweryfikowany rdzeń). Priorytety są propozycją. Przed implementacją zatwierdzić DPE-000.

| ID | FR | Priorytet | Zależności | Zadanie | Akceptacja |
|---|---|---|---|---|---|
| DPE-000 | wszystkie | P0 | — | Zatwierdzić ADR i granice AGENTS.md | decyzje operatora |
| DPE-001A | FR-001 | P0 | — | Rdzeń paginate (done) | build i pagination-smoke PASS |
| DPE-001 | FR-001 | P0 | DPE-000 | Rdzeń istnieje; adaptery page/offset/cursor/token/Link/GraphQL/MCP, zakresy linii, snapshot, limit bajtów, trwały kursor | Test wszystkich adapterów, cyklu, wznowienia, ucięcia |
| DPE-002 | FR-002 | P0 | DPE-000, DPE-001 | Sitemap/index, robots, linki, README/CHANGELOG/SECURITY/CONTRIBUTING, OpenAPI, GraphQL, dokumenty i przykłady; osobny zakres domeny | Test sitemap i odmowy domeny |
| DPE-003 | FR-003 | P1 | DPE-000, DPE-001, DPE-002 | Repozytoria, branches, tags, releases, commits, PR, issues, komentarze, Actions, drzewa, zależności, porównania, submodules; SHA i ucięte drzewa | Test Link, GraphQL, uciętego drzewa i limitów |
| DPE-004 | FR-004 | P0 | DPE-000, DPE-001 | Job ID, zakres, kolejka, historia, checkpoint, manifest, status, pause/resume/cancel; rozszerzenie Jobs/Batches | Restart bez utraty i duplikatów |
| DPE-005 | FR-005 | P0 | DPE-000, DPE-004 | 429/5xx, timeout, DNS, zerwanie, kursor, parser, restart; ograniczony backoff z jitterem i Retry-After | Test błędów trwałych i przejściowych |
| DPE-006 | FR-006 | P1 | DPE-000, DPE-002, DPE-004 | HTML, MD/MDX, TXT, JSON, YAML, TOML, XML, PDF, OpenAPI, kod; zachować strukturę, tabele, kod, linki, metadane, linie | Fixtures formatów i limitów |
| DPE-007 | FR-007 | P1 | DPE-000, DPE-006 | Normalizacja URL, canonical, parametry śledzące, hash, podobieństwo, relacje duplikatów; zachować wersje | Test duplikatów i wersji |
| DPE-008 | FR-008 | P1 | DPE-000, DPE-006, DPE-007 | product/api/protocol version, SHA, tag, published/modified/fetched, hash; stable/latest/beta/legacy/unreleased | Test wersji i zmian |
| DPE-009 | FR-009 | P1 | DPE-000, DPE-007, DPE-008 | FTS, filtry domeny/wersji/typu, symbole, endpointy, konfiguracje, cytowalne fragmenty, paginacja i aktualizacja; FTS5 kandydat | Test stabilnego wyszukiwania i aktualizacji |
| DPE-010 | FR-010 | P1 | DPE-000, DPE-008, DPE-009 | claim ID, source ID/URL, path, lines, SHA, version, timestamp, evidence; confirmed/inferred/conflicting/unverified/outdated | Test cytowań i braku dowodu |
| DPE-011 | FR-011 | P0 | DPE-000, DPE-002, DPE-004, DPE-005 | Discovered/unique/fetched/parsed/indexed/duplicates/errors/skipped/inaccessible/pending, powody i limity; complete tylko po rozliczeniu zakresu | Test niepełnego pokrycia |
| DPE-012 | FR-012 | P1 | DPE-000, DPE-009, DPE-010, DPE-011 | Raport 33 sekcji wg GENERATION.md; przykłady sprawdzone oddzielnie od ilustracyjnych | Test zgodności raportu z manifestem |
| DPE-013 | FR-013 | P1 | DPE-000, DPE-012 | MD, JSON, JSONL, HTML, PDF, DOCX, CSV, ZIP; manifest, schema version, SHA-256 | Test formatów, checksum i ścieżek |
| DPE-014 | FR-014 | P1 | DPE-000, DPE-009, DPE-011 | Odczyt indeksów, statusu, coverage, manifestów, braków, synchronizacja, wyszukiwanie między repozytoriami, zatwierdzona publikacja | Test rzeczywistych kontraktów i uprawnień |
| DPE-015 | FR-015 | P2 | DPE-000, DPE-001 | Default off; allowlista serwera i narzędzia, stdio/HTTP, negocjacja, walidacja, limity, brak dziedziczenia sekretów, lifecycle | Test odmowy, izolacji i cleanup |
| DPE-016 | wszystkie | P0 | DPE-001–015 | Regresje, benchmark, audyt, release gate, migracja | zatwierdzone wyniki i rollback |

Każde zadanie: osobny review, test negatywny, dowód, aktualizacja traceability i dokumentacji; nie publikować bez autoryzacji.
