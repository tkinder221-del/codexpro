# PRD-DAWID-DPE-001 — Documentation & Pagination Engine
Wersja 1.0, 2026-12-05. Status: Proposed. Baza: Dawid 0.34.2, 5dc248f plus zmiany robocze.
## Wizja i problem
Kompletne, trwałe i weryfikowalne pozyskiwanie, paginacja, indeksacja i dokumentowanie źródeł. Limity API, czasu, odpowiedzi, błędy, duplikaty i wersje nie mogą prowadzić do fałszywej deklaracji kompletności. Zakończenie zadania nie oznacza pełnego pokrycia. Integracja z Brainsoft3 jako zewnętrznym dostawcą wiedzy.
## Wymagania funkcjonalne
### FR-001 — Universal Pagination
Rdzeń istnieje; adaptery page/offset/cursor/token/Link/GraphQL/MCP, zakresy linii, snapshot, limit bajtów, trwały kursor. Kryterium: Test wszystkich adapterów, cyklu, wznowienia, ucięcia. Szczegóły: [API.md](API.md).

### FR-002 — Discovery
Sitemap/index, robots, linki, README/CHANGELOG/SECURITY/CONTRIBUTING, OpenAPI, GraphQL, dokumenty i przykłady; osobny zakres domeny. Kryterium: Test sitemap i odmowy domeny. Szczegóły: [GENERATION.md](GENERATION.md).

### FR-003 — GitHub Intelligence
Repozytoria, branches, tags, releases, commits, PR, issues, komentarze, Actions, drzewa, zależności, porównania, submodules; SHA i ucięte drzewa. Kryterium: Test Link, GraphQL, uciętego drzewa i limitów. Szczegóły: [INTEGRATIONS.md](INTEGRATIONS.md).

### FR-004 — Durable Crawl Jobs
Job ID, zakres, kolejka, historia, checkpoint, manifest, status, pause/resume/cancel; rozszerzenie Jobs/Batches. Kryterium: Restart bez utraty i duplikatów. Szczegóły: [OPERATIONS.md](OPERATIONS.md).

### FR-005 — Retry & Recovery
429/5xx, timeout, DNS, zerwanie, kursor, parser, restart; ograniczony backoff z jitterem i Retry-After. Kryterium: Test błędów trwałych i przejściowych. Szczegóły: [OPERATIONS.md](OPERATIONS.md).

### FR-006 — Extraction
HTML, MD/MDX, TXT, JSON, YAML, TOML, XML, PDF, OpenAPI, kod; zachować strukturę, tabele, kod, linki, metadane, linie. Kryterium: Fixtures formatów i limitów. Szczegóły: [GENERATION.md](GENERATION.md).

### FR-007 — Canonicalization
Normalizacja URL, canonical, parametry śledzące, hash, podobieństwo, relacje duplikatów; zachować wersje. Kryterium: Test duplikatów i wersji. Szczegóły: [GENERATION.md](GENERATION.md).

### FR-008 — Version Intelligence
product/api/protocol version, SHA, tag, published/modified/fetched, hash; stable/latest/beta/legacy/unreleased. Kryterium: Test wersji i zmian. Szczegóły: [GENERATION.md](GENERATION.md).

### FR-009 — Index & Search
FTS, filtry domeny/wersji/typu, symbole, endpointy, konfiguracje, cytowalne fragmenty, paginacja i aktualizacja; FTS5 kandydat. Kryterium: Test stabilnego wyszukiwania i aktualizacji. Szczegóły: [ARCHITECTURE.md](ARCHITECTURE.md).

### FR-010 — Evidence
claim ID, source ID/URL, path, lines, SHA, version, timestamp, evidence; confirmed/inferred/conflicting/unverified/outdated. Kryterium: Test cytowań i braku dowodu. Szczegóły: [EVIDENCE.md](EVIDENCE.md).

### FR-011 — Coverage
Discovered/unique/fetched/parsed/indexed/duplicates/errors/skipped/inaccessible/pending, powody i limity; complete tylko po rozliczeniu zakresu. Kryterium: Test niepełnego pokrycia. Szczegóły: [EVIDENCE.md](EVIDENCE.md).

### FR-012 — Generator
Raport 33 sekcji wg GENERATION.md; przykłady sprawdzone oddzielnie od ilustracyjnych. Kryterium: Test zgodności raportu z manifestem. Szczegóły: [GENERATION.md](GENERATION.md).

### FR-013 — Export
MD, JSON, JSONL, HTML, PDF, DOCX, CSV, ZIP; manifest, schema version, SHA-256. Kryterium: Test formatów, checksum i ścieżek. Szczegóły: [GENERATION.md](GENERATION.md).

### FR-014 — Brainsoft3
Odczyt indeksów, statusu, coverage, manifestów, braków, synchronizacja, wyszukiwanie między repozytoriami, zatwierdzona publikacja. Kryterium: Test rzeczywistych kontraktów i uprawnień. Szczegóły: [INTEGRATIONS.md](INTEGRATIONS.md).

### FR-015 — Downstream MCP
Default off; allowlista serwera i narzędzia, stdio/HTTP, negocjacja, walidacja, limity, brak dziedziczenia sekretów, lifecycle. Kryterium: Test odmowy, izolacji i cleanup. Szczegóły: [INTEGRATIONS.md](INTEGRATIONS.md).

## Kontrakty, architektura i model danych
[API](API.md), [architektura](ARCHITECTURE.md), [konfiguracja](CONFIGURATION.md) i [operacje](OPERATIONS.md) stanowią normatywne rozwinięcie PRD. Proponowane narzędzia docs_* i pagination_next nie są istniejącym API. Reuse Jobs/Batches, istniejącego registry i telemetrii. Magazyn i nowe granice sieciowe wymagają decyzji ADR.
## Bezpieczeństwo i NFR
[SECURITY](SECURITY.md): default deny, SSRF, DNS, redirect, traversal, limity, redakcja, izolacja, audyt, brak wykonywania treści. Proponowane cele: 100 rekordów/strona, maks. 500, 2–5 operacji/domenę, 3 retry, checkpoint po porcji, P95 <2 s dla referencyjnego indeksu, zero utraty zatwierdzonych danych i identycznych duplikatów, zero nieautoryzowanych operacji, krytyczne twierdzenia z dowodem lub unverified. Cele wymagają benchmarków.
## Monitoring, wdrożenie i akceptacja
[OPERATIONS](OPERATIONS.md), [TESTING](TESTING.md), [ROADMAP](ROADMAP.md), [BACKLOG](BACKLOG.md). Fazy 0–7: baseline, pagination, discovery/jobs, GitHub, index, evidence/export, integracje, release. Definition of Done: P0 zaimplementowane, testy i dowody zapisane, zgodność dokumentacji z kodem, pełna paginacja, recovery, mierzalne pokrycie, bezpieczeństwo, rollback, paczka zgodna z SHA. Feature flags domyślnie off; kopia przed migracją; rollback nie usuwa cudzych danych.
## Poza zakresem
Obchodzenie limitów/auth, prywatne dane bez uprawnień, cały Internet, automatyczne wykonywanie kodu, instalacja integracji/botów, publikacja bez zatwierdzenia, zastąpienie CodexPro.
## Otwarte decyzje
Magazyn, limity, retencja, zakres Hub, domeny, MCP, JS rendering, formaty pierwszego wydania, synchronizacja. [ADR](ADR.md). [Źródła](SOURCES.md). [Traceability](TRACEABILITY.md).
