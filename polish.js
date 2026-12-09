/*
 * RESET 3.4 — Visual Polish
 * Obsidian Software Works
 * © 2026 Obsidian Software Works
 */

(function () {
'use strict';

const css = document.createElement('style');

css.textContent = `
:root {
  --bg:#07060b;
  --green:#c084fc;
  --line:#35283f;
}

body.obsidian {
  background:
    radial-gradient(
      ellipse at 85% 0%,
      #38145a44,
      transparent 45%
    ),
    #07060b;
}

.obsidian header {
  padding-top:calc(
    16px + env(safe-area-inset-top)
  );
}

.obsidian .osw-habit {
  padding:12px !important;
  gap:12px;
  margin:8px 0;
  border-radius:20px !important;
}

.osw-habit-days {
  font-size:22px !important;
}

.osw-habit-icon {
  width:42px;
  height:42px;
  flex-shrink:0;
  display:grid;
  place-items:center;
  border-radius:13px;
  color:#d8b4fe;
  background:#a855f71c;
  border:1px solid #a855f72a;
}

.osw-habit-icon svg {
  width:23px;
  height:23px;
}

.obsidian nav {
  left:10px;
  right:10px;
  bottom:calc(
    8px + env(safe-area-inset-bottom)
  );
  border:1px solid #c084fc30;
  border-radius:24px;
  background:#181122c9;
  padding:9px 3px;
  backdrop-filter:blur(32px);
  -webkit-backdrop-filter:blur(32px);
  box-shadow:0 10px 40px #0008;
}

.obsidian nav button.active {
  color:#d8b4fe;
  background:#a855f71c;
  border-radius:15px;
}

.obsidian nav button.active svg {
  filter:drop-shadow(
    0 0 6px #a855f799
  );
}

.obsidian main {
  padding-bottom:calc(
    120px + env(safe-area-inset-bottom)
  );
}

.obsidian .page.active {
  animation:oswPageIn .25s ease;
}

@keyframes oswPageIn {
  from {
    opacity:0;
    transform:translateY(5px);
  }
  to {
    opacity:1;
    transform:translateY(0);
  }
}

#liveBody .rb-point {
  width:22px;
  height:22px;
  min-height:22px;
  padding:0;
  box-shadow:0 0 10px #a855f755;
}

#liveBody .rb-point:after {
  width:5px;
  height:5px;
}

#liveBody .rb-scan {
  display:none;
}

#liveBody .rb-title {
  font-size:19px;
  letter-spacing:0;
}

#liveBody .rb-live {
  border-color:#a855f755;
  background:#a855f711;
}

#liveBody .rb-muted {
  color:#a19aad;
}

#liveBody .rb-tabs button {
  min-height:38px;
}

#liveBody .rb-controls button {
  font-size:12px;
}

#settings .card {
  padding:15px;
}

#settings input[type=file] {
  padding:10px;
  font-size:12px;
}

#settings input::file-selector-button {
  background:#38234d;
  color:#e9d5ff;
  border:0;
  border-radius:10px;
  padding:10px;
}

.osw-detail-back {
  margin-bottom:12px;
}

.osw-section-select {
  margin:8px 0 16px;
}

#oswOverview > .row > button {
  display:none;
}

@media(prefers-reduced-motion:reduce) {
  .obsidian .page.active {
    animation:none;
  }
}
`;

document.head.append(css);

const shapes = {
  nicotine:
    '<path d="M3 16h15v4H3zM15 16v4M20 16v4M17 3c-3 3 3 4 0 7M21 5c-2 2 2 3 0 5"/>',

  alcohol:
    '<path d="M6 3h12l-1 7a5 5 0 01-10 0zM12 15v6M7 21h10"/>',

  digital:
    '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>',

  gambling:
    '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1"/><circle cx="16" cy="16" r="1"/><circle cx="12" cy="12" r="1"/>',

  caffeine:
    '<path d="M13 2L4 14h7l-1 8 10-13h-7z"/>',

  food:
    '<path d="M5 3v7M9 3v7M7 3v18M5 10h4M17 3c-4 4-4 8 0 9v9"/>',

  lifestyle:
    '<path d="M20 15A9 9 0 019 3a9 9 0 1011 12z"/>',

  finance:
    '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>',

  substances:
    '<path d="M8 3h8M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3M8 15h8"/>',

  default:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'
};

function svgIcon(shape) {
  return '<svg viewBox="0 0 24 24" ' +
    'fill="none" stroke="currentColor" ' +
    'stroke-width="1.6" ' +
    'stroke-linecap="round" ' +
    'stroke-linejoin="round">' +
    shape + '</svg>';
}

const settingsButton =
  document.querySelector('header button');

if(settingsButton) {
  settingsButton.innerHTML = svgIcon(
    '<circle cx="12" cy="12" r="3"/>' +
    '<path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>' +
    '<circle cx="12" cy="12" r="8"/>'
  );

  settingsButton.setAttribute(
    'aria-label','Настройки'
  );

  settingsButton.style.width='44px';
  settingsButton.style.height='44px';
  settingsButton.style.padding='10px';
}

// Отдельный экран подробного прогресса

const detail = document.createElement('section');

detail.id = 'habitDetail';
detail.className = 'page';

const back = btn(
  '‹ Все привычки',
  () => go('home'),
  'osw-detail-back'
);

const detailTitle = node('h1','Моя цель');

detail.append(back,detailTitle);

$('home').after(detail);
detail.append($('dashboard'));

const oldTitle = $('oswDetailTitle');

if(oldTitle) oldTitle.remove();

// Переключение привычек в разделах

const selectors = [];

['body','stats','diary'].forEach(id => {
  const section = $(id);

  const select = document.createElement(
    'select'
  );

  select.className = 'osw-section-select';

  select.setAttribute(
    'aria-label','Выбранная привычка'
  );

  select.onchange = () => {
    state.selected = select.value;
    save();
    render();
  };

  const heading = section.querySelector('h1');

  heading.after(select);

  selectors.push(select);
});

function refreshSelectors() {
  selectors.forEach(select => {
    select.replaceChildren();

    state.habits.forEach(h => {
      const o = node('option',h.name);
      o.value = h.id;
      select.append(o);
    });

    select.hidden = !state.habits.length;

    if(current()) {
      select.value = current().id;
    }
  });
}

// Улучшение карточек

function polishCards() {
  const cards = document.querySelectorAll(
    '#oswHabits .osw-habit'
  );

  cards.forEach((b,index) => {
    const h = state.habits[index];

    if(!h) return;

    const category =
      window.RESET_CATALOG
        ?.get(h.type)?.category;

    if(!b.querySelector('.osw-habit-icon')) {
      const icon = node(
        'div',undefined,'osw-habit-icon'
      );

      icon.innerHTML = svgIcon(
        shapes[category] || shapes.default
      );

      b.prepend(icon);
    }

    b.onclick = () => {
      state.selected = h.id;
      save();
      go('habitDetail');
    };
  });

  detailTitle.textContent =
    current()?.name || 'Моя цель';
}

// Перевод анатомии

function polishAnatomy() {
  const title = document.querySelector(
    '.rb-title'
  );

  const sub = document.querySelector(
    '.rb-sub'
  );

  const live = document.querySelector(
    '.rb-live'
  );

  if(title) title.textContent='АНАТОМИЯ';
  if(sub) sub.textContent='RESET / ОРГАНИЗМ';
  if(live) live.textContent='ДЕМО';
}

// Обновление версии

const version = document.querySelector(
  '#settings .card .muted'
);

if(version) {
  version.textContent =
    'VERSION 4.0 BETA / OBSIDIAN GLASS';
}

const footer = document.querySelector(
  '.osw-brand-footer'
);

if(footer) {
  footer.innerHTML =
    'RESET 4.0 Beta<br>' +
    'Developed by Obsidian Software Works<br>' +
    '© 2026 Obsidian Software Works';
}

// Сохраняем исходную логику

const previousRender = render;

render = function () {
  previousRender();
  polishCards();
  refreshSelectors();
  polishAnatomy();
};

const previousGo = go;

go = function(id) {
  if(id==='habitDetail' && !current()) {
    id='home';
  }

  previousGo(id);

  if(id==='habitDetail') {
    document.querySelector(
      'nav button[data-page="home"]'
    )?.classList.add('active');
  }
};

// Исправляем кольцо прогресса

function polishRing() {
  const h = current();

  if (!h) return;

  const days = elapsed(h) / DAY;

  const goal =
    goals.find(g => g > days)
    || Math.floor(days) + 365;

  const p = Math.min(100, days / goal * 100);

  $('ring').style.background =
    'conic-gradient(var(--green) ' +
    p + '%,var(--line) ' + p + '%)';
}

setInterval(polishRing,1000);

render();
polishRing();

console.log(
  'RESET 3.4 — Visual Polish'
);

})();
