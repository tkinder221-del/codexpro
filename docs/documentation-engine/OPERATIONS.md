# Operacje i recovery
## Projekt cyklu zadania
queued → running → completed/partial/failed; paused, rate_limited, cancelled jako stany lub jawne powody mapowane na istniejący JobState. Obecne Jobs używają canceled i interrupted, nie partial/rate_limited. Nie zmieniać kontraktu bez migracji.
Checkpoint atomowy po porcji: rekordy, kursor, kolejka, próby, wersja schematu. Po restarcie walidacja właściciela, konfiguracji i snapshotu; idempotentne wznowienie. Retry ograniczony, exponential backoff z jitterem, Retry-After; błędy trwałe bez nieskończonych prób.
## Monitoring
Kolejka, strony/min, latencja, błędy wg kategorii, retry, limity API, pamięć, indeks, kompletność, ostatnia synchronizacja. Reuse istniejącej telemetrii.
## Backup i rollback
Przed migracją spójna kopia magazynu i manifestu, weryfikacja hash, test odtworzenia w izolacji. Wyłączenie feature flag nie usuwa danych. Cofnięcie migracji tylko zgodnie z wersją schematu; zachować cudze zmiany i profile.
Obecny checkpoint kodu: chk_949b0184-f186-44b1-9db0-afa9bb7f1796. Nie jest checkpointem crawla. Brak wdrożonego backupu silnika.
