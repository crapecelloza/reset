
/*
 * RESET 3.3 — Administration
 * Developed by Obsidian Software Works
 * © 2026 Obsidian Software Works
 */

(function () {
'use strict';

const client = window.RESET_CLOUD;

if (!client) return;

let allowed = false;
let generation = 0;
let ownerId = null;

const css = document.createElement('style');

css.textContent = `
.osw-admin-entry {
  background:linear-gradient(
    145deg,#281936,#15101e
  );
  border:1px solid #a855f755;
  border-radius:22px;
  padding:18px;
  margin:15px 0;
}

.osw-admin-badge {
  display:inline-block;
  color:#d8b4fe;
  background:#a855f725;
  border:1px solid #a855f744;
  border-radius:20px;
  padding:6px 12px;
  font-size:11px;
  font-weight:700;
  letter-spacing:1.5px;
}

.osw-admin-heading {
  font-size:28px;
  font-weight:850;
  letter-spacing:-1px;
  margin:14px 0 5px;
}

.osw-admin-grid {
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:10px;
  margin:18px 0;
}

.osw-admin-stat {
  background:linear-gradient(
    145deg,#261a34,#14101c
  );
  border:1px solid #a855f730;
  border-radius:20px;
  padding:16px;
  min-height:125px;
}

.osw-admin-number {
  color:#d8b4fe;
  font-size:32px;
  font-weight:850;
  margin:12px 0 5px;
  font-variant-numeric:tabular-nums;
}

.osw-admin-label {
  color:#a19aad;
  font-size:12px;
  line-height:1.5;
}

.osw-admin-menu {
  display:flex;
  align-items:center;
  gap:13px;
  padding:16px;
  margin:8px 0;
  background:#191222;
  border:1px solid #a855f725;
  border-radius:16px;
}

.osw-admin-menu-icon {
  width:36px;
  height:36px;
  display:grid;
  place-items:center;
  color:#c084fc;
  background:#a855f71c;
  border-radius:11px;
  flex-shrink:0;
}

.osw-admin-menu-icon svg {
  width:20px;
  height:20px;
}

.osw-admin-menu-info {
  flex:1;
}

.osw-admin-menu-title {
  font-size:14px;
  font-weight:650;
}

.osw-admin-menu-status {
  color:#938b9f;
  font-size:11px;
  margin-top:4px;
}

.osw-admin-footer {
  color:#938b9f;
  font-size:10px;
  text-align:center;
  line-height:1.8;
  padding:24px 0;
}

#adminPanel [hidden],
#adminEntry[hidden] {
  display:none !important;
}
`;

document.head.append(css);

// Вход в административную панель

const entry = document.createElement('div');

entry.id = 'adminEntry';
entry.className = 'osw-admin-entry';
entry.hidden = true;

entry.innerHTML = `
<div class="row">
  <b>Управление RESET</b>
  <span class="osw-admin-badge">OWNER</span>
</div>

<p class="muted">
  Закрытая панель владельца приложения.
</p>

<button class="primary full"
  id="openAdmin">
  Открыть админ-панель
</button>
`;

const settings =
  document.getElementById('settings');

  settings.querySelector('h1').after(entry);

// Административный экран

const panel = document.createElement('section');

panel.id = 'adminPanel';
panel.className = 'page';

panel.innerHTML = `
<button id="adminBack">
  ‹ Вернуться в профиль
</button>

<div style="margin-top:22px">
  <span class="osw-admin-badge">OWNER</span>

  <div class="osw-admin-heading">
    RESET Administration
  </div>

  <div class="muted">
    Obsidian Software Works
  </div>
</div>

<div class="card">
  <div class="row">
    <b>Состояние доступа</b>
    <span class="green">OWNER</span>
  </div>

  <p class="muted">
    Административные полномочия
    проверяются сервером.
  </p>
</div>

<div class="row">
  <h2>Статистика</h2>
  <button id="adminRefresh">
    Обновить
  </button>
</div>

<p class="muted" id="adminStatus">
  Загрузка...
</p>

<div class="osw-admin-grid"
  id="adminStats">
</div>

<h2>Управление</h2>

<div id="adminMenu"></div>

<div class="osw-admin-footer">
  RESET 3.3 — Administration<br>
  Obsidian Software Works<br>
  © 2026 Obsidian Software Works
</div>
`;

document.querySelector('main').append(panel);

const el = id =>
  document.getElementById(id);

const metrics = [
  ['total_users','Всего аккаунтов'],
  ['confirmed_users','Подтверждённые'],
  ['new_users_today','Новые сегодня (UTC)'],
  ['active_users_24h','Входили за 24 часа'],
  ['cloud_users','Облачные профили'],
  ['total_habits','Привычки в облаке']
];

function clearStats() {
  el('adminStats').replaceChildren();
}

function renderStats(data) {

  clearStats();

  metrics.forEach(([key,label]) => {

    const card =
      document.createElement('div');

    card.className = 'osw-admin-stat';

    const number =
      document.createElement('div');

    number.className = 'osw-admin-number';

    number.textContent =
      Number.isFinite(Number(data[key]))
        ? Number(data[key])
          .toLocaleString('ru-RU')
        : '—';

    const caption =
      document.createElement('div');

    caption.className = 'osw-admin-label';
    caption.textContent = label;

    card.append(number,caption);

    el('adminStats').append(card);
  });
}

// Будущие разделы управления

const menu = [
  [
    'Пользователи',
    '<circle cx="12" cy="8" r="4"/>' +
    '<path d="M4 21v-2a8 8 0 0116 0v2"/>'
  ],
  [
    'Объявления',
    '<path d="M3 9v6h4l12 5V4L7 9z"/>'
  ],
  [
    'Каталог привычек',
    '<path d="M4 6h16M4 12h16M4 18h16"/>'
  ],
  [
    'Игровая система',
    '<path d="M7 3h10v7a5 5 0 01-10 0zM12 15v6M7 21h10"/>'
  ],
  [
    'Управление функциями',
    '<circle cx="12" cy="12" r="8"/>' +
    '<circle cx="12" cy="12" r="3"/>'
  ],
  [
    'Обратная связь',
    '<path d="M3 4h18v13H9l-6 4z"/>'
  ],
  [
    'Журнал действий',
    '<rect x="5" y="3" width="14" height="18" rx="3"/>' +
    '<path d="M9 8h6M9 12h6M9 16h6"/>'
  ]
];

menu.forEach(([name,shape]) => {

  const item = document.createElement('div');

  item.className = 'osw-admin-menu';

  const icon = document.createElement('div');

  icon.className = 'osw-admin-menu-icon';

  icon.innerHTML =
    '<svg viewBox="0 0 24 24" ' +
    'fill="none" stroke="currentColor" ' +
    'stroke-width="1.7" ' +
    'stroke-linecap="round" ' +
    'stroke-linejoin="round">' +
    shape + '</svg>';

  const info = document.createElement('div');

  info.className = 'osw-admin-menu-info';

  const title = document.createElement('div');

  title.className = 'osw-admin-menu-title';
  title.textContent = name;

  const caption = document.createElement('div');

  caption.className = 'osw-admin-menu-status';
  caption.textContent = 'В разработке';

  info.append(title,caption);
  item.append(icon,info);

  el('adminMenu').append(item);
});

// Серверная проверка полномочий

function revokeAccess() {

  allowed = false;
  ownerId = null;
  entry.hidden = true;

  clearStats();

  if (panel.classList.contains('active')) {
    go('settings');
  }
}

async function checkOwner(session) {

  const token = ++generation;

  revokeAccess();

  if (!session?.user) return false;

  try {

    const {data,error} = await client.rpc(
      'reset_is_owner'
    );

    if (token !== generation) return false;

    if (error || data !== true) {
      return false;
    }

    allowed = true;
    ownerId = session.user.id;
    entry.hidden = false;

    return true;

  } catch (error) {

    return false;
  }
}

// Получение статистики

async function loadStats() {

  if (!allowed) return;

  const token = generation;

  clearStats();

  el('adminStatus').textContent =
    'Получение данных с сервера...';

  el('adminRefresh').disabled = true;

  try {

    const {data:sessionData,error:sessionError} =
      await client.auth.getSession();

    if (token !== generation) return;

    if (
      sessionError ||
      sessionData.session?.user?.id !== ownerId
    ) {
      revokeAccess();
      return;
    }

    const {data,error} = await client.rpc(
      'reset_admin_stats'
    );

    if (token !== generation) return;

    if (error) {

      if (error.code === '42501') {
        revokeAccess();
        return;
      }

      throw error;
    }

    renderStats(data);

    el('adminStatus').textContent =
      'Обновлено: ' +
      new Date().toLocaleTimeString('ru-RU');

  } catch (error) {

    if (token === generation) {

      el('adminStatus').textContent =
        'Не удалось получить статистику. ' +
        'Проверь интернет.';
    }

  } finally {

    el('adminRefresh').disabled = false;
  }
}

// Защита навигации

const previousGo = go;

go = function(id) {

  if (id === 'adminPanel' && !allowed) {
    return;
  }

  previousGo(id);
};

el('openAdmin').onclick = async () => {

  const {data,error} =
    await client.auth.getSession();

  if (error) return;

  if (await checkOwner(data.session)) {
    go('adminPanel');
window.scrollTo(0, 0);
loadStats();
  }
};

el('adminBack').onclick = () => {
  go('settings');
};

el('adminRefresh').onclick = loadStats;

// Проверка при входе и выходе

client.auth.onAuthStateChange(
  (event,session) => {

    if (
      event === 'TOKEN_REFRESHED' &&
      session?.user?.id === ownerId
    ) return;

    generation++;
    revokeAccess();

    setTimeout(() => {
      checkOwner(session);
    },0);
  }
);

client.auth.getSession().then(({data}) => {
  checkOwner(data.session);
});

console.log(
  'RESET 3.3 — Administration'
);

})();
