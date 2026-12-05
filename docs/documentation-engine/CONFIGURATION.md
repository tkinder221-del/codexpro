# Instalacja i konfiguracja
## Obecnie
Projekt wymaga Node >=20 (package.json). W środowisku odczytano Node 26.13.1. Istniejące zależności MCP: client ^2.0.0, node ^2.1.2, server ^2.0.0; Zod ^4.5.4. Są to zakresy deklarowane, nie wersje lockfile.
W katalogu repozytorium: npm run build; node scripts/pagination-smoke.mjs. Oba polecenia przeszły 2026-12-05.
## Projekt konfiguracji (nieobsługiwany obecnie)
Feature flag domyślnie off; allowlista domen i ścieżek, limity rozmiaru/stron/czasu, retencja, profil integracji, magazyn, wersja schematu. Domyślne cele PRD: 100 rekordów, maks. 500, równoległość 2–5 na domenę, 3 ponowienia. Wymagają benchmarku i zatwierdzenia. Sekrety poza indeksem, bez automatycznego dziedziczenia.
Instalacja wydania, migracja i konfiguracja produkcyjna silnika pozostają niedostępne. Nie restartować aktywnego runtime.
