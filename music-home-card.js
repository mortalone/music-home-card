/* Music Home 0.2.23 — MIT; uses the signed-in Home Assistant connection. */
(() => {
  const VERSION = '0.2.23';
  const LABELS = {playlist:'Playlister',album:'Album',artist:'Kunstnere',track:'Favoritnumre',radio:'Radio',podcast:'Podcasts',audiobook:'Lydbøger'};
  const SEARCH_LABELS = {playlist:'Playlister',album:'Album',artist:'Kunstnere',track:'Sange',radio:'Radio',podcast:'Podcasts',audiobook:'Lydbøger'};
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const url = value => { if(typeof value!=='string'||!value.trim())return ''; try { const u=new URL(value,location.href); return ['http:','https:'].includes(u.protocol)?u.href:''; } catch { return ''; } };
  const itemOf = x => {
    const rawAlbum = x.album ?? null;
    const album = rawAlbum ? { name: rawAlbum.name ?? rawAlbum.title ?? 'Album', uri: rawAlbum.uri ?? rawAlbum.media_content_id, type: 'album', image: rawAlbum.image ?? rawAlbum.thumbnail, browse: true, playable: true } : null;
    const firstArtist = (Array.isArray(x.artists) ? x.artists : []).filter(Boolean)[0] ?? null;
    const artist = firstArtist ? { name: firstArtist.name ?? 'Kunstner', uri: firstArtist.uri ?? firstArtist.media_content_id, type: 'artist', image: firstArtist.image ?? firstArtist.thumbnail, browse: true, playable: true } : null;
    return {
      name: x.name ?? x.title ?? 'Musik',
      uri: x.uri ?? x.media_content_id,
      type: x.media_type ?? x.media_content_type ?? 'track',
      version: x.version ?? '',
      image: x.image ?? x.thumbnail ?? [...(x.metadata?.images ?? []), ...(rawAlbum?.metadata?.images ?? [])].find(i => /^https?:/.test(i.path ?? ''))?.path,
      artists: (x.artists ?? []).filter(Boolean).map(a => a.name).join(', '),
      browse: x.can_expand ?? ['album', 'artist', 'playlist'].includes(x.media_type),
      playable: x.can_play ?? true,
      album: album?.uri ? album : null,
      artist: artist?.uri ? artist : null
    };
  };
  const providerOf = x => {
    const uri = String(x?.uri ?? x?.media_content_id ?? '');
    const img = String(x?.image ?? '');
    const ver = String(x?.version ?? '');
    const name = String(x?.name ?? '');
    const prov = String(x?.provider ?? x?.provider_instance ?? x?.provider_domain ?? '');
    if (/spotify/i.test(prov) || /^spotify/i.test(uri) || /spotify|scdn\.co/i.test(img)) return { id: 'spotify', name: 'Spotify', priority: 1 };
    if (/youtube|ytmusic/i.test(prov) || /^(ytmusic|youtube)/i.test(uri) || /googlevideo|ytimg|youtube/i.test(img) || /official\s+video|music\s+video/i.test(ver) || (/^(opensubsonic|subsonic)/i.test(uri) && (/track\/(?!track-|tr-)[A-Za-z0-9_-]{11}(?:$|[^A-Za-z0-9_-])/i.test(uri) || /album-[A-Za-z0-9_-]{11}(?:$|[^A-Za-z0-9_-])/i.test(uri) || /official\s+video|music\s+video|@/i.test(name)))) {
      return { id: 'youtube', name: 'YouTube', priority: 4 };
    }
    if (/subsonic/i.test(prov) || /^(opensubsonic|subsonic)/i.test(uri)) return { id: 'subsonic', name: 'Subsonic', priority: 3 };
    if (/library/i.test(prov) || /^library/i.test(uri)) return { id: 'library', name: 'Bibliotek', priority: 2 };
    if (/radio/i.test(prov) || /^(radiobrowser|tunein)/i.test(uri)) return { id: 'radio', name: 'Radio', priority: 2 };
    return { id: 'other', name: 'Kilde', priority: 3 };
  };
  const sortByProvider = list => [...list].sort((a, b) => {
    const diff = providerOf(a).priority - providerOf(b).priority;
    return diff !== 0 ? diff : 0;
  });
  const ICONS = {more:'M12 12h.01M19 12h.01M5 12h.01',radio:'M4.93 19.07a10 10 0 0 1 0-14.14M7.76 16.24a6 6 0 0 1 0-8.48M12 12h.01M16.24 7.76a6 6 0 0 1 0 8.48M19.07 4.93a10 10 0 0 1 0 14.14',quiz:'M9 8a3 3 0 1 1 5 2c-2 1-2 2-2 4M12 18v1M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20',lights:'M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M5 19l3-3M16 8l3-3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8',screen:'M3 4h18v13H3zM8 21h8M12 17v4M7 11l3-3 4 5 3-4',settings:'M4 6h16M4 12h16M4 18h16M8 3v6M16 9v6M10 15v6',autoplay:'M7 8C1 8 1 16 7 16c4 0 6-8 10-8 6 0 6 8 0 8-4 0-6-8-10-8',repeat:'M4 10V7h14l-3-3m3 3-3 3M20 14v3H6l3 3m-3-3 3-3',shuffle:'M3 5h3c4 0 8 14 12 14h3m-4-4 4 4-4 4M3 19h3c4 0 8-14 12-14h3m-4-4 4 4-4 4',home:'M3 11 12 3l9 8v10h-6v-7H9v7H3z',search:'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14m5 12 6 6',library:'M4 3v18M10 3v18M16 4l4 16',play:'m8 4 12 8-12 8z',pause:'M7 4v16M17 4v16',next:'m5 4 11 8-11 8zM19 4v16',previous:'m19 4-11 8 11 8zM5 4v16',back:'m15 4-8 8 8 8',refresh:'M20 7a9 9 0 1 0 1 8M20 2v6h-6',plus:'M12 4v16M4 12h16',minus:'M4 12h16',filter:'M3 4h18l-7 8v7l-4 2v-9z',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',list:'M3 5h18M3 12h18M3 19h18',volume:'M3 9h4l5-5v16l-5-5H3zM16 7q6 5 0 10',music:'M9 18V5l11-2v13M9 8l11-2M9 18a3 3 0 1 1-3-3M20 16a3 3 0 1 1-3-3'};
  const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]??ICONS.music}"/></svg>`;
  const CSS = `
:host{display:block;color:#fff;font-family:var(--primary-font-family,Arial,sans-serif);--green:#1ed760;--muted:#b7b8bc;--tile:#28292c;--cover:clamp(140px,23vw,205px)}*{box-sizing:border-box}[hidden]{display:none!important}button,input,select{font:inherit}button{cursor:pointer;color:inherit;border:0}button:disabled{opacity:.45;cursor:default}button:focus-visible,a:focus-visible,input:focus-visible{outline:2px solid var(--green);outline-offset:3px}svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}.shell{height:var(--music-height,calc(100dvh - 64px));min-height:400px;background:#111214;border-radius:14px;display:flex;flex-direction:column;overflow:hidden;position:relative}header{display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:18px 20px 10px;background:linear-gradient(135deg,#253d31,#111214);flex:none}.header-entities{display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-width:0}.header-entity{display:flex;align-items:center;gap:6px;padding:4px 8px;min-height:36px;max-width:160px;background:#ffffff12;border-radius:18px;font-size:12px;text-align:left}.header-entity img{width:28px;height:28px;border-radius:50%;object-fit:cover}.header-entity ha-icon{--mdc-icon-size:20px;flex:none}.header-entity span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.header-entity small{display:block;color:var(--muted);font-size:10px}.header-entity.unavailable{opacity:.5}.header-clock{font-size:var(--music-clock-size,18px);font-variant-numeric:tabular-nums;white-space:nowrap}.header-clock[data-position="left"]{order:-1}.header-clock[data-position="right"]{order:10;margin-left:auto}.header-volume{display:flex;align-items:center;gap:1px;font-size:12px;white-space:nowrap;flex:none}.header-volume .icon{min-width:34px;width:34px}.header-volume-value{min-width:35px;text-align:center;font-variant-numeric:tabular-nums}.pill svg{width:16px;height:16px;vertical-align:-3px;margin-right:6px}.favorite-section{margin-bottom:6px}.autoplay-panel{position:absolute;bottom:calc(100% + 8px);right:12px;z-index:4;width:min(380px,calc(100% - 24px));max-height:min(480px,65dvh);overflow-y:auto;padding:16px;background:#273b31;border-radius:12px;box-shadow:0 5px 20px #0008}.autoplay-panel label{display:block;margin:12px 0;font-size:14px}.autoplay-panel select{display:block;width:100%;margin-top:6px;padding:10px;background:#17191b;color:#fff;border:1px solid #63736a;border-radius:6px}.autoplay-panel p{font-size:13px;line-height:1.5;color:#c3d0c7}.autoplay-panel .panel-head{display:flex;align-items:center;justify-content:space-between}.bottom>.volume{position:absolute;bottom:calc(100% + 8px);right:12px;z-index:3;width:min(330px,calc(100% - 24px));background:#273b31;border-radius:12px;box-shadow:0 5px 20px #0008}.ai-submit{margin:0 0 14px}.ai-help{font-size:13px;color:var(--muted);line-height:1.5}.avatar{background:var(--green);color:#102c1d;border-radius:50%;width:40px;height:40px;display:grid;place-items:center;font-weight:800}h1{font-size:23px;margin:0;flex:1}h2{font-size:21px;margin:28px 0 16px;letter-spacing:-.4px}.icon{background:transparent;border-radius:50%;min-width:42px;height:42px;display:inline-grid;place-items:center}.icon:hover{background:#ffffff12}.content{overflow-y:auto;overflow-x:hidden;flex:1;min-height:0;padding:6px 20px 24px;scrollbar-width:thin;scrollbar-color:#444 transparent}.pills{display:flex;gap:8px;overflow-x:auto;padding:7px 0 15px;scrollbar-width:none}.pill{white-space:nowrap;border-radius:24px;background:#ffffff16;padding:10px 16px;font-size:14px}.pill.active{background:var(--green);color:#102c1d}.shortcuts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-top:5px}.shortcut{display:flex;align-items:center;background:#ffffff15;text-align:left;border-radius:5px;overflow:hidden;gap:10px;min-height:64px;padding:0;font-weight:700;font-size:14px}.shortcut .cover{width:64px;min-width:64px;height:64px;aspect-ratio:1;border-radius:0}.shortcut span:last-child{padding-right:8px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.rail{display:flex;gap:17px;overflow-x:auto;padding-bottom:8px;scroll-snap-type:x proximity;scrollbar-width:none}.tile{background:none;padding:0;text-align:left;flex:0 0 var(--cover);min-width:0;scroll-snap-align:start}.cover{background:linear-gradient(145deg,#365f4b,#242937);display:grid;place-items:center;aspect-ratio:1;position:relative;overflow:hidden;border-radius:7px;color:#cbead5;font-weight:700;font-size:30px}.cover.artist{border-radius:50%}.cover img{width:100%;height:100%;object-fit:cover;position:absolute;inset:0}.tile strong{display:block;margin-top:10px;font-size:15px;line-height:1.4;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}.tile small{display:block;color:var(--muted);font-size:12px;line-height:1.5;max-height:36px;overflow:hidden;margin-top:3px}.section-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px}.section-head button{background:transparent;font-size:12px;color:var(--muted)}.notice{color:var(--muted);padding:14px 0;font-size:14px;line-height:1.5}.error{color:#ffbfbf}.searchbox{display:flex;align-items:center;gap:10px;background:#fafafa;border-radius:8px;color:#242424;padding:6px 6px 6px 14px;margin:4px 0 20px}.searchbox input{flex:1;min-width:0;background:none;border:0;outline:0;font-size:16px;color:#222}.search-submit{background:var(--green);color:#102a1c;border-radius:6px;padding:9px 16px;font-weight:700;font-size:14px;min-height:40px;flex:none}.search-submit:hover,.search-submit:focus-visible{filter:brightness(1.06)}.library-tools{display:flex;align-items:center;gap:10px;color:var(--muted);font-size:13px}.library-tools span{flex:1}.rows{display:grid;gap:5px}.row{display:flex;align-items:center;gap:12px;text-align:left;background:transparent;padding:7px 0;min-width:0}.row .cover{width:58px;min-width:58px;height:58px}.row .row-open{display:flex;align-items:center;gap:12px;text-align:left;background:none;padding:0;flex:1;min-width:0}.row .meta{min-width:0;flex:1}.row strong{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px}.row small{color:var(--muted);font-size:12px;display:block;margin-top:5px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:22px 16px}.grid .tile{width:auto}.primary{background:var(--green);color:#102a1c;border-radius:24px;padding:12px 22px;display:inline-flex;gap:9px;align-items:center;font-weight:700}.primary svg{width:19px}.secondary{background:#ffffff12;border-radius:24px;padding:12px 18px}.more{display:block;margin:24px auto}.hero{display:flex;align-items:end;gap:20px;margin:8px 0 24px}.hero .cover{width:min(32vw,200px);min-width:min(32vw,200px)}.hero h2{font-size:clamp(24px,4vw,40px);margin:8px 0}.hero small{color:var(--muted)}.actions{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:22px}.toast{color:#cee7d6;padding:0 20px;min-height:0;font-size:13px;line-height:1.5;flex:none}.toast:not(:empty){padding:8px 20px}.bottom{position:relative;background:#17191b;padding:10px 12px 6px;flex:none;box-shadow:0 -12px 20px #11121470}.player{display:flex;align-items:center;gap:10px;background:#273b31;border-radius:9px;padding:8px 10px;margin-bottom:5px;min-width:0}.player .cover{width:43px;min-width:43px;height:43px;font-size:18px;border-radius:5px}.player-now{display:flex;align-items:center;gap:10px;flex:1;min-width:100px;max-width:100%;text-align:left;background:transparent;padding:0;border-radius:5px}.player-now:hover{background:#ffffff0a}.queue-current{background:#1ed76018;border-radius:8px}.queue-current strong{color:var(--green)}.queue-number{min-width:28px;font-size:12px;color:var(--muted)}.player-meta{flex:1;min-width:70px}.player-controls{display:flex;align-items:center;gap:2px;margin-left:auto;flex:none}.player{flex-wrap:wrap}.player .shuffle[aria-pressed="true"],.player .repeat[aria-pressed="true"]{color:var(--green);background:#1ed76020}.player .repeat{position:relative}.player .repeat small{position:absolute;right:2px;bottom:0;font-size:10px}.player-meta strong,.player-meta small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.player-meta strong{font-size:13px}.player-meta small{font-size:11px;color:#c3d0c7;margin-top:4px}.player .icon{min-width:36px;height:36px}.play{color:var(--green)}nav{display:flex;align-items:center;justify-content:space-around;gap:6px}nav button{background:none;color:#aaa;display:grid;place-items:center;gap:4px;padding:8px 14px;font-size:11px}nav button.active{color:#fff}.volume{display:flex;align-items:center;gap:14px;padding:8px 12px}.volume input{flex:1;accent-color:var(--green)}.app-link{color:var(--muted);font-size:12px;text-decoration:none;margin-left:auto}.empty{padding:28px 0;color:var(--muted);line-height:1.7}.skeleton{height:160px;background:linear-gradient(100deg,#242629,#2d3033,#242629);border-radius:8px;margin-top:10px} @media(min-width:640px){.shortcuts{grid-template-columns:repeat(4,minmax(0,1fr))}.bottom{display:grid;grid-template-columns:280px minmax(0,1fr);gap:14px;align-items:center}.player{grid-column:2;grid-row:1;margin:0}nav{grid-column:1;grid-row:1}.volume{grid-column:1/-1}nav button{padding:8px}.shortcut{font-size:13px}.shortcut .cover{width:52px;min-width:52px;height:64px}.shell{border-radius:14px}}@media(max-width:639px){header{flex-wrap:wrap;gap:8px}.avatar{width:32px;height:32px}h1{font-size:20px;min-width:80px}.header-volume{margin-left:auto}.app-link{order:5;flex-basis:100%;text-align:right}header>.icon{flex:none}}@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto}}
.home-filters{display:flex;align-items:center;gap:8px}.home-filters>.pills{flex:1;min-width:0}.screensaver-trigger{flex:none;touch-action:pan-y;user-select:none;-webkit-user-select:none}.screensaver-panel{position:absolute;top:100px;right:16px;z-index:8;width:min(340px,calc(100% - 32px));max-height:65%;overflow-y:auto;background:#273b31;padding:16px;border-radius:12px;box-shadow:0 8px 30px #0009}.screensaver-panel .panel-head{display:flex;align-items:center;justify-content:space-between}.screensaver-panel .effect-option{display:block;text-align:left;width:100%;padding:12px;background:transparent;border-radius:8px;min-height:44px}.effect-option[aria-pressed="true"]{background:#1ed76025;color:var(--green)}.screensaver-panel p{font-size:13px;color:var(--muted)}.shell{container-type:inline-size}.bottom{display:flex;flex-direction:column;gap:4px}.bottom .player{width:100%;margin:0}.bottom nav{width:100%;justify-content:space-evenly}.bottom nav button{min-width:48px;min-height:48px;padding:5px 8px}.player .icon{min-width:44px;width:44px;height:44px}.player-controls{gap:0}.player-now{min-width:90px}.player-meta{min-width:0}.mode-toggles{display:grid;gap:6px;margin:12px 0}.mode-toggles .icon{display:flex;gap:12px;justify-content:flex-start;padding:10px 12px;min-height:44px;height:auto;border-radius:8px;text-align:left;position:relative}.mode-toggles .icon[aria-pressed="true"]{color:var(--green);background:#1ed76020}.mode-toggles small{font-size:10px}.autoplay-panel h3{font-size:14px;margin:16px 0 8px}
@container(min-width:640px){.bottom{display:grid;grid-template-columns:174px minmax(0,1fr);gap:8px}.bottom nav{grid-column:1;grid-row:1}.bottom .player{grid-column:2;grid-row:1}.bottom nav button{min-width:48px;padding:5px 4px}}
.badge{display:inline-flex;align-items:center;padding:1px 6px;border-radius:4px;font-size:10px;font-weight:700;letter-spacing:.3px;text-transform:uppercase;line-height:1.3;flex:none;vertical-align:middle;margin-right:6px}
.badge-spotify{background:#1ed76022;color:#1ed760;border:1px solid #1ed76044}
.badge-youtube{background:#ff000022;color:#ff5555;border:1px solid #ff000044}
.badge-library{background:#3b82f622;color:#60a5fa;border:1px solid #3b82f644}
.badge-subsonic{background:#f9731622;color:#fb923c;border:1px solid #f9731644}
.badge-radio{background:#06b6d422;color:#22d3ee;border:1px solid #06b6d444}
.badge-other{background:#ffffff18;color:#ccc;border:1px solid #ffffff28}
.search-controls{display:flex;flex-direction:column;gap:8px;margin-bottom:14px}
.search-filter-row{display:flex;align-items:center;gap:6px;overflow-x:auto;scrollbar-width:none}
.search-filter-row small{color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.5px;margin-right:4px;flex:none}
.search-online-status{display:flex;align-items:center;gap:8px;color:var(--muted);font-size:13px;padding:10px 0}
.search-online-status svg{width:16px;height:16px;animation:spin 1.5s linear infinite}
.search-count{font-size:13px;color:var(--muted);font-weight:400;margin-left:4px}
.item-menu-panel{position:absolute;bottom:76px;left:50%;transform:translateX(-50%);z-index:9;width:min(420px,calc(100% - 24px));max-height:80%;overflow-y:auto;background:#202e26;padding:16px;border-radius:14px;box-shadow:0 12px 36px #000c;border:1px solid #365040}
.item-menu-header{display:flex;align-items:center;gap:12px;margin-bottom:12px;padding-bottom:12px;border-bottom:1px solid #ffffff15}
.item-menu-header .cover{width:46px;min-width:46px;height:46px;border-radius:6px}
.item-menu-header .meta{flex:1;min-width:0}
.item-menu-header strong{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.item-menu-header small{display:block;color:var(--muted);font-size:12px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.item-menu-actions{display:flex;flex-direction:column;gap:6px}
.item-menu-btn{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:#ffffff0f;border-radius:8px;padding:12px 14px;min-height:48px;font-size:14px;font-weight:600}
.item-menu-btn:hover,.item-menu-btn:focus-visible{background:#ffffff22}
.item-menu-btn svg{width:22px;height:22px;color:var(--green);flex:none}
.item-menu-btn span{flex:1}
button[data-item-menu] svg{stroke-width:3.2}
@keyframes spin{100%{transform:rotate(360deg)}}
`;
  class MusicHomeCard extends HTMLElement {
    constructor(){super();this.attachShadow({mode:'open'});this._favorites=false;this._searchMode='library';this._searchCategory='all';this._searchSource='all';this._searchResults=null;this._searchLoadingOnline=false;this._activeSearchQuery='';this._searchError=null;this._recRows=new Map();this._view='home';this._type='playlist';this._grid=false;this._cache=new Map();this._items=[];this._seq=0;this._request=0;this._ready=false;this._offset=0;this._pending=false;this._searchTimer=null;this._activeMenuItem=null;}
    static getConfigElement(){return document.createElement('music-home-card-editor');}
    static getStubConfig(hass){const entity=Object.values(hass.states??{}).find(x=>x.entity_id.startsWith('media_player.')&&x.attributes.mass_player_type);return {entity:entity?.entity_id??'',name:'Musik i huset'};}
    setConfig(config){this._cancelScreenHold();this._autoplaySession=(this._autoplaySession??0)+1;clearTimeout(this._clockTimer);if(!config.entity?.startsWith('media_player.'))throw new Error('Vælg Music Assistants media_player for Stueetagen.');this._config={name:'Musik i huset',height:'calc(100dvh - 64px)',start_view:'home',spotify_app:false,ai_dj:false,recommendation_rows:8,show_header_volume:true,show_header_refresh:true,show_header_logo:true,show_header_name:true,header_clock:false,header_clock_size:18,header_clock_position:'inline',...config};if(!this._config.ai_dj)this._searchMode='library';this._view=this._config.start_view;this._entry=this._config.config_entry_id??null;this._entryPromise=null;this._seq++;this._request++;this._cache.clear();this._ready=false;this._init();}
    set hass(hass){this._hass=hass;this._init();if(this._ready){this._player();this._header();this._updateVisualButtons();}}
    get hass(){return this._hass;}
    connectedCallback(){if(!this._visibilityListener)this._visibilityListener=()=>this._updateClock();document.addEventListener('visibilitychange',this._visibilityListener);if(this._ready&&this._hass){this._header();this._navigate(this._view);}else this._init();}
    disconnectedCallback(){this._cancelScreenHold();this._autoplaySession=(this._autoplaySession??0)+1;clearTimeout(this._clockTimer);document.removeEventListener('visibilitychange',this._visibilityListener);clearTimeout(this._searchTimer);this._seq++;this._request++;}
    getCardSize(){return 12;}
    _init(){if(!this.isConnected||!this._config||!this._hass||this._ready)return;this._ready=true;this._playerKey=null;this._headerKey=null;this.shadowRoot.innerHTML=`<style>${CSS}</style><section class="shell"><header><div class="avatar">♪</div><h1></h1><div class="header-entities"></div><time class="header-clock" hidden></time><div class="header-volume" role="group" aria-label="Volumen"><button class="icon" data-volume-step="-5" aria-label="Skru ned">${icon('minus')}</button><span class="header-volume-value" aria-live="polite"></span><button class="icon" data-volume-step="5" aria-label="Skru op">${icon('plus')}</button></div><a class="app-link" href="app://com.spotify.music">Åbn Spotify-app</a><button class="icon" data-action="refresh" aria-label="Opdater bibliotek">${icon('refresh')}</button></header><main class="content"></main><section class="screensaver-panel" role="dialog" aria-label="Vælg visualisering" hidden></section><section class="item-menu-panel" role="dialog" aria-label="Musikvalg" hidden></section><div class="toast" role="status" aria-live="polite"></div><footer class="bottom"><div class="player"></div><nav></nav><section class="autoplay-panel" role="region" aria-label="Afspilningsvalg" hidden></section><div class="volume" hidden><span>Volumen</span><input type="range" min="0" max="100" step="1" aria-label="Volumen"><span class="volume-value"></span></div></footer></section>`;this.shadowRoot.querySelector('.shell').style.setProperty('--music-height',this._config.height);this.shadowRoot.querySelector('.app-link').hidden=!this._config.spotify_app;if(!this._bound){this._bound=true;this._bindScreenGestures();this.shadowRoot.addEventListener('click',e=>this._click(e));this.shadowRoot.addEventListener('input',e=>this._input(e));this.shadowRoot.addEventListener('change',e=>this._change(e));this.shadowRoot.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('[data-search]')){clearTimeout(this._searchTimer);e.target.blur();this._search(e.target.value);}});this.shadowRoot.addEventListener('search',e=>{if(e.target.matches('[data-search]')){clearTimeout(this._searchTimer);e.target.blur();this._search(e.target.value);}});this.shadowRoot.addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.remove();},true);}this._player();this._header();this._navigate(this._view);}
    _headerItems(){const configured=this._config.header_entities??Array.from({length:4},(_,i)=>({entity:this._config[`header_entity_${i+1}`],action_entity:this._config[`header_action_${i+1}`]}));return (Array.isArray(configured)?configured:[]).slice(0,4).map(x=>typeof x==='string'?{entity:x}:x).filter(x=>x&&typeof x.entity==='string'&&x.entity.includes('.'));}
    _header(){const c=this._config,root=this.shadowRoot;root.querySelector('.avatar').hidden=!c.show_header_logo;root.querySelector('h1').hidden=!c.show_header_name;root.querySelector('.header-volume').hidden=!c.show_header_volume;root.querySelector('[data-action="refresh"]').hidden=!c.show_header_refresh;const items=this._headerItems(),key=JSON.stringify(items.map(x=>[x,this._hass.states[x.entity]?.state,this._hass.states[x.entity]?.attributes]));if(key!==this._headerKey){this._headerKey=key;root.querySelector('.header-entities').innerHTML=items.map((x,i)=>{const e=this._hass.states[x.entity],a=e?.attributes??{},name=x.name??a.friendly_name??x.entity,state=e?this._hass.formatEntityState?.(e)??e.state:'Ikke tilgængelig',unit=a.unit_of_measurement??'',picture=url(a.entity_picture),label=state+(unit&&!String(state).includes(unit)?' '+unit:'');return `<button class="header-entity ${!e||['unknown','unavailable'].includes(e.state)?'unavailable':''}" data-header-entity="${i}" title="${esc(name+' · '+label)}" aria-label="${esc(name)}">${picture?`<img src="${esc(picture)}" alt="">`:`<ha-icon icon="${esc(x.icon??a.icon??(x.entity.startsWith('person.')?'mdi:account':'mdi:flash'))}"></ha-icon>`}<span>${x.show_name?`<small>${esc(name)}</small>`:''}${x.show_state===false?'':esc(label)}</span></button>`;}).join('');}root.querySelector('.header-entities').hidden=!items.length;root.querySelector('header').hidden=!items.length&&!c.header_clock&&!c.show_header_logo&&!c.show_header_name&&!c.show_header_volume&&!c.show_header_refresh&&!c.spotify_app;this._updateClock();}
    _updateClock(){clearTimeout(this._clockTimer);const clock=this.shadowRoot.querySelector('.header-clock');if(!clock)return;const size=Number(this._config.header_clock_size);clock.style.setProperty('--music-clock-size',`${Number.isFinite(size)&&size>0?Math.max(12,Math.min(64,size)):18}px`);clock.dataset.position=['left','right'].includes(this._config.header_clock_position)?this._config.header_clock_position:'inline';clock.hidden=!this._config.header_clock;if(clock.hidden||!this.isConnected)return;const now=new Date();clock.textContent=now.toLocaleTimeString(this._hass?.locale?.language??'da-DK',{hour:'2-digit',minute:'2-digit',hour12:this._hass?.locale?.time_format==='12'?true:this._hass?.locale?.time_format==='24'?false:undefined});clock.dateTime=now.toISOString();if(!document.hidden)this._clockTimer=setTimeout(()=>this._updateClock(),60000-Date.now()%60000+20);}
    async _headerAction(index){const item=this._headerItems()[index];if(!item)return;const entity=item.action_entity||item.entity,domain=entity.split('.')[0],service={script:'turn_on',scene:'turn_on',button:'press',input_button:'press',switch:'toggle',input_boolean:'toggle',light:'toggle',fan:'toggle',automation:'trigger'}[domain];if(service)await this._hass.callService(domain,service,{entity_id:entity});else this.dispatchEvent(new CustomEvent('hass-more-info',{detail:{entityId:entity},bubbles:true,composed:true}));}
    async _configEntry(){if(this._entry)return this._entry;const entity=this._config.entity;if(!this._entryPromise)this._entryPromise=this._hass.callWS({type:'config/entity_registry/get',entity_id:this._config.entity}).then(x=>{if(entity!==this._config.entity)throw Error('Afspiller ændret');if(x.platform!=='music_assistant'||!x.config_entry_id)throw Error('Vælg MA-versionen af højttaleren, ikke den almindelige Sonos-entitet.');return this._entry=x.config_entry_id;}).catch(e=>{this._entryPromise=null;throw e;});return this._entryPromise;}
    async _service(service,data={},response=false){const msg={type:'call_service',domain:'music_assistant',service,service_data:data};if(response)msg.return_response=true;const result=await this._hass.callWS(msg);if(!response)return result;return result?.response??result?.service_response??result;}
    async _library(type,extra={}){const entry=await this._configEntry();const key=JSON.stringify([entry,type,extra]);const cached=this._cache.get(key);if(cached&&Date.now()-cached.at<60000)return cached.items;const r=await this._service('get_library',{config_entry_id:entry,media_type:type,limit:20,...extra},true);if(!Array.isArray(r?.items))throw Error('MA returnerede ikke et bibliotek. Kontrollér at HA har Music Assistant → Get library.');const items=r.items.map(itemOf).filter(x=>x.uri);this._cache.set(key,{at:Date.now(),items});return items;}

    _hasBridge(name){return !!this._hass?.services?.rest_command?.[name];}
    async _bridge(name,data={}){const cacheable=!name.startsWith('music_home_ai_')&&!name.startsWith('music_home_queue_'),key=JSON.stringify(['bridge',name,data]),cached=this._cache.get(key);if(cacheable&&cached&&Date.now()-cached.at<60000)return cached.items;let r;try{r=await this._hass.callWS({type:'call_service',domain:'rest_command',service:name,service_data:data,return_response:true});}catch(e){if(e?.code==='service_not_found'||/service.*not found|action.*not found/i.test(e?.message??''))throw Error('HA mangler handlingen rest_command.'+name+'. Kontrollér at bridge-filen er indlæst.');throw e;}const response=r.response??{};let content=response.content;if(typeof content==='string'){try{content=JSON.parse(content);}catch{throw Error('Forbindelsen svarede ikke med musikdata. Kontrollér HA-opsætningen.');}}if(response.status<200||response.status>=300||!response.status||content?.error||content?.error_code)throw Error(response.status===401||response.status===403?'Adgang afvist. Kontrollér tokenet i HA secrets.':String(content?.error??content?.details??'Musikforbindelsen svarede med en fejl.'));if(cacheable)this._cache.set(key,{at:Date.now(),items:content});return content;}
    async _openQueue(offset=null){
      const entity=this._config.entity,seq=++this._seq;this._request++;clearTimeout(this._searchTimer);this._detail=null;this._detailChildren=null;
      this._closeMenu();this._autoplaySession=(this._autoplaySession??0)+1;this.shadowRoot.querySelector('.autoplay-panel').hidden=true;this.shadowRoot.querySelector('.volume').hidden=true;
      const main=this.shadowRoot.querySelector('main');main.scrollTop=0;this.shadowRoot.querySelector('h1').textContent='Afspilningskø';
      const head=`<div class="section-head"><button class="icon" data-action="back" aria-label="Tilbage">${icon('back')}</button><h2>Afspilningskø</h2><button class="icon" data-action="queue" aria-label="Opdater kø">${icon('refresh')}</button></div>`;
      main.innerHTML=head+'<p class="notice">Henter den aktuelle kø…</p>';
      try{
        const q=await this._queueFor(entity);if(seq!==this._seq||entity!==this._config.entity||!this.isConnected)return;
        const start=offset===null?Math.floor(Math.max(0,q.current_index??0)/50)*50:Math.max(0,offset);
        const items=await this._bridge('music_home_queue_items',{queue_id:q.queue_id,offset:start,limit:50});
        if(seq!==this._seq||entity!==this._config.entity||!this.isConnected)return;
        if(!Array.isArray(items))throw Error('MA returnerede ikke køens numre.');
        main.innerHTML=head+`<p class="notice">${esc(q.display_name??q.name??this._hass.states[entity]?.attributes.friendly_name??'')} · ${Number(q.items)||0} numre. Den aktuelle rækkefølge i MA.</p><div class="rows">${items.map((x,i)=>{const current=x.queue_item_id===q.current_item?.queue_item_id||start+i===q.current_index,m=itemOf(x.media_item??{});m.name=x.name??m.name;return `<div class="row ${current?'queue-current':''}" ${current?'aria-current="true"':''}><span class="queue-number">${start+i+1}</span>${this._cover(m)}<div class="meta"><strong>${esc(m.name)}</strong><small>${current?'Aktuelt nummer · ':''}${esc(m.artists)}</small></div></div>`;}).join('')}</div>${!items.length?'<p class="empty">Køen er tom.</p>':''}<div class="actions">${start>0?`<button class="secondary" data-queue-page="${Math.max(0,start-50)}">Forrige 50</button>`:''}${start+items.length<Number(q.items)?`<button class="secondary" data-queue-page="${start+50}">Næste 50</button>`:''}</div>`;
      }catch(e){if(seq===this._seq&&entity===this._config.entity&&this.isConnected)main.innerHTML=head+`<p class="notice error">${esc(e.message??e)}</p>`;}
    }
    async _queueFor(entity){const r=await this._service('get_queue',{entity_id:entity},true),q=r?.[entity];if(!q?.queue_id)throw Error('MA kunne ikke finde en aktiv kø for denne afspiller.');const full=await this._bridge('music_home_queue_state',{queue_id:q.queue_id});if(full?.queue_id!==q.queue_id)throw Error('MA-forbindelsen peger ikke på denne afspillers kø.');return full;}
    _modeButtons(){const state=this._hass?.states[this._config.entity],a=state?.attributes??{},ready=!!state&&!['unknown','unavailable'].includes(state.state);return `${(typeof a.shuffle==='boolean'||(Number(a.supported_features)&32768))?`<button class="icon shuffle" data-action="shuffle" aria-label="Tilfældig rækkefølge" title="Tilfældig rækkefølge" aria-pressed="${a.shuffle===true}" ${ready&&this._shufflePending!==this._config.entity?'':'disabled'}>${icon('shuffle')}<span>Tilfældig rækkefølge</span></button>`:''}${(['off','all','one'].includes(a.repeat)||(Number(a.supported_features)&262144))?`<button class="icon repeat" data-action="repeat" aria-label="Gentag hele køen" title="${a.repeat==='all'?'Gentag hele køen: til — tryk for at slå fra':a.repeat==='one'?'Gentager ét nummer — tryk for at gentage hele køen':'Gentag hele køen: fra — tryk for at slå til'}" aria-pressed="${a.repeat==='all'}" ${ready&&this._repeatPending!==this._config.entity?'':'disabled'}>${icon('repeat')}${a.repeat==='one'?'<small>1</small>':''}<span>Gentag hele køen</span></button>`:''}`;}
    _syncModes(){const el=this.shadowRoot.querySelector('.mode-toggles');if(el){const html=this._modeButtons();if(el.innerHTML!==html)el.innerHTML=html;}}
    async _openAutoplay(){this._closeMenu();const panel=this.shadowRoot.querySelector('.autoplay-panel');panel.hidden=false;this.shadowRoot.querySelector('.volume').hidden=true;const session=this._autoplaySession=(this._autoplaySession??0)+1,entity=this._config.entity;
      const head='<div class="panel-head"><strong>Afspilningsvalg</strong><button class="icon" data-action="autoplay-close" aria-label="Luk musikvalg">×</button></div><div class="mode-toggles">'+this._modeButtons()+'</div><h3>Automatisk fortsættelse</h3>';
      panel.innerHTML=head+'<p>Henter indstillinger fra MA…</p>';
      try{
        const q=await this._queueFor(entity),config=await this._bridge('music_home_queue_config',{queue_id:q.queue_id});if(session!==this._autoplaySession||entity!==this._config.entity||!this.isConnected)return;
        const values=config?.values,entry=values?.autoplay_mode;if(!entry||typeof q.autoplay_enabled!=='boolean')throw Error('Denne MA-version tilbyder ikke de nødvendige Autoplay-indstillinger.');
        this._autoplayContext={entity,queue:q.queue_id,session};this._autoplayRepeat=['all','one'].includes(q.repeat_mode);const current=q.autoplay_enabled?(entry.value??entry.default_value??'auto'):'off';
        const labels={off:'Fra — stop ved slutningen',auto:'Automatisk',similar:'Lignende musik',library:'Uendeligt biblioteksmix',playlist:'Valgt playliste',global:'Følg MA’s standard'};
        const options=[{value:'off'},...(entry.options??[{value:'auto'},{value:'similar'},{value:'library'},{value:'playlist'}])];if(!options.some(x=>x.value===current))options.push({value:current});
        const playlists=values.autoplay_playlist?.options??[],selected=values.autoplay_playlist?.value??'';
        panel.innerHTML=head+`<p>Når køen slipper op, fortsætter MA med dit valg. Musikken starter ikke ved at gemme.</p><label>Fortsæt med<select data-autoplay-mode aria-label="Fortsæt med">${options.map(x=>`<option value="${esc(x.value)}" ${x.value===current?'selected':''} ${x.disabled?'disabled':''}>${esc(labels[x.value]??x.title??x.value)}</option>`).join('')}</select></label><label data-autoplay-playlist-row ${current==='playlist'?'':'hidden'}>Playliste<select data-autoplay-playlist aria-label="Autoplay-playliste"><option value="">Vælg en playliste</option>${playlists.map(x=>`<option value="${esc(x.value)}" ${x.value===selected?'selected':''}>${esc(x.title??x.value)}</option>`).join('')}</select></label><p>Automatisk finder lignende musik og bruger biblioteket som reserve. Biblioteksmix varierer musikken fra dit MA-bibliotek. Vælg en favoritliste under Playliste, hvis du vil holde dig til den.</p><label data-autoplay-repeat-row ${this._autoplayRepeat&&current!=='off'?'':'hidden'}><input type="checkbox" data-autoplay-repeat checked> Slå repeat fra, så køen kan fortsætte med ny musik</label><button class="primary" data-action="autoplay-save">Gem musikvalg</button><p data-autoplay-status role="status"></p>`;
      }catch(e){if(session===this._autoplaySession)panel.innerHTML=head+`<p class="error">${esc(e.message??e)}</p>`;}
    }
    async _saveAutoplay(){const ctx=this._autoplayContext,panel=this.shadowRoot.querySelector('.autoplay-panel'),button=panel.querySelector('[data-action="autoplay-save"]');if(!ctx||!button||button.disabled||ctx.entity!==this._config.entity)return;const mode=panel.querySelector('[data-autoplay-mode]').value,playlist=panel.querySelector('[data-autoplay-playlist]').value,status=panel.querySelector('[data-autoplay-status]');if(mode==='playlist'&&!playlist){status.textContent='Vælg en playliste først.';return;}
      button.disabled=true;status.textContent='Gemmer…';try{const q=await this._queueFor(ctx.entity);if(ctx.session!==this._autoplaySession||ctx.entity!==this._config.entity)return;if(q.queue_id!==ctx.queue)throw Error('Afspillerens kø er ændret. Luk menuen og åbn den igen.');
        if(mode!=='off'){const values={autoplay_mode:mode};if(mode==='playlist')values.autoplay_playlist=playlist;await this._bridge('music_home_queue_save',{queue_id:ctx.queue,values});}
        if(ctx.session!==this._autoplaySession||ctx.entity!==this._config.entity)return;
        if(mode!=='off'&&panel.querySelector('[data-autoplay-repeat]').checked&&['all','one'].includes(q.repeat_mode))await this._hass.callService('media_player','repeat_set',{entity_id:ctx.entity,repeat:'off'});
        await this._bridge('music_home_queue_autoplay',{queue_id:ctx.queue,enabled:mode!=='off'});
        if(ctx.session!==this._autoplaySession)return;await this._openAutoplay();const result=this.shadowRoot.querySelector('[data-autoplay-status]');if(result)result.textContent='Gemt og genlæst fra MA.';
      }catch(e){if(ctx.session===this._autoplaySession)status.textContent=String(e.message??e);}finally{button.disabled=false;}
    }
    async _aiSearch(prompt,seq,request,dest){if(!this._hasBridge('music_home_ai_suggest')||!this._hasBridge('music_home_ai_job'))throw Error('AI DJ-forbindelsen mangler. Installér music_home_bridge.yaml i HA; tokenet skal ikke indsættes i kortet.');const start=await this._bridge('music_home_ai_suggest',{prompt,count:12});if(!/^[A-Za-z0-9_-]{1,100}$/.test(start?.id??''))throw Error('AI DJ returnerede ikke et søge-id.');const end=Date.now()+180000;while(Date.now()<end){if(seq!==this._seq||request!==this._request||!this.isConnected)return [];const job=await this._bridge('music_home_ai_job',{job_id:start.id});if(seq!==this._seq||request!==this._request||!this.isConnected)return [];if(job.state==='ready')return job.tracks??[];if(job.state==='error')throw Error(job.error??'AI DJ kunne ikke finde forslag.');dest.textContent=job.progress??'AI DJ finder musik…';await new Promise(r=>setTimeout(r,1500));}throw Error('AI DJ bruger længere tid end forventet. Prøv igen senere.');}
    async _allFavorites(seq,request){const types=Object.keys(LABELS);const results=await Promise.allSettled(types.map(type=>this._library(type,{favorite:true,limit:40})));if(seq!==this._seq||request!==this._request||!this.isConnected)return;this._items=[];const main=this.shadowRoot.querySelector('main');main.innerHTML=`<div class="pills"><button class="pill active" data-type="all">Alle favoritter</button>${types.map(type=>`<button class="pill" data-type="${type}">${LABELS[type]}</button>`).join('')}</div>`+results.map((r,i)=>r.status==='fulfilled'?this._rail(LABELS[types[i]],r.value,types[i]):'').join('');if(!this._items.length)main.innerHTML+='<p class="empty">Ingen favoritter kunne hentes. Markér dem som favoritter i MA.</p>';if(results.some(r=>r.status==='rejected'))this._message('Nogle favoritter kunne ikke hentes. Prøv Opdater.');}
    _recommendationRail(key,title,items){this._recRows.set(key,{title,items});return `<section><div class="section-head"><h2>${esc(title)}</h2><button data-rec="${esc(key)}">Se alle</button></div><div class="rail">${items.slice(0,20).map(x=>this._tile(x)).join('')}</div></section>`;}
    _showRecommendations(key){const row=this._recRows.get(key);if(!row)return;this._seq++;this._request++;this._items=[];this._detail=null;this._detailChildren=null;this.shadowRoot.querySelector('h1').textContent=row.title;this.shadowRoot.querySelector('main').innerHTML=`<button class="icon" data-action="back" aria-label="Tilbage">${icon('back')}</button><div class="grid">${row.items.map(x=>this._tile(x)).join('')}</div>`;this.shadowRoot.querySelector('main').scrollTop=0;}
    async _loadRecommendations(seq){const dest=this.shadowRoot.querySelector('.recommendations');if(!dest||!this._hasBridge('music_home_recommendations'))return;const current=()=>seq===this._seq&&this.isConnected;try{const [rows,recent]=await Promise.allSettled([this._bridge('music_home_recommendations'),this._bridge('music_home_recent')]);if(!current())return;if(recent.status==='fulfilled'&&Array.isArray(recent.value)){const items=recent.value.map(itemOf).filter(x=>x.uri).slice(0,40);if(items.length)dest.insertAdjacentHTML('beforeend',this._recommendationRail('recent','Senest spillet',items));}if(rows.status!=='fulfilled'||!Array.isArray(rows.value))throw Error('Anbefalinger kunne ikke hentes fra MA.');const folders=rows.value.filter(x=>x.enabled_by_default!==false).slice(0,Math.max(1,Math.min(16,Number(this._config.recommendation_rows)||8)));let index=0;const worker=async()=>{while(index<folders.length&&current()){const i=index++,folder=folders[i];try{const result=await this._bridge('music_home_recommendation_items',{provider:folder.provider,item_id:folder.item_id});if(!current())return;const items=(Array.isArray(result)?result:[]).filter(x=>x.media_type!=='folder'&&x.available!==false).map(itemOf).filter(x=>x.uri).slice(0,120);if(items.length)dest.insertAdjacentHTML('beforeend',this._recommendationRail('rec-'+i,folder.name??'Forslag fra MA',items));}catch{if(current())this._message('Nogle MA-anbefalinger kunne ikke hentes.');}}};await Promise.all([worker(),worker()]);}catch{if(current())this._message('MA-anbefalingerne kunne ikke hentes. Biblioteket kan stadig bruges.');}}
    _favoritesRail(groups){const seen=new Set(),items=[];for(let i=0;i<20;i++)for(const group of groups){const item=group?.[i];if(item&&!seen.has(item.uri)){seen.add(item.uri);items.push(item);}}return `<section class="favorite-section"><div class="section-head"><h2>Dine favoritter</h2><button data-favorites>Vis alle</button></div>${items.length?`<div class="rail">${items.slice(0,20).map(x=>this._tile(x)).join('')}</div>`:'<p class="notice">Markér musik som favorit i Music Assistant, så vises den her.</p>'}</section>`;}
    async _stepVolume(delta){const entity=this._config.entity,state=this._hass.states[entity],level=state?.attributes.volume_level;if(!state||['unknown','unavailable'].includes(state.state)||typeof level!=='number'){this._message('Afspilleren har ikke en tilgængelig volumen.');return;}const recent=this._volumeTarget?.entity===entity&&Date.now()-this._volumeTarget.at<3000;const target=Math.max(0,Math.min(1,Math.round(((recent?this._volumeTarget.level:level)+delta/100)*100)/100));const intent={entity,level:target,at:Date.now()};this._volumeTarget=intent;this.shadowRoot.querySelector('.header-volume-value').textContent=Math.round(target*100)+' %';this._volumeChain=(this._volumeChain??Promise.resolve()).then(()=>this._hass.callService('media_player','volume_set',{entity_id:entity,volume_level:target})).catch(error=>{if(this._volumeTarget===intent){this._volumeTarget=null;this._player();}this._message(error.message??String(error));});await this._volumeChain;}
    _cover(x){const src=url(x.image);return `<div class="cover ${x.type==='artist'?'artist':''}"><span>${esc(x.name?.slice(0,1)||'♪')}</span>${src?`<img loading="lazy" decoding="async" src="${esc(src)}" alt="">`:''}</div>`;}
    _register(x){this._items.push(x);return this._items.length-1;}
    _tile(x,showBadge=false){const p=providerOf(x);return `<button class="tile" data-item="${this._register(x)}">${this._cover(x)}<strong>${esc(x.name)}</strong><small>${showBadge?`<span class="badge badge-${p.id}">${esc(p.name)}</span>`:''}${esc(x.artists||(showBadge?SEARCH_LABELS[x.type]:LABELS[x.type])||'Musik')}</small></button>`;}
    _row(x,showBadge=false){const idx=this._register(x),p=providerOf(x);return `<div class="row"><button class="row-open" data-item="${idx}">${this._cover(x)}<div class="meta"><strong>${esc(x.name)}</strong><small>${showBadge?`<span class="badge badge-${p.id}">${esc(p.name)}</span>`:''}${esc(x.artists||(showBadge?SEARCH_LABELS[x.type]:LABELS[x.type])||'Musik')}</small></div></button>${x.playable?`<button class="icon" data-item-menu="${idx}" aria-label="Valg for ${esc(x.name)}" title="Valg for ${esc(x.name)}">${icon('more')}</button>`:''}</div>`;}
    _rail(title,items,type){if(!items.length)return '';return `<section><div class="section-head"><h2>${esc(title)}</h2><button data-library="${type}">Vis alle</button></div><div class="rail">${items.map(x=>this._tile(x)).join('')}</div></section>`;}
    _quizLink(){const raw=this._config.music_quiz_url;if(!raw)return '';let href;try{const u=new URL(raw);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)return '';href=u.href;}catch{return '';}return `<a class="icon screensaver-trigger" style="text-decoration:none;color:inherit;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0" href="${esc(href)}" aria-label="Åbn Musikquiz" title="Åbn MA Musikquiz — opret spil og vis QR-kode">${icon('quiz')}</a>`;}
    _nav(){this.shadowRoot.querySelector('nav').innerHTML=[['home','Hjem'],['search','Søg'],['library','Bibliotek']].map(([key,name])=>`<button data-nav="${key}" class="${this._view===key?'active':''}" aria-current="${this._view===key?'page':'false'}">${icon(key)}${name}</button>`).join('');}
    async _navigate(view){this._cancelScreenHold();this._closeScreenMenu(false);this._closeMenu();this._seq++;this._request++;clearTimeout(this._searchTimer);this._view=view;this._recRows.clear();this._items=[];this._detail=null;this._detailChildren=null;this._offset=0;this._nav();this._message('');this.shadowRoot.querySelector('h1').textContent=view==='home'?this._config.name:view==='search'?'Søg':'Dit bibliotek';const main=this.shadowRoot.querySelector('main');main.scrollTop=0;const seq=this._seq;if(view==='search'){this._searchResults=null;this._searchLoadingOnline=false;main.innerHTML=`${this._config.ai_dj?`<div class="pills"><button class="pill ${this._searchMode==='library'?'active':''}" data-search-mode="library">Søg musik</button><button class="pill ${this._searchMode==='ai'?'active':''}" data-search-mode="ai">AI DJ</button></div>`:''}<div class="searchbox">${icon('search')}<input data-search type="search" placeholder="Hvad vil du lytte til?" autocomplete="off" aria-label="Søg musik">${this._searchMode==='ai'?'':'<button type="button" class="search-submit" data-action="search-submit" aria-label="Søg nu">Søg</button>'}</div>${this._searchMode==='ai'?'<p class="ai-help">Beskriv stemningen, stilen eller anledningen. AI DJ finder forslag og matcher dem med numre i MA. Musikken starter først, når du vælger et nummer.</p><button class="primary ai-submit" data-action="ai-search">Find med AI DJ</button>':''}<div class="search-controls" hidden><div class="search-filter-row"><small>Kategori</small><button class="pill ${this._searchCategory==='all'?'active':''}" data-search-cat="all">Alle</button><button class="pill ${this._searchCategory==='playlists'?'active':''}" data-search-cat="playlists">Playlister</button><button class="pill ${this._searchCategory==='tracks'?'active':''}" data-search-cat="tracks">Sange</button><button class="pill ${this._searchCategory==='albums'?'active':''}" data-search-cat="albums">Album</button><button class="pill ${this._searchCategory==='artists'?'active':''}" data-search-cat="artists">Kunstnere</button></div><div class="search-filter-row"><small>Kilde</small><button class="pill ${this._searchSource==='all'?'active':''}" data-search-source="all">Alle kilder</button><button class="pill ${this._searchSource==='spotify'?'active':''}" data-search-source="spotify">Spotify</button><button class="pill ${this._searchSource==='youtube'?'active':''}" data-search-source="youtube">YouTube</button><button class="pill ${this._searchSource==='library'?'active':''}" data-search-source="library">Bibliotek</button></div></div><div class="search-results"><p class="notice">Søg efter sange, album, kunstnere eller playlister.</p><div class="pills">${Object.entries(SEARCH_LABELS).filter(([k])=>k!=='track').map(([k,n])=>`<button class="pill" data-library="${k}">${n}</button>`).join('')}</div></div>`;return;}main.innerHTML='<div class="notice">Henter dit musikbibliotek…</div><div class="skeleton"></div>';try{if(view==='library'){await this._loadLibrary(false,seq);return;}const results=await Promise.allSettled([this._library('playlist',{favorite:true}),this._library('playlist'),this._library('album'),this._library('track',{favorite:true}),this._library('radio',{favorite:true}),this._library('playlist',{order_by:'timestamp_added_desc'}),this._library('album',{order_by:'timestamp_added_desc'}),this._library('artist',{favorite:true}),this._library('track',{favorite:true,order_by:'random'}),this._library('album',{favorite:true})]);if(seq!==this._seq||!this.isConnected)return;const data=results.map(r=>r.status==='fulfilled'?r.value:[]);if(results.every(r=>r.status==='rejected'))throw results[0].reason;this._items=[];const quick=(data[0].length?data[0]:data[1]).slice(0,8);main.innerHTML=`<div class="home-filters"><div class="pills"><button class="pill active" data-nav="home">Alle</button><button class="pill" data-favorites title="Filtrer biblioteket til dine favoritter">${icon('filter')}Favoritter</button><button class="pill" data-library="playlist">Playlister</button><button class="pill" data-library="album">Album</button><button class="pill" data-library="radio">Radio</button></div>${(this._config.screensaver_entity||this._config.display_script)?`<button class="icon screensaver-trigger" data-action="screensaver" aria-label="Åbn musikvisualisering" aria-haspopup="dialog" title="Tryk: åbn visualisering. Hold eller højreklik: vælg visualisering">${icon('screen')}</button>`:''}${this._quizLink()}${this._config.twinkly_entity?`<button class="icon screensaver-trigger" data-action="twinkly" aria-label="Twinkly tænd/sluk" aria-haspopup="dialog" title="Tryk: tænd/sluk Twinkly. Hold: vælg lysmønster">${icon('lights')}</button>`:''}</div>${quick.length?`<div class="shortcuts">${quick.map(x=>`<button class="shortcut" data-item="${this._register(x)}">${this._cover(x)}<span>${esc(x.name)}</span></button>`).join('')}</div>`:''}${this._favoritesRail([data[0],data[9],data[7],data[3],data[4]])}${this._rail('Dine playlister',data[1],'playlist')}${this._rail('Album i biblioteket',data[2],'album')}${this._rail('Sange, du synes godt om',data[3],'track')}${this._rail('Dine stationer',data[4],'radio')}${this._rail('Senest tilføjede playlister',data[5],'playlist')}${this._rail('Senest tilføjede album',data[6],'album')}${this._rail('Dine favoritkunstnere',data[7],'artist')}${this._rail('Genopdag dine favoritnumre',data[8],'track')}<div class="recommendations"></div>${!data.some(a=>a.length)?'<p class="empty">Dit MA-bibliotek er tomt. Tilføj playlister og favoritter i Music Assistant, eller find musik under Søg.</p>':''}`;this._updateVisualButtons();this._loadRecommendations(seq);if(results.some(r=>r.status==='rejected'))this._message('Nogle sektioner kunne ikke hentes. Tryk Opdater for at prøve igen.');}catch(e){if(seq===this._seq)main.innerHTML=`<p class="notice error">${esc(e.message??e)}</p><button class="secondary" data-action="refresh">Prøv igen</button>`;}}
    async _loadLibrary(append=false,seq=this._seq){const request=++this._request;if(this._favorites&&this._type==='all')return this._allFavorites(seq,request);const type=this._type,offset=append?this._offset:0;const items=await this._library(type,{limit:40,offset,...((type==='track'||this._favorites)?{favorite:true}:{})});if(seq!==this._seq||request!==this._request||!this.isConnected)return;if(!append)this._libraryItems=[];this._libraryItems=[...(this._libraryItems??[]),...items];this._offset=offset+items.length;this._hasMore=items.length===40;const main=this.shadowRoot.querySelector('main'),top=append?main.scrollTop:0;this._renderLibrary();main.scrollTop=top;}
    _renderLibrary(){this._items=[];this.shadowRoot.querySelector('main').innerHTML=`<div class="pills"><button class="pill ${this._favorites?'active':''}" data-action="favorites-toggle" aria-pressed="${this._favorites}">${icon('filter')}Favoritter</button>${this._favorites?'<button class="pill" data-type="all">Alle favoritter</button>':''}${Object.entries(LABELS).map(([type,name])=>`<button class="pill ${this._type===type?'active':''}" data-type="${type}">${name}</button>`).join('')}</div><div class="library-tools"><span>${LABELS[this._type]}${this._favorites?' · favoritter':''} · alfabetisk</span><button class="icon" data-action="layout" aria-label="${this._grid?'Vis liste':'Vis covers'}">${icon(this._grid?'list':'grid')}</button></div><div class="${this._grid?'grid':'rows'}">${(this._libraryItems??[]).map(x=>this._grid?this._tile(x):this._row(x)).join('')}</div>${!this._libraryItems?.length?'<p class="empty">Ingen elementer i denne del af MA-biblioteket endnu.</p>':''}${this._hasMore?'<button class="secondary more" data-action="more">Vis flere</button>':''}`;}
    _updateSearchPills(){
      const root=this.shadowRoot;
      for(const b of root.querySelectorAll('[data-search-cat]'))b.classList.toggle('active',b.dataset.searchCat===this._searchCategory);
      for(const b of root.querySelectorAll('[data-search-source]'))b.classList.toggle('active',b.dataset.searchSource===this._searchSource);
    }
    _mergeSearchResults(incoming){
      if(!this._searchResults)this._searchResults={playlists:[],tracks:[],albums:[],artists:[],radio:[],podcasts:[],audiobooks:[]};
      for(const key of ['playlists','tracks','albums','artists','radio','podcasts','audiobooks']){
        const existing=this._searchResults[key]??[];
        const newItems=incoming[key]??[];
        const seen=new Set(existing.map(x=>x.uri));
        for(const item of newItems){
          if(item?.uri&&!seen.has(item.uri)){
            seen.add(item.uri);
            existing.push(item);
          }
        }
        this._searchResults[key]=existing;
      }
    }
    _hasAnyResults(){
      if(!this._searchResults)return false;
      return Object.values(this._searchResults).some(list=>Array.isArray(list)&&list.length>0);
    }
    _renderSearchResults(){
      const dest=this.shadowRoot.querySelector('.search-results');
      if(!dest||!this._searchResults)return;
      this._items=[];
      const filterBySource=list=>{
        if(this._searchSource==='all')return list;
        return list.filter(item=>{
          const p=providerOf(item).id;
          if(this._searchSource==='library')return p==='library'||p==='subsonic';
          return p===this._searchSource;
        });
      };
      const cat=this._searchCategory;
      const getList=key=>sortByProvider(filterBySource(this._searchResults[key]??[]));
      const onlineStatusHtml=this._searchLoadingOnline?`<div class="search-online-status">${icon('refresh')}<span>Søger online kilder (Spotify, YouTube)…</span></div>`:'';

      if(this._searchError&&!this._hasAnyResults()){
        dest.innerHTML=`<div class="notice error"><p><strong>Søgningen fejlede:</strong> ${esc(this._searchError)}</p><button class="secondary" data-action="search-retry">${icon('refresh')} Prøv igen</button></div>`;
        return;
      }

      const errorNoticeHtml=this._searchError?`<div class="notice error" style="margin-bottom:12px;padding:8px 12px;background:#ff444422;border-radius:8px">Online kilder svarede ikke (${esc(this._searchError)}). Viser biblioteksresultater. <button class="secondary" data-action="search-retry" style="margin-left:8px;padding:4px 10px;font-size:12px">Prøv igen</button></div>`:'';

      if(cat!=='all'){
        const typeMap={playlists:'playlist',tracks:'track',albums:'album',artists:'artist'};
        const type=typeMap[cat]??'track';
        const list=getList(cat);
        const title=SEARCH_LABELS[type]??'Resultater';
        if(!list.length){
          if(this._searchLoadingOnline){
            dest.innerHTML=`<div class="search-online-status" style="padding:28px 0;justify-content:center">${icon('refresh')}<span>Søger efter ${title.toLowerCase()}…</span></div>`;
            return;
          }
          dest.innerHTML=errorNoticeHtml+`<div class="empty"><p>Ingen ${title.toLowerCase()} fundet${this._searchSource!=='all'?` for ${this._searchSource}`:''}.</p><button class="secondary" data-action="search-retry">${icon('refresh')} Prøv igen</button></div>`;
          return;
        }
        dest.innerHTML=errorNoticeHtml+onlineStatusHtml+`<div class="section-head"><h2>${esc(title)} <span class="search-count">(${list.length})</span></h2></div><div class="${type==='track'?'rows':'grid'}">${list.map(x=>type==='track'?this._row(x,true):this._tile(x,true)).join('')}</div>`;
        return;
      }

      let sectionsHtml='';
      const order=[['playlists','playlist','rail',40],['tracks','track','rows',10],['albums','album','rail',40],['artists','artist','rail',40],['radio','radio','rail',40],['podcasts','podcast','rail',40],['audiobooks','audiobook','rail',40]];
      let totalCount=0;
      for(const [key,type,layout,maxInAll]of order){
        const list=getList(key);
        if(!list.length)continue;
        totalCount+=list.length;
        const title=SEARCH_LABELS[type]??LABELS[type]??type;
        const displayList=list.slice(0,maxInAll);
        const canExpand=['playlists','tracks','albums','artists'].includes(key)&&list.length>(type==='track'?8:4);
        sectionsHtml+=`<section><div class="section-head"><h2>${esc(title)} <span class="search-count">(${list.length})</span></h2>${canExpand?`<button data-search-cat="${key}">Vis alle (${list.length})</button>`:''}</div><div class="${layout}">${displayList.map(x=>type==='track'?this._row(x,true):this._tile(x,true)).join('')}</div></section>`;
      }
      if(!totalCount){
        if(this._searchLoadingOnline){
          dest.innerHTML=`<div class="search-online-status" style="padding:28px 0;justify-content:center">${icon('refresh')}<span>Søger efter &ldquo;${esc(this._activeSearchQuery)}&rdquo;${this._searchSource!=='all'?` i ${this._searchSource}`:''}…</span></div>`;
          return;
        }
        dest.innerHTML=errorNoticeHtml+`<div class="empty"><p>Ingen resultater${this._searchSource!=='all'?` for ${this._searchSource}`:''}. Prøv igen eller vælg Alle kilder${this._searchSource!=='library'?' (Spotify kan have svaret langsomt i baggrunden)':''}.</p><button class="secondary" data-action="search-retry">${icon('refresh')} Prøv igen</button></div>`;
        return;
      }
      dest.innerHTML=errorNoticeHtml+onlineStatusHtml+sectionsHtml;
    }
    async _search(query){
      query=query.trim();
      const dest=this.shadowRoot.querySelector('.search-results');
      const controls=this.shadowRoot.querySelector('.search-controls');
      if(!dest)return;
      if(!query){
        this._activeSearchQuery='';
        this._searchResults=null;
        this._searchError=null;
        this._searchLoadingOnline=false;
        if(controls)controls.hidden=true;
        dest.innerHTML=`<p class="notice">Søg efter sange, album, kunstnere eller playlister.</p><div class="pills">${Object.entries(SEARCH_LABELS).filter(([k])=>k!=='track').map(([k,n])=>`<button class="pill" data-library="${k}">${n}</button>`).join('')}</div>`;
        return;
      }
      if(this._searchMode==='ai'){
        if(query===this._activeSearchQuery&&this._searchLoadingOnline)return;
        this._activeSearchQuery=query;
        this._searchResults=null;
        this._searchError=null;
        this._searchLoadingOnline=true;
        const request=++this._request,seq=this._seq;
        dest.innerHTML='<p class="notice">AI DJ søger…</p>';
        try{
          const tracks=await this._aiSearch(query,seq,request,dest);
          if(seq!==this._seq||request!==this._request||!this.isConnected)return;
          this._searchResults={playlists:[],tracks:tracks.map(itemOf).filter(x=>x.uri),albums:[],artists:[],radio:[],podcasts:[],audiobooks:[]};
          this._renderSearchResults();
        }catch(e){
          if(seq===this._seq&&request===this._request){
            this._searchError=e.message??String(e);
            dest.innerHTML=`<p class="notice error">${esc(e.message??e)}</p>`;
          }
          return;
        }finally{
          if(seq===this._seq&&request===this._request)this._searchLoadingOnline=false;
        }
        return;
      }

      if(query===this._activeSearchQuery&&this._searchLoadingOnline)return;
      if(query===this._activeSearchQuery&&this._hasAnyResults()&&!this._searchError){
        if(controls)controls.hidden=false;
        this._updateSearchPills();
        return this._renderSearchResults();
      }
      if(controls)controls.hidden=false;
      this._updateSearchPills();

      this._activeSearchQuery=query;
      this._searchError=null;
      this._searchLoadingOnline=true;
      const request=++this._request,seq=this._seq;
      this._searchResults={playlists:[],tracks:[],albums:[],artists:[],radio:[],podcasts:[],audiobooks:[]};
      this._renderSearchResults();

      try{
        const entry=await this._configEntry();
        const localPromise=Promise.allSettled([
          this._service('get_library',{config_entry_id:entry,media_type:'playlist',search:query,limit:30},true),
          this._service('get_library',{config_entry_id:entry,media_type:'track',search:query,limit:20},true)
        ]);
        const globalPromise=this._service('search',{config_entry_id:entry,name:query,limit:24},true);

        localPromise.then(localRes=>{
          if(seq!==this._seq||request!==this._request||!this.isConnected)return;
          const [plRes,trRes]=localRes;
          const plItems=plRes.status==='fulfilled'&&Array.isArray(plRes.value?.items)?plRes.value.items.map(itemOf).filter(x=>x.uri):[];
          const trItems=trRes.status==='fulfilled'&&Array.isArray(trRes.value?.items)?trRes.value.items.map(itemOf).filter(x=>x.uri):[];
          if(plItems.length||trItems.length){
            this._mergeSearchResults({playlists:plItems,tracks:trItems});
            this._renderSearchResults();
          }
        });

        const globalRes=await globalPromise;
        if(seq!==this._seq||request!==this._request||!this.isConnected)return;
        const global=globalRes?.response??globalRes?.service_response??globalRes;
        const convert=list=>(Array.isArray(list)?list:[]).map(itemOf).filter(x=>x.uri);
        this._mergeSearchResults({
          playlists:convert(global?.playlists),
          tracks:convert(global?.tracks),
          albums:convert(global?.albums),
          artists:convert(global?.artists),
          radio:convert(global?.radio),
          podcasts:convert(global?.podcasts),
          audiobooks:convert(global?.audiobooks)
        });
      }catch(e){
        if(seq===this._seq&&request===this._request){
          this._searchError=e.message??String(e);
        }
      }finally{
        if(seq===this._seq&&request===this._request&&this.isConnected){
          this._searchLoadingOnline=false;
          this._renderSearchResults();
        }
      }
    }
    async _open(item){if(!item.uri)return;this._closeMenu();if(!item.browse){await this._playTrack(item,'replace');return;}this._seq++;this._request++;const seq=this._seq;this._detail=item;this._detailChildren=null;this._items=[item];this.shadowRoot.querySelector('h1').textContent=item.name;const main=this.shadowRoot.querySelector('main');main.scrollTop=0;main.innerHTML=`<button class="icon" data-action="back" aria-label="Tilbage">${icon('back')}</button><div class="hero">${this._cover(item)}<div><small>${esc(LABELS[item.type]||'Musik')}</small><h2>${esc(item.name)}</h2><small>${esc(item.artists)}</small></div></div><div class="actions"><button class="primary" data-play="0">${icon('play')}Spil</button><button class="secondary" data-add="0">Tilføj til kø</button><button class="secondary" data-next="0">Som næste</button></div><div class="detail-items"><p class="notice">Henter indhold…</p></div>`;try{const r=await this._hass.callWS({type:'media_player/browse_media',entity_id:this._config.entity,media_content_type:item.type,media_content_id:item.uri});if(seq!==this._seq||!this.isConnected)return;const children=(r.children??[]).map(itemOf).filter(x=>x.uri);this._detailChildren=children;this.shadowRoot.querySelector('.detail-items').innerHTML=children.length?`<div class="rows">${children.map(x=>this._row(x)).join('')}</div>`:'<p class="notice">Tryk Spil for at starte denne samling.</p>';}catch(e){if(seq===this._seq)this.shadowRoot.querySelector('.detail-items').innerHTML='<p class="notice">Indholdet kunne ikke vises. Du kan stadig afspille samlingen.</p>';}}
    async _playTrack(item,enqueue='replace'){
      const children=Array.isArray(this._detailChildren)?this._detailChildren:[];
      const childIndex=children.findIndex(x=>x.uri===item.uri);
      if(childIndex!==-1&&this._detail){
        const shuffle=this._hass?.states[this._config.entity]?.attributes?.shuffle===true;
        let queueTracks;
        if(shuffle){
          const remaining=children.filter((_,i)=>i!==childIndex);
          for(let i=remaining.length-1;i>0;i--){
            const j=Math.floor(Math.random()*(i+1));
            [remaining[i],remaining[j]]=[remaining[j],remaining[i]];
          }
          queueTracks=[children[childIndex],...remaining];
        }else{
          queueTracks=children.slice(childIndex);
        }
        const uris=queueTracks.map(x=>x.uri).filter(Boolean);
        if(uris.length)return this._play(item,enqueue,uris);
      }
      return this._play(item,enqueue);
    }
    async _play(item,enqueue,mediaId=item.uri,mediaType=item.type){if(this._pending)return;this._pending=true;try{await this._service('play_media',{entity_id:this._config.entity,media_id:mediaId,media_type:mediaType,enqueue});this._message(enqueue==='add'?`${item.name} er tilføjet til køen.`:enqueue==='next'?`${item.name} er valgt som næste.`:`Afspiller ${item.name} på ${this._hass.states[this._config.entity]?.attributes.friendly_name??"den valgte højttaler"}.`);}catch(e){this._message(`Kunne ikke afspille: ${e.message??e}`);}finally{this._pending=false;}}
    _message(text){const el=this.shadowRoot.querySelector('.toast');if(el)el.textContent=text;}
    _openMenu(item){
      if(!item)return;
      this._activeMenuItem=item;
      const panel=this.shadowRoot.querySelector('.item-menu-panel');
      if(!panel)return;
      const p=providerOf(item);
      const hasAlbum=!!(item.album?.uri&&item.album?.name);
      const hasArtist=!!(item.artist?.uri&&item.artist?.name);
      panel.innerHTML=`<div class="item-menu-header">${this._cover(item)}<div class="meta"><strong>${esc(item.name)}</strong><small><span class="badge badge-${p.id}">${esc(p.name)}</span> ${esc(item.artists||item.album?.name||'')}</small></div><button class="icon" data-action="menu-close" aria-label="Luk musikvalg">×</button></div><div class="item-menu-actions"><button class="item-menu-btn" data-menu-action="play">${icon('play')}<span>Afspil nu</span></button><button class="item-menu-btn" data-menu-action="next">${icon('next')}<span>Spil som næste</span></button><button class="item-menu-btn" data-menu-action="add">${icon('plus')}<span>Sidst i køen</span></button><button class="item-menu-btn" data-menu-action="radio">${icon('radio')}<span>Start sang-radio</span></button>${hasAlbum?`<button class="item-menu-btn" data-menu-action="album">${icon('library')}<span>Gå til album (${esc(item.album.name)})</span></button>`:''}${hasArtist?`<button class="item-menu-btn" data-menu-action="artist">${icon('home')}<span>Gå til kunstner (${esc(item.artist.name)})</span></button>`:''}</div>`;
      panel.hidden=false;
    }
    _closeMenu(){
      const panel=this.shadowRoot.querySelector('.item-menu-panel');
      if(panel)panel.hidden=true;
      this._activeMenuItem=null;
    }
    async _playRadio(item){
      if(!item?.uri)return;
      try{
        await this._service('play_media',{entity_id:this._config.entity,media_id:item.uri,media_type:item.type,radio_mode:true,enqueue:'play'});
        this._message(`Startede sang-radio baseret på ${item.name}.`);
      }catch(e){
        this._message(`Kunne ikke starte sang-radio: ${e.message??e}`);
      }
    }
    _player(){this._syncModes();const state=this._hass?.states[this._config.entity],a=state?.attributes??{},ready=!!state&&!['unknown','unavailable'].includes(state.state);const key=JSON.stringify([state?.state,a.media_title,a.media_artist,a.entity_picture,a.friendly_name,a.shuffle,a.repeat,a.supported_features,this._shufflePending,this._repeatPending]);if(key!==this._playerKey){this._playerKey=key;this.shadowRoot.querySelector('.player').innerHTML=`<button class="player-now" data-action="queue" aria-label="Vis afspilningskø" title="Vis afspilningskø">${this._cover({name:a.media_title??'♪',image:a.entity_picture})}<div class="player-meta"><strong>${esc(a.media_title||'Vælg noget musik')}</strong><small>${esc(a.media_artist||a.friendly_name||this._config.name)}</small></div></button><div class="player-controls"><button class="icon" data-control="media_previous_track" aria-label="Forrige nummer" ${ready?'':'disabled'}>${icon('previous')}</button><button class="icon play" data-control="media_play_pause" aria-label="${state?.state==='playing'?'Pause':'Afspil'}" ${ready?'':'disabled'}>${icon(state?.state==='playing'?'pause':'play')}</button><button class="icon" data-control="media_next_track" aria-label="Næste nummer" ${ready?'':'disabled'}>${icon('next')}</button><button class="icon" data-action="autoplay" aria-label="Afspilningsvalg" title="Shuffle, repeat og automatisk fortsættelse">${icon('settings')}</button><button class="icon" data-action="volume" aria-label="Vis volumen">${icon('volume')}</button></div>`;}const label=this.shadowRoot.querySelector('.header-volume-value');if(this._volumeTarget?.entity===this._config.entity&&Math.abs((a.volume_level??0)-this._volumeTarget.level)<.005)this._volumeTarget=null;const shown=this._volumeTarget?.entity===this._config.entity&&Date.now()-this._volumeTarget.at<3000?this._volumeTarget.level:a.volume_level??0;if(label)label.textContent=Math.round(shown*100)+' %';for(const button of this.shadowRoot.querySelectorAll('[data-volume-step]'))button.disabled=!ready||typeof a.volume_level!=='number';const slider=this.shadowRoot.querySelector('.volume input');if(slider&&this.shadowRoot.activeElement!==slider){slider.value=String(Math.round((a.volume_level??0)*100));this.shadowRoot.querySelector('.volume-value').textContent=slider.value+' %';}}
    async _click(e){
      if(!e.target.closest('.item-menu-panel')&&!e.target.closest('[data-item-menu]'))this._closeMenu();
      const b=e.target.closest('[data-queue-page],[data-header-entity],[data-volume-step],[data-action],[data-favorites],[data-rec],[data-search-mode],[data-search-cat],[data-search-source],[data-nav],[data-library],[data-type],[data-item],[data-add],[data-play],[data-next],[data-item-menu],[data-menu-action],[data-control]');
      if(!b)return;
      try{
        if(b.dataset.itemMenu!==undefined)return this._openMenu(this._items[Number(b.dataset.itemMenu)]);
        if(b.dataset.menuAction){
          const item=this._activeMenuItem,action=b.dataset.menuAction;
          this._closeMenu();
          if(!item)return;
          if(action==='play')return this._playTrack(item,'replace');
          if(action==='next')return this._play(item,'next');
          if(action==='add')return this._play(item,'add');
          if(action==='radio')return this._playRadio(item);
          if(action==='album'&&item.album)return this._open(item.album);
          if(action==='artist'&&item.artist)return this._open(item.artist);
          return;
        }
        if(b.dataset.queuePage!==undefined)return this._openQueue(Number(b.dataset.queuePage));
        if(b.dataset.headerEntity!==undefined)return await this._headerAction(Number(b.dataset.headerEntity));
        if(b.dataset.volumeStep!==undefined)return this._stepVolume(Number(b.dataset.volumeStep));
        if(b.dataset.searchMode){this._searchMode=b.dataset.searchMode;return this._navigate('search');}
        if(b.dataset.searchCat){this._searchCategory=b.dataset.searchCat;this._updateSearchPills();return this._renderSearchResults();}
        if(b.dataset.searchSource){this._searchSource=b.dataset.searchSource;this._updateSearchPills();return this._renderSearchResults();}
        if(b.dataset.favorites!==undefined){this._favorites=true;this._type='all';return this._navigate('library');}
        if(b.dataset.rec!==undefined)return this._showRecommendations(b.dataset.rec);
        if(b.dataset.nav)return this._navigate(b.dataset.nav);
        if(b.dataset.library){this._favorites=this._view==='library'&&this._favorites;this._type=b.dataset.library;return this._navigate('library');}
        if(b.dataset.type){this._type=b.dataset.type;this._offset=0;return await this._loadLibrary();}
        for(const [attr,mode]of [['add','add'],['next','next'],['play','replace']])if(b.dataset[attr]!==undefined)return this._play(this._items[Number(b.dataset[attr])],mode);
        if(b.dataset.item!==undefined)return this._open(this._items[Number(b.dataset.item)]);
        if(b.dataset.control){await this._hass.callService('media_player',b.dataset.control,{entity_id:this._config.entity});return;}
        switch(b.dataset.action){
          case 'menu-close':return this._closeMenu();
          case 'screensaver':case 'twinkly':if(this._screenSuppressClick){this._screenSuppressClick=false;return;}return b.dataset.action==='twinkly'?this._toggleTwinkly():this._config.display_script?this._displayNow('last'):this._startScreen();
          case 'display-now':return this._displayNow(b.dataset.view);
          case 'twinkly-effect':return this._selectTwinkly(b.dataset.effect);
          case 'screensaver-close':return this._closeScreenMenu();
          case 'screensaver-effect':return this._startScreen(b.dataset.effect);
          case 'queue':return this._openQueue();
          case 'autoplay':return this._openAutoplay();
          case 'autoplay-close':this._autoplaySession=(this._autoplaySession??0)+1;this.shadowRoot.querySelector('.autoplay-panel').hidden=true;break;
          case 'autoplay-save':return this._saveAutoplay();
          case 'repeat':{const entity=this._config.entity,state=this._hass.states[entity];if(this._repeatPending||!state||['unknown','unavailable'].includes(state.state))return;this._repeatPending=entity;this._player();try{await this._hass.callService('media_player','repeat_set',{entity_id:entity,repeat:state.attributes.repeat==='all'?'off':'all'});}finally{this._repeatPending=null;this._player();}break;}
          case 'shuffle':{const entity=this._config.entity,state=this._hass.states[entity];if(this._shufflePending||!state||['unknown','unavailable'].includes(state.state))return;this._shufflePending=entity;this._player();try{await this._hass.callService('media_player','shuffle_set',{entity_id:entity,shuffle:state.attributes.shuffle!==true});}finally{this._shufflePending=null;this._player();}break;}
          case 'search-submit':{const input=this.shadowRoot.querySelector('[data-search]');input?.blur();return this._search(input?.value??'');}
          case 'ai-search':return this._search(this.shadowRoot.querySelector('[data-search]').value);
          case 'search-retry':{const q=this.shadowRoot.querySelector('[data-search]')?.value??'';this._activeSearchQuery='';return this._search(q);}
          case 'favorites-toggle':this._favorites=!this._favorites;if(this._type==='all'&&!this._favorites)this._type='playlist';return this._loadLibrary();
          case 'refresh':this._cache.clear();return this._navigate(this._view);
          case 'back':return this._navigate(this._view);
          case 'layout':this._grid=!this._grid;this._renderLibrary();break;
          case 'more':b.disabled=true;try{await this._loadLibrary(true);}finally{b.disabled=false;}break;
          case 'volume':{this._autoplaySession=(this._autoplaySession??0)+1;this.shadowRoot.querySelector('.autoplay-panel').hidden=true;const volume=this.shadowRoot.querySelector('.volume');volume.hidden=!volume.hidden;break;}
        }
      }catch(error){this._message(error.message??String(error));}
    }
    _input(e){if(e.target.matches('[data-search]')){clearTimeout(this._searchTimer);if(!e.target.value.trim())this._search('');return;}if(e.target.matches('.volume input'))this.shadowRoot.querySelector('.volume-value').textContent=e.target.value+' %';}
    _cancelScreenHold(){clearTimeout(this._screenHoldTimer);this._screenHold=null;}
    _bindScreenGestures(){
      this.shadowRoot.addEventListener('pointerdown',e=>{
        if(!e.target.closest('[data-action="screensaver"],[data-action="twinkly"]')||e.button!==0)return;
        this._cancelScreenHold();this._screenSuppressClick=false;
        const kind=e.target.closest('[data-action]').dataset.action;
        this._screenHold={x:e.clientX,y:e.clientY,id:e.pointerId};
        this._screenHoldTimer=setTimeout(()=>{this._screenSuppressClick=true;this._openScreenMenu(kind);this._cancelScreenHold();},550);
      });
      this.shadowRoot.addEventListener('pointermove',e=>{const h=this._screenHold;if(h&&Math.hypot(e.clientX-h.x,e.clientY-h.y)>10){this._screenSuppressClick=true;this._cancelScreenHold();}});
      for(const name of ['pointerup','pointercancel','pointerleave'])this.shadowRoot.addEventListener(name,()=>this._cancelScreenHold());
      this.shadowRoot.addEventListener('contextmenu',e=>{if(e.target.closest('[data-action="screensaver"],[data-action="twinkly"]')){e.preventDefault();this._cancelScreenHold();this._screenSuppressClick=true;this._openScreenMenu(e.target.closest('[data-action]').dataset.action);}});
      this.shadowRoot.addEventListener('keydown',e=>{
        if(e.key==='Escape'){this._closeScreenMenu();this._closeMenu();return;}
        if(e.target.closest('[data-action="screensaver"],[data-action="twinkly"]')&&(e.key==='ArrowDown'||e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10'))){e.preventDefault();this._openScreenMenu(e.target.closest('[data-action]').dataset.action);}
      });
    }
    _screenState(id,domain){
      if(!id?.startsWith(domain+'.'))throw Error('Vælg screensaverens '+(domain==='switch'?'Aktiv-switch':'Visualisering-select')+' i kortets indstillinger.');
      const state=this._hass.states[id];
      if(!state||['unavailable','unknown'].includes(state.state))throw Error('Music Screensaver er ikke tilgængelig på den valgte enhed.');
      return state;
    }
    async _startScreen(effect){
      if(this._screenPending)return;
      this._screenPending=true;
      const active=this._config.screensaver_entity,selector=this._config.screensaver_effect_entity;
      try{
        if(this._config.display_script)this._scriptState(this._config.display_script);else this._screenState(active,'switch');
        if(effect!==undefined){
          const state=this._screenState(selector,'select');
          const opts=Array.isArray(state.attributes.options)?state.attributes.options:[];
          if(!opts.includes(effect))throw Error('HA tilbyder ikke denne visualisering endnu. Opdater Music Screensaver, genstart Kiosk Satellite, og åbn valget igen.');
          await this._hass.callService('select','select_option',{entity_id:selector,option:effect});
        }
        if(this._config.display_script)await this._callDisplay('music');else await this._hass.callService('switch','turn_on',{entity_id:active});
        this._closeScreenMenu(false);this._message('Musikvisualisering aktiveret.');
      }catch(error){this._message(error.message??String(error));}
      finally{this._screenPending=false;}
    }
    _openScreenMenu(kind='screensaver'){
      this._visualMenuKind=kind;if(kind==='twinkly')return this._openTwinklyMenu();
      const panel=this.shadowRoot.querySelector('.screensaver-panel');if(!panel)return;
      const names={
        hybrid_vinyl:'Vinyl + sangtekst',
        hybrid_ferrofluid:'Ferrofluid + sangtekst',
        vinyl:'Vinyl',
        ferrofluid:'Ferrofluid',
        cotodama:'Sangtekst',
        bloom:'Bloom (Blomst)',
        silk:'Silk (Silke)',
        chrome:'Chrome',
        aurora:'Aurora (Nordlys)',
        coral:'Coral (Koral)',
        sand_table:'Kinetisk sandbord',
        prism_party:'Prism Party'
      };
      const formatOption=key=>names[key]??String(key).replace(/[_-]/g,' ').replace(/\b\w/g,c=>c.toUpperCase());

      let body;
      try{
        const state=this._screenState(this._config.screensaver_effect_entity,'select');
        const entityOptions=Array.isArray(state.attributes.options)?state.attributes.options:[];
        const options=[...new Set(entityOptions.filter(option=>typeof option==='string'&&option.length))];
        body=options.map(option=>`<button class="effect-option" data-action="screensaver-effect" data-effect="${esc(option)}" aria-pressed="${state.state===option}">${esc(formatOption(option))}</button>`).join('')||'<p>HA har endnu ikke meldt nogen visualiseringer tilgængelige. Kontroller pluginet og forbindelsen til Kiosk Satellite.</p>';
      }catch(error){body=`<p>${esc(error.message??error)}</p>`;}
      if(this._config.display_script)body=`<p>Vis nu — dit faste standardvalg ændres ikke.</p>${[['nature','Naturbilleder'],['family','Familiealbum'],['music','Musikvisualisering'],['auto','Tilbage til automatisk']].map(([view,name])=>`<button class="effect-option" data-action="display-now" data-view="${view}">${name}</button>`).join('')}<h3>Musikkens visualisering</h3>${body}`;
      panel.setAttribute('aria-label','Vælg visualisering');
      panel.innerHTML=`<div class="panel-head"><strong>Vælg visualisering</strong><button class="icon" data-action="screensaver-close" aria-label="Luk visualiseringsvalg">×</button></div>${body}`;
      panel.hidden=false;(panel.querySelector('.effect-option')??panel.querySelector('button'))?.focus();
    }
    _scriptState(id){
      if(!/^script\.[a-z0-9_]+$/.test(id??''))throw Error('Vælg det tilhørende HA-script i kortets indstillinger.');
      const state=this._hass.states[id];if(!state||['unknown','unavailable'].includes(state.state))throw Error('Det valgte HA-script er ikke tilgængeligt.');
    }
    async _callDisplay(view){const id=this._config.display_script;this._scriptState(id);await this._hass.callService('script',id.slice(7),{view});}
    async _displayNow(view){
      if(this._screenPending||!['last','nature','family','music','auto'].includes(view))return;
      this._screenPending=true;
      try{await this._callDisplay(view);this._closeScreenMenu(false);this._message(view==='auto'?'Manuel visning frigivet. Standardvisningen kommer ved næste timeout.':'Visningsvalg sendt til skærmen.');}
      catch(e){this._message(e.message??String(e));}finally{this._screenPending=false;}
    }
    _twinklyState(){
      const id=this._config.twinkly_entity,state=this._hass.states[id];
      if(!id?.startsWith('light.')||!state||!['on','off'].includes(state.state))throw Error('Twinkly er ikke tilgængelig. Vælg lysentiteten i kortets indstillinger.');
      return state;
    }
    _twinklyOptions(){
      const id=this._config.twinkly_pattern_entity,domain=id?.split('.')[0],state=this._hass.states[id];
      if(!['select','input_select'].includes(domain)||!state||['unavailable','unknown'].includes(state.state))throw Error('Vælg Twinklys mønstervælger i kortets indstillinger. HA-forbindelsen skal være installeret.');
      return {id,domain,state,options:Array.isArray(state.attributes.options)?state.attributes.options:[]};
    }
    _updateVisualButtons(){const b=this.shadowRoot.querySelector('[data-action="twinkly"]');if(b){const on=this._hass.states[this._config.twinkly_entity]?.state==='on';b.setAttribute('aria-pressed',String(on));b.style.color=on?'var(--green)':'';}}
    async _toggleTwinkly(){
      if(this._twinklyPending)return;this._twinklyPending=true;
      try{this._twinklyState();const id=this._config.twinkly_toggle_script;this._scriptState(id);await this._hass.callService('script',id.slice(7),{});this._message('Twinkly-handling sendt. Tænding kræver musikafspilning.');}
      catch(e){this._message(e.message??String(e));}finally{this._twinklyPending=false;}
    }
    async _selectTwinkly(option){
      if(this._twinklyPending)return;this._twinklyPending=true;
      try{const {id,domain,options}=this._twinklyOptions();if(!options.includes(option))throw Error('Mønstret findes ikke længere. Åbn menuen igen.');await this._hass.callService(domain,'select_option',{entity_id:id,option});this._closeScreenMenu(false);this._message('Twinkly-mønster valgt. Tænd/sluk ændres ikke.');}
      catch(e){this._message(e.message??String(e));}finally{this._twinklyPending=false;}
    }
    _openTwinklyMenu(){
      const panel=this.shadowRoot.querySelector('.screensaver-panel');if(!panel)return;
      let body;const names={spectrum:'Spektrum',mirror:'Spejlet spektrum',pulse:'Puls',wave:'Bølge',particles:'Partikler',tunnel:'Tunnel',disco:'Disco'};
      const formatTwinkly=key=>names[key]??String(key).replace(/[_-]/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
      try{const {state,options}=this._twinklyOptions();body=options.map(option=>`<button class="effect-option" data-action="twinkly-effect" data-effect="${esc(option)}" aria-pressed="${state.state===option}">${esc(formatTwinkly(option))}</button>`).join('')||'<p>Ingen mønstre tilgængelige.</p>';}
      catch(e){body=`<p>${esc(e.message??e)}</p>`;}
      panel.setAttribute('aria-label','Twinkly lysmønster');panel.innerHTML=`<div class="panel-head"><strong>Twinkly lysmønster</strong><button class="icon" data-action="screensaver-close" aria-label="Luk visualiseringsvalg">×</button></div><p>Vælg mønster. Tænd/sluk styres separat.</p>${body}`;panel.hidden=false;(panel.querySelector('.effect-option')??panel.querySelector('button'))?.focus();
    }
    _closeScreenMenu(focus=true){const panel=this.shadowRoot.querySelector('.screensaver-panel');if(panel&&!panel.hidden){panel.hidden=true;if(focus)this.shadowRoot.querySelector(`[data-action="${this._visualMenuKind??'screensaver'}"]`)?.focus();}}
    async _change(e){if(e.target.matches('[data-autoplay-mode]')){this.shadowRoot.querySelector('[data-autoplay-playlist-row]').hidden=e.target.value!=='playlist';this.shadowRoot.querySelector('[data-autoplay-repeat-row]').hidden=e.target.value==='off'||!this._autoplayRepeat;return;}if(e.target.matches('.volume input')){try{await this._hass.callService('media_player','volume_set',{entity_id:this._config.entity,volume_level:Number(e.target.value)/100});this._volumeTarget=null;}catch(error){this._message(error.message??error);}}}
  }
  class MusicHomeEditor extends HTMLElement {
    constructor(){super();this.attachShadow({mode:'open'});}
    setConfig(config){this._config=config;this._render();}
    set hass(hass){this._hass=hass;this._render();}
    _render(){if(!this._hass||!this._config)return;if(!this._form){this.shadowRoot.innerHTML='<ha-form></ha-form>';this._form=this.shadowRoot.querySelector('ha-form');this._form.schema=[{name:'entity',required:true,selector:{entity:{domain:'media_player',integration:'music_assistant'}}},{name:'name',selector:{text:{}}},{name:'start_view',selector:{select:{options:[{value:'home',label:'Hjem'},{value:'library',label:'Bibliotek'},{value:'search',label:'Søg'}]}}},...['show_header_logo','show_header_name','show_header_volume','show_header_refresh','header_clock'].map(name=>({name,selector:{boolean:{}}})),{name:'header_clock_position',selector:{select:{options:[{value:'inline',label:'Ved entiteterne'},{value:'left',label:'Venstre side'},{value:'right',label:'Højre side / hjørne'}]}}},{name:'header_clock_size',selector:{number:{min:12,max:64,step:1,mode:'slider',unit_of_measurement:'px'}}},...Array.from({length:4},(_,i)=>[{name:`header_entity_${i+1}`,selector:{entity:{}}},{name:`header_action_${i+1}`,selector:{entity:{}}}]).flat(),{name:'music_quiz_url',selector:{text:{}}},{name:'display_script',selector:{entity:{domain:'script'}}},{name:'twinkly_entity',selector:{entity:{domain:'light'}}},{name:'twinkly_toggle_script',selector:{entity:{domain:'script'}}},{name:'twinkly_pattern_entity',selector:{entity:{domain:['select','input_select']}}},{name:'screensaver_entity',selector:{entity:{domain:'switch'}}},{name:'screensaver_effect_entity',selector:{entity:{domain:'select'}}},{name:'spotify_app',selector:{boolean:{}}},{name:'ai_dj',selector:{boolean:{}}},{name:'recommendation_rows',selector:{number:{min:1,max:16,mode:'box'}}}];this._form.computeLabel=x=>({music_quiz_url:'Musikquiz: fuld URL til MA’s quizside (valgfrit)',display_script:'Visning NU: fælles HA-script (valgfrit)',twinkly_entity:'Twinkly: lysentitet (status)',twinkly_toggle_script:'Twinkly: tænd/sluk-script med musikbeskyttelse',twinkly_pattern_entity:'Twinkly: mønstervælger',screensaver_entity:'Music Screensaver: Aktiv-switch (denne skærm)',screensaver_effect_entity:'Music Screensaver: Visualisering-select (samme skærm)',entity:'MA-afspiller / Stueetagen',name:'Overskrift',show_header_logo:'Vis profil/logo i toppen',show_header_name:'Vis navn i toppen',show_header_volume:'Vis volumen i toppen',show_header_refresh:'Vis refresh i toppen',header_clock:'Vis ur i toppen',header_clock_size:'Ur: skriftstørrelse',header_clock_position:'Ur: placering',start_view:'Startside',spotify_app:'Vis Åbn Spotify-app (kun Kiosk)',ai_dj:'Vis AI DJ-søgning (kræver HA-forbindelse)',recommendation_rows:'Antal anbefalingsrækker fra MA'}[x.name]??(x.name.startsWith('header_entity_')?'Top: entitet '+x.name.slice(-1):x.name.startsWith('header_action_')?'Top: handling '+x.name.slice(-1)+' (valgfri)':x.name));this._form.addEventListener('value-changed',e=>this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:{...this._config,...e.detail.value}},bubbles:true,composed:true})));}this._form.hass=this._hass;this._form.data={show_header_logo:true,show_header_name:true,show_header_volume:true,show_header_refresh:true,header_clock:false,header_clock_size:18,header_clock_position:'inline',...this._config};}
  }
  if(!customElements.get('music-home-card'))customElements.define('music-home-card',MusicHomeCard);
  if(!customElements.get('music-home-card-editor'))customElements.define('music-home-card-editor',MusicHomeEditor);
  window.customCards=window.customCards??[];window.customCards.push({type:'music-home-card',name:'Music Home',description:'Spotify-inspireret musikstartside til Music Assistant',preview:true});
  console.info(`Music Home ${VERSION}`);
})();
