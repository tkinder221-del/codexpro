# API, MCP i CLI
## Działające API biblioteczne
paginate<T,C>({initial, fetchPage, key, cursorKey, maxPages, resume?, checkpoint?, signal?}) → Promise<PaginationState<T,C>>.
fetchPage zwraca {items, next}; null kończy stronicowanie. key i cursorKey muszą być stabilne. maxPages dodatnia bezpieczna liczba całkowita. Powtarzający się kursor powoduje wyjątek. Checkpoint jest callbackiem, nie trwałym magazynem. AbortSignal sprawdzany przed i po pobraniu; adapter musi sam anulować I/O.
## Projekt adapterów
page/pageSize, offset/limit, cursor/nextCursor, continuationToken, Link rel=next, next URL, GraphQL pageInfo, MCP nextCursor, lokalne wyniki i zakresy linii. Każdy adapter mapuje wynik na Page i jawnie odróżnia koniec od ucięcia. Nie zgadywać końca z pustej strony, jeśli dostawca zwraca kontynuację.
## Projekt kontraktu MCP (niezarejestrowany)
docs_discover, docs_crawl_start/status/pause/resume/cancel/retry, docs_coverage, docs_search, docs_read, docs_sources, docs_versions, docs_compare, docs_evidence, docs_generate, docs_export, docs_sync, docs_verify, pagination_next.
Preferować rozszerzenie istniejących narzędzi zamiast mnożenia rejestracji.
Odpowiedź: schemaVersion, items, pagination {pageSize, returned, totalKnown, hasMore, nextCursor, snapshotId}, coverage {complete, reason}. Kursor nieprzezroczysty, związany z uprawnieniami i zapytaniem; błędny/wygasły odrzucić.
CLI i endpointy HTTP Documentation Engine nie istnieją. Nie publikować przykładowych poleceń jako działających.
