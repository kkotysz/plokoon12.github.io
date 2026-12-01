# Workflow frontendu

[DESIGN.md](../DESIGN.md) opisuje zasady wizualne i odpowiadające im tokeny. [AGENTS.md](../AGENTS.md) określa, kiedy korzystać ze skilli. [DEPLOYMENT.md](../DEPLOYMENT.md) dokumentuje pełną walidację, konfigurację GitHub Pages i zatwierdzone informacje o dorobku.

## Struktura projektu

- Jekyll buduje statyczne strony HTML z szablonów Liquid, Markdown i danych YAML. Portfolio korzysta ze wspólnego układu, nagłówka i stopki w `_layouts/` i `_includes/`. Strony są w `_pages/`, studia przypadku w `_projects/`, a ich metadane w `_data/`.
- `assets/css/portfolio.css` zawiera tokeny, siatki, style i breakpointy. `assets/js/portfolio.js` obsługuje nawigację, a krótkie wejścia nagłówków definiuje CSS. `assets/js/hero-timelapse.js` wiąże klatki wideo z przewijaniem.
- Blog i część starszych stron korzystają z Minimal Mistakes. Galeria i kursy mają odrębne układy i zasoby. Galeria używa lokalnych zdjęć oraz ładowanych z CDN bibliotek widoku. Słowo Analyzer jest budowane z osobnego repozytorium i dołączane przez istniejący skrypt.
- Narzędzia deweloperskie Playwright, Axe i Lighthouse uruchamiają się lokalnie przez Node.

## Skille projektowe

| Skill | Rewizja | Zastosowanie |
| --- | --- | --- |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) · `design-taste-frontend` | 2.5.1 · `952435f63acece7d2fcb4b4d3c1786c1c43603e0` | Kierunek, kompozycja, hierarchia i zrzuty |
| [Impeccable](https://github.com/pbakaus/impeccable) · `impeccable` | 4.12.1 · `f203ac0b2912b3ae147bc1a6a2c82ddb940d2e3e` · silnik 0.1.33 | Krytyka, detekcja wzorców i dopracowanie interfejsu |
| [Emil Design Engineering](https://github.com/emilkowalski/skills) · `emil-design-eng` | `cdc447ac47ade70daa931b5134a56f9ba0b26e95` | Stany klawiatury, animacje i mikrointerakcje |
| [Vercel Web Design Guidelines](https://github.com/vercel-labs/agent-skills) · `web-design-guidelines` | 1.1.0 · `5a37a6329fbad3666c3207392a6a7c0110e92efb` · reguły `434b7f91364665f2f733b310ec54809bf8f37937` | Audyt UX, dostępności, wydajności i semantyki |

Każdy skill trafia do `.agents/skills/<nazwa>/SKILL.md`. [skills-lock.json](../skills-lock.json) zawiera adresy źródeł, commity i sumy zawartości. Lokalne kopie pozostają w katalogu roboczym i są ignorowane przez Git. To pozwala odtworzyć pełne pakiety z ich materiałami i skryptami bez dodawania kopii do historii strony. Codex App Server wykrył wszystkie cztery z `scope: repo` i `enabled: true`.

### Odtwarzanie i aktualizacja

Użyj Node 24, zgodnie z CI. Instalator Skills CLI 1.9.1 wymaga co najmniej Node 22.20, a skrypty Taste wymagają Node 22 i Chromium, Chrome albo Edge. Emil i Vercel zawierają instrukcje i materiały referencyjne bez wymagania uruchamiania skryptów.

W katalogu repozytorium uruchom:

```sh
npm_config_ignore_scripts=true DISABLE_TELEMETRY=1 \
  npx --yes skills@1.9.1 install --frozen-lockfile -a codex
```

Odtworzenie wszystkich czterech skilli z kopii samego lockfile sprawdzono w pustym katalogu. Świeże skanowanie Codexa odczytuje skille z dysku. Gdy trwająca sesja ich jeszcze nie proponuje, użyj nowej sesji w tym samym katalogu.

Aby zaktualizować jeden skill, sprawdź README i diff upstream obejmujący `SKILL.md`, skrypty, metadane i hooki. Po wybraniu SHA uruchom jedną z poniższych komend, podstawiając sprawdzony commit w miejsce `SHA`. Instalator zapisze nowy lockfile. Po aktualizacji sprawdź diff lockfile, wykrycie przez Codexa i działanie używanych narzędzi.

```sh
export npm_config_ignore_scripts=true DISABLE_TELEMETRY=1
npx --yes skills@1.9.1 add 'Leonxlnx/taste-skill#SHA' --skill design-taste-frontend -a codex --copy -y
npx --yes skills@1.9.1 add 'emilkowalski/skills#SHA' --skill emil-design-eng -a codex --copy -y
npx --yes skills@1.9.1 add 'vercel-labs/agent-skills#SHA' --skill web-design-guidelines -a codex --copy -y
npx --yes skills@1.9.1 add 'https://github.com/pbakaus/impeccable/tree/SHA/.agents/skills/impeccable' --skill impeccable -a codex --copy -y
```

Projekt korzysta z upstreamowego katalogu Codexa Impeccable. Polecenie `$impeccable hooks on` rejestruje `PostToolUse` i `Stop` w projektowym `.codex/hooks.json`. Każdy wpis wymaga osobnego zatwierdzenia w **Settings → Hooks** w aplikacji albo przez `/hooks` w CLI. Do tego czasu detektor jest dostępny ręcznie. Polecenie `$impeccable hooks status` sprawdza wpisy w konfiguracji projektu.

Skill Taste zawiera deklarację hooka dla Claude Code. Pierwsze uruchomienie silnika Impeccable pobiera przypięty plik i sprawdza jego SHA-256. Ustaw `IMPECCABLE_HOME` na katalog w `tmp/`, aby trzymać cache w projekcie. Vercel używa przypiętej kopii reguł z `references/command.md`.

## Lokalny build i testy

Użyj Ruby 3.3 i Node 24. Zapisuj build testowy w katalogu tymczasowym poza repozytorium. Dzięki temu hook Impeccable sprawdzi źródła bez ponownego raportowania tych samych wzorców z wygenerowanego HTML. Pełna walidacja potrzebuje także zbudowanego Słowo Analyzer. Kroki jego budowy odpowiadają [workflow GitHub Actions](../.github/workflows/pages.yml).

```sh
bundle install
npm ci
npx playwright install chromium

PREVIEW_DIR="$(mktemp -d)"
JEKYLL_ENV=production bundle exec jekyll build --destination "$PREVIEW_DIR" --baseurl ""
# Po zbudowaniu Słowo Analyzer przez npm run build:pages w jego repozytorium
bundle exec ruby scripts/prepare_slowo_analyzer.rb ../slowo-analyzer/dist "$PREVIEW_DIR/slowo-analyzer"
bundle exec ruby scripts/check_site.rb "$PREVIEW_DIR"
node scripts/serve_site.mjs "$PREVIEW_DIR" 4173
```

W drugim terminalu ustaw `PREVIEW_DIR` na ten sam katalog tymczasowy i uruchom:

```sh
export AUDIT_BASE_URL=http://127.0.0.1:4173
npm run test:hero
npm run audit:axe
npm run audit:visual -- test-results/visual/after
AUDIT_SITE_DIR="$PREVIEW_DIR" npm run audit:lighthouse
```

Skrypt wizualny używa Chromium z Playwrighta. Zapisuje 23 trasy w szerokościach 390, 768, 1024, 1440 i 1920 px. Obejmuje wszystkie strony portfolio, cztery studia przypadku, chronologiczną galerię, stronę fotografii, blog, kursy, Słowo Analyzer i 404. Na 390 i 1440 px zapisuje też wybrane sekcje. `report.json` zawiera błędy konsoli i zasobów, przepełnienia, przycięte nagłówki oraz położenie H1 hero względem pierwszego ekranu. Zdjęcia w kadrze są dekodowane przed zrzutem. Zrzuty mają włączoną preferencję ograniczonego ruchu. Testy `test:hero` weryfikują odrębnie ruch, wariant statyczny oraz klawiaturę. Dla bazowego buildu użyj osobnego katalogu i ustaw wyjście na `test-results/visual/before`.

Do dodatkowego przeglądu użyj bieżącego URL oraz przeglądarki Playwrighta:

```sh
export CHROME_PATH="$(node --input-type=module -e 'import { chromium } from "playwright"; console.log(chromium.executablePath())')"
export IMPECCABLE_HOME="$PWD/tmp/impeccable-engine"
mkdir -p test-results/visual
node .agents/skills/design-taste-frontend/scripts/shoot.mjs \
  --url "$AUDIT_BASE_URL/" --w 1440 --h 900 --reduced --no-tiles \
  --out test-results/visual/taste-home-1440.png
.agents/skills/impeccable/scripts/impeccable detect \
  --json --viewport 390x844 "$AUDIT_BASE_URL/"
```

Impeccable zwraca kod 2, gdy zgłasza znaleziska. Sprawdź każdy wynik na renderowanej stronie. Analiza statyczna kodu może odczytać jasny kolor na białym tle mimo ciemnego stylu nakładanego przez zewnętrzny CSS.

## Kolejność pracy

1. Przeczytaj `DESIGN.md`, instrukcje projektu i szablon widoku. Uruchom stan bazowy i zapisz zrzuty.
2. Jeśli zmiana wymaga decyzji kompozycyjnej, użyj Taste do zaplanowania hierarchii, rytmu i użycia aktualnych fotografii. Zaktualizuj design system przy istotnej zmianie.
3. Po implementacji sprawdź render w Playwright. Użyj Impeccable do oceny czytelności, hierarchii, odstępów i detali. Z Emilem dopracuj stany, czasy przejść i ograniczony ruch.
4. Przeczytaj reguły Vercel i sprawdź zmienione pliki pod kątem semantyki, nawigacji, kontrastu, mediów i wydajności. Użyj klawiatury i sprawdź menu przy niewielkiej wysokości okna.
5. Uzgodnij zmiany tokenów z `DESIGN.md`. Porównaj stan przed i po, uruchom wymagane testy oraz build. Zrzuty i raporty trzymaj w ignorowanych katalogach `test-results/` i `tmp/`.

## Przykładowe prompty

> Przeczytaj AGENTS.md i DESIGN.md. Użyj `$design-taste-frontend` do poprawy hierarchii sekcji projektów. Zachowaj wszystkie dane i adresy. Porównaj zrzuty przed i po dla pięciu szerokości z workflow.

> Użyj `$emil-design-eng` do sprawdzenia klawiatury i stanów przycisku Menu. Przetestuj zmianę szerokości, Escape, reduced motion i działanie bez JavaScript.

> Użyj `$impeccable` do wizualnej krytyki strony Projects, następnie `$web-design-guidelines` do audytu kodu. Zweryfikuj ustalenia w Playwright i uruchom testy z tego dokumentu.

Jeśli w nowej sesji potrzebujesz kontynuować od obecnego stanu, użyj:

> Pracuj w repozytorium portfolio. Przeczytaj AGENTS.md, DESIGN.md i docs/frontend-workflow.md. Sprawdź zmiany w katalogu roboczym oraz cztery skille w .agents/skills, po czym uruchom lokalny build i porównaj istniejące zrzuty test-results/visual/before i test-results/visual/after. W następnym zadaniu stosuj tylko skille właściwe dla zakresu. Bez wdrożenia i bez git push.

## Zmiany i weryfikacja z 1 grudnia 2026

Przegląd stanu bazowego wykazał mocną identyfikację opartą na zdjęciach, grafitowym tle i bursztynowych akcentach. Duże nagłówki podstron łamały się na wiele krótkich wierszy. Pełnoekranowe wiersze z diagramami rozdzielały tytuły i opisy dużymi odstępami. Zamknięte menu mobilne zawierało odsyłacze osiągalne klawiszem Tab.

Po zmianach typografia redakcyjna prowadzi rozdziały, główny ekran na desktopie układa tytuł w dwa wiersze, a projekty i opisy mają wspólne osie. Fotografie zachowują własne kadry i udział w narracji. Przewijanie nadal steruje filmem teleskopu. Pola i menu zyskały poprawną semantykę i kolejność fokusu. Testy pokryły też działanie bez JavaScriptu, oszczędzanie danych, preferencję ograniczonego ruchu i awarię wideo.

| Przegląd | Wynik |
| --- | --- |
| Taste | Weryfikacja kompozycji w rzeczywistej przeglądarce oraz pełne zrzuty Home przed i po |
| Impeccable | Ocena wizualna i detektor na pięciu szerokościach w jednej sesji. Poprawiono rozmiar tekstu odsyłacza pod hero i końcówki akapitów. Detektor nadal wskazuje sześć numerowanych etykiet rozdziałów Home. Zachowano je jako część istniejącej narracji opartej na rozdziałach. |
| Emil | Skrócone przejścia, usunięte zapętlone dekoracje, natychmiastowy fokus w menu i statyczny wariant bez ruchu |
| Vercel | Przegląd semantyki, fokusu, breakpointów, mediów, metadanych i klawiatury w zmienionych widokach. Pole w galerii odczytuje się jako „Search photos”. |
| Playwright | 25 kombinacji strony i szerokości, 0 błędów konsoli, niedekodowanych obrazów w sprawdzonych kadrach i przepełnień. Dodatkowo sprawdzono menu na 320 × 256 i zmianę breakpointu. |
| Axe | 17 tras, 0 naruszeń o wadze serious lub critical |
| Lighthouse | 12 przebiegów mobilnych. Mediany ocen wydajności, dostępności, dobrych praktyk i SEO wyniosły 100 na każdej z czterech tras. Mediana LCP 0,75–1,65 s, mediana CLS 0 dla każdej trasy. |
| Build i walidacja | Jekyll w trybie production, 515 stron HTML, weryfikacja linków, danych strukturalnych i metadanych. Słowo Analyzer zbudowany, 69 testów zaliczonych. |

Na BHTOM mediana CLS przed ostatnią poprawką wynosiła 0,118. Wczesne ustawienie trybu menu stabilizuje wysokość nagłówka przy pierwszym renderze. Reguły CLS i LCP porównują teraz medianę z trzech przebiegów z progami projektu.

Zrzuty i `report.json` są w `test-results/visual/before` i `test-results/visual/after`. Raporty Lighthouse trafiają do `tmp/lighthouse`. Przebiegi korzystają ze środowiska lokalnego. Pełną weryfikację WCAG uzupełniłyby próby z VoiceOver lub NVDA i ręczny pomiar kontrastu na kadrach fotografii. W starszej galerii miniatury mają proporcje obsługiwane przez układ. Dodanie ich rzeczywistych wymiarów do danych pozostaje zadaniem dla pipeline’u fotografii.

### Pliki

- Utworzono `AGENTS.md`, `DESIGN.md`, `docs/frontend-workflow.md`, `skills-lock.json` i `scripts/audit_visual.mjs`.
- Zmieniono `index.html`, `_pages/projects.md`, `_includes/portfolio-header.html`, `_layouts/portfolio.html`, `_layouts/project.html`, `_layouts/gallery.html`, `assets/css/portfolio.css`, `assets/css/shuffle.css` i `assets/js/portfolio.js`.
- Zmieniono też `_config.yml`, `.gitignore`, `package.json`, `lighthouserc.cjs` i `scripts/test_home_hero.mjs`.
