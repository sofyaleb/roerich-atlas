(function(){
 'use strict';
 const data=ROERICH_TEXT_ANALYSIS;
 let mode='words',word=data.titleWords[0],topic=data.themes.find(g=>g.id==='theme-war'),loan=data.loanGroups[3];
 $('#text-basis').textContent=`Проверено ${data.checkedRecords} музейных записей · ${data.descriptionCount} индивидуальных описаний после отделения общих текстов`;
 $('#topic-basis').textContent=`Число описаний с упоминанием темы · из ${data.descriptionCount}`;
 const descWord=n=>n%10===1&&n%100!==11?'описание':n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?'описания':'описаний';
 function examples(selector,g,showDates=false){
  const indices=[0,Math.floor(g.ids.length/2),g.ids.length-1];
  const ids=[...new Set(indices.map(i=>g.ids[i]))].filter(Boolean);
  $(selector).innerHTML=ids.map(id=>{const w=byId.get(id),dates=data.loanRecords[id];return `<button class="text-art" data-text-art="${id}" aria-label="Открыть: ${escapeHTML(w.title)}, ${escapeHTML(w.dateLabel)}"><img src="${escapeHTML(w.image)}" alt="" loading="lazy"><span>${escapeHTML(w.title)}</span><small>${showDates&&dates?`${dates.loanYear} · передача<br>${dates.acquisitionYear} · приобретение`:escapeHTML(w.dateLabel)}</small></button>`;}).join('');
 }
 function rows(selector,groups,selected,kind){
  const max=Math.max(...groups.map(g=>g.count));
  $(selector).innerHTML=groups.map(g=>`<button class="text-bar" data-text-kind="${kind}" data-text-group="${g.id}" aria-pressed="${g.id===selected.id}" aria-label="${escapeHTML(g.label)}: ${g.count}. Выбрать группу"><span class="text-bar-label">${escapeHTML(g.label)}</span><span class="text-bar-track" aria-hidden="true"><i style="width:${g.count/max*100}%;${g.color?'background:'+g.color:''}"></i></span><strong>${g.count}</strong></button>`).join('');
 }
 function updateWord(){
  rows('#word-bars',mode==='words'?data.titleWords:data.colors,word,'word');
  $('#word-selected').textContent=`${word.label} · ${word.count} ${mode==='words'?plural(word.count):descWord(word.count)}`;
  $('#word-rule').textContent=word.rule;
  $('#word-gallery').textContent=`Показать ${word.count} ${plural(word.count)}`;
  examples('#word-examples',word);
 }
 function setMode(next){
  mode=next;word=(mode==='words'?data.titleWords:data.colors)[0];
  $$('[data-text-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.textMode===mode)));
  $('#words-kicker').textContent=mode==='words'?'СЛОВА В НАЗВАНИЯХ':'ЦВЕТ В МУЗЕЙНЫХ ОПИСАНИЯХ';
  $('#words-title').innerHTML=mode==='words'?'Слова, которые<br><em>возвращаются.</em>':'Цвет,<br><em>названный словами.</em>';
  $('#words-description').textContent=mode==='words'?'Восемь групп слов. Сколько произведений содержат их в названии?':'Какие оттенки называют музейные авторы, описывая новосибирское собрание Рериха.';
  $('#words-basis').textContent=mode==='words'?`Число произведений · все ${data.checkedRecords} названий`:'Число описаний · Новосибирский государственный художественный музей · 60 работ';
  $('#words-note').textContent=mode==='words'?'Разные формы слова объединены. Одна работа может входить в несколько групп. Для англоязычных названий использован русский перевод из атласа.':'Семь групп оттенков. Это слова музейных описаний, а не измерение цвета на изображениях. Замечания о подписях и монограммах исключены; группы могут пересекаться.';
  updateWord();
 }
 function updateTopic(){
  rows('#topic-bars',data.themes,topic,'topic');
  $('#topic-selected').textContent=`${topic.label} · ${topic.count} ${descWord(topic.count)}`;
  $('#topic-rule').textContent=`Ищем слова и их формы: ${topic.rule.toLowerCase()}.`;
  $('#topic-gallery').textContent=`Показать ${topic.count} ${plural(topic.count)}`;
  examples('#topic-examples',topic);
 }
 function updateLoan(){
  const max=30;
  $('#loan-bars').innerHTML=data.loanGroups.map(g=>`<button class="loan-bar" data-text-kind="loan" data-text-group="${g.id}" aria-pressed="${g.id===loan.id}" aria-label="${g.label}: ${g.count} ${plural(g.count)}. Выбрать интервал"><span class="loan-plot"><i style="height:${g.count/max*100}%"><strong>${g.count}</strong></i></span><span>${g.label}</span></button>`).join('');
  $('#loan-selected').textContent=`${loan.label} · ${loan.count} ${plural(loan.count)}`;
  const gaps=[...new Set(loan.ids.map(id=>data.loanRecords[id].acquisitionYear-data.loanRecords[id].loanYear))].sort((a,b)=>a-b);
  $('#loan-detail').textContent=`В этой группе разница между двумя музейными датами: ${gaps.join(', ')} ${gaps.length===1&&gaps[0]===3?'года':'лет'}.`;
  $('#loan-gallery').textContent=`Показать ${loan.count} ${plural(loan.count)}`;
  examples('#loan-examples',loan,true);
 }
 function showGroup(group){
  Object.assign(state,{from:1890,to:1947,period:'all',textGroup:group.id,source:'all',kind:'all',medium:'all',exact:false,query:'',saved:false,sort:'featured',limit:12});
  $('#search').value='';$('#source-filter').value='all';$('#kind-filter').value='all';$('#sort').value='featured';render();
  $('#collection').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  $('#collection-title').focus({preventScroll:true});
 }
 $('#text-insights').addEventListener('click',e=>{
  const modeButton=e.target.closest('[data-text-mode]');if(modeButton){setMode(modeButton.dataset.textMode);return;}
  const art=e.target.closest('[data-text-art]');if(art){openArt(art.dataset.textArt);return;}
  const b=e.target.closest('[data-text-kind]');if(!b)return;
  const group=textGroups.get(b.dataset.textGroup);
  if(b.dataset.textKind==='word'){word=group;updateWord();}
  else if(b.dataset.textKind==='topic'){topic=group;updateTopic();}
  else{loan=group;updateLoan();}
 });
 $('#word-gallery').addEventListener('click',()=>showGroup(word));
 $('#topic-gallery').addEventListener('click',()=>showGroup(topic));
 $('#loan-gallery').addEventListener('click',()=>showGroup(loan));
 $('#text-coverage').innerHTML=data.coverage.map(c=>`<tr><th scope="row">${escapeHTML(museumLabel(c.source))}</th><td>${c.checked}</td><td>${c.individualDescriptions}</td></tr>`).join('');
 setMode('words');updateTopic();updateLoan();
})();
