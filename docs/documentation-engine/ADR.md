# Rejestr ADR
Wszystkie poniższe propozycje poza zachowaniem istniejących granic są otwarte; dokumentacja nie zatwierdza implementacji.

| ID | Decyzja | Alternatywa | Status | Warunek |
|---|---|---|---|---|
| ADR-DPE-001 | Wspólny rdzeń paginacji | osobne adaptery bez wspólnego rdzenia | implemented partial | testy adapterów |
| ADR-DPE-002 | Rozszerzenie Jobs/Batches | nowy scheduler | proposed | zgodność lifecycle |
| ADR-DPE-003 | SQLite FTS5 | magazyn plikowy lub zewnętrzny Hub | proposed | benchmark, zgodność Node i zgoda |
| ADR-DPE-004 | Zewnętrzny crawler Hub zamiast ogólnego klienta sieciowego Dawid | lokalny crawler | proposed | jawna decyzja zmiany granic AGENTS.md |
| ADR-DPE-005 | Downstream MCP default off | brak mostu | proposed | allowlista i testy bezpieczeństwa |
| ADR-DPE-006 | Izolacja danych i feature flags | wspólny magazyn | proposed | test migracji i rollback |
| ADR-DPE-007 | Zachować PathGuard/auth/redakcję/trust | poszerzenie dostępu | existing constraint | brak regresji |
| ADR-DPE-008 | JS rendering, retencja, limity, eksport | odroczenie | open | decyzja operatora |
