(function(){
 'use strict';
 const data=RoerichAnalysis.summarize(works,periods);
 const describeMuseums=d=>museums.filter(m=>d.counts[m.id]).map(m=>`${museumLabel(m.id)}: ${d.counts[m.id]}`).join('; ');
 const segments=(d,vertical=false)=>museums.map(m=>`<i style="background:${m.color};${vertical?'height':'width'}:${d.total?(d.counts[m.id]||0)/d.total*100:0}%"></i>`).join('');
 function renderLegend(selector,d){$(selector).innerHTML=museums.map(m=>`<div class="museum-key ${d.counts[m.id]?'':'is-zero'}"><i style="background:${m.color}" aria-hidden="true"></i><span>${escapeHTML(m.name)}<small>${escapeHTML(m.city)}</small></span><strong>${d.counts[m.id]||0}</strong></div>`).join('');}
 const percent=new Intl.NumberFormat('ru-RU',{style:'percent',maximumFractionDigits:1});
 const selection={decade:data.decades[4],technique:data.techniques[data.techniques.length-1],year:data.topYears[0]};
 const decadeMax=Math.ceil(Math.max(...data.decades.map(d=>d.total))/50)*50;
 const yearMax=Math.ceil(Math.max(...data.topYears.map(d=>d.total))/10)*10;
 $('#insights-scope').textContent=`Все три графика посчитаны по всей коллекции атласа и не меняются от фильтров в галерее. Учтено ${data.exact} ${plural(data.exact)} с точным годом. Остальные ${data.uncertain} — с приблизительной или неизвестной датой — не распределены по периодам. Числа описывают нашу подборку, а не всё, что Рерих создал за свою жизнь.`;
 $('#insights-basis').textContent=`Вся коллекция · ${data.total} ${plural(data.total)} · ${data.exact} с точным годом`;
 $('#museum-bars').innerHTML=data.decades.map(d=>`<button class="insight-row" data-decade="${d.from}" aria-pressed="${d.from===selection.decade.from}" aria-label="${d.label}: ${d.total} ${plural(d.total)}. ${escapeHTML(describeMuseums(d))}. Выбрать период"><span class="insight-row-label">${d.label}</span><span class="insight-row-track" aria-hidden="true"><span class="insight-row-stack" style="width:${d.total/decadeMax*100}%">${segments(d)}</span></span><span class="insight-row-value">${d.total}</span></button>`).join('');
 $('#museum-axis').innerHTML=Array.from({length:6},(_,i)=>`<span>${i*decadeMax/5}</span>`).join('');
 $('#technique-bars').innerHTML=data.techniques.map(d=>`<button class="insight-row" data-tech-period="${d.id}" aria-pressed="${d.id===selection.technique.id}" aria-label="${d.label}, ${d.title}: темпера у ${d.tempera} из ${d.total} работ, ${d.share===null?'нет данных':percent.format(d.share)}. Выбрать период"><span class="insight-row-label">${d.label}</span><span class="insight-row-track percentage-track" aria-hidden="true"><span class="tempera-fill" style="width:${(d.share||0)*100}%"></span></span><span class="insight-row-value">${d.share===null?'—':percent.format(d.share)}</span></button>`).join('');
 $('#peak-bars').innerHTML=data.topYears.map(d=>`<button class="peak-bar-button" data-peak-year="${d.year}" aria-pressed="${d.year===selection.year.year}" aria-label="${d.year} год: ${d.total} ${plural(d.total)}. ${escapeHTML(describeMuseums(d))}. Выбрать год"><span class="peak-plot"><span class="peak-stack" style="height:${d.total/yearMax*100}%"><span class="peak-total">${d.total}</span>${segments(d,true)}</span></span><span class="peak-year">${d.year}</span></button>`).join('');
 $('#peak-scale').innerHTML=Array.from({length:6},(_,i)=>`<span>${yearMax-i*yearMax/5}</span>`).join('');
 function updateDecade(){
  const d=selection.decade;
  $$('#museum-bars button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.decade)===d.from)));
  $('#museum-selected').textContent=d.label;
  renderLegend('#museum-legend',d);
  $('#museum-detail').textContent=`Всего ${d.total} ${plural(d.total)} с точным годом. Числа рядом с названиями музеев относятся к выбранному десятилетию.`;
  $('#museum-gallery').textContent=`Показать ${d.total} ${plural(d.total)}`;
  $('#museum-gallery').disabled=!d.total;
 }
 function updateTechnique(){
  const d=selection.technique;
  $$('#technique-bars button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.techPeriod===d.id)));
  $('#technique-selected').textContent=`${d.title} · ${d.label}`;
  $('#technique-detail').textContent=`Темпера указана у ${d.tempera} из ${d.total} работ${d.share===null?'':` — ${percent.format(d.share)} подборки этого периода`}.`;
  $('#technique-gallery').textContent=`Показать ${d.tempera} ${plural(d.tempera)} с темперой`;
  $('#technique-gallery').disabled=!d.tempera;
 }
 function updateYear(){
  const d=selection.year;
  $$('#peak-bars button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.peakYear)===d.year)));
  $('#peak-selected-year').textContent=d.year;
  $('#peak-selected-count').textContent=`${d.total} ${plural(d.total)} в атласе`;
  renderLegend('#peak-legend',d);
  $('#peak-detail').textContent=`${d.total} ${plural(d.total)} с точным годом. Распределение по музеям показано под графиком.`;
  $('#peak-gallery').textContent=`Посмотреть работы ${d.year} года`;
  const rows=works.filter(w=>!w.approximate&&w.yearStart===d.year);
  const leadingMuseum=museums.reduce((best,m)=>(d.counts[m.id]||0)>(d.counts[best.id]||0)?m:best,museums[0]);
  const art=rows.find(w=>w.source===leadingMuseum.id&&w.kind==='painting')||rows[0];
  $('#peak-art').hidden=!art;
  if(art){$('#peak-art').dataset.art=art.id;$('#peak-art').setAttribute('aria-label',`Открыть картину: ${art.title}`);$('#peak-image').src=art.image;$('#peak-image').alt=art.title;$('#peak-image-caption').textContent=`${art.title} · ${art.dateLabel}`;}
 }
 $('#museum-bars').addEventListener('click',e=>{const b=e.target.closest('[data-decade]');if(!b)return;selection.decade=data.decades.find(d=>d.from===Number(b.dataset.decade));updateDecade();});
 $('#technique-bars').addEventListener('click',e=>{const b=e.target.closest('[data-tech-period]');if(!b)return;selection.technique=data.techniques.find(d=>d.id===b.dataset.techPeriod);updateTechnique();});
 $('#peak-bars').addEventListener('click',e=>{const b=e.target.closest('[data-peak-year]');if(!b)return;selection.year=data.topYears.find(d=>d.year===Number(b.dataset.peakYear));updateYear();});
 function showCollection(from,to,medium='all'){
  Object.assign(state,{from,to,medium,textGroup:'all',exact:true,query:'',source:'all',kind:'all',saved:false,sort:'featured',limit:12});
  $('#search').value='';$('#source-filter').value='all';$('#kind-filter').value='all';$('#sort').value='featured';syncPeriod();render();
  $('#collection').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  $('#collection-title').focus({preventScroll:true});
 }
 $('#museum-gallery').addEventListener('click',()=>showCollection(selection.decade.from,selection.decade.to));
 $('#technique-gallery').addEventListener('click',()=>showCollection(selection.technique.from,selection.technique.to,'tempera'));
 $('#peak-gallery').addEventListener('click',()=>showCollection(selection.year.year,selection.year.year));
 $('#peak-art').addEventListener('click',e=>openArt(e.currentTarget.dataset.art));
 updateDecade();updateTechnique();updateYear();
})();
