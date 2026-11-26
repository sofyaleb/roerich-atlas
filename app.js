'use strict';
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const escapeHTML = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const works = window.ROERICH_WORKS;
const museums = window.ROERICH_MUSEUMS.filter(m=>works.some(w=>w.source===m.id));
const museumById = new Map(museums.map(m=>[m.id,m]));
const museumLabel = id => {const m=museumById.get(id);return m?`${m.name}, ${m.city}`:id;};
const textGroups = new Map([...ROERICH_TEXT_ANALYSIS.titleWords,...ROERICH_TEXT_ANALYSIS.colors,...ROERICH_TEXT_ANALYSIS.themes,...ROERICH_TEXT_ANALYSIS.loanGroups].map(g=>[g.id,{...g,idSet:new Set(g.ids)}]));
const byId = new Map(works.map(w => [w.id, w]));
const periods = [
 {id:'all',start:1890,end:1947,label:'Весь путь',date:'1890-е — 1947',color:'#9a8ca8',title:'От древней Руси до Гималаев',text:'История, театр, странствия и горы. Следуйте за художником через шесть глав его творческой жизни.'},
 {id:'russia',start:1890,end:1906,label:'Истоки и Русь',date:'1890-е — 1906',color:'#bda58e',title:'В поисках древней Руси',text:'Учёба у Куинджи, археология и путешествия по русским городам. Предания, ладьи, крепости и древние обряды становятся языком молодого художника.'},
 {id:'theatre',start:1907,end:1916,label:'Миф и театр',date:'1907 — 1916',color:'#a8b6a4',title:'Когда картина становится сценой',text:'Былинные герои, монументальные панно и театральные декорации. Работа для «Русских сезонов» Дягилева и создание мира «Весны священной».'},
 {id:'north',start:1917,end:1919,label:'Север и Европа',date:'1917 — 1919',color:'#89a8b2',title:'Северная тишина',text:'Карелия, Скандинавия, затем Лондон. Скалы и озёра соседствуют с символическими образами, предчувствиями и размышлениями о пути.'},
 {id:'america',start:1920,end:1923,label:'Америка',date:'1920 — 1923',color:'#c2a8bb',title:'По другую сторону океана',text:'Выставки в США, пейзажи Нью-Мексико и острова Монхеган. В Нью-Йорке рождаются новые культурные проекты; в 1923 году начинается путь в Индию.'},
 {id:'expedition',start:1924,end:1928,label:'Большой путь',date:'1924 — 1928',color:'#9b8cb8',title:'Через Центральную Азию',text:'От Сиккима и Ладакха — к Алтаю, Монголии и Тибету. Путешествие наполняет живопись горными хребтами, монастырями и легендами Востока.'},
 {id:'india',start:1929,end:1947,label:'Гималаи и Индия',date:'1929 — 1947',color:'#797aa6',title:'Там, где горы встречают небо',text:'Долина Кулу становится домом. Тысячи оттенков гор, образы духовных исканий и возвращение к русским сюжетам; в 1934–1935 годах — новая экспедиция в Азию.'}
];
const themes = {
 himalayas:{title:'Гималаи',year:1933,id:'nrm-700125',image:'assets/himalayas-1933.jpg',colors:['#202c4c','#327b9d','#7776ad','#a087b9','#efb4ac'],accent:'#71638d',deep:'#292440',tint:'#eae5f1',bg:'#f6f5f8'},
 kanchenjunga:{title:'Канченджанга',year:1936,id:'nrm-700168',image:'assets/kanchenjunga-1936.jpg',colors:['#21324a','#336c99','#8badd2','#d0c6bc','#e7c5a5'],accent:'#476b91',deep:'#223850',tint:'#e3eaf1',bg:'#f5f7fa'},
 bridge:{title:'Мост Славы',year:1923,id:'nrm-700043',image:'assets/bridge-1923.jpg',colors:['#343d46','#67766c','#8c9e9d','#c4ab8f','#e4c9a4'],accent:'#687b73',deep:'#2c423d',tint:'#e5ebe5',bg:'#f5f7f5'}
};
const featured = ['nrm-700125','rm-6907','nrm-700193','nrm-700043','rm-2270','nrm-700053','rm-18995','nrm-700168','rm-18688','nrm-700035','rm-28839','nrm-700024','rm-7548','rm-28836','nrm-700178','rm-28838','rm-2663','nrm-700055','rm-29004','nrm-700135','rm-18692','nrm-700038','rm-49552','nrm-700101'];
let favorites;
try { favorites = new Set(JSON.parse(localStorage.getItem('roerich-favorites') || '[]').filter(id => byId.has(id))); } catch { favorites = new Set(); }
let theme = 'himalayas';
try { if(themes[localStorage.getItem('roerich-theme')]) theme=localStorage.getItem('roerich-theme'); } catch {}
let state={from:1890,to:1947,period:'all',query:'',source:'all',kind:'all',medium:'all',textGroup:'all',exact:false,sort:'featured',saved:false,limit:12,view:'grid'};
let filtered = [], currentArt = null, modalSequence = [], toastTimer;
let artViewer = null, viewerTimeout = null, viewerGeneration = 0;
function normalize(s){ return String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[«»“”"']/g,''); }
function plural(n){return n%10===1&&n%100!==11?'произведение':n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?'произведения':'произведений';}
function noYearFilter(w){return (state.textGroup==='all'||textGroups.get(state.textGroup)?.idSet.has(w.id))&&(!state.exact||!w.approximate)&&(state.medium==='all'||RoerichAnalysis.technique(w)===state.medium)&&(state.source==='all'||w.source===state.source)&&(state.kind==='all'||w.kind===state.kind)&&(!state.saved||favorites.has(w.id))&&normalize([w.title,w.originalTitle,w.notes,w.series,w.variants,w.collection,w.dateLabel,w.medium].join(' ')).includes(normalize(state.query));}
function overlaps(w){ return (w.yearStart??1890)<=state.to && (w.yearEnd??1947)>=state.from; }
function getFiltered(){
 const result=works.filter(w=>noYearFilter(w)&&overlaps(w));
 return result.sort((a,b)=>{
  if(state.sort==='title')return a.title.localeCompare(b.title,'ru');
  if(state.sort==='featured'){
   const ai=featured.indexOf(a.id),bi=featured.indexOf(b.id);
   if(ai>=0||bi>=0)return (ai<0?9999:ai)-(bi<0?9999:bi);
  }
  return (state.sort==='desc'?-1:1)*((a.yearStart??1948)-(b.yearStart??1948)) || a.title.localeCompare(b.title,'ru');
 });
}
function renderPeriods(){ $('#periods').innerHTML=periods.map(p=>`<button class="period ${state.period===p.id?'selected':''}" data-period="${p.id}" aria-pressed="${state.period===p.id}" style="--period-color:${p.color}"><small>${p.date}</small><span>${p.label}</span></button>`).join(''); }
const chapterWorks={all:'nrm-700125',russia:'rm-6907',theatre:'rm-18995',north:'nrm-700030',america:'nrm-700043',expedition:'nrm-700053',india:'nrm-700168'};
function renderTimeline(){
 const exact=works.filter(w=>!w.approximate&&noYearFilter(w));
 const counts=Array.from({length:58},(_,i)=>exact.filter(w=>w.yearStart===1890+i).length);
 const max=Math.max(1,...counts);
 $('#timeline').innerHTML=counts.map((n,i)=>{
  const year=1890+i,p=periods.slice(1).find(p=>year>=p.start&&year<=p.end),outside=year<state.from||year>state.to;
  return `<button class="bar-button ${outside?'outside':''}" data-year="${year}" style="--period-color:${p.color}" aria-label="${year}: ${n} ${plural(n)} с точной датировкой" aria-pressed="${state.from===year&&state.to===year}"><span class="bar" style="height:${n?Math.max(5,n/max*100):2}%"></span><span class="bar-tooltip">${year} · ${n} ${plural(n)}</span></button>`;
 }).join('');
 $('#year-from').value=state.from;$('#year-to').value=state.to;
 const p=periods.find(p=>p.id===state.period);
 $('#range-label').textContent=p?p.label:`${state.from}${state.to!==state.from?' — '+state.to:''}`;
 const uncertain=filtered.filter(w=>w.approximate).length;
 $('#uncertain-note').textContent=`${uncertain} с неточной датировкой · в галерее`;
 $('#chapter-years').textContent=p?p.date:`${state.from} — ${state.to}`;
 $('#chapter-title').textContent=p?p.title:state.from===state.to?`${state.from} год`:'Ваш отрезок творческого пути';
 $('#chapter-text').textContent=p?p.text:'В подборке — работы с точными датами и произведения, возможная датировка которых пересекается с выбранным диапазоном. Откройте картину, чтобы узнать больше.';
 $('#chapter-count').textContent=`${filtered.length} ${plural(filtered.length)}${state.period==='all'?' в подборке':' в этой главе'}`;
 const chapterWork=(p&&filtered.find(w=>w.id===chapterWorks[p.id]))||filtered[0];
 $('#chapter-art').hidden=!chapterWork;
 if(chapterWork){$('#chapter-art').dataset.art=chapterWork.id;$('#chapter-art').setAttribute('aria-label',`Открыть картину: ${chapterWork.title}`);$('#chapter-image').src=chapterWork.image;$('#chapter-image').alt=chapterWork.title;$('#chapter-image-caption').textContent=`${chapterWork.title} · ${chapterWork.dateLabel}`;}
}
function bookmarkIcon(){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4z"/></svg>';}
function renderGallery(){
 $('#gallery').classList.toggle('list-mode',state.view==='list');
 $('#gallery').innerHTML=filtered.slice(0,state.limit).map(w=>`<article class="art-card"><button class="art-open" data-art="${escapeHTML(w.id)}" aria-label="${escapeHTML(w.title)}, ${escapeHTML(w.dateLabel)} — открыть картину"><div class="art-thumbnail"><img src="${escapeHTML(w.image)}" alt="${escapeHTML(w.title)}" loading="lazy" decoding="async"><span class="view-work">Рассмотреть <span aria-hidden="true">+</span></span></div><span class="art-year">${escapeHTML(w.dateLabel)}</span><h3>${escapeHTML(w.title)}</h3><p class="museum-name">${escapeHTML(museumLabel(w.source))}</p></button><button class="save-card ${favorites.has(w.id)?'saved':''}" data-save="${w.id}" aria-label="${favorites.has(w.id)?'Убрать из избранного':'Сохранить в избранное'}: ${escapeHTML(w.title)}" aria-pressed="${favorites.has(w.id)}">${bookmarkIcon()}</button></article>`).join('');
 $$('#gallery img').forEach(img=>img.addEventListener('error',()=>{
  const fallback=document.createElement('span');fallback.className='image-fallback';fallback.textContent='Репродукция на сайте музея';img.replaceWith(fallback);
 },{once:true}));
 $('#result-count').textContent=filtered.length;
 $('#collection-title').textContent=state.saved?'Избранное':'Произведения';
 $('#empty-state').hidden=!!filtered.length;
 $('#empty-state h3').textContent=state.saved?'Здесь будут ваши открытия':'Пока ничего не найдено';
 $('#empty-state p').textContent=state.saved?'Сохраняйте понравившиеся работы с помощью значка закладки. Если работы уже сохранены, попробуйте сбросить остальные фильтры.':'Попробуйте другой запрос или расширьте диапазон лет.';
 $('#load-more').hidden=state.limit>=filtered.length;
 $('#showing-count').textContent=filtered.length?`Показано ${Math.min(state.limit,filtered.length)} из ${filtered.length}`:'';
 const contexts=[];
 if(state.from!==1890||state.to!==1947)contexts.push(state.from===state.to?`${state.from} год`:`${state.from} — ${state.to}`);
 if(state.textGroup!=='all')contexts.push('По текстам: '+textGroups.get(state.textGroup).label);
 if(state.source!=='all')contexts.push(museumLabel(state.source));
 if(state.query)contexts.push(`«${state.query}»`);
 if(state.kind!=='all')contexts.push(state.kind==='painting'?'Живопись':'Графика');
 if(state.saved)contexts.push('Сохранённые вами работы');
 if(state.exact)contexts.push('Только точные даты');
 if(state.medium!=='all')contexts.push({tempera:'Темпера, включая смешанные техники',oil:'Масло без темперы',other:'Другие техники'}[state.medium]);
 $('#results-context').textContent=contexts.length?contexts.join(' · '):state.sort==='featured'?'Начните с этих картин — затем исследуйте всю коллекцию':'Вся коллекция · '+(state.sort==='asc'?'от ранних к поздним':state.sort==='desc'?'от поздних к ранним':'по названию');
 $('#clear-filters').hidden=!contexts.length;
 updateFavoriteUI();
}
function render(){filtered=getFiltered();renderPeriods();renderTimeline();renderGallery();updateURL();document.dispatchEvent(new Event("roerich:gallery-render"));}
function updateURL(){
 const params=new URLSearchParams();
 if(state.from!==1890)params.set('from',state.from);if(state.to!==1947)params.set('to',state.to);
 if(state.query)params.set('q',state.query);if(state.source!=='all')params.set('museum',state.source);if(state.kind!=='all')params.set('kind',state.kind);
 if(state.textGroup!=='all')params.set('text',state.textGroup);
 if(state.exact)params.set('exact','1');if(state.medium!=='all')params.set('medium',state.medium);
 if(state.sort!=='featured')params.set('sort',state.sort);if(state.saved)params.set('saved','1');
 try{history.replaceState(null,'',`${location.pathname}${params.size?'?'+params:''}${location.hash}`);}catch{}
}
function resetAll(){state={...state,from:1890,to:1947,period:'all',query:'',source:'all',kind:'all',medium:'all',textGroup:'all',exact:false,sort:'featured',saved:false,limit:12};$('#search').value='';$('#source-filter').value='all';$('#kind-filter').value='all';$('#sort').value='featured';render();}
function syncPeriod(){state.period=periods.find(p=>p.start===state.from&&p.end===state.to)?.id||'custom';}
function updateFavoriteUI(){ $('#fav-count').textContent=favorites.size;$('#fav-count').hidden=favorites.size===0;$('#favorites-toggle').setAttribute('aria-pressed',state.saved);$('#favorites-toggle').setAttribute('aria-label',favorites.size?`Избранные произведения: ${favorites.size}`:'Избранные произведения');if(currentArt)$('#art-favorite').textContent=favorites.has(currentArt)?'В избранном ✓':'В избранное'; }
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),2200);}
function toggleFavorite(id){
 if(favorites.has(id)){favorites.delete(id);toast('Убрано из избранного');}else{favorites.add(id);toast('Сохранено в избранном');}
 try{localStorage.setItem('roerich-favorites',JSON.stringify([...favorites]));}catch{toast('Сохранено до закрытия страницы');}
 filtered=getFiltered();renderGallery();renderTimeline();
}
function openDialog(name){const d=$(`#${name}-dialog`);if(d.open)return;d.showModal();document.body.style.overflow='hidden';}
function stopArtViewer(){
 viewerGeneration++;clearTimeout(viewerTimeout);
 if(artViewer){artViewer.destroy();artViewer=null;}
 $('#art-zoom').hidden=true;$('#zoom-tools').hidden=true;$('#zoom-status').hidden=true;
}
function startArtViewer(w){
 stopArtViewer();
 const original=$('#art-original-viewer');
 original.hidden=!(w.deepZoom||w.imageUrl);
 original.href=w.deepZoom?.viewerUrl||w.imageUrl||w.sourceUrl;
 if(!window.OpenSeadragon)return;
 const stage=$('#art-zoom'),status=$('#zoom-status'),generation=viewerGeneration;
 const high=w.deepZoom;
 let ready=false, failures=0;
 const qualityLabel=high?`Музейное изображение · ${high.width} × ${high.height} px`:`Размер музейной репродукции · ${w.imageWidth||''} × ${w.imageHeight||''} px`;
 stage.hidden=false;status.hidden=false;status.textContent=high?'Загружаем подробное изображение…':'Загружаем изображение…';
 const source=high?{Image:{xmlns:'http://schemas.microsoft.com/deepzoom/2008',Url:high.tilesUrl,Format:high.format,Overlap:high.overlap,TileSize:high.tileSize,Size:{Width:high.width,Height:high.height}}}:{type:'image',url:w.detailImage||w.image,buildPyramid:false};
 artViewer=OpenSeadragon({id:'art-zoom',tileSources:source,showNavigationControl:false,showNavigator:false,showFullPageControl:false,showSequenceControl:false,homeFillsViewer:false,visibilityRatio:1,constrainDuringPan:true,minZoomImageRatio:0.8,maxZoomPixelRatio:1.5,blendTime:0.15,animationTime:0.5,crossOriginPolicy:false,loadTilesWithAjax:false,imageLoaderLimit:5,gestureSettingsMouse:{clickToZoom:false,dblClickToZoom:true,scrollToZoom:true},gestureSettingsTouch:{pinchToZoom:true}});
 function fallback(){if(generation!==viewerGeneration||ready)return;stage.hidden=true;$('#zoom-tools').hidden=true;status.textContent=high?'Подробное изображение не загрузилось. Доступна ссылка на просмотр в музее.':'Показана доступная репродукция.';$('#art-image').hidden=false;}
 artViewer.addHandler('tile-drawn',()=>{if(generation!==viewerGeneration)return;if(!ready){ready=true;clearTimeout(viewerTimeout);$('#art-image').hidden=true;$('#zoom-tools').hidden=false;status.textContent=qualityLabel;}});
 artViewer.addHandler('open-failed',fallback);
 artViewer.addHandler('tile-load-failed',()=>{if(++failures>=3)fallback();});
 viewerTimeout=setTimeout(fallback,14000);
}
function openArt(id,keepSequence=false){
 const w=byId.get(id);if(!w)return;
 currentArt=id;if(!keepSequence)modalSequence=filtered.some(a=>a.id===id)?filtered.map(a=>a.id):[id];
 const img=$('#art-image');img.hidden=false;$('#art-image-error').hidden=true;img.src=w.detailImage||w.image;img.alt=`${w.title}, ${w.dateLabel}. Николай Рерих.`;
 $('#art-date').textContent=w.dateLabel;$('#art-title').textContent=w.title;
 $('#art-original').textContent=w.originalTitle?`${w.originalTitle}${w.titleTranslated?' · перевод названия':''}`:'';$('#art-original').hidden=!w.originalTitle;
 $('#art-notes').textContent=w.notes||'';
 $('#art-facts').innerHTML=[['Материал и техника',w.medium],['Размер, см',w.dimensions?.replace(/\s*см\.?$/,'')],['Собрание',w.collection],['Инвентарный номер',w.inventory],['Передача музею во временное пользование',ROERICH_TEXT_ANALYSIS.loanRecords[w.id]?.loanYear],['Приобретение музеем',ROERICH_TEXT_ANALYSIS.loanRecords[w.id]?.acquisitionYear],['Датировка',w.approximate?`${w.dateLabel} · неточная, по музейному источнику`:w.dateLabel]].filter(v=>v[1]).map(([a,b])=>`<dt>${escapeHTML(a)}</dt><dd>${escapeHTML(b)}</dd>`).join('');
 $('#art-source').href=w.sourceUrl;
 $('#art-prev').disabled=modalSequence.length<2;$('#art-next').disabled=modalSequence.length<2;
 document.dispatchEvent(new CustomEvent('roerich:art-open',{detail:{id}}));
 updateFavoriteUI();openDialog('art');$('#art-dialog').scrollTop=0;startArtViewer(w);
}
function stepArt(delta){if(modalSequence.length<2)return;const i=modalSequence.indexOf(currentArt);openArt(modalSequence[(i+delta+modalSequence.length)%modalSequence.length],true);}
function setTheme(name,persist=false){
 const t=themes[name];if(!t)return;theme=name;
 for(const k of ['accent','deep','tint','bg'])document.documentElement.style.setProperty('--'+k,t[k]);
 t.colors.forEach((c,i)=>document.documentElement.style.setProperty('--swatch'+(i+1),c));
 $('#hero-image').src=t.image;$('#hero-image').alt=`Николай Рерих. ${t.title}, ${t.year}`;
 $('#brand-image').src=t.image;
 $('#header-palette-name').textContent=t.title;
 $('#palette-toggle').setAttribute('aria-label',`Выбрать цветовую палитру. Сейчас: ${t.title}`);
 $('#hero-caption-text').innerHTML=`${escapeHTML(t.title)}<small>${t.year} · Музей Николая Рериха, Нью-Йорк</small>`;
 $('#palette-story-image').src=t.image;
 $('#palette-story-image').alt=`${t.title}, ${t.year} — картина, определяющая палитру атласа`;
 $$('#inline-palettes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===name)));
 $('#palette-options').innerHTML=Object.entries(themes).map(([key,th])=>`<button class="palette-option" data-theme="${key}" aria-pressed="${key===theme}"><img src="${th.image}" alt="${th.title}"><span><strong>${th.title}</strong><small>${th.year} · Николай Рерих</small></span>${key===theme?'<span class="check">✓</span>':''}</button>`).join('');
 $('meta[name="theme-color"]').content=t.accent;
 if(persist){try{localStorage.setItem('roerich-theme',theme);}catch{}toast('Палитра: '+t.title);}
}
$('#chapter-art').addEventListener('click',e=>openArt(e.currentTarget.dataset.art));
$('#inline-palettes').addEventListener('click',e=>{const b=e.target.closest('[data-theme]');if(b)setTheme(b.dataset.theme,true);});
$('#periods').addEventListener('click',e=>{const b=e.target.closest('[data-period]');if(!b)return;const p=periods.find(p=>p.id===b.dataset.period);Object.assign(state,{from:p.start,to:p.end,period:p.id,limit:12});render();});
$('#timeline').addEventListener('click',e=>{const b=e.target.closest('[data-year]');if(!b)return;state.from=state.to=Number(b.dataset.year);state.limit=12;syncPeriod();render();});
function changeYear(which){const el=$('#year-'+which);if(!el.value||!Number.isFinite(Number(el.value))){el.value=state[which==='from'?'from':'to'];return;}const v=Math.min(1947,Math.max(1890,Math.round(Number(el.value))));state[which]=v;if(state.from>state.to)state[which==='from'?'to':'from']=v;state.limit=12;syncPeriod();render();}
$('#year-from').addEventListener('change',()=>changeYear('from'));$('#year-to').addEventListener('change',()=>changeYear('to'));
$('#reset').addEventListener('click',()=>{state.from=1890;state.to=1947;state.period='all';state.limit=12;render();});
$('#clear-filters').addEventListener('click',resetAll);$('#empty-reset').addEventListener('click',resetAll);
let searchTimer;$('#search').addEventListener('input',e=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>{state.query=e.target.value.trim();state.limit=12;render();},150);});
for(const [id,key] of [['source-filter','source'],['kind-filter','kind'],['sort','sort']])$('#'+id).addEventListener('change',e=>{state[key]=e.target.value;state.limit=12;render();});
$('#load-more').addEventListener('click',()=>{state.limit+=24;renderGallery();});
$('#gallery').addEventListener('click',e=>{const save=e.target.closest('[data-save]'),art=e.target.closest('[data-art]');if(save)toggleFavorite(save.dataset.save);else if(art)openArt(art.dataset.art);});
$('#favorites-toggle').addEventListener('click',()=>{state.saved=!state.saved;state.limit=12;render();$('#collection').scrollIntoView({behavior:'smooth'});});
$('#art-favorite').addEventListener('click',()=>toggleFavorite(currentArt));$('#hero-detail').addEventListener('click',()=>openArt(themes[theme].id));
$('#art-prev').addEventListener('click',()=>stepArt(-1));$('#art-next').addEventListener('click',()=>stepArt(1));
$('#art-image').addEventListener('error',()=>{$('#art-image').hidden=true;$('#art-image-error').hidden=false;});
for(const view of ['grid','list'])$('#'+view+'-view').addEventListener('click',()=>{state.view=view;for(const v of ['grid','list']){$('#'+v+'-view').classList.toggle('selected',v===view);$('#'+v+'-view').setAttribute('aria-pressed',v===view);}renderGallery();});
$$('[data-open]').forEach(b=>b.addEventListener('click',()=>openDialog(b.dataset.open)));
$$('.close-dialog').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
$$('dialog').forEach(d=>{d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();});d.addEventListener('close',()=>{document.body.style.overflow='';if(d.id==='palette-dialog')$('#palette-toggle').setAttribute('aria-expanded','false');if(d.id==='art-dialog'){stopArtViewer();d.classList.remove('expanded');$('#zoom-expand').textContent='Во весь экран';$('#zoom-expand').setAttribute('aria-pressed','false');}});});
function openPalette(){$('#palette-toggle').setAttribute('aria-expanded','true');openDialog('palette');}
$('#palette-toggle').addEventListener('click',openPalette);$('#bottom-palette').addEventListener('click',openPalette);
$('#palette-options').addEventListener('click',e=>{const b=e.target.closest('[data-theme]');if(b){setTheme(b.dataset.theme,true);$('#palette-dialog').close();}});
document.addEventListener('keydown',e=>{
 const typing=/INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
 if(e.key==='/'&&!typing&&!$('dialog[open]')){e.preventDefault();document.dispatchEvent(new Event('roerich:catalog-request'));$('#search').focus();$('#collection').scrollIntoView();}
 if($('#art-dialog').open&&!typing){if(e.key==='ArrowLeft')stepArt(-1);if(e.key==='ArrowRight')stepArt(1);}
});
function restoreURL(){const p=new URLSearchParams(location.search);for(const k of ['from','to'])if(/^\d{4}$/.test(p.get(k)||''))state[k]=Math.max(1890,Math.min(1947,Number(p.get(k))));if(state.from>state.to)[state.from,state.to]=[state.to,state.from];state.query=p.get('q')||'';state.textGroup=textGroups.has(p.get('text'))?p.get('text'):'all';state.source=museumById.has(p.get('museum'))?p.get('museum'):'all';state.kind=['painting','drawing'].includes(p.get('kind'))?p.get('kind'):'all';state.sort=['asc','desc','title'].includes(p.get('sort'))?p.get('sort'):'featured';state.saved=p.get('saved')==='1';state.exact=p.get('exact')==='1';state.medium=['tempera','oil','other'].includes(p.get('medium'))?p.get('medium'):'all';syncPeriod();$('#search').value=state.query;$('#source-filter').value=state.source;$('#kind-filter').value=state.kind;$('#sort').value=state.sort;}
$('#source-filter').innerHTML='<option value="all">Все музеи</option>'+museums.map(m=>`<option value="${m.id}">${escapeHTML(museumLabel(m.id))}</option>`).join('');
restoreURL();setTheme(theme);$('#total-count').textContent=works.length;render();

$('#zoom-in').addEventListener('click',()=>{if(artViewer){artViewer.viewport.zoomBy(1.5);artViewer.viewport.applyConstraints();}});
$('#zoom-out').addEventListener('click',()=>{if(artViewer){artViewer.viewport.zoomBy(1/1.5);artViewer.viewport.applyConstraints();}});
$('#zoom-reset').addEventListener('click',()=>artViewer?.viewport.goHome());
$('#zoom-expand').addEventListener('click',()=>{const d=$('#art-dialog'),expanded=d.classList.toggle('expanded');$('#zoom-expand').textContent=expanded?'С описанием':'Во весь экран';$('#zoom-expand').setAttribute('aria-pressed',String(expanded));requestAnimationFrame(()=>{if(artViewer){const area=$('#art-zoom');artViewer.viewport.resize(new OpenSeadragon.Point(area.clientWidth,area.clientHeight),true);artViewer.viewport.goHome(true);}});});

$$('.topbar nav a').forEach(link=>link.addEventListener('click',()=>{$$('.topbar nav a').forEach(item=>item.classList.toggle('active',item===link));}));
