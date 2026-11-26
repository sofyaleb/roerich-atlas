(function(){
 'use strict';
 const root=document.querySelector('#research');
 if(!root||!window.ROERICH_RESEARCH)return;
 const R=window.ROERICH_RESEARCH,A=R.analysis;
 const q=s=>root.querySelector(s), qa=s=>[...root.querySelectorAll(s)];
 const e=escapeHTML;
 const full=new Set(['full_article','full_chapter']);
 const statuses={full_article:'Статья прочитана',full_chapter:'Статья в сборнике прочитана',selected_sections:'Прочитаны отдельные разделы',selected_chapter:'Прочитан один очерк',abstract_only:'Только аннотация и примечания',publisher_extract:'Только издательский фрагмент',metadata_only:'Книга не прочитана',full_popular_article:'Популярная статья прочитана',unavailable:'Текст недоступен',excluded_wrong_artist:'Исключено: Святослав Рерих',full_catalogue_record:'Музейная карточка прочитана',search_extract:'Определение в поисковой копии'};
 const groups={full:[...full],selected:['selected_sections','selected_chapter'],partial:['abstract_only','publisher_extract','search_extract'],unread:['metadata_only','unavailable'],museum:['full_popular_article','full_catalogue_record'],excluded:['excluded_wrong_artist']};
 const materials=[
  {id:'tempera_without_oil_mention',label:'Темпера, без упоминания масла',color:'var(--swatch3)'},
  {id:'oil_tempera_named',label:'Oil tempera',color:'var(--swatch5)'},
  {id:'tempera_and_oil',label:'Указаны и темпера, и масло',color:'#9c7649'},
  {id:'oil_without_tempera_mention',label:'Масло, без упоминания темперы',color:'var(--swatch2)'},
  {id:'other_or_unspecified',label:'Другие / не указано',color:'#bdb8c2'}
 ];
 function mediumGroup(medium){
  if(/\boil[ -]+tempera\b|маслян\S*\s+темпер/i.test(medium))return 'oil_tempera_named';
  const t=/темпер|tempera/i.test(medium),o=/масл|\boil\b/i.test(medium);
  return t&&o?'tempera_and_oil':t?'tempera_without_oil_mention':o?'oil_without_tempera_mention':'other_or_unspecified';
 }
 let active='findings',selectedYear=1919,selectedPeriod=2,selectedMaterial='oil_tempera_named';
 const motion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
 function selectTab(name,updateHash=true){
  if(!q(`#research-${name}`))return;
  active=name;
  qa('[role=tab]').forEach(b=>{const on=b.dataset.researchTab===name;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;});
  qa('[role=tabpanel]').forEach(p=>p.hidden=p.id!==`research-${name}`);
  if(updateHash)history.replaceState(null,'',location.pathname+location.search+'#research-'+name);
 }
 q('.research-tabs').addEventListener('click',event=>{const b=event.target.closest('[data-research-tab]');if(b)selectTab(b.dataset.researchTab);});
 q('.research-tabs').addEventListener('keydown',event=>{
  const tabs=qa('[role=tab]'),i=tabs.indexOf(document.activeElement);if(i<0)return;
  let next;if(event.key==='ArrowRight')next=(i+1)%tabs.length;else if(event.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;
  event.preventDefault();tabs[next].focus();selectTab(tabs[next].dataset.researchTab);
 });
 q('#research-findings-list').innerHTML=R.findings.map(f=>`<article class="research-finding"><h3>${f.title}</h3><div>${f.html}</div></article>`).join('');

 function showYearWorks(){
  Object.assign(state,{from:selectedYear,to:selectedYear,medium:'all',textGroup:'all',exact:true,query:'',source:'all',kind:'all',saved:false,sort:'featured',limit:12});
  $('#search').value='';$('#source-filter').value='all';$('#kind-filter').value='all';$('#sort').value='featured';syncPeriod();render();
  $('#collection').scrollIntoView({behavior:motion()});$('#collection-title').focus({preventScroll:true});
 }
 q('#research-year-gallery').addEventListener('click',showYearWorks);
 q('#research-year-bars').innerHTML=A.author_list_comparison.map(r=>`<button class="research-year" data-research-year="${r.year}" aria-pressed="${r.year===selectedYear}" aria-label="${r.year}: ${r.author_list_named_works} работ в авторском списке; ${r.atlas_exact_year_records} в атласе с точным годом${r.year===1919?'; в списке выделен блок из 95 рисунков':''}"><span class="research-year-pair" aria-hidden="true"><span class="research-year-column" style="--bar-height:${r.author_list_named_works/150*100}%"><small>${r.author_list_named_works}</small>${r.year===1919?'<i class="research-drawings" style="--drawing-height:'+95/135*100+'%"></i>':''}</span><span class="research-year-column atlas" style="--bar-height:${r.atlas_exact_year_records/150*100}%"><small>${r.atlas_exact_year_records}</small></span></span><span class="research-year-label">${r.year}</span></button>`).join('');
 q('#research-year-table').innerHTML=A.author_list_comparison.map(r=>`<tr><th scope="row">${r.year}</th><td>${r.author_list_named_works}</td><td>${r.atlas_exact_year_records}</td><td>${r.year===1919?'95; номера 16–110':'Не выделено в этом сравнении'}</td></tr>`).join('');
 function updateYear(){
  const r=A.author_list_comparison.find(row=>row.year===selectedYear);
  qa('[data-research-year]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.researchYear===selectedYear)));
  q('#research-year-value').textContent=selectedYear;
  q('#research-author-number').textContent=r.author_list_named_works;
  q('#research-atlas-number').textContent=r.atlas_exact_year_records;
  q('#research-year-explanation').textContent=selectedYear===1919?'В авторском списке за этот год есть блок из 95 рисунков. Поэтому 135 работ нельзя назвать 135 написанными картинами.':'Это два разных корпуса. Список включает разные виды работ и известные пропуски; атлас объединяет доступные записи шести собраний.';
  q('#research-year-gallery').textContent=`Посмотреть ${r.atlas_exact_year_records} ${plural(r.atlas_exact_year_records)} ${selectedYear} года`;
 }
 q('#research-year-bars').addEventListener('click',event=>{const b=event.target.closest('[data-research-year]');if(b){selectedYear=+b.dataset.researchYear;updateYear();}});

 q('#research-tech-legend').innerHTML=materials.map(m=>`<span><i style="--research-color:${m.color}" aria-hidden="true"></i>${e(m.label)}</span>`).join('');
 q('#research-tech-rows').innerHTML=A.editorial_periods.map((p,i)=>`<button class="research-tech-row" data-research-period="${i}" aria-pressed="${i===selectedPeriod}" aria-label="${p.start}–${p.end}: ${p.n_exact} ${plural(p.n_exact)} с точным годом. Выбрать период"><span>${p.start}–${p.end}</span><span class="research-tech-stack" aria-hidden="true">${materials.map(m=>`<i style="--research-color:${m.color};width:${(p.medium_mentions[m.id]||0)/p.n_exact*100}%"></i>`).join('')}</span><span class="research-tech-n">${p.n_exact}</span></button>`).join('');
 function updateMaterials(){
  const p=A.editorial_periods[selectedPeriod];
  qa('[data-research-period]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.researchPeriod===selectedPeriod)));
  q('#research-tech-period').textContent=`${p.start}–${p.end} · ${p.n_exact} ${plural(p.n_exact)}`;
  q('#research-tech-list').innerHTML=materials.map(m=>`<button class="research-tech-key" data-research-medium="${m.id}" aria-pressed="${m.id===selectedMaterial}" ${p.medium_mentions[m.id]?'':'disabled'} aria-label="${e(m.label)}: ${p.medium_mentions[m.id]||0}. Показать примеры"><i style="--research-color:${m.color}" aria-hidden="true"></i><span>${e(m.label)}</span><strong>${p.medium_mentions[m.id]||0}</strong></button>`).join('');
  const rows=works.filter(w=>!w.approximate&&w.yearStart===w.yearEnd&&w.yearStart>=p.start&&w.yearStart<=p.end&&mediumGroup(w.medium)===selectedMaterial);
  q('#research-tech-examples-label').textContent=`Примеры: ${materials.find(m=>m.id===selectedMaterial).label}`;
  q('#research-tech-samples').innerHTML=rows.slice(0,3).map(w=>`<button class="research-sample" data-research-art="${e(w.id)}" aria-label="Открыть ${e(w.title)}, ${e(w.dateLabel)}"><img src="${e(w.image)}" alt="" loading="lazy"><span>${e(w.title)}</span><small>${e(w.dateLabel)}</small></button>`).join('');
 }
 q('#research-tech-rows').addEventListener('click',event=>{const b=event.target.closest('[data-research-period]');if(!b)return;selectedPeriod=+b.dataset.researchPeriod;const p=A.editorial_periods[selectedPeriod];if(!p.medium_mentions[selectedMaterial])selectedMaterial=materials.find(m=>p.medium_mentions[m.id]).id;updateMaterials();});
 q('#research-tech-list').addEventListener('click',event=>{const b=event.target.closest('[data-research-medium]');if(b){selectedMaterial=b.dataset.researchMedium;updateMaterials();}});
 q('#research-tech-samples').addEventListener('click',event=>{const b=event.target.closest('[data-research-art]');if(b)openArt(b.dataset.researchArt);});
 const normalize=s=>String(s).toLocaleLowerCase('ru').replace(/ё/g,'е');
 function renderBibliography(){
  const term=normalize(q('#research-bib-search').value.trim()),filter=q('#research-bib-filter').value;
  const rows=R.bibliography.filter(b=>(filter==='all'||groups[filter].includes(b.reading_status))&&(!term||normalize([b.authors,b.title,b.year,b.publication,b.annotation,b.category].join(' ')).includes(term)));
  q('#research-bib-count').textContent=`Показано ${rows.length} из ${R.bibliography.length}. Полностью прочитаны 7 научных статей и глав; остальные статусы указаны отдельно.`;
  q('#research-bib-empty').hidden=rows.length>0;
  q('#research-bib-list').innerHTML=rows.map(b=>`<details class="research-bib-entry" id="research-bib-${b.id}"><summary><span><span class="research-bib-author">${e(b.authors)} · ${e(b.year)}</span><span class="research-bib-title">${e(b.title)}</span></span><span class="research-bib-status">${e(statuses[b.reading_status])}</span></summary><div class="research-bib-body"><p class="research-bib-type">${e(b.category)}. ${e(b.publication)}</p><p><strong>Что прочитано.</strong> ${e(b.actually_read)}</p><p><strong>Что даёт атласу.</strong> ${e(b.annotation)}</p><p><strong>Насколько надёжен источник.</strong> ${e(b.reliability)}</p><div class="research-bib-links">${b.url?`<a href="${e(b.url)}" target="_blank" rel="noopener noreferrer">Открыть источник</a>`:'<span>Исключено после просмотра обложки: издание посвящено другому художнику.</span>'}${b.doi?`<a href="https://doi.org/${e(b.doi)}" target="_blank" rel="noopener noreferrer">DOI: ${e(b.doi)}</a>`:''}<a href="research/#${b.id}">В полном обзоре</a></div></div></details>`).join('');
 }
 q('#research-bib-search').addEventListener('input',renderBibliography);
 q('#research-bib-filter').addEventListener('change',renderBibliography);
 q('#research-bib-reset').addEventListener('click',()=>{q('#research-bib-search').value='';q('#research-bib-filter').value='all';renderBibliography();q('#research-bib-search').focus();});
 function showReference(id,scroll=true){
  if(!R.bibliography.some(b=>b.id===id))return;
  q('#research-bib-search').value='';q('#research-bib-filter').value='all';renderBibliography();selectTab('bibliography',false);
  const row=q('#research-bib-'+id);row.open=true;
  history.replaceState(null,'',location.pathname+location.search+'#research-bib-'+id);
  if(scroll){row.scrollIntoView({behavior:motion(),block:'start'});row.querySelector('summary').focus({preventScroll:true});}
 }
 root.addEventListener('click',event=>{const link=event.target.closest('[data-research-ref]');if(link){event.preventDefault();showReference(link.dataset.researchRef);}});
 function resolveHash(scroll=false){
  const hash=location.hash;
  if(/^#research-bib-B\d+$/.test(hash)){showReference(hash.replace('#research-bib-',''),scroll);return;}
  const name=hash.replace('#research-','');
  if(['findings','comparison','materials','bibliography'].includes(name)){selectTab(name,false);if(scroll)root.scrollIntoView({behavior:motion()});}
 }
 window.addEventListener('hashchange',()=>resolveHash(true));
 renderBibliography();updateYear();updateMaterials();resolveHash();
})();
