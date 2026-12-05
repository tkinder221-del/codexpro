# Architektura
## Stan rzeczywisty
src/documentation/pagination.ts eksportuje paginate, Page i PaginationState. Adapter przekazuje funkcję pobrania strony; rdzeń nie wykonuje sam żądań. Stan zawiera items, cursor, seen, pages, complete. Deduplikacja zachowuje pierwsze wystąpienie. Limit dotyczy jednego wywołania, a nie całej sesji.
Istniejące Jobs (src/jobs/types.ts) obsługują obecnie tylko kind verification. Batches (src/contextBatch.ts) stanowią istniejący punkt rozszerzenia, nie potwierdzony crawler.
## Projekt docelowy
Discovery → kolejka domenowa → zatwierdzony adapter → retry → ekstrakcja → wersjonowanie/deduplikacja → indeks → evidence/coverage → generator → eksport.
Warstwa MCP/CLI deleguje do modułów; server.ts pozostaje orkiestratorem. Ponowne użycie Jobs wymaga rozszerzenia walidacji rodzaju zadania, workera i kontraktu recovery. Nie tworzyć osobnego schedulera.
## Model danych (projekt)
projects, domains, sources: właściciel, zakres, polityka, wersja schematu.
crawl_jobs, crawl_queue, crawl_attempts: job ID, status, URL, próby, checkpoint, czas.
documents, document_versions, document_chunks, document_links: źródło, hash, SHA, wersja, zakres linii, treść, relacje.
pagination_sessions: snapshot, hash zapytania, zakres uprawnień, termin ważności, kursor.
evidence_claims, evidence_sources: twierdzenie, dowód, status.
coverage_reports, integration_profiles, export_artifacts, audit_events: rozliczenie zakresu, konfiguracja bez sekretów, manifest, historia.
SQLite FTS5: kandydat, nie zatwierdzony magazyn. Porównać z istniejącym magazynem plikowym (prostota, transakcje, wyszukiwanie, migracje, Node >=20). Wektory opcjonalne.
