(function () {
  'use strict';
  const T = window.ROERICH_TOPICS, e = escapeHTML;
  const panel = $('#collection-themes'), catalog = $('#collection-catalog');
  const tabAll = $('#collection-all-tab'), tabThemes = $('#collection-themes-tab');
  const routes = new Map(T.routes.map(r => [r.id, r]));
  let routeId = null, group = 'all', selectedYear = null, visibleIds = [];
  const motion = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  const groupName = id => T.groups.find(g => g.id === id)?.title || '';
  const memberships = id => T.routes.filter(r => r.ids.includes(id));
  const sourceLinks = id => T.stories[id].sources.map(s => `<a href="${e(s.url)}" target="_blank" rel="noopener noreferrer">${e(s.label)}</a>`).join('');
  function mode(on) {
    panel.hidden = !on; catalog.hidden = on;
    $('#collection .view-toggle').hidden = on; $('#result-count').hidden = on;
    $('#collection-title').textContent = on ? 'Произведения' : state.saved ? 'Избранное' : 'Произведения';
    for (const [tab, active] of [[tabThemes, on], [tabAll, !on]]) {
      tab.setAttribute('aria-selected', String(active)); tab.tabIndex = active ? 0 : -1;
    }
  }
  function go(hash, scroll = false) {
    if (location.hash !== hash) history.pushState(null, '', location.pathname + location.search + hash);
    resolveHash(scroll);
  }
  function landing() {
    routeId = null; group = 'all'; selectedYear = null; visibleIds = [];
    panel.innerHTML = `<p class="topics-intro">Выберите сюжет и пройдите по нему через разные годы. У каждой подборки свой взгляд на коллекцию; одна картина может появиться в нескольких темах.</p>
      <div class="topic-covers">${T.routes.map((r, i) => {
        const w = byId.get(r.cover);
        return `<a class="topic-cover ${i === 0 ? 'topic-cover-featured' : ''}" href="#theme-${r.id}" data-topic-route="${r.id}">
          <div class="topic-cover-image"><img src="${e(w.image)}" alt="${e(w.title)}" loading="lazy"></div>
          <div class="topic-cover-copy"><h3>${e(r.title)}</h3><p>${e(r.intro)}</p><span>${r.ids.length} ${plural(r.ids.length)}${i === 0 ? ' · истории сюжетов и хронология' : ''}</span></div>
        </a>`;
      }).join('')}</div>${method()}`;
  }
  function method() {
    return `<details class="topics-method"><summary>Как собраны темы</summary><p>${e(T.method)}</p><p>Тексты пересказаны по музейным источникам; ссылки доступны в карточках. Даты сохранены по каталогу. Числа описывают только эти подборки.</p><a href="research/thematic-curation.json" download>Скачать состав подборок и источники · JSON</a></details>`;
  }
  function chronology(r) {
    const exact = r.ids.map(id => byId.get(id)).filter(w => !w.approximate && w.yearStart === w.yearEnd);
    const approximate = r.ids.map(id => byId.get(id)).filter(w => w.approximate || w.yearStart !== w.yearEnd);
    const x = year => (year - 1904) / (1941 - 1904) * 100;
    return `<section class="topic-chronology" aria-labelledby="topic-time-title">
      <div class="topic-time-heading"><h4 id="topic-time-title">Возвращения к сюжетам</h4><p>Нажмите на число, чтобы увидеть работы этого года.</p></div><p class="topic-scroll-hint">Прокрутите шкалу вправо, чтобы увидеть поздние годы.</p>
      <div class="topic-time-scroll" role="region" aria-label="Хронология выбранных произведений. На узком экране прокручивается горизонтально" tabindex="0"><div class="topic-time-grid">
        ${T.groups.map(g => `<div class="topic-time-row"><span class="topic-time-label">${e(g.title)}</span><div class="topic-time-track">${[...new Set(exact.filter(w => T.stories[w.id].group === g.id).map(w => w.yearStart))].sort((a,b) => a-b).map(year => {
          const count = exact.filter(w => T.stories[w.id].group === g.id && w.yearStart === year).length;
          return `<button class="topic-time-point topic-group-${g.id}" style="left:${x(year)}%" data-topic-year="${year}" data-topic-year-group="${g.id}" aria-pressed="false" aria-label="${year} год, ${e(g.title)}: ${count} ${plural(count)}"><strong>${count}</strong><span>${year}</span></button>`;
        }).join('')}</div></div>`).join('')}
        <div class="topic-time-axis"><span>Год создания</span><div>${[1906,1910,1920,1930,1939].map(year => `<span style="left:${x(year)}%">${year}</span>`).join('')}</div></div>
      </div></div>
      <p class="topic-time-note">${exact.length} ${plural(exact.length)} с точным годом. Расстояние между точками соответствует времени; число внутри — количество работ в подборке.</p>
      <div class="topic-uncertain"><p>Без точного года</p>${approximate.map(w => `<button data-topic-art="${w.id}"><span>${e(w.title)}</span><strong>${e(w.dateLabel)}</strong></button>`).join('')}</div>
    </section>`;
  }
  function exhibition(r) {
    routeId = r.id; group = 'all'; selectedYear = null;
    const w = byId.get(r.cover);
    panel.innerHTML = `<a class="topic-back" href="#themes" data-topic-home>Все темы</a>
      <div class="topic-exhibition-hero">
        <div class="topic-exhibition-copy"><h3 id="topic-exhibition-title" tabindex="-1">${e(r.title)}</h3><p>${e(r.intro)}</p><span class="topic-total">${r.ids.length} ${plural(r.ids.length)} в подборке</span></div>
        <figure><button data-topic-art="${w.id}" aria-label="Рассмотреть: ${e(w.title)}"><img src="${e(w.image)}" alt="${e(w.title)}"></button><figcaption>${e(w.title)} · ${e(w.dateLabel)}</figcaption></figure>
      </div>
      ${r.id === 'myths' ? chronology(r) : ''}
      <div class="topic-works-heading"><h4 id="topic-works-title">${r.id === 'myths' ? 'От героя к истории' : 'В этой теме'}</h4>
      ${r.id === 'myths' ? `<div class="topic-group-tabs" role="group" aria-label="Сюжеты"><button data-topic-group="all" aria-pressed="true">Все сюжеты <span>16</span></button>${T.groups.map(g => `<button data-topic-group="${g.id}" aria-pressed="false">${e(g.title)} <span>${r.ids.filter(id => T.stories[id].group === g.id).length}</span></button>`).join('')}</div>` : ''}</div>
      <div class="topic-selection"><p id="topic-selection-status" role="status"></p><button id="topic-selection-reset" hidden>Показать все годы</button></div>
      <div id="topic-works" class="topic-works" aria-labelledby="topic-works-title"></div>${method()}`;
    renderWorks();
  }
  function renderWorks() {
    const r = routes.get(routeId); if (!r) return;
    visibleIds = r.ids.filter(id => (group === 'all' || T.stories[id].group === group) && (selectedYear === null || (!byId.get(id).approximate && byId.get(id).yearStart === selectedYear)));
    // Chronological ordering preserves museum labels; approximate dates are never counted as exact events.
    visibleIds.sort((a,b) => byId.get(a).yearStart - byId.get(b).yearStart || byId.get(a).title.localeCompare(byId.get(b).title, 'ru'));
    $('#topic-works').innerHTML = visibleIds.map(id => {
      const w = byId.get(id), s = T.stories[id];
      return `<article class="topic-work"><button class="topic-work-image" data-topic-art="${id}" aria-label="Открыть ${e(w.title)}, ${e(w.dateLabel)}"><img src="${e(w.image)}" alt="${e(w.title)}" loading="lazy"></button>
        <div class="topic-work-copy"><p class="topic-work-date">${e(w.dateLabel)}${w.approximate ? ' · неточная датировка' : ''}</p><h5><button data-topic-art="${id}">${e(w.title)}</button></h5>${s.lead ? `<p class="topic-work-lead">${e(s.lead)}</p>` : ''}<p class="topic-work-museum">${e(museumLabel(w.source))}</p><button class="topic-read" data-topic-art="${id}">${s.paragraphs.length ? 'Картина и её история' : 'Рассмотреть картину'}</button></div></article>`;
    }).join('');
    $('#topic-selection-status').textContent = `${selectedYear !== null ? selectedYear + ' · ' : ''}${group === 'all' ? 'Вся подборка' : groupName(group)} · ${visibleIds.length} ${plural(visibleIds.length)}`;
    $('#topic-selection-reset').hidden = selectedYear === null;
    $$('[data-topic-group]', panel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.topicGroup === group)));
    $$('[data-topic-year]', panel).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.topicYear === selectedYear && b.dataset.topicYearGroup === group)));
  }
  function openTopicArt(id, keep = false) {
    const sequence = keep ? [...modalSequence] : visibleIds.includes(id) ? [...visibleIds] : routes.get(routeId)?.ids || [id];
    openArt(id);
    modalSequence = sequence.includes(id) ? sequence : [id, ...sequence];
    $('#art-prev').disabled = $('#art-next').disabled = modalSequence.length < 2;
  }
  const story = document.createElement('section'); story.id = 'art-topic-story'; story.hidden = true;
  $('#art-notes').after(story);
  document.addEventListener('roerich:art-open', event => {
    const id = event.detail.id, s = T.stories[id], belongs = memberships(id);
    story.hidden = !s; if (!s) { story.innerHTML = ''; return; }
    story.innerHTML = `${s.paragraphs.length ? `<h3>История сюжета</h3>${s.paragraphs.map(p => `<p>${e(p)}</p>`).join('')}<div class="topic-story-sources">${sourceLinks(id)}</div>` : s.lead ? `<p>${e(s.lead)}</p><div class="topic-story-sources">${sourceLinks(id)}</div>` : ''}
      <div class="topic-membership"><span>Темы этой работы</span><div>${belongs.map(r => `<a href="#theme-${r.id}" data-topic-route="${r.id}">${e(r.title)}</a>`).join('')}</div></div>
      ${s.related.length ? `<h4>Посмотреть рядом</h4><div class="topic-related">${s.related.map(rid => {const w = byId.get(rid); return `<button data-related-art="${rid}"><img src="${e(w.image)}" alt="" loading="lazy"><span>${e(w.title)}<small>${e(w.dateLabel)}</small></span></button>`;}).join('')}</div>` : ''}`;
  });
  story.addEventListener('click', event => {
    const related = event.target.closest('[data-related-art]');
    if (related) openTopicArt(related.dataset.relatedArt, true);
    const route = event.target.closest('[data-topic-route]');
    if (route) { event.preventDefault(); $('#art-dialog').close(); go('#theme-' + route.dataset.topicRoute, true); }
  });
  panel.addEventListener('click', event => {
    const target = event.target.closest('button,a'); if (!target) return;
    if (target.hasAttribute('data-topic-home')) {event.preventDefault(); go('#themes', true);}
    else if (target.dataset.topicRoute) {event.preventDefault(); go('#theme-' + target.dataset.topicRoute, true);}
    else if (target.dataset.topicArt) openTopicArt(target.dataset.topicArt);
    else if (target.dataset.topicGroup) {group = target.dataset.topicGroup; selectedYear = null; renderWorks();}
    else if (target.dataset.topicYear) {
      selectedYear = +target.dataset.topicYear; group = target.dataset.topicYearGroup; renderWorks();
      $('#topic-works-title').scrollIntoView({behavior:motion(), block:'start'});
    } else if (target.id === 'topic-selection-reset') {selectedYear = null; renderWorks();}
  });
  function resolveHash(scroll = false) {
    const hash = location.hash;
    if (hash === '#themes') {mode(true); landing();}
    else if (hash.startsWith('#theme-') && routes.has(hash.slice(7))) {mode(true); exhibition(routes.get(hash.slice(7)));}
    else if (hash === '#collection') {mode(false);}
    else return;
    if (scroll) {
      $('#collection').scrollIntoView({behavior:motion(), block:'start'});
      (panel.hidden ? tabAll : $('#topic-exhibition-title') || tabThemes).focus({preventScroll:true});
    }
  }
  function showCatalog() {
    if (!panel.hidden) {mode(false); history.replaceState(null, '', location.pathname + location.search + '#collection');}
  }
  tabAll.addEventListener('click', () => go('#collection'));
  tabThemes.addEventListener('click', () => go('#themes'));
  $('.collection-modes').addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? tabAll : event.key === 'End' ? tabThemes : document.activeElement === tabAll ? tabThemes : tabAll;
    next.click(); next.focus();
  });
  document.addEventListener('roerich:gallery-render', showCatalog);
  document.addEventListener('roerich:catalog-request', showCatalog);
  window.addEventListener('hashchange', () => resolveHash(true));
  window.addEventListener('popstate', () => {if (!/^#theme/.test(location.hash)) mode(false); resolveHash(true);});
  resolveHash();
  if (/^#theme/.test(location.hash)) requestAnimationFrame(() => $('#collection').scrollIntoView({block:'start'}));
})();
