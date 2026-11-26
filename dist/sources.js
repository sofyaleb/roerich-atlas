(function(){
 'use strict';
 $('#museum-count').textContent=museums.length;
 $('#total-count').nextElementSibling.textContent=`${plural(works.length)} в атласе`;
 $('.sources-intro').textContent=`В атласе ${works.length} ${plural(works.length)} из ${museums.length} музейных собраний. Число у каждого источника показывает, сколько произведений добавлено сюда, а не сколько всего хранится в музее.`;
 $('#about-total').textContent=`${works.length} ${plural(works.length)}`;
 const count=id=>works.filter(w=>w.source===id).length;
 const discrepancy='<details class="source-discrepancy"><summary>Почему 220, если на сайте указано 210?</summary><p>В описании каталога музей указывает 210 работ. В <a href="https://roerich.org/data/sql-nrm-table1.tab" target="_blank" rel="noopener noreferrer">опубликованной музейной таблице</a> при загрузке было 220 отдельных записей. Число в атласе посчитано по таблице.</p></details>';
 $('#included-sources').innerHTML=museums.map(m=>`<article class="source-card"><div class="source-card-top"><span class="source-state">Включено в атлас</span><span class="source-number">${count(m.id)} <small>${plural(count(m.id))}</small></span></div><h3>${escapeHTML(m.name)}</h3><div class="source-city">${escapeHTML(m.city)}</div><p class="source-coverage">${escapeHTML(m.coverage)}</p><p>${escapeHTML(m.description)}</p><div class="source-actions"><a href="${escapeHTML(m.url)}" target="_blank" rel="noopener noreferrer">Открыть музейный источник</a><a href="?museum=${m.id}#collection">Посмотреть в атласе</a></div>${m.id==='nrm'?discrepancy:''}</article>`).join('');
 $('#about-sources').innerHTML=museums.map(m=>`<a href="${escapeHTML(m.url)}" target="_blank" rel="noopener noreferrer"><strong>${escapeHTML(museumLabel(m.id))}</strong><span>${count(m.id)} ${plural(count(m.id))} · ${escapeHTML(m.coverage.toLowerCase())}</span></a>`).join('');
})();
