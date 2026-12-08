
/*
 * RESET 3.3 — Audit Log
 * Obsidian Software Works
 */

(function () {
'use strict';

const client = window.RESET_CLOUD;
const menu = document.getElementById('adminMenu');

if (!client || !menu) return;

let records = [];
let generation = 0;

const style = document.createElement('style');

style.textContent = `
#adminLogView[hidden] {
  display:none !important;
}

.osw-log-card {
  background:#20162c;
  border:1px solid #a855f735;
  border-radius:18px;
  padding:16px;
  margin:10px 0;
}

.osw-log-title {
  font-size:15px;
  font-weight:700;
  margin:10px 0;
}

.osw-log-details {
  font-size:12px;
  color:#a19aad;
  line-height:1.8;
  overflow-wrap:anywhere;
}

#adminLogFilter {
  width:100%;
  padding:14px;
  margin:12px 0;
  border-radius:14px;
  background:#191222;
  border:1px solid #a855f740;
  color:#fff;
}
`;

document.head.append(style);

const view = document.createElement('div');

view.id = 'adminLogView';
view.hidden = true;

view.innerHTML = `
<div style="margin:20px 0">

  <span class="osw-admin-badge">
    AUDIT LOG
  </span>

  <h2>Журнал действий</h2>

  <p class="muted">
    История административных операций
  </p>

  <select id="adminLogFilter">
    <option value="all">
      Все действия
    </option>
    <option value="USER_BLOCKED">
      Блокировки
    </option>
    <option value="USER_UNBLOCKED">
      Разблокировки
    </option>
  </select>

  <button id="adminLogRefresh">
    Обновить
  </button>

  <button id="adminLogClose">
    Закрыть
  </button>

  <p id="adminLogStatus"
     class="muted">
  </p>

  <div id="adminLogList"></div>

</div>
`;

menu.after(view);

const el = id =>
  document.getElementById(id);

const names = {
  USER_BLOCKED: 'Аккаунт заблокирован',
  USER_UNBLOCKED: 'Аккаунт разблокирован'
};

function closeLog() {

  generation++;
  records = [];

  view.hidden = true;

  el('adminLogList').replaceChildren();
  el('adminLogStatus').textContent = '';
  el('adminLogFilter').value = 'all';
}

function renderLog() {

  const list = el('adminLogList');

  list.replaceChildren();

  if (view.hidden) return;

  const filter = el('adminLogFilter').value;

  const filtered = records.filter(record =>
    filter === 'all' ||
    record.action === filter
  );

  el('adminLogStatus').textContent =
    'Записей: ' + filtered.length;

  if (!filtered.length) {

    list.textContent = 'Нет записей';
    return;
  }

  filtered.forEach(record => {

    const card = document.createElement('div');

    card.className = 'osw-log-card';

    const badge = document.createElement('span');

    badge.className = 'osw-admin-badge';
    badge.textContent = '#' + record.id;

    const title = document.createElement('div');

    title.className = 'osw-log-title';

    title.textContent =
      names[record.action] || record.action;

    title.style.color =
      record.action === 'USER_BLOCKED'
        ? '#f87171'
        : record.action === 'USER_UNBLOCKED'
          ? '#4ade80'
          : '#d8b4fe';

    const details =
      document.createElement('div');

    details.className = 'osw-log-details';

    const lines = [
      'Дата: ' +
        new Date(record.created_at)
          .toLocaleString('ru-RU'),

      'Администратор: ' +
        record.actor_id,

      'Пользователь: ' +
        (record.target_id || '—')
    ];

    lines.forEach(line => {

      const row = document.createElement('div');

      row.textContent = line;
      details.append(row);
    });

    card.append(badge,title,details);
    list.append(card);
  });
}

async function loadLog() {

  const token = ++generation;

  records = [];

  el('adminLogList').replaceChildren();

  el('adminLogStatus').textContent =
    'Проверка доступа...';

  try {

    const access = await client.rpc(
      'reset_is_owner'
    );

    if (token !== generation) return;

    if (access.error || access.data !== true) {

      closeLog();
      return;
    }

    el('adminLogStatus').textContent =
      'Загрузка журнала...';

    const {data,error} = await client
      .from('reset_admin_log')
      .select(
        'id,actor_id,action,target_id,created_at'
      )
      .order('id',{ascending:false})
      .limit(100);

    if (token !== generation) return;

    if (error) throw error;

    records = Array.isArray(data) ? data : [];

    renderLog();

  } catch (error) {

    if (token !== generation) return;

    records = [];

    el('adminLogStatus').textContent =
      'Не удалось загрузить журнал.';
  }
}

menu.querySelectorAll('.osw-admin-menu')
  .forEach(item => {

    const title = item.querySelector(
      '.osw-admin-menu-title'
    );

    if (
      title?.textContent !== 'Журнал действий'
    ) return;

    const status = item.querySelector(
      '.osw-admin-menu-status'
    );

    if (status) {

      status.textContent =
        'История операций';
    }

    item.style.cursor = 'pointer';

    item.onclick = async () => {

      view.hidden = false;

      await loadLog();

      if (!view.hidden) {

        view.scrollIntoView({
          behavior:'smooth',
          block:'start'
        });
      }
    };
  });

el('adminLogFilter').onchange = renderLog;
el('adminLogRefresh').onclick = loadLog;
el('adminLogClose').onclick = closeLog;

el('adminBack')?.addEventListener(
  'click',
  closeLog
);

client.auth.onAuthStateChange(event => {

  if (
    event === 'SIGNED_OUT' ||
    event === 'SIGNED_IN' ||
    event === 'USER_UPDATED'
  ) {
    closeLog();
  }
});

console.log(
  'RESET 3.3 — Audit Log'
);

})();
