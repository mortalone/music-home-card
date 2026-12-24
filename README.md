## 0.2.23 — Manuel søgning uden Spotify rate-limit og genforsøg ved tomme svar

- **Tydelig `Søg`-knap og ingen auto-søgning under indtastning**: Kortet sender ikke længere `music_assistant.search` hvert 500 ms mens man taster. På touchskærme udløste det mange del-søgninger (fx `"Ju"` → `"Jul"` → `"Jul 2026"`), som ramte Spotify's rate limit og gav timeouts. Søgning starter nu kun ved tryk på **Søg**-knappen eller **Enter** (og rydning af feltet nulstiller visningen).
- **Tomme resultater caches ikke længere**: Hvis en søgning returnerer 0 resultater (fx fordi Spotify timede ud i baggrunden uden fejl), blokeres et nyt forsøg på samme søgeord ikke længere.
- **`Prøv igen`-knap ved 0 resultater**: Både samlet visning og kategorifiltre viser nu en **Prøv igen**-knap ved tomme søgesvar.

## 0.2.22 — Intelligent playliste-afspilning og flydende overgang til Smart Uendelig

- **Playliste-kontinuitet fra valgt nummer**: Ved tryk på et nummer i en åbnet playliste (eller album) afspilles ikke længere kun dét enkelte nummer isoleret. Kortet lægger automatisk resten af listen i køen fra det valgte nummer ned til bunden, så playlisten afspilles færdig, før Music Assistants automatiske fortsættelse (Smart Uendelig / Autoplay) tager over.
- **Random / Shuffle understøttelse**: Hvis tilfældig rækkefølge (`shuffle`) er aktiveret på afspilleren, inkluderes alle playlistens numre i køen med det valgte nummer først og resten blandet tilfældigt, så hele listen afspilles, før der skiftes til Smart Uendelig.
- **Respekterer position uanset startsted**: Hvad enten man starter fra toppen, midt i listen eller 2 numre fra bunden, afspilles de resterende numre i rækkefølge til slutningen af listen.

## 0.2.21 — Robust søgning, fejlbevarelse og berøringsvenlig tastaturlukning

- **Fejlbevarelse ved søgninger**: Fejl fra Music Assistant (f.eks. ved netværkstimeout eller backend-fejl) overskrives ikke længere af falske "Ingen resultater"-beskeder. Den præcise fejl vises nu tydeligt med en "Prøv igen"-knap. Hvis der findes lokale biblioteksresultater, vises disse fortsat sammen med en advarselsbjælke om online kilder.
- **Deduplikering og stabilitet ved hurtig indtastning**: Tryk på Enter eller søgeknappen på touch-tastaturet annullerer ikke længere den igangværende søgning mod Music Assistant, hvis søgeordet er uændret. Gentagne forespørgsler for samme søgestreng genbruger det igangværende opslag.
- **Tydelig indlæsningsstatus under søgning**: Når der skiftes mellem filtre (f.eks. Spotify, YouTube eller kategorier) mens Music Assistant stadig søger online, vises en indlæsningsindikator i stedet for en for tidlig "Ingen resultater for spotify"-besked.
- **Automatisk lukning af skærmtastatur på touchskærme**: Ved tryk på Enter / Søg på virtuelle skærmtastaturer (f.eks. på vægtablets) fjernes fokus (`blur`), så tastaturet automatisk trækker sig tilbage og gør plads til søgeresultater og albumcovers.
- **Bredere genkendelse af Spotify-kilder**: CDN-billedadresser fra `spotifycdn.com` og providerspecifikke attributter genkendes nu konsekvent af kildeklassificeringen.

## 0.2.20 — sikre visualiseringsvalg

Music Home viser nu kun visualiseringer, som den valgte HA-select faktisk tilbyder. Kendte navne er kun visningsetiketter og tilsidesætter aldrig HA's muligheder. Valget kontrolleres igen ved tryk; et afvist valg starter hverken screensaver-switch eller visningsscript, og knappen frigives efter fejl.

Hvis HA kun viser de fem gamle muligheder, selv om Music Screensaver 0.1.31 er installeret, genstart Kiosk Satellite efter opdateringen. Kontroller derefter select-entitetens `options` i HA. Hvis de stadig er gamle, genindlæs den tilhørende ESPHome-integration, så enhedsoplysningerne bliver hentet igen. Slet ikke entiteterne. Kortet gætter ikke på nye muligheder, mens HA stadig melder de gamle.

# Music Home 0.2.19

A Spotify-inspired, cover-first Lovelace card for the family's everyday music view. Independent of Party Mode, Party Guest and AI DJ. Keeps the official Music Assistant and uses the signed-in HA connection: the basic library/search/player requires no MA URL, token, new add-on or frontend build tools. The optional AI DJ and MA recommendation feeds use server-side HA REST commands.

- Home: eight compact shortcuts plus cover rails for playlists, albums, favorite tracks and favorite radio stations.
- Search: debounced global MA search across the connected providers, with covers and track rows.
- Library: playlist / album / artist / favorites / radio / podcast / audiobook tabs; list or cover grid and pagination.
- Collections: inspect tracks without starting playback. **Spil** replaces the queue with the selected collection, **Som næste** inserts next, and **Tilføj til kø** appends. Tapping an individual track starts it via MA's `play` queue option; the adjacent `···` action menu allows choosing play now, play next, add to end, song radio, go to album, or go to artist.
- Mini player: previous / pause / next, selected MA speaker state and optional volume slider.
- Optional **Åbn Spotify-app** link for Kiosk Satellite's `app://com.spotify.music` scheme. Requires a host version supporting app links and an installed/allowed Spotify app. It launches Spotify; it does not select an output or log in. In ordinary browsers keep this option off.

This reproduces a familiar layout, not Spotify's private recommendation data, daily mixes, personal account selector or playlist editor. Content is the library and search exposed by MA. It does not manufacture recommendations or change playback on startup.

## Install with HACS

1. In **HACS → menu → Custom repositories**, add `https://github.com/mortalone/music-home-card` with type **Dashboard** (older HACS: **Lovelace**).
2. Find **Music Home** in HACS and download it. Reload the browser. For a normal storage-mode dashboard, HACS manages the JavaScript resource. If you manage resources in YAML, add `{url: /hacsfiles/music-home-card/music-home-card.js, type: module}`. If you previously installed the manual `/local/music-home-card.js` resource, remove that resource to avoid loading the card twice.
3. Reload the dashboard. Add **Music Home** from the card picker. Choose **Music Assistant's** media_player for Stueetagen, not the original Sonos entity. The visual editor supplies a filtered entity picker. No exact entity ID is assumed.
4. For the full-screen version, create a new dashboard/view and use `dashboard.yaml` as a starting point. Replace the example `media_player.stueetagen` with the actual MA entity. This is an example, not a claim that this entity exists.
5. Open the new view on the tablet and set that view's URL as the Kiosk start/home page. Keep the existing dashboard and Party Mode available separately. Selecting this dashboard as the HA user's default is also possible; this download does not change either setting automatically.

```yaml
type: custom:music-home-card
entity: media_player.stueetagen  # example: replace with your MA entity
name: Musik i huset
start_view: home               # home, library or search
spotify_app: false             # enable only in Kiosk Satellite
height: calc(100dvh - 64px)     # use e.g. 850px for a card in a regular view
```

The HA **Music Assistant integration** must expose `music_assistant.get_library`, `music_assistant.search` and `music_assistant.play_media`. Verified against Home Assistant 2026.10.0 source. Installing only the MA add-on does not add these HA actions. The card resolves the integration config entry from the selected entity; optional `config_entry_id` can be supplied explicitly for unusual setups. Normal HA permissions still apply.

## Behavior and performance

The player follows HA push updates. Library results are bounded, cached for 60 seconds and refreshed with the refresh button; there is no periodic background library polling. Covers load lazily, missing artwork falls back to a colored tile, and HA push updates do not replace the search field or interrupt scrolling. The full-screen panel has one vertical content scroll surface plus horizontal cover rails. No iframe, embedded MA application or animation loop is used. Optional AI processing runs in the existing AI DJ add-on, not on the tablet.

Cover URLs come from MA. On the local HTTP dashboard they can load directly; on a remote HTTPS dashboard, HTTP-only MA image URLs may be blocked as mixed content. A secure reachable MA image endpoint is required there. The miniplayer can use HA's own player image proxy.

## Verification

Playwright checks authenticated request shapes, read-only startup, navigation, next/add/replace queue placement, artist metadata with null lists, search debounce and stale replies, HTML escaping, pause/volume, reconfiguration, error recovery and portrait / landscape / phone layouts. The tests use mock HA and MA and do not verify the user's live library, Android app launch or speakers. Preview covers and music metadata are demonstration fixtures, not the user's library.

Primary API references: [HA MA services](https://github.com/home-assistant/core/blob/2026.10.0/homeassistant/components/music_assistant/services.py), [response schemas](https://github.com/home-assistant/core/blob/2026.10.0/homeassistant/components/music_assistant/schemas.py), [browse implementation](https://github.com/home-assistant/core/blob/2026.10.0/homeassistant/components/music_assistant/media_browser.py).

## Manual installation

Copy `music-home-card.js` to `/config/www/` and register `/local/music-home-card.js?v=0.2.13` as a JavaScript module. Use either the manual resource or the HACS resource, not both.

## Development

`music-home-card.js` is the source and the deployable single-file card. Browser fixtures are in `tests/`. GitHub Actions checks syntax and runs the browser tests before publishing `v0.2.13`. Future card versions are released separately from Party Mode.

## AI DJ and Music Assistant recommendations (optional)

1. Copy `music_home_bridge.yaml` into `/config/packages/` (create the folder). If packages are not enabled, merge `packages: !include_dir_named packages` into the existing `homeassistant:` section in `configuration.yaml`. Do not create a second `homeassistant:` key. Alternatively merge the `rest_command:` entries into your existing configuration.
2. Add the entries from `secrets.example.yaml` to `/config/secrets.yaml`. `music_home_ai_authorization` is `Bearer ` followed by Party AI DJ's **api_token**, not its Music Assistant token. The MA authorization entry uses an MA API token with library read permission. The hostname in the package is Jacob's internal add-on hostname; other installations must change it. This is an API URL, never an HA `/app/` ingress page. HA Core must be able to reach that address.
3. Validate HA configuration and restart HA (or reload REST commands after the first installation). Remove the AI commands if you only want MA recommendations, or the recommendation commands if you only want AI. Neither feature requires the other.
4. In the card editor enable **AI DJ-søgning**, or add `ai_dj: true` to the card YAML. The search page offers **Søg musik** and **AI DJ**. AI requires an explicit press on **Find med AI DJ** or Enter; typing does not generate requests. Results are matched by the existing AI DJ add-on and are only suggestions. Selecting or adding a track uses the card's chosen MA speaker. No AI queue change occurs automatically.

The card calls HA's authenticated websocket connection; tokens remain in HA secrets. No browser CORS or local HTTP API access is needed, including on a remote HTTPS HA dashboard. The existing cover URL limitations still apply. AI needs the installed and configured Party AI DJ; no add-on update is required for this card release. Leaving the search page stops polling stale jobs; the already started server job may finish.

Home adds recently added playlists/albums, favorite artists and a changing selection from favorite tracks using the MA library. With the optional MA bridge it also shows **Senest spillet** and up to eight real MA/provider recommendation rows (set `recommendation_rows: 1`–`16`). Titles/content come from MA and depend on provider support, history and permissions. Spotify's private app home feed is not reproduced or fabricated. A row can be absent or empty. Two recommendation requests run concurrently; results are cached for 60 seconds and refresh clears the cache. Cover rails show up to 20 items and **Se alle** shows up to 120 returned by that provider row.

**Dine favoritter** is always a Home section with **Vis alle**, independent of the top button. The filter icon beside **Favoritter** clarifies that it opens a view restricted to favorites. **Favoritter** on Home opens all favorite categories, including albums, artists, playlists, tracks, radio, podcasts and audiobooks. Each overview rail has **Vis alle**; category pages filter favorite=true and support pagination.

At the top, **− · percentage · +** changes volume in steps of five percentage points, bounded to 0–100%. Quick successive presses accumulate and their HA calls are serialized. The speaker button beside the miniplayer opens the slider. Keep `height: 100dvh` for a kiosk with no HA header.

## Valgfri topbjælke (0.2.3)

Korteditoren har separate valg for profil/logo, navn, volumen, refresh og ur samt fire entiteter med valgfri handlingsentitet. Entiteterne følger HA-opdateringer; uret opdateres ved minutskift uden at hente musik igen. Toppen ombrydes på smalle skærme.

Sensorer/personer åbner Mere info. Scripts og scener aktiveres, knapper trykkes, switches/input_booleans/lys/fans toggles, automations trigges. En handlingsentitet kan eksempelvis være et kald-på-script, mens personen leverer billede og status.

```yaml
show_header_logo: false
show_header_name: false
show_header_volume: true
show_header_refresh: false
header_clock: true
header_clock_size: 28
header_clock_position: right
header_entity_1: sensor.citroen_batteri
header_entity_2: person.dicte
header_action_2: script.kald_pa_dicte
```

Entitets-ID'er er eksempler; vælg dine egne i editoren. Avanceret YAML kan i stedet bruge `header_entities` med op til fire strenge eller objekter (`entity`, `action_entity`, `name`, `icon`, `show_name`, `show_state`). Fjern `header_entities`, hvis du vil bruge editorens fire pladser. Visningen er lokal for kortet og uafhængig af Kiosk-overlayet.

Urets skriftstørrelse kan vælges i kortets visuelle editor med **Ur: skriftstørrelse** (12–64 px). Standard er 18 px; prøv 28–32 px til et større ur. Topbjælken tilpasser højden og ombryder, hvis der mangler plads.

**Ur: placering** vælger mellem ved entiteterne (standard), venstre side og højre side/hjørne. Uret følger topbjælkens indvendige kant og ombrydes sammen med kontrollerne på smalle skærme. YAML: `header_clock_position: inline`, `left` eller `right`.

Højttalerknappen i miniafspilleren åbner volumenslideren lige over afspilleren. Tryk igen for at lukke. Volumenknapperne i toppen fungerer fortsat separat.

Miniafspilleren har nu en **Tilfældig rækkefølge**-knap (shuffle), som lyser grønt, når MA-afspilleren melder funktionen aktiv. Knappen vises, når afspilleren understøtter shuffle. På smalle skærme flytter kontrollerne til en ekstra linje, så titel og knapper fortsat har plads.

## Gentag køen (0.2.8)

Miniafspilleren har en kompakt **Gentag hele køen**-knap ved siden af shuffle. Tryk skifter mellem gentag hele køen og fra. Grøn markering følger afspillerens bekræftede HA-status. Shuffle og gentagelse kan bruges samtidig. Knappen vises kun, når afspilleren melder repeat-understøttelse. Hvis gentag ét nummer er valgt andetsteds, viser knappen et lille 1; tryk skifter til hele køen. På smalle skærme ombrydes kontrollerne automatisk.

## Fortsæt musikken (0.2.13)

∞ ved afspilleren åbner MA Autoplay: Fra, Automatisk, Lignende musik, Uendeligt biblioteksmix eller Valgt playliste. MA's egne playlistevalg indlæses i menuen. Indstillingerne gemmes for den aktive kø; eksisterende musik bliver ikke erstattet eller startet. Menuen læser friske værdier hver gang den åbnes og efter Gem. Ingen baggrundspolling. Ved aktiv repeat vises et valg om at slå repeat fra, så køen kan løbe ud og Autoplay tage over. Shuffle kan fortsat bruges.

**Opsætning:** Opdatér også `/config/packages/music_home_bridge.yaml` fra denne release og genindlæs RESTful commands i HA (eller genstart HA). Bevar dine eksisterende MA secrets. Hvis AI DJ ikke bruges, kan `music_home_ai_suggest` og `music_home_ai_job` udelades. Ingen ny add-on kræves. MA-tokenet skal have adgang til køstyring samt læse/skrive afspillerindstillinger. API-kontrakten er kontrolleret mod MA 2.10.6; ældre versioner kan mangle valgene. Ved flere MA-servere skal forbindelsesfilen pege på samme server som kortets afspiller.

## Afspilningskø (0.2.13)
Tryk på coveret eller titlen i bundafspilleren for at se den aktive MA-kø. Det aktuelle nummer markeres. Lange køer vises i sider med 50 numre og åbner på siden med det aktuelle nummer. Opdater-knappen henter køen igen; der køres ingen baggrundspolling. Visningen ændrer ikke afspilningen.

Tilføj den nye `music_home_queue_items`-blok fra `music_home_bridge.yaml` under din eksisterende `rest_command:`. Behold dine øvrige indstillinger og secrets; AI DJ er ikke nødvendig. Genindlæs REST-kommandoer eller genstart HA efter ændringen.

## Kompakt afspiller (0.2.13)
Shuffle, repeat og automatisk fortsættelse er samlet under Afspilningsvalg ved transportknapperne. Shuffle og repeat virker også uden Autoplay-bridge. Hjem/Søg/Bibliotek fylder mindre med mindst 44 px trykflader. Bundlinjen følger kortets egen bredde og deler sig over flere rækker ved smalle kort. Ingen ændring af bridge eller secrets nødvendig fra 0.2.11.

## HA-handlinger i kiosk (0.2.13)
Autoplay og køvisning kalder nu HA direkte i stedet for at kræve, at handlingerne findes i frontendens lokale liste. Det undgår en falsk besked om manglende bridge ved ufuldstændige eller gamle handlingslister. En handling, som reelt mangler i HA, vises med sit præcise navn. Ingen ændring af YAML eller tokens.

## Music Screensaver shortcut (0.2.14)

In the card editor select **Music Screensaver: Aktiv-switch (denne skærm)** and **Music Screensaver: Visualisering-select (samme skærm)** from the same Kiosk device. The fields are `screensaver_entity` and `screensaver_effect_entity`. No bridge YAML is required. The explicit device choice prevents a dashboard opened on another device from accidentally controlling a different screen.

A screen button appears to the right of Alle/Favoritter/Playlister on Home. Tap opens the currently selected visualization; hold for 550 ms or right-click to choose a visualization and open it. Keyboard: Enter opens; Arrow Down opens the picker; Escape closes it. Options come from the configured select entity. The button appears when its Aktiv-switch is configured; the selector is optional for ordinary tap.

Opening sends switch.turn_on; choosing sends select.select_option followed by switch.turn_on. It does not start music. The screensaver must be installed and enabled on that Kiosk device.

## Display and Twinkly controls (0.2.15)

Optional editor fields, explicitly configured per screen:

- `display_script`: coordinator script accepting `view: last | nature | family | music | auto`. Short press starts `last`; hold opens temporary display choices and music effects. The script owns the last choice, current override, normal default and restoration. It must not overwrite the default helper. `auto` dismisses the override and restores normal behavior at the next idle timeout. This script is an HA prerequisite, not installed by the card.
- Existing `screensaver_entity` still means the **Music Screensaver Aktiv switch**, not Kiosk's master/active switch. `screensaver_effect_entity` remains the plugin visualization select. Without `display_script`, the existing music-only button keeps working.
- `twinkly_entity`: Twinkly light used for status only.
- `twinkly_toggle_script`: existing HA toggle script enforcing music conditions. The card calls this script directly and never calls light.turn_on/off.
- `twinkly_pattern_entity`: HA select/input_select connected to the bridge. Options are read dynamically; choosing one changes only the pattern, not power. Missing HA wiring produces an explanatory error.

No tokens or private endpoints belong in card configuration. Permanent defaults remain in HA/Kiosk. The display coordinator and Twinkly pattern-to-REST automation must be installed separately; merely creating an input_select does not connect it to the bridge.

## Playlister i søgning (0.2.16)

Normal søgning supplerer nu MA-global søgning med et parallelt navneopslag i MA-playlistebiblioteket (op til 40 resultater). Gemte playlister vises først; identiske URI’er samles. Delvise fejl vises uden at skjule de tilgængelige resultater. Ingen bridge-ændring nødvendig. Playlister uden for MA afhænger fortsat af udbyderens søgeresultater.

## Musikquiz-hurtigknap (0.2.17)

Aktivér Music Quiz i Music Assistant. Åbn Music Quiz fra MA’s sidebjælke og kopiér browserens fulde adresse til korteditorens **Musikquiz: fuld URL til MA’s quizside** (`music_quiz_url`). Brug værtens quizside, ikke gæsternes invitation. Ved direkte MA-adgang er ruten normalt `http://DIN-MA:8095/#/music-quiz`; kopiér den faktiske adresse, især ved HA ingress eller proxy. Adresse og login skal virke i kioskens browser. Ingen tokens skal indsættes i kortet.

Knappen vises på Hjem ved siden af Alle/Favoritter/Playlister og de andre hurtigknapper. Den åbner MA’s originale quizside i samme vindue, uden iframe. Brug browserens/Kiosks Tilbage for at vende tilbage til Music Home. Kortet opretter ikke et spil eller starter lyd ved åbning og viser ikke quizzen inde i Music Home.

På MA-siden: vælg New Game, vælg musik og den ønskede højttaler/gruppe i Venue mode, opret spillet, og vis QR-koden. Deltagerne scanner med telefonen og svarer dér. Present mode viser lobby, spørgsmål og point på fællesskærmen. QR-koden kommer fra MA’s aktuelle spil; den er ikke et fast link i kortet. Værten skal have rettighed til at invitere brugere. Uden Remote Access skal telefonerne kunne nå MA lokalt.

Music Quiz er eksperimentel. Dette tilføjer en genvej til den installerede MA-version; det ændrer ikke Kiosks idle/screensaver-regler. Der skal fortsat tages hensyn til automatisk screensaver under en quiz.
 
## Søgefiltre, Spotify-prioritering og kilde-badges (0.2.18)
 
- **Kilde-badges på alle søgeresultater**: Hvert resultat viser nu en tydelig badge for musikkilden (`SPOTIFY`, `YOUTUBE`, `BIBLIOTEK` eller `RADIO`), så man ved et øjekast kan se, hvor nummeret eller albummet kommer fra.
- **Prioritering af Spotify**: Spotify-elementer sorteres øverst i alle kategorier pga. hurtigere opstart og mere snappy streaming sammenlignet med YouTube/video-kilder.
- **Kategorifiltre**: Vælg mellem **Alle**, **Playlister**, **Sange**, **Album** og **Kunstnere**. Når **Playlister** vælges, vises playlisterne i et fuldt, berøringsvenligt gitter (grid) med store covers og kilde-badges. I standardvisningen (Alle) er playlister placeret forrest, og rækken af sange er begrænset, så playlister og album ikke skubbes ud af skærmen.
- **Kildevælger / filter**: Vælg mellem **Alle kilder**, **Spotify**, **YouTube** og **Bibliotek** for øjeblikkeligt at filtrere søgeresultaterne.
- **Progressiv to-faset søgning (lazy load)**: Lokale biblioteksresultater og gemte playlister hentes og vises øjeblikkeligt (<100 ms) med en diskret online-indikator, mens online-søgningen mod Spotify og YouTube kører i baggrunden og flettes ind, når svaret er klar.

## Handlingsmenu for musiknumre & dynamiske visualiseringer (0.2.19)

- **Handlingsmenu for sange (`···`)**: Hver sangrække i søgeresultater, playlister, album og bibliotek har nu en tre-prikkers knap i stedet for det simple plustegn:
  - **Tryk på sangrækken**: Afspiller nummeret med det samme som før (`Afspil nu`).
  - **Tryk på `···` (handlingsmenu)**: Åbner en berøringsvenlig popover/bundmenu med flere logiske valg:
    - ▶️ **Afspil nu**: Erstatter afspilningskøen og starter sangen straks.
    - ⏭️ **Spil som næste**: Indsætter nummeret som det næste i køen efter det aktuelle nummer.
    - ➕ **Sidst i køen**: Tilføjer sangen til slutningen af afspilningskøen.
    - 📻 **Start sang-radio**: Starter Music Assistants dynamiske radio baseret på det valgte nummer (`radio_mode: true`).
    - 💿 **Gå til album**: Åbner albummet direkte i kortet (hvis album-metadata er tilgængelig).
    - 👤 **Gå til kunstner**: Åbner kunstnerens side i kortet (hvis kunstner-metadata er tilgængelig).
  - **Lukning**: Menuen lukkes nemt ved klik udenfor, på krydset (✕), på Escape, eller når man navigerer.

- **Dynamiske screensaver-visualiseringer**: Vælgeren for Music Screensaver understøtter nu alle 12 visualiseringer fra plugin v0.1.31 (inkl. de 7 nye: Bloom, Silk, Chrome, Aurora, Coral, Kinetisk sandbord og Prism Party). Mulighederne indlæses dynamisk fra Home Assistant og formateres automatisk med pæne navne (både for kendte og fremtidige visualiseringer).

