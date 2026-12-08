
/*
 * RESET 3.0 — Obsidian Glass
 * Developed by Obsidian Software Works
 * © 2026 Obsidian Software Works
 */

(function () {
'use strict';

const C = window.RESET_CATALOG;

if (!C) {
  console.error('RESET: каталог не загружен');
  return;
}

Object.assign(names, C.names);

document.body.classList.add('obsidian');

document.querySelector('meta[name="theme-color"]')
  .setAttribute('content', '#08070c');

const style = document.createElement('style');

style.textContent = `
:root {
  --bg:#08070c;
  --card:#15111e;
  --green:#c084fc;
  --muted:#a19aad;
  --line:#35283f;
}

body.obsidian {
  background:
    radial-gradient(
      ellipse at top right,
      #29133d55,
      transparent 45%
    ),
    #08070c;
}

.obsidian .card {
  background:linear-gradient(
    145deg,#21182e,#100e17
  );
  border:1px solid #a855f725;
  border-radius:22px;
  box-shadow:0 8px 25px #0004;
}

.obsidian button {
  background:#251b33;
  border:1px solid #a855f720;
  border-radius:15px;
  min-height:44px;
}

.obsidian .primary {
  background:linear-gradient(
    135deg,#7c3aed,#a855f7
  );
  color:#fff;
  box-shadow:0 4px 20px #9333ea30;
}

.obsidian .danger {
  color:#ff9aab;
  background:#301722;
}

.obsidian input,
.obsidian select,
.obsidian textarea {
  background:#100d18;
  border:1px solid #3c2c50;
  border-radius:15px;
  accent-color:#a855f7;
}

.obsidian .logo {
  color:#f5f3ff;
  font-weight:950;
}

.osw-dot {
  color:#a855f7;
}

.obsidian nav {
  background:#100d18dd;
  backdrop-filter:blur(28px);
  -webkit-backdrop-filter:blur(28px);
  border-top:1px solid #a855f730;
  z-index:15;
}

.obsidian nav button {
  background:transparent;
  border:0;
  font-size:10px;
  padding:7px;
}

.obsidian nav button.active {
  color:#c084fc;
}

.obsidian nav svg {
  display:block;
  width:23px;
  height:23px;
  margin:0 auto 6px;
}

.obsidian .ring {
  box-shadow:0 0 35px #a855f725;
}

.obsidian .fill {
  background:linear-gradient(
    90deg,#7c3aed,#c084fc
  );
}

.obsidian .day.good {
  background:#412665;
  color:#e9d5ff;
}

.obsidian .day {
  border-radius:10px;
}

.osw-habit {
  width:100%;
  display:flex;
  align-items:center;
  text-align:left;
  gap:14px;
  padding:16px;
  margin:10px 0;
  background:linear-gradient(
    135deg,#251a35,#14101e
  ) !important;
  border:1px solid #a855f735 !important;
  border-radius:22px !important;
}

.osw-habit.chosen {
  border-color:#a855f7 !important;
}

.osw-habit-info {
  flex:1;
  min-width:0;
  overflow-wrap:anywhere;
}

.osw-habit-name {
  font-size:14px;
  color:#d8cce8;
}

.osw-habit-days {
  font-size:25px;
  font-weight:850;
  margin:5px 0;
}

.osw-habit-clock {
  font-size:12px;
  color:#a19aad;
  font-variant-numeric:tabular-nums;
}

.osw-mini-ring {
  flex-shrink:0;
  width:58px;
  height:58px;
  border-radius:50%;
  display:grid;
  place-items:center;
}

.osw-mini-inner {
  width:48px;
  height:48px;
  border-radius:50%;
  display:grid;
  place-items:center;
  background:#17111f;
  font-size:12px;
  color:#e9d5ff;
}

.osw-catalog-list {
  max-height:330px;
  overflow:auto;
  margin:12px 0;
  border-radius:16px;
}

.osw-catalog-item {
  display:block;
  width:100%;
  text-align:left;
  margin-bottom:6px;
  padding:14px;
}

.osw-catalog-item.selected {
  border-color:#a855f7;
  background:#412665;
}

.osw-brand-footer {
  text-align:center;
  color:#938b9f;
  font-size:10px;
  line-height:1.9;
  padding:30px 10px;
}

#liveBody {
  background:#09070f !important;
  border-color:#a855f735 !important;
}

#liveBody .rb-title,
#liveBody .rb-label,
#liveBody .rb-live {
  color:#c084fc;
}

#liveBody .rb-card {
  background:linear-gradient(
    145deg,#21182e,#100e17
  );
  border-color:#a855f735;
}

#liveBody .rb-tabs button {
  background:#1b1426;
  border-color:#a855f735;
}

#liveBody .rb-tabs button.selected {
  background:#382050;
  color:#e9d5ff;
  border-color:#a855f7;
}

#liveBody .rb-point {
  background:#a855f744;
  border-color:#c084fc;
}

#liveBody .rb-point:after {
  background:#e9d5ff;
}

#liveBody .rb-breath-fill {
  background:linear-gradient(
    90deg,#7c3aed,#c084fc
  );
}

#toast {
  background:#a855f7;
  color:#fff;
}

@media(prefers-reduced-motion:reduce) {
  * {
    animation:none !important;
    transition:none !important;
  }
}
`;

document.head.appendChild(style);

// Логотип

document.querySelectorAll('.logo')
  .forEach(el => {
    el.innerHTML =
      'RESET<span class="osw-dot">.</span>';
  });

// Главный экран

const overview = document.createElement('div');
overview.id = 'oswOverview';

overview.innerHTML = `
<div class="row">
  <h2>Мои привычки</h2>
  <button class="primary"
    onclick="go('add')"
    aria-label="Добавить привычку">+</button>
</div>

<p class="muted" id="oswCount"></p>

<div id="oswHabits"></div>

<button class="primary full"
  onclick="go('add')">
  + Добавить привычку
</button>

<h2 id="oswDetailTitle"
  style="margin-top:28px">
  Подробный прогресс
</h2>
`;

$('home').insertBefore(
  overview,
  $('dashboard')
);

function renderOverview() {
  const box = $('oswHabits');
  box.replaceChildren();

  $('oswCount').textContent =
    'Активных целей: ' + state.habits.length;

  overview.hidden = !state.habits.length;

  state.habits.forEach(h => {
    const b = document.createElement('button');

    b.className = 'osw-habit';
    b.classList.toggle(
      'chosen',
      current()?.id === h.id
    );

    const info = node(
      'div',undefined,'osw-habit-info'
    );

    const name = node(
      'div',h.name,'osw-habit-name'
    );

    const days = node(
      'div','','osw-habit-days'
    );

    const clock = node(
      'div','','osw-habit-clock'
    );

    days.dataset.timerDays = h.id;
    clock.dataset.timerClock = h.id;

    info.append(name,days,clock);

    const ring = node(
      'div',undefined,'osw-mini-ring'
    );

    ring.dataset.timerRing = h.id;

    const inner = node(
      'div','0%','osw-mini-inner'
    );

    ring.append(inner);
    b.append(info,ring);

    b.onclick = () => {
      state.selected = h.id;
      save();
      render();

      $('oswDetailTitle').scrollIntoView({
        behavior:'smooth',
        block:'start'
      });
    };

    box.append(b);
  });

  updateTimers();
}

function updateTimers() {
  state.habits.forEach(h => {
    const ms = elapsed(h);
    const s = Math.floor(ms / 1000);
    const d = Math.floor(ms / DAY);

    const clock =
      pad(Math.floor(s / 3600) % 24) + ':' +
      pad(Math.floor(s / 60) % 60) + ':' +
      pad(s % 60);

    const goal =
      goals.find(g => g > ms / DAY)
      || Math.floor(ms / DAY) + 365;

    const p = Math.min(
      100,ms / DAY / goal * 100
    );

    document.querySelectorAll(
      '[data-timer-days]'
    ).forEach(el => {
      if (el.dataset.timerDays === h.id) {
        el.textContent = d + ' дн.';
      }
    });

    document.querySelectorAll(
      '[data-timer-clock]'
    ).forEach(el => {
      if (el.dataset.timerClock === h.id) {
        el.textContent = clock;
      }
    });

    document.querySelectorAll(
      '[data-timer-ring]'
    ).forEach(el => {
      if (el.dataset.timerRing === h.id) {
        el.style.background =
          'conic-gradient(#a855f7 ' +
          p + '%,#352641 ' + p + '%)';

        el.firstChild.textContent =
          Math.floor(p) + '%';
      }
    });
  });
}

// Расширенный каталог

const kind = $('kind');

kind.replaceChildren();

C.groups.forEach(group => {
  const optgroup =
    document.createElement('optgroup');

  optgroup.label = group.name;

  group.items.forEach(([id,name]) => {
    const option = node('option',name);
    option.value = id;
    optgroup.append(option);
  });

  kind.append(optgroup);
});

const catalog = document.createElement('div');

catalog.innerHTML = `
<input id="oswSearch"
  type="search"
  placeholder="Поиск привычки..."
  autocomplete="off">

<label>Категория</label>

<select id="oswCategory">
  <option value="">Все категории</option>
</select>

<p class="muted" id="oswResults"></p>

<div class="osw-catalog-list"
  id="oswCatalogList"></div>

<p class="muted" id="oswSelected"></p>
`;

kind.before(catalog);
kind.hidden = true;

C.groups.forEach(group => {
  const o = node('option',group.name);
  o.value = group.id;
  $('oswCategory').append(o);
});

function renderCatalog() {
  const results = C.search(
    $('oswSearch').value,
    $('oswCategory').value
  );

  const list = $('oswCatalogList');
  list.replaceChildren();

  $('oswResults').textContent =
    'Найдено: ' + results.length;

  results.forEach(item => {
    const b = node(
      'button',
      item.name,
      'osw-catalog-item'
    );

    b.type = 'button';

    b.classList.toggle(
      'selected',
      kind.value === item.id
    );

    b.onclick = () => {
      kind.value = item.id;
      habitWarning();
      renderCatalog();
    };

    list.append(b);
  });

  if (!results.length) {
    list.append(node(
      'p','Ничего не найдено','muted'
    ));
  }

  $('oswSelected').textContent =
    'Выбрано: ' + (names[kind.value] || '');
}

$('oswSearch').oninput = renderCatalog;
$('oswCategory').onchange = renderCatalog;

// Медицинские предупреждения

habitWarning = function () {
  const warning = C.medicalWarning(kind.value);

  $('warning').textContent = warning;
  $('warning').hidden = !warning;
};

const originalAddHabit = addHabit;

addHabit = function () {
  const warning = C.medicalWarning(kind.value);

  if (
    warning &&
    kind.value !== 'alcohol' &&
    !confirm(warning + '\nПродолжить?')
  ) return;

  originalAddHabit();
};

// Информация о восстановлении

const originalRecovery = renderRecovery;

renderRecovery = function () {
  const h = current();

  if (!h) {
    originalRecovery();
    return;
  }

  const item = C.get(h.type);

  if (item?.category === 'substances') {
    const box = $('recovery');
    box.replaceChildren();

    card(
      box,
      'Безопасность',
      C.medicalWarning(h.type)
    );

    card(
      box,
      'Индивидуальное восстановление',
      'Универсального графика восстановления нет. Медицинская поддержка может быть необходима.'
    );

    return;
  }

  const previous = h.type;
  const mapped = C.recoveryType(previous);

  try {
    h.type = mapped;
    originalRecovery();
  } finally {
    h.type = previous;
  }
};

// Навигация

const icons = {
  home:'<path d="M3 10l9-7 9 7v11H3z"/><path d="M9 21v-8h6v8"/>',
  body:'<path d="M20 5c-3-3-7-1-8 2-1-3-5-5-8-2-5 5 1 11 8 16 7-5 13-11 8-16z"/><path d="M3 12h5l2-4 3 8 2-4h6"/>',
  stats:'<path d="M4 20V12h4v8zM10 20V7h4v13zM16 20V3h4v17z"/>',
  diary:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  settings:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0116 0v2"/>'
};

function iconMarkup(name) {
  return '<svg viewBox="0 0 24 24" ' +
    'fill="none" stroke="currentColor" ' +
    'stroke-width="1.7" ' +
    'stroke-linecap="round" ' +
    'stroke-linejoin="round">' +
    icons[name] + '</svg>';
}

const nav = document.querySelector('nav');

const profile = document.createElement('button');
profile.dataset.page = 'settings';
profile.onclick = () => go('settings');
profile.textContent = 'Профиль';

nav.append(profile);

const labels = {
  home:'Главная',
  body:'Организм',
  stats:'Прогресс',
  diary:'Дневник',
  settings:'Профиль'
};

nav.querySelectorAll('button')
  .forEach(b => {
    const page = b.dataset.page;

    b.innerHTML =
      iconMarkup(page) + labels[page];
  });

// Авторство

const version = document.querySelector(
  '#settings .card .muted'
);

if (version) {
  version.textContent =
    'VERSION 3.0 / OBSIDIAN GLASS';
}

const footer = document.createElement('div');

footer.className = 'osw-brand-footer';

footer.innerHTML = `
RESET 3.0<br>
Developed by Obsidian Software Works<br>
© 2026 Obsidian Software Works
`;

$('settings').append(footer);

// Обновление интерфейса

const originalRender = render;

render = function () {
  originalRender();
  renderOverview();
};

const originalGo = go;

go = function (id) {
  originalGo(id);

  if (id === 'add') {
    renderCatalog();
    habitWarning();
  }
};

setInterval(updateTimers,1000);

renderCatalog();
habitWarning();
render();

console.log(
  'RESET 3.0 — Obsidian Software Works'
);

})();
