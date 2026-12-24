const {chromium}=require('playwright');
const {spawn}=require('child_process');
const assert=require('assert');const fs=require('fs');
(async()=>{const server=spawn('python3',['tests/fixture.py'],{stdio:'inherit'});let browser,page;try{
 for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:18104/')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});page=await browser.newPage({viewport:{width:720,height:1280}});const errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto('http://127.0.0.1:18104/');await page.getByText('Dine playlister',{exact:true}).waitFor();
 // Opening either cover or title shows the queue without changing playback.
 await page.locator('.player-now .cover').click();await page.getByText('Kønummer 2',{exact:true}).waitFor();
 assert.equal(await page.locator('.queue-current').count(),1);assert.equal(await page.locator('main .row').count(),50);
 assert.equal(await page.evaluate(()=>calls.filter(x=>x.service==='play_media').length),0);
 await page.getByRole('button',{name:'Næste 50'}).click();await page.getByText('Kønummer 64',{exact:true}).waitFor();assert.equal(await page.locator('main .row').count(),15);
 await page.locator('.player-now strong').click();await page.getByText('Kønummer 2',{exact:true}).waitFor();
 for(const width of [320,720,1280]){await page.setViewportSize({width,height:800});assert(await page.locator('.player').evaluate(el=>el.scrollWidth<=el.clientWidth),'Queue trigger fits '+width);}
 await page.setViewportSize({width:720,height:1280});
 await page.getByRole('button',{name:'Tilbage',exact:true}).click();await page.getByText('Dine playlister',{exact:true}).waitFor();
 assert.equal(await page.locator('.shortcut').count(),8);assert.equal(await page.evaluate(()=>calls.filter(x=>x.service==='play_media').length),0,'Never auto-play');
 assert.equal(await page.locator('.volume').isVisible(),false);assert.equal(await page.locator('.app-link').getAttribute('href'),'app://com.spotify.music');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'No page horizontal overflow');
 // Quiz shortcut is opt-in, uses the configured host URL and does not start playback.
 assert.equal(await page.getByRole('link',{name:'Åbn Musikquiz'}).count(),0);
 await page.evaluate(()=>{card._config.music_quiz_url='https://ma.example/#/music-quiz';return card._navigate('home');});
 const quiz=page.getByRole('link',{name:'Åbn Musikquiz'});await quiz.waitFor();assert.equal(await quiz.getAttribute('href'),'https://ma.example/#/music-quiz');assert.equal(await quiz.getAttribute('target'),null);
 assert.equal(await page.evaluate(()=>calls.filter(x=>x.service==='play_media').length),0);
 await page.evaluate(()=>{card._config.music_quiz_url='javascript:alert(1)';return card._navigate('home');});assert.equal(await page.getByRole('link',{name:'Åbn Musikquiz'}).count(),0);
 await page.evaluate(()=>{delete card._config.music_quiz_url;return card._navigate('home');});
 fs.mkdirSync('dist/qa',{recursive:true});await page.screenshot({path:'dist/qa/music-home-portrait.png'});console.log('MUSIC_QA_PREVIEW portrait '+(await page.screenshot({type:'jpeg',quality:80})).toString('base64'));
 await page.locator('.shortcut').first().click();await page.locator('.detail-items .row').first().waitFor();assert.equal(await page.evaluate(()=>calls.filter(x=>x.service==='play_media').length),0,'Browse must not start playback');
 await page.getByRole('button',{name:'Som næste',exact:true}).click();assert.deepEqual(await page.evaluate(()=>calls.find(x=>x.service==='play_media').service_data),{entity_id:'media_player.stueetagen_ma',media_id:'library://playlist/0',media_type:'playlist',enqueue:'next'});
 await page.getByRole('button',{name:'Tilføj til kø',exact:true}).click();assert.equal(await page.evaluate(()=>calls.filter(x=>x.service==='play_media').at(-1).service_data.enqueue),'add');
 await page.getByRole('button',{name:'Spil',exact:true}).click();assert.equal(await page.evaluate(()=>calls.filter(x=>x.service==='play_media').at(-1).service_data.enqueue),'replace');
 await page.screenshot({path:'dist/qa/music-home-playlist.png'});
 await page.getByRole('button',{name:'Bibliotek',exact:true}).click();await page.locator('.library-tools').waitFor();await page.getByRole('button',{name:'Album',exact:true}).click();await page.locator('.row').first().waitFor();
 await page.getByRole('button',{name:'Vis covers'}).click();assert.equal(await page.locator('.grid .tile').count(),6);await page.getByRole('button',{name:'Vis liste'}).click();await page.screenshot({path:'dist/qa/music-home-library.png'});
 await page.getByRole('button',{name:'Søg',exact:true}).click();await page.getByRole('searchbox').fill('Lucie');await page.waitForTimeout(600);assert.equal(await page.evaluate(()=>calls.filter(x=>x.service==='search').length),0,'No auto-search while typing');await page.getByRole('button',{name:'Søg nu',exact:true}).click();await page.locator('.search-results .row').first().waitFor();assert.equal(await page.evaluate(()=>calls.filter(x=>x.service==='search').length),1,'Explicit search submit');
 await page.evaluate(()=>card._search('playlist-only'));await page.getByText('Min gemte playliste',{exact:true}).waitFor();
 assert(await page.evaluate(()=>calls.some(x=>x.service==='get_library'&&x.service_data.search==='playlist-only'&&x.service_data.media_type==='playlist')));
 await page.getByText('Min gemte playliste',{exact:true}).click();await page.getByRole('button',{name:'Som næste',exact:true}).waitFor();
 await page.getByRole('button',{name:'Søg',exact:true}).click();await page.getByRole('searchbox').fill('Lucie');await page.getByRole('searchbox').press('Enter');await page.locator('.search-results .row').first().waitFor();
 // HA pushes must preserve the focused search and current library rendering.
 await page.getByRole('searchbox').focus();await page.evaluate(()=>{for(let i=0;i<50;i++)card.hass={...testHass};});assert.equal(await page.getByRole('searchbox').inputValue(),'Lucie');assert(await page.getByRole('searchbox').evaluate(e=>e===e.getRootNode().activeElement));
 // Old responses must not overwrite a newer query.
 await page.evaluate(()=>{delays['slow']=900;card._search('slow');card._search('fast');});await page.getByText('fast',{exact:true}).waitFor();await page.waitForTimeout(1050);assert.equal(await page.getByText('slow',{exact:true}).count(),0);
 await page.evaluate(()=>card._search('<img src=x onerror=alert(1)>'));await page.getByText('<img src=x onerror=alert(1)>',{exact:true}).waitFor();assert.equal(await page.locator('.search-results img[src="x"]').count(),0,'Escape backend music names');
 await page.getByRole('searchbox').fill('Lucie');await page.getByRole('searchbox').press('Enter');await page.locator('.search-results .row strong').filter({hasText:'Lucie'}).first().waitFor();await page.screenshot({path:'dist/qa/music-home-search.png'});
 await page.getByRole('button',{name:'Pause',exact:true}).click();assert.equal(await page.evaluate(()=>calls.find(x=>x.service==='media_play_pause').data.entity_id),'media_player.stueetagen_ma');
 await page.getByRole('button',{name:'Vis volumen',exact:true}).click();assert(await page.locator('.volume').isVisible());assert(await page.locator('.volume').evaluate(el=>{const panel=el.getBoundingClientRect(),footer=el.parentElement.getBoundingClientRect();return Math.abs(panel.bottom-(footer.top-8))<1;}),'Volume opens directly above footer');await page.locator('.volume input').evaluate(e=>{e.value='35';});await page.locator('.volume input').dispatchEvent('change');assert.equal(await page.evaluate(()=>calls.find(x=>x.service==='volume_set').data.volume_level),.35);
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Hjem',exact:true}).click();await page.getByText('Dine playlister',{exact:true}).waitFor();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert(await page.evaluate(()=>{const h=card.shadowRoot.querySelector('header').getBoundingClientRect();return [...card.shadowRoot.querySelector('header').children].filter(x=>!x.hidden).every(x=>x.getBoundingClientRect().right<=h.right+1);}),'Phone header controls stay inside the card');await page.screenshot({path:'dist/qa/music-home-phone.png'});console.log('MUSIC_QA_PREVIEW phone '+(await page.screenshot({type:'jpeg',quality:80})).toString('base64'));
 await page.setViewportSize({width:1280,height:720});await page.screenshot({path:'dist/qa/music-home-landscape.png'});
 await page.evaluate(()=>{failLibrary=true;card._cache.clear();});await page.getByRole('button',{name:'Opdater bibliotek'}).click();await page.getByText('MA er offline',{exact:true}).waitFor();await page.evaluate(()=>failLibrary=false);await page.getByRole('button',{name:'Prøv igen',exact:true}).click();await page.getByText('Dine playlister',{exact:true}).waitFor();
 await page.evaluate(()=>{lists.playlist=Array.from({length:45},(_,i)=>'Playlist '+i);card._cache.clear();});await page.getByRole('button',{name:'Bibliotek',exact:true}).click();await page.getByRole('button',{name:'Playlister',exact:true}).click();await page.waitForFunction(()=>card.shadowRoot.querySelectorAll('.rows .row').length===40);await page.getByRole('button',{name:'Vis flere',exact:true}).click();await page.waitForFunction(()=>card.shadowRoot.querySelectorAll('.rows .row').length===45);
 await page.getByRole('button',{name:'Afspilningsvalg',exact:true}).click();await page.getByRole('combobox',{name:'Fortsæt med',exact:true}).waitFor();
 // Shuffle uses the selected MA player, follows HA state, and never starts playback.
 assert.equal(await page.getByRole('button',{name:'Tilfældig rækkefølge',exact:true}).getAttribute('aria-pressed'),'false');
 await page.getByRole('button',{name:'Tilfældig rækkefølge',exact:true}).click();assert.deepEqual(await page.evaluate(()=>calls.filter(x=>x.service==='shuffle_set').at(-1)),{domain:'media_player',service:'shuffle_set',data:{entity_id:'media_player.stueetagen_ma',shuffle:true}});
 await page.evaluate(()=>{testHass.states['media_player.stueetagen_ma'].attributes.shuffle=true;card.hass={...testHass};});assert.equal(await page.getByRole('button',{name:'Tilfældig rækkefølge',exact:true}).getAttribute('aria-pressed'),'true');
 await page.getByRole('button',{name:'Tilfældig rækkefølge',exact:true}).click();assert.equal(await page.evaluate(()=>calls.filter(x=>x.service==='shuffle_set').at(-1).data.shuffle),false);
 for(const width of [320,360,720,1280]){await page.setViewportSize({width,height:800});assert(await page.locator('.player').evaluate(el=>el.scrollWidth<=el.clientWidth),'Player controls fit '+width);}
 await page.screenshot({path:'dist/qa/music-home-shuffle.png'});
 await page.evaluate(()=>{const a=testHass.states['media_player.stueetagen_ma'].attributes;delete a.shuffle;a.supported_features=0;card.hass={...testHass};});assert.equal(await page.getByRole('button',{name:'Tilfældig rækkefølge',exact:true}).count(),0);
 await page.evaluate(()=>{testHass.states['media_player.stueetagen_ma'].attributes.shuffle=false;card.hass={...testHass};});
 // Repeat all toggles independently of shuffle and follows external state.
 const repeatButton=page.getByRole('button',{name:'Gentag hele køen',exact:true});
 assert.equal(await repeatButton.getAttribute('aria-pressed'),'false');
 await repeatButton.click();assert.deepEqual(await page.evaluate(()=>calls.filter(x=>x.service==='repeat_set').at(-1)),{domain:'media_player',service:'repeat_set',data:{entity_id:'media_player.stueetagen_ma',repeat:'all'}});
 await page.evaluate(()=>{testHass.states['media_player.stueetagen_ma'].attributes.repeat='all';card.hass={...testHass};});assert.equal(await repeatButton.getAttribute('aria-pressed'),'true');
 await repeatButton.click();assert.equal(await page.evaluate(()=>calls.filter(x=>x.service==='repeat_set').at(-1).data.repeat),'off');
 await page.evaluate(()=>{testHass.states['media_player.stueetagen_ma'].attributes.repeat='one';card.hass={...testHass};});assert.equal(await repeatButton.locator('small').textContent(),'1');await repeatButton.click();assert.equal(await page.evaluate(()=>calls.filter(x=>x.service==='repeat_set').at(-1).data.repeat),'all');
 await page.evaluate(()=>{testHass.states['media_player.stueetagen_ma'].attributes.repeat='all';card.hass={...testHass};});
 for(const width of [320,360,720,1280]){await page.setViewportSize({width,height:800});assert(await page.locator('.player').evaluate(el=>el.scrollWidth<=el.clientWidth),'Repeat controls fit '+width);}
 await page.screenshot({path:'dist/qa/music-home-repeat.png'});
 await page.evaluate(()=>{delete testHass.states['media_player.stueetagen_ma'].attributes.repeat;card.hass={...testHass};});assert.equal(await repeatButton.count(),0);
 await page.getByRole('button',{name:'Luk musikvalg'}).click();
 // Autoplay reads MA state, writes only the active queue, and does not start playback.
 const playbackBefore=await page.evaluate(()=>calls.filter(x=>x.service==='play_media').length);
 await page.getByRole('button',{name:'Afspilningsvalg',exact:true}).click();await page.getByRole('combobox',{name:'Fortsæt med',exact:true}).waitFor();
 assert.equal(await page.getByRole('combobox',{name:'Fortsæt med',exact:true}).inputValue(),'off');
 for(const mode of ['auto','similar','library','playlist']){
   await page.getByRole('combobox',{name:'Fortsæt med',exact:true}).selectOption(mode);
   if(mode==='playlist')await page.getByRole('combobox',{name:'Autoplay-playliste'}).selectOption('library://playlist/4');
   await page.getByRole('button',{name:'Gem musikvalg'}).click();await page.getByText('Gemt og genlæst fra MA.',{exact:true}).waitFor();
   assert.equal(await page.getByRole('combobox',{name:'Fortsæt med',exact:true}).inputValue(),mode);
   assert.equal(await page.evaluate(()=>calls.filter(x=>x.service==='music_home_queue_save').at(-1).service_data.queue_id),'group-fixture');
 }
 assert.equal(await page.evaluate(()=>queueConfig.values.autoplay_playlist.value),'library://playlist/4');
 for(const width of [320,360,720,1280]){await page.setViewportSize({width,height:800});assert(await page.locator('.player').evaluate(el=>el.scrollWidth<=el.clientWidth),'Autoplay button fits '+width);assert(await page.locator('.autoplay-panel').evaluate(el=>el.scrollWidth<=el.clientWidth),'Menu fits '+width);}
 await page.screenshot({path:'dist/qa/music-home-autoplay.png'});
 await page.getByRole('combobox',{name:'Fortsæt med',exact:true}).selectOption('off');await page.getByRole('button',{name:'Gem musikvalg'}).click();await page.getByText('Gemt og genlæst fra MA.',{exact:true}).waitFor();assert.equal(await page.evaluate(()=>queue.autoplay_enabled),false);
 await page.getByRole('button',{name:'Luk musikvalg'}).click();
 await page.evaluate(()=>{queue.autoplay_enabled=true;queue.repeat_mode='all';queueConfig.values.autoplay_mode.value='library';});
 await page.getByRole('button',{name:'Afspilningsvalg',exact:true}).click();await page.getByRole('combobox',{name:'Fortsæt med',exact:true}).waitFor();assert.equal(await page.getByRole('combobox',{name:'Fortsæt med',exact:true}).inputValue(),'library');assert(await page.locator('[data-autoplay-repeat]').isVisible());
 await page.getByRole('button',{name:'Gem musikvalg'}).click();await page.getByText('Gemt og genlæst fra MA.',{exact:true}).waitFor();assert.equal(await page.evaluate(()=>calls.filter(x=>x.service==='repeat_set').at(-1).data.repeat),'off');
 const mutations=await page.evaluate(()=>calls.filter(x=>x.service==='music_home_queue_save').length);
 await page.evaluate(()=>queue.queue_id='changed-group');await page.getByRole('button',{name:'Gem musikvalg'}).click();await page.getByText('Afspillerens kø er ændret. Luk menuen og åbn den igen.',{exact:true}).waitFor();assert.equal(await page.evaluate(()=>calls.filter(x=>x.service==='music_home_queue_save').length),mutations);
 await page.getByRole('button',{name:'Luk musikvalg'}).click();await page.evaluate(()=>{bridgeError=true;});await page.getByRole('button',{name:'Afspilningsvalg',exact:true}).click();await page.locator('.autoplay-panel .error').waitFor();await page.getByRole('button',{name:'Luk musikvalg'}).click();await page.evaluate(()=>{bridgeError=false;window.missingBridge='music_home_queue_config';});
 await page.getByRole('button',{name:'Afspilningsvalg',exact:true}).click();await page.getByText('HA mangler handlingen rest_command.music_home_queue_config.',{exact:false}).waitFor();await page.getByRole('button',{name:'Luk musikvalg'}).click();await page.evaluate(()=>window.missingBridge=null);
 assert.equal(await page.evaluate(()=>calls.filter(x=>x.service==='play_media').length),playbackBefore,'Autoplay must never start or replace playback');
 // Missing frontend service metadata must not block real HA actions.
 await page.evaluate(()=>{window.savedServices=testHass.services;testHass.services={};card.hass={...testHass};});
 await page.getByRole('button',{name:'Afspilningsvalg',exact:true}).click();await page.getByRole('combobox',{name:'Fortsæt med',exact:true}).waitFor();
 await page.getByRole('button',{name:'Gem musikvalg'}).click();await page.getByText('Gemt og genlæst fra MA.',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Luk musikvalg'}).click();
 await page.getByRole('button',{name:'Vis afspilningskø'}).click();await page.getByText('Kønummer 2',{exact:true}).waitFor();
 await page.evaluate(()=>{testHass.services=window.savedServices;card.hass={...testHass};});
 // Only one playback-options button in the footer; responsive to card width, not window.
 assert.equal(await page.locator('.player [data-action="shuffle"],.player [data-action="repeat"]').count(),0);
 await page.setViewportSize({width:1280,height:900});
 for(const width of [320,480,640,720,1000]){
  await page.locator('music-home-card').evaluate((el,w)=>el.style.width=w+'px',width);
  assert(await page.locator('.player').evaluate(el=>el.scrollWidth<=el.clientWidth),'Compact footer fits '+width);
  assert(await page.locator('nav button').evaluateAll(els=>els.every(el=>el.getBoundingClientRect().width>=44&&el.getBoundingClientRect().height>=44)),'Navigation touch targets');
  assert(await page.locator('.player-controls button').evaluateAll(els=>els.every(el=>el.getBoundingClientRect().width>=44&&el.getBoundingClientRect().height>=44)),'Transport touch targets');
  assert(await page.locator('.bottom').evaluate(el=>el.scrollWidth<=el.clientWidth),'Footer stays within card');
 }
 await page.locator('music-home-card').evaluate(el=>el.style.width='720px');await page.screenshot({path:'dist/qa/music-home-compact-controls.png'});
 await page.locator('music-home-card').evaluate(el=>el.style.width='');
 // Reconfiguration must not register another click handler or leave the player blank.
 await page.evaluate(()=>card.setConfig({entity:'media_player.stueetagen_ma',name:'Musik igen'}));await page.getByText('Dine playlister',{exact:true}).waitFor();assert.equal(await page.locator('.player strong').textContent(),'Maison');
 const before=await page.evaluate(()=>calls.filter(x=>x.service==='media_next_track').length);await page.getByRole('button',{name:'Næste nummer'}).click();assert.equal(await page.evaluate(()=>calls.filter(x=>x.service==='media_next_track').length),before+1);

 // New home sections use MA library sort/favorite filters and genuine provider rows.
 await page.getByText('Mere af det, du synes godt om',{exact:true}).waitFor();
 assert((await page.locator('.header-volume-value').textContent()).includes('%'));
 assert.equal(await page.locator('[data-favorites] svg').count(),1,'Top favorite shortcut has a filter icon');
 assert.equal(await page.locator('.favorite-section [data-favorites]').textContent(),'Vis alle');
 const volumeBefore=await page.evaluate(()=>calls.filter(x=>x.service==='volume_set').length);
 await page.getByRole('button',{name:'Skru op',exact:true}).click();await page.getByRole('button',{name:'Skru op',exact:true}).click();await page.getByRole('button',{name:'Skru ned',exact:true}).click();
 await page.waitForFunction(n=>calls.filter(x=>x.service==='volume_set').length===n+3,volumeBefore);
 assert.deepEqual(await page.evaluate(n=>calls.filter(x=>x.service==='volume_set').slice(n).map(x=>x.data.volume_level),volumeBefore),[.15,.2,.15]);
 await page.evaluate(()=>{card._volumeTarget=null;testHass.states['media_player.stueetagen_ma'].attributes.volume_level=.98;card.hass={...testHass};});
 await page.getByRole('button',{name:'Skru op',exact:true}).click();assert.equal(await page.evaluate(()=>calls.filter(x=>x.service==='volume_set').at(-1).data.volume_level),1);
 await page.evaluate(()=>{card._volumeTarget=null;testHass.states['media_player.stueetagen_ma'].attributes.volume_level=.02;card.hass={...testHass};});
 await page.getByRole('button',{name:'Skru ned',exact:true}).click();assert.equal(await page.evaluate(()=>calls.filter(x=>x.service==='volume_set').at(-1).data.volume_level),0);
 await page.evaluate(()=>{card._volumeTarget=null;testHass.states['media_player.stueetagen_ma'].attributes.volume_level=.1;card.hass={...testHass};});

 assert(await page.evaluate(()=>calls.some(x=>x.service==='get_library'&&x.service_data.order_by==='timestamp_added_desc')));
 await page.locator('.favorite-section [data-favorites]').click();await page.getByRole('button',{name:'Alle favoritter',exact:true}).waitFor();
 assert(await page.evaluate(()=>calls.filter(x=>x.service==='get_library'&&x.service_data.limit===40).some(x=>x.service_data.favorite===true&&x.service_data.media_type==='album')));
 await page.getByRole('button',{name:'Album',exact:true}).click();await page.locator('.library-tools').waitFor();
 assert(await page.evaluate(()=>calls.filter(x=>x.service==='get_library'&&x.service_data.media_type==='album').at(-1).service_data.favorite===true));
 await page.getByRole('button',{name:'Hjem',exact:true}).click();await page.getByText('Mere af det, du synes godt om',{exact:true}).waitFor();
 await page.locator('[data-rec="rec-0"]').click();assert.equal(await page.locator('main .tile').count(),25,'See all real row items');
 // AI is opt-in and never invoked while typing, never auto-queues.
 await page.evaluate(()=>card.setConfig({entity:'media_player.stueetagen_ma',ai_dj:true}));
 await page.getByRole('button',{name:'Søg',exact:true}).click();await page.getByRole('button',{name:'AI DJ',exact:true}).click();
 const aiBefore=await page.evaluate(()=>aiJobs),playBefore=await page.evaluate(()=>calls.filter(x=>x.service==='play_media').length);
 await page.getByRole('searchbox').fill('rolig jazz');await page.waitForTimeout(1850);assert.equal(await page.evaluate(()=>aiJobs),aiBefore);
 await page.getByRole('button',{name:'Find med AI DJ',exact:true}).click();await page.getByText('Rolig jazz med AI',{exact:true}).waitFor();
 assert.equal(await page.evaluate(()=>aiJobs),aiBefore+1);assert.equal(await page.evaluate(()=>calls.filter(x=>x.service==='play_media').length),playBefore);
 assert.equal(await page.locator('.search-results img').getAttribute('src'),'http://127.0.0.1:18104/cover/8');
 await page.locator('.search-results [data-item-menu]').click();await page.locator('[data-menu-action="add"]').click();assert.equal(await page.evaluate(()=>calls.filter(x=>x.service==='play_media').at(-1).service_data.enqueue),'add');
 await page.screenshot({path:'dist/qa/music-home-ai.png'});
 await page.evaluate(()=>bridgeError=true);await page.getByRole('searchbox').fill('fejl');await page.getByRole('searchbox').press('Enter');await page.getByText('Adgang afvist. Kontrollér tokenet i HA secrets.',{exact:true}).waitFor();
 await page.evaluate(()=>{bridgeError=false;delete testHass.services.rest_command.music_home_ai_job;});await page.getByRole('searchbox').press('Enter');await page.getByText('AI DJ-forbindelsen mangler.',{exact:false}).waitFor();
 await page.evaluate(()=>card.setConfig({entity:'media_player.stueetagen_ma',ai_dj:false}));await page.getByRole('button',{name:'Søg',exact:true}).click();assert.equal(await page.getByRole('button',{name:'AI DJ',exact:true}).count(),0);
 // Compact header controls: live HA status, distinct action targets, no music reloads.
 await page.evaluate(()=>{testHass.states['sensor.test_battery']={entity_id:'sensor.test_battery',state:'75',attributes:{friendly_name:'Bilbatteri',unit_of_measurement:'%',icon:'mdi:battery'}};testHass.states['person.test_dicte']={entity_id:'person.test_dicte',state:'home',attributes:{friendly_name:'Dicte',entity_picture:'/cover/1'}};card.setConfig({entity:'media_player.stueetagen_ma',show_header_logo:false,show_header_name:false,show_header_refresh:false,header_clock:true,header_entities:['sensor.test_battery',{entity:'person.test_dicte',action_entity:'script.test_call'}]});});
 await page.getByText('Dine playlister',{exact:true}).waitFor();
 assert.equal(await page.locator('header .avatar').isVisible(),false);assert.equal(await page.locator('header h1').isVisible(),false);assert.equal(await page.getByRole('button',{name:'Opdater bibliotek'}).isVisible(),false);assert.equal(await page.locator('.header-volume').isVisible(),true);assert.equal(await page.locator('.header-clock').isVisible(),true);assert.match(await page.locator('.header-clock').textContent(),/\d{1,2}[:.]\d{2}/);
 const headerCalls=await page.evaluate(()=>calls.length);
 await page.evaluate(()=>{testHass.states['sensor.test_battery']={...testHass.states['sensor.test_battery'],state:'63'};card.hass={...testHass};});assert((await page.locator('.header-entity').first().textContent()).includes('63'));assert.equal(await page.evaluate(()=>calls.length),headerCalls,'Header push does not reload music');
 await page.getByRole('button',{name:'Dicte',exact:true}).click();assert.deepEqual(await page.evaluate(()=>calls.at(-1)),{domain:'script',service:'turn_on',data:{entity_id:'script.test_call'}});
 await page.evaluate(()=>{window.moreInfo=null;card.addEventListener('hass-more-info',e=>moreInfo=e.detail.entityId,{once:true});});await page.getByRole('button',{name:'Bilbatteri',exact:true}).click();assert.equal(await page.evaluate(()=>moreInfo),'sensor.test_battery');
 await page.setViewportSize({width:360,height:800});await page.screenshot({path:'dist/qa/music-home-header.png'});assert(await page.evaluate(()=>card.shadowRoot.querySelector('header').scrollWidth<=card.shadowRoot.querySelector('header').clientWidth),'Header fits phone');
 await page.evaluate(()=>{card.remove();});assert.equal(await page.evaluate(()=>card.isConnected),false);await page.evaluate(()=>document.body.append(card));assert.equal(await page.locator('.header-clock').isVisible(),true);
 await page.evaluate(()=>card.setConfig({entity:'media_player.stueetagen_ma',show_header_logo:false,show_header_name:false,show_header_refresh:false,header_clock:true,header_clock_size:32}));assert.equal(await page.locator('.header-clock').evaluate(el=>getComputedStyle(el).fontSize),'32px');
 await page.evaluate(()=>card.setConfig({entity:'media_player.stueetagen_ma',show_header_logo:false,show_header_name:false,header_clock:true,header_clock_size:32,header_clock_position:'right',header_entity_1:'sensor.test_battery'}));assert.equal(await page.locator('.header-clock').getAttribute('data-position'),'right');assert(await page.locator('.header-clock').evaluate(el=>Math.abs(el.getBoundingClientRect().right-(el.parentElement.getBoundingClientRect().right-20))<1),'Clock aligns with right header edge');await page.screenshot({path:'dist/qa/music-home-clock-right.png'});
 await page.evaluate(()=>card.setConfig({entity:'media_player.stueetagen_ma',header_clock:true,header_clock_position:'left'}));assert.equal(await page.locator('.header-clock').evaluate(el=>getComputedStyle(el).order),'-1');
 await page.evaluate(()=>card.setConfig({entity:'media_player.stueetagen_ma',header_clock:true,header_clock_size:999}));assert.equal(await page.locator('.header-clock').evaluate(el=>getComputedStyle(el).fontSize),'64px');
 await page.evaluate(()=>card.setConfig({entity:'media_player.stueetagen_ma',show_header_volume:false,show_header_refresh:false,show_header_logo:false,show_header_name:false,header_clock:false,header_entity_1:'sensor.test_battery'}));await page.getByText('Dine playlister',{exact:true}).waitFor();assert.equal(await page.locator('.header-volume').isVisible(),false);assert.equal(await page.locator('.header-clock').isVisible(),false);assert.equal(await page.locator('.header-entity').count(),1);assert.equal(await page.getByRole('button',{name:'Vis volumen',exact:true}).isVisible(),true,'Bottom volume remains available');
 await page.getByRole('button',{name:'Vis volumen',exact:true}).click();assert(await page.locator('.volume').isVisible());assert(await page.locator('.volume').evaluate(el=>{const panel=el.getBoundingClientRect(),footer=el.parentElement.getBoundingClientRect();return Math.abs(panel.bottom-(footer.top-8))<1&&panel.left>=0&&panel.right<=innerWidth;}),'Mobile volume stays near player and within screen');await page.screenshot({path:'dist/qa/music-home-volume-bottom.png'});await page.getByRole('button',{name:'Vis volumen',exact:true}).click();assert.equal(await page.locator('.volume').isVisible(),false);
 // Screensaver control uses explicitly configured target, and long press must not activate it.
 await page.evaluate(()=>{
   testHass.states['switch.screen_active']={state:'off',attributes:{}};
   testHass.states['select.screen_effect']={state:'ferrofluid',attributes:{options:['vinyl','ferrofluid','cotodama','hybrid_vinyl']}};
   card.setConfig({entity:'media_player.stueetagen_ma',screensaver_entity:'switch.screen_active',screensaver_effect_entity:'select.screen_effect'});
 });
 await page.getByRole('button',{name:'Åbn musikvisualisering',exact:true}).waitFor();
 await page.evaluate(()=>calls.length=0);
 await page.getByRole('button',{name:'Åbn musikvisualisering',exact:true}).click();
 assert.deepEqual(await page.evaluate(()=>calls.filter(x=>x.domain==='switch')),[{domain:'switch',service:'turn_on',data:{entity_id:'switch.screen_active'}}]);
 await page.evaluate(()=>calls.length=0);
 const screen=page.getByRole('button',{name:'Åbn musikvisualisering',exact:true});
 await screen.dispatchEvent('pointerdown',{button:0,pointerId:1,clientX:10,clientY:10});await page.waitForTimeout(1850);
 await screen.dispatchEvent('pointerup',{button:0,pointerId:1});await screen.dispatchEvent('click');
 assert.equal(await page.evaluate(()=>calls.length),0,'Hold opens picker without activating');
 assert(await page.getByRole('dialog',{name:'Vælg visualisering'}).isVisible());
 await page.getByRole('button',{name:'Vinyl + sangtekst',exact:true}).click();
 assert.deepEqual(await page.evaluate(()=>calls),[
   {domain:'select',service:'select_option',data:{entity_id:'select.screen_effect',option:'hybrid_vinyl'}},
   {domain:'switch',service:'turn_on',data:{entity_id:'switch.screen_active'}}]);
 for(const width of [320,720]){await page.setViewportSize({width,height:800});assert(await page.locator('.home-filters').evaluate(el=>el.scrollWidth<=el.clientWidth),'Filters plus screen button fit '+width);}
 await screen.focus();await page.keyboard.press('ArrowDown');assert(await page.getByRole('dialog',{name:'Vælg visualisering'}).isVisible());
 await page.screenshot({path:'dist/qa/music-home-screensaver.png'});await page.keyboard.press('Escape');assert(!(await page.getByRole('dialog',{name:'Vælg visualisering'}).isVisible()));
 await page.evaluate(()=>{testHass.states['switch.screen_active'].state='unavailable';calls.length=0;});
 await screen.click();await page.getByText('Music Screensaver er ikke tilgængelig på den valgte enhed.',{exact:true}).waitFor();assert.equal(await page.evaluate(()=>calls.length),0);
 // Combined temporary display routing and guarded Twinkly control.
 await page.evaluate(()=>{
  testHass.states['script.display_now']={state:'off',attributes:{}};
  testHass.states['script.twinkly_toggle']={state:'off',attributes:{}};
  testHass.states['light.twinkly']={state:'on',attributes:{}};
  testHass.states['input_select.pattern']={state:'mirror',attributes:{options:['mirror','disco']}};
  testHass.states['switch.screen_active'].state='off';
  card.setConfig({entity:'media_player.stueetagen_ma',display_script:'script.display_now',screensaver_entity:'switch.screen_active',screensaver_effect_entity:'select.screen_effect',twinkly_entity:'light.twinkly',twinkly_toggle_script:'script.twinkly_toggle',twinkly_pattern_entity:'input_select.pattern'});
 });
 await page.getByRole('button',{name:'Twinkly tænd/sluk',exact:true}).waitFor();await page.evaluate(()=>calls.length=0);
 await page.getByRole('button',{name:'Twinkly tænd/sluk',exact:true}).click();
 assert.deepEqual(await page.evaluate(()=>calls),[{domain:'script',service:'twinkly_toggle',data:{}}]);
 assert.equal(await page.getByRole('button',{name:'Twinkly tænd/sluk',exact:true}).getAttribute('aria-pressed'),'true');
 await page.evaluate(()=>calls.length=0);
 const twinkly=page.getByRole('button',{name:'Twinkly tænd/sluk',exact:true});
 await twinkly.dispatchEvent('pointerdown',{button:0,pointerId:2,clientX:10,clientY:10});await page.waitForTimeout(650);await twinkly.dispatchEvent('pointerup',{button:0,pointerId:2});await twinkly.dispatchEvent('click');
 assert.equal(await page.evaluate(()=>calls.length),0,'Twinkly hold does not toggle');
 await page.getByRole('button',{name:'Disco',exact:true}).click();
 assert.deepEqual(await page.evaluate(()=>calls),[{domain:'input_select',service:'select_option',data:{entity_id:'input_select.pattern',option:'disco'}}]);
 await page.evaluate(()=>calls.length=0);await screen.click();
 assert.deepEqual(await page.evaluate(()=>calls),[{domain:'script',service:'display_now',data:{view:'last'}}]);
 await screen.focus();await page.keyboard.press('ArrowDown');await page.getByRole('button',{name:'Naturbilleder',exact:true}).click();
 assert.deepEqual(await page.evaluate(()=>calls.at(-1)),{domain:'script',service:'display_now',data:{view:'nature'}});
 await screen.focus();await page.keyboard.press('ArrowDown');await page.getByRole('button',{name:'Familiealbum',exact:true}).click();
 assert.deepEqual(await page.evaluate(()=>calls.at(-1)),{domain:'script',service:'display_now',data:{view:'family'}});
 await screen.focus();await page.keyboard.press('ArrowDown');await page.getByRole('button',{name:'Tilbage til automatisk',exact:true}).click();
 assert.deepEqual(await page.evaluate(()=>calls.at(-1)),{domain:'script',service:'display_now',data:{view:'auto'}});
 await page.evaluate(()=>calls.length=0);await screen.focus();await page.keyboard.press('ArrowDown');await page.getByRole('button',{name:'Vinyl + sangtekst',exact:true}).click();
 assert.deepEqual(await page.evaluate(()=>calls),[{domain:'select',service:'select_option',data:{entity_id:'select.screen_effect',option:'hybrid_vinyl'}},{domain:'script',service:'display_now',data:{view:'music'}}]);
 for(const width of [320,720]){await page.setViewportSize({width,height:800});assert(await page.locator('.home-filters').evaluate(el=>el.scrollWidth<=el.clientWidth),'Two controls fit '+width);}
 await screen.focus();await page.keyboard.press('ArrowDown');await page.screenshot({path:'dist/qa/music-home-display-controls.png'});await page.keyboard.press('Escape');
 await page.evaluate(()=>{delete testHass.states['script.twinkly_toggle'];calls.length=0;});await twinkly.click();assert.equal(await page.evaluate(()=>calls.length),0,'Missing script must not bypass guard with light service');
 assert.deepEqual(errors,[]);console.log('Music Home browser checks passed: read-only startup, MA schemas, navigation, playback placement, responsive views, escaping, stale search and HA push handling. Mock HA/MA, not live speakers.');
}catch(e){if(page)console.log('MUSIC_QA_DEBUG '+JSON.stringify(await page.evaluate(()=>({calls:calls.slice(-15),content:card.shadowRoot.querySelector('main').textContent,view:card._view,request:card._request}))));throw e;}finally{await browser?.close();server.kill();}})().catch(e=>{console.error(e);process.exit(1);});
