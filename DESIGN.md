# System designu portfolio

## Kierunek i odbiorcy

Portfolio Krzysztofa Kotysza ma układ redakcyjny. Stronę główną otwiera pełnoszeroki film z Białkowa za nagłówkiem i wprowadzeniem. Pod pierwszym ekranem zaczyna się sekcja obszarów pracy. Kompozycja pokazuje związek między autorską obserwacją, instrumentem i oprogramowaniem.

- Rekruterzy i zespoły inżynieryjne mają szybko dotrzeć do projektów, doświadczenia i CV.
- Współpracownicy naukowi mają znaleźć zakres pracy, konkretne wyniki, metody i odsyłacze do źródeł.
- Osoby zainteresowane fotografią mogą otworzyć galerię bezpośrednio z nawigacji. Studenci korzystają z odrębnych widoków kursów programowania.

## Kolor i typografia

| Token | Wartość | Rola |
| --- | --- | --- |
| `--bg` | `#f6f2e8` | Tło portfolio i kolor paska przeglądarki |
| `--bg-raised`, `--bg-soft` | `#eee8dc`, `#e5dfd1` w jasnym motywie, `var(--bg)` w ciemnym | Pasmo projektów, stopka i stan najechania |
| `--text` | `#192f38` | Nagłówki, tekst i tło głównej akcji |
| `--text-soft`, `--text-faint` | `#465450`, `#565f59` | Opisy i metadane |
| `--accent`, `--accent-dark` | `#74500b`, `#573b06` w jasnym motywie, `#f2b84b`, `#ffd894` w ciemnym | Linki i stany aktywne, monogram, fokus oraz elementy diagramów |
| `--line`, `--line-strong` | `#c6bfb0`, `#8d8a7f` w jasnym motywie, `#51545e`, `#9599a4` w ciemnym | Separatory i obramowania |

- Domyślny motyw jest ciemny. Przełącznik w nagłówku zmienia `data-appearance` i kolor paska przeglądarki oraz zapisuje wybór między stronami. Ciemny motyw używa wspólnego tła `#222831` i jasnego tekstu `#dddddd`. Separatory projektów i stopki mają kolor `#6f737f`. Żółty `--gold` (`#f2b84b`) łączy ciemny motyw, tekst na filmie, wskaźnik przewijania i sekcję Photography. Papierowe tło i wydruk używają ciemnej ochry dla czytelnego kontrastu. Galeria i kursy mają własne ustawienia wyglądu.
- `--editorial` to Source Serif 4 Display Regular w nagłówkach każdego poziomu. Georgia zapewnia zastępstwo. Lokalny WOFF2 waży około 80 KiB, ma `font-display: swap` i ładuje się z wyprzedzeniem. Oryginał Adobe 4.005R i licencja `source-serif-4-OFL.txt` są w `assets/fonts/`. [Źródło kroju](https://github.com/adobe-fonts/source-serif/releases/tag/4.005R)
- `--prose` to Rajdhani dla opisów, wprowadzeń i list złożonych z pełnych zdań. Waga 500 prowadzi opis, waga 700 zaznacza istotne informacje. Interlinia bazowa to 1,5, a miara do 68 ch. Dwa lokalne pliki WOFF2 z polskimi znakami ważą razem około 44 KiB, a licencja jest w `assets/fonts/rajdhani-OFL.txt`. [Źródło kroju](https://fonts.google.com/specimen/Rajdhani)
- `assets/css/typography.css` udostępnia te same trzy kroje portfolio, galerii, kursom, blogowi i Słowo Analyzer. Narzędzia, języki programowania, identyfikatory oraz kod używają `--type-mono`, także wewnątrz opisów. Pozostałe opisy i etykiety interfejsu używają Rajdhani. Daty, metryki i krótkie techniczne etykiety mogą pozostać monospace. Wartości porównawcze używają `tabular-nums lining-nums`.
- Nagłówek strony głównej skaluje się do 6,7 rem na szerokim ekranie i do 5,9 rem w układzie kompaktowym. Nagłówki podstron używają wagi 400 i skali zależnej od szerokości. Przy dodawaniu dłuższego tekstu sprawdź łamanie i najwęższy widok.

## Kompozycja i nawigacja

- `.shell` wyznacza symetryczne marginesy. `--shell` ogranicza pole treści do 78 rem, a `--gutter` skaluje odstęp boczny od 1,25 do 4 rem. Rytm wewnątrz grup budują `--space-tight` i `--space-group`.
- Na głównej `.home-story` łączy pierwszy ekran i Working range na tle filmu z Białkowa. Warstwa przyciemniająca zachowuje kontrast tekstu w obu motywach. Przy dolnej krawędzi pierwszego ekranu są odnośnik do zdjęcia w archiwum i przejście do Working range. About otwiera portret obok tytułu, a zdjęcie instytutu i krótki wstęp tworzą kolejny rozdział.
- Link projektu z `placement: hero` pojawia się jako przycisk obok jego tytułu. ALPS używa tej pozycji dla publicznej strony sieci.
- Pierwsze wyróżnione studium przypadku ma układ fotografii po lewej i tekstu po prawej. Pozostałe dwa zajmują nierówne kolumny z fotografią nad opisem. Na telefonie wszystkie projekty czyta się kolejno. Wewnątrz studium przypadku diagram, decyzje i narzędzia korzystają ze wspólnej osi.
- Photography i Personal stoją obok siebie w nagłówku portfolio. Do 68 rem pozostałe linki przenoszą się do menu, a oba odsyłacze pozostają dostępne przy zamkniętym menu. Linki na pasku mają krój Rajdhani i rozmiar 1–1,05 rem. Fokus klawiatury jest widoczny, Escape zamyka menu i przywraca fokus na przycisku. Nagłówek galerii zawiera logo prowadzące na stronę główną.
- Jedyny skrót w hero to „View projects”. Używa Rajdhani w wadze 700, cienkich linii i znaku celownika. Odsłonięte zdjęcia zachowują naturalny kolor. Używaj `picture` z AVIF, WebP i JPEG, poprawnym `sizes` i opóźnionym ładowaniem poza pierwszym ekranem.
- Odnośniki tekstowe i tytuły projektów sygnalizują klikalność cienkim podkreśleniem. Sekcja „Photography is how I keep looking closely” pojawia się po Selected projects. Zachowuj tekst na zdjęciu, kadr i osobną paletę w obu motywach. Przycisk „Go to gallery” prowadzi bezpośrednio do galerii. Experience jest dostępne z głównej nawigacji.
- Selected projects kończy blok Skills z pięcioma grupami danych z `_data/competencies.yml`. Na szerokim ekranie mieszczą się w jednym wierszu, na tablecie w trzech kolumnach i na telefonie w dwóch. Nagłówek „Skills” używa `--editorial`, a nazwy grup i listy `--mono`. Każdą grupę otwiera konturowa ikona SVG w kolorze akcentu.
- Adres e-mail na Home i Contact ma wspólny układ: etykietę „Email”, adres w kroju nagłówków i ikonę koperty na jednym polu ograniczonym dwiema cienkimi liniami.
- W Experience nazwa instytucji i podsumowanie roli mają wagę 700. Pozioma linia oddziela podsumowanie od osiągnięć. W osiągnięciach wyróżniaj konkretne wyniki, metody i instrumenty. Stopka łączy ikony SVG z widocznymi etykietami linków.
- Teaching i nawigacja kursów pokazują kursy programowania. Pole `disabled` w `_data/courses.yml` wyłącza kurs w nawigacji oraz zastępuje jego publiczną stronę komunikatem pod dotychczasowym adresem.

## Dane, ruch i dostępność

- Między podstronami portfolio, galerią i stroną zdjęcia treść odsłania się poziomo w 240 ms, a nagłówek przechodzi od razu do stanu docelowego. `page-transitions.css` korzysta z natywnych przejść między dokumentami. Przy braku ich obsługi kliknięcie wewnętrznego linku uruchamia krótsze, 180-milisekundowe odsłonięcie treści docelowej. Oba warianty respektują preferencję ograniczonego ruchu.
- Diagramy składają się z uporządkowanych list, etykiet HTML i symboli SVG. Na szerszych ekranach biegną w prawo, a poniżej 42 rem w dół. Złoty akcent wyróżnia wejście i wynik. Źródłem zatwierdzonych faktów pozostają dane projektu i `DEPLOYMENT.md`.
- Segmenty porównania nocy obserwacyjnych zachowują proporcję 81 do 87 i mają jawne wartości oraz nazwy miejsc. Na telefonie średnice 60 cm i 32 cm dzielą jeden wiersz.
- Tło z teleskopem zatrzymuje się pod nawigacją, a tytuł i lista Working range przewijają się po filmie w normalnym rytmie dokumentu. Przewijanie steruje klatkami w obie strony. Ostatnia klatka jest widoczna przed przejściem do Selected projects. Przy ograniczonym ruchu, oszczędzaniu danych lub awarii wideo pierwszy ekran pokazuje statyczny kadr, a Working range wraca do palety bieżącego motywu. Portret w About przechodzi raz z przybliżenia 1,055 do 1 w 420 ms. Preferencja ograniczonego ruchu wyłącza efekt.
- W galerii wyszukiwanie, sortowanie, motyw i liczba wyników są widoczne od razu. „Filters and tools” rozwija dodatkowe działania, kraje, kolekcje i tagi. Oś czasu pokazuje miesiące zgodnie z kolejnością sortowania.
- Sprawdzaj kontrast, fokus, klawiaturę, reflow, powiększenie, hierarchię i ograniczony ruch. Główne akcje oraz nawigacja mają cel dotykowy o wysokości co najmniej 44 px.
