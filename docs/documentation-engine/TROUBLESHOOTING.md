# Troubleshooting i FAQ
| Objaw | Postępowanie |
|---|---|
| Repeated pagination cursor | Sprawdzić adapter i cursorKey; nie omijać detekcji cyklu. |
| Invalid page limit | Przekazać dodatnią bezpieczną liczbę całkowitą. |
| complete=false | Kontynuować z przekazanym stanem; nie oznaczać całego źródła jako kompletnego. |
| Restart procesu | Obecnie brak automatycznego trwałego recovery; projekt wymaga magazynu. |
| 429/5xx | Docelowo ograniczony retry i Retry-After; obecny rdzeń propaguje błędy adaptera. |
| Brak docs_search | Narzędzie jest projektowane, nie zarejestrowane. |
| Brak indeksu Hub | Zweryfikować kontrakt i uprawnienia; nie utożsamiać lokalnych notatek z Hub. |
## FAQ
Czy silnik jest gotowy? Nie, działa rdzeń biblioteczny.
Czy complete oznacza pełne pokrycie domeny? Nie, tylko koniec sekwencji adaptera.
Czy można indeksować dowolny host? Nie, wymagana zatwierdzona polityka.
Czy można wznowić po restarcie? Tylko jeśli wywołujący sam bezpiecznie zachował stan; trwały magazyn nie istnieje.
Czy eksport PDF/DOCX działa? Nie potwierdzono implementacji generatora.
