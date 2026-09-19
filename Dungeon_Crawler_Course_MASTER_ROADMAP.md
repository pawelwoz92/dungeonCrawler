# Dungeon Crawler Course — Master Roadmap

## Cel projektu
Zbudować od zera przeglądarkowego dungeon crawlera jako długoterminowy projekt edukacyjny. Najważniejszy cel: nauczyć się programowania i software developmentu, a nie tylko mieć gotową grę.

Ścieżka rozwoju: vanilla HTML/CSS/JavaScript → struktury danych i algorytmy → procedural generation → architektura/refaktoryzacja → testowanie → TypeScript → backend/API → SQL/Postgres → auth/security → profile/achievements/run history → Daily Dungeon + leaderboard → opcjonalnie realtime/UGC.

## Główna koncepcja gry
Top-down / grid-based procedural dungeon crawler. Inspiracje: klasyczne roguelike + Talisman / Magia i Miecz + daily challenge.

Podstawy:
- ruch WASD po gridzie
- ściany, pokoje, korytarze
- pseudolosowo generowane dungeony
- seed pozwalający odtworzyć identyczny dungeon
- eksploracja / fog of war
- turn-based combat
- loot / inventory / equipment
- statystyki / status effects / klasy
- event tiles, NPC, miejsca, wybory
- eventy zależne od wcześniejszych decyzji
- kolejne piętra, bossowie, permadeath

Docelowo:
- konta użytkowników
- profile
- zapis runów
- achievements
- run history
- Daily Dungeon
- leaderboard
- seasons / friends
- anti-cheat / validation
- opcjonalnie realtime / multiplayer
- opcjonalnie dungeon editor / UGC

## Zasady nauki — styl freeCodeCamp
Każda lekcja:
1. Krótkie wyjaśnienie konceptu.
2. Mały przykład, jeśli potrzebny.
3. Challenge do wykonania samodzielnie.
4. Ja piszę kod.
5. Jeśli utknę: Hint 1 → Hint 2 → Hint 3.
6. Pełne rozwiązanie dopiero jeśli naprawdę potrzebne.
7. Review mojego kodu.
8. Refactor / poprawki.
9. Acceptance test.
10. Następna lekcja.

### Zasada AI
AI może: wyjaśniać, zadawać ćwiczenia, dawać hinty, debugować, robić code review, tłumaczyć błędy, proponować refactor po mojej próbie.

AI nie powinno: generować całej gry, całych feature'ów przed moją próbą, zasypywać boilerplate'em ani przeskakiwać kilku etapów naraz.

## Scope guard
Do momentu ukończenia aktualnej fazy nie dokładamy rzeczy z późniejszych faz.

Na początku NIE: React, Phaser, Supabase, backend, konta, multiplayer, sprite packi, rozbudowany lore, crafting, skill tree, PvP, dungeon editor.

Nowe pomysły trafiają do Parking Lot.

# PHASE 0 — Absolutne podstawy
## V0 — ręczny dungeon
Cel: najmniejsza grywalna wersja.

Funkcje:
- plansza 20x15
- grid
- player
- WASD
- granice mapy
- ręcznie ustawione ściany
- kolizja ze ścianami
- jedno pole EXIT

Wygląd: CSS Grid / proste kafelki DOM, bez sprite'ów.

Czego się uczę: HTML, CSS, DOM, zmienne, funkcje, event listeners, obiekty, współrzędne x/y, warunki, tablice, renderowanie stanu.

Definition of Done:
- postać rusza się WASD
- nie wychodzi poza mapę
- nie przechodzi przez ściany
- może dojść do EXIT
- rozumiem kod linijka po linijce

# PHASE 1 — Fundament JavaScript przez grę
Tematy: mapa jako tablica 2D, render(map), player state, walls/floor/exit, HUD, restart, game state, input → update → render.

Przykładowe challenge:
- dodaj drugi typ kafelka
- policz kroki
- reset po dojściu do exit
- wyświetl koordynaty gracza
- stwórz isWalkable(x, y)

Milestone: Static Dungeon v1.

# PHASE 2 — Procedural Dungeon Engine
Kolejność:
1. losowanie prostych elementów
2. generowanie pustego gridu
3. jeden losowy pokój
4. wiele pokoi
5. wykrywanie overlapów
6. łączenie pokoi korytarzami
7. losowy start
8. losowy exit
9. reachability
10. BFS / flood fill
11. seeded PRNG
12. ten sam seed = ten sam dungeon

Później eksperymenty: rooms+corridors, drunkard's walk, cellular automata, BSP.

Milestone: Procedural Dungeon v1.

# PHASE 3 — Gra
Enemy → turn system → HP → attack/defense → death → combat log → potion → loot → inventory → equipment → stats → kilka pięter → boss → permadeath → score.

Milestone: Playable Roguelike v1.

# PHASE 4 — Talisman / Magia i Miecz Event System
Kategorie: Places, NPCs, Combat, Traps, Shrines, Merchants, Choices, Dice/stat checks, Rare events.

Event może mieć: id, title, text, choices, requirements, probability/weight, result, state changes.

Potem: quest flags, recurring NPCs, rare chains, risk/reward.

Milestone: Event-driven Dungeon v1.

# PHASE 5 — Refactor i software engineering
Dopiero gdy kod zacznie boleć.

Tematy: modules, separation of concerns, game state, renderer, input handling, entity model, naming, Git, commits, debugging, testy jednostkowe, TypeScript.

Milestone: Maintainable Codebase v1.

# PHASE 6 — Web Application
Tematy: HTTP, fetch, REST/API, backend, PostgreSQL, SQL, users, auth, sessions/tokens, protected actions, DB relationships, validation.

Funkcje: rejestracja, login, profil, zapis runów, run history, achievements.

Milestone: Online Account System v1.

# PHASE 7 — Daily Dungeon
Mechanika: seed dnia, wszyscy grają ten sam dungeon, run records, score, leaderboard per day, personal best, global ranking.

Później: weekly challenges, seasons, friends leaderboard.

Security: nie ufamy frontendowi, sanity checks, rate limiting, replay/input verification jeśli potrzebne, server-side validation.

Milestone: Daily Dungeon v1.

# PHASE 8 — Optional Endgame
Tylko jeśli projekt nadal żyje: realtime, ghost runs, spectators, 1v1 race, friends, clans, dungeon editor, user-generated events, mods, custom seeds.

# Rendering Roadmap
Start: DOM + CSS Grid.

Powód: łatwiejszy debugging i lepsza nauka zależności state → DOM.

Później Canvas, gdy liczba obiektów/animacji urośnie albo DOM zacznie przeszkadzać.

# Stack Roadmap
Początek: HTML + CSS + Vanilla JS.

Później: ES Modules + TypeScript + testy + Git/GitHub.

Backend dopiero w Phase 6. Preferowany kierunek: Postgres + Supabase albo prosty Node backend. Hosting możliwie £0 na początku.

# Parking Lot
- klasy postaci
- skill tree
- crafting
- spell system
- procedural lore
- rare artifacts
- boss variants
- dungeon biomes
- multiplayer
- PvP
- co-op
- dungeon editor
- UGC
- marketplace
- Steam release
- mobile app

# Bieżący status
Current Phase: PHASE 0

Current Milestone: V0 — ręczny dungeon

Current Lesson: Lesson 1 — setup projektu i pierwszy grid

Następny cel:
- stworzyć index.html
- stworzyć style.css
- stworzyć script.js
- wyrenderować prosty grid bez gracza

# Jak wracać do projektu
Na początku każdej sesji:
1. Otwórz ten plik.
2. Sprawdź Bieżący status.
3. Napisz w ChatGPT: „Wracamy do Dungeon Crawler Course. Jesteśmy na [Current Lesson]. Prowadź mnie dalej w stylu freeCodeCamp — bez robienia feature'u za mnie.”
4. Po lekcji aktualizujemy Current Phase / Milestone / Lesson oraz Completed Lessons i Notes/Bugs.

# Completed Lessons
Brak — startujemy od Lesson 1.

# Notes / Bugs
Puste na start.
