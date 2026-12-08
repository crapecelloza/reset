
/*
 * RESET 3.3 — User Management
 * Obsidian Software Works
 */

(function () {
'use strict';

const client = window.RESET_CLOUD;
const menu = document.getElementById('adminMenu');

if (!client || !menu) return;

let users = [];
let allowed = false;
let busy = false;
let generation = 0;

const style = document.createElement('style');

style.textContent = `
.osw-user-card {
  background:#20162c;
  border:1px solid #a855f735;
  border-radius:20px;
  padding:16px;
  margin:12px 0;
}

.osw-user-email {
  font-size:15px;
  font-weight:700;
  overflow-wrap:anywhere;
  margin:12px 0;
}

.osw-user-details {
  color:#a19aad;
  font-size:12px;
  line-height:1.9;
}

.osw-user-role {
  display:inline-block;
  padding:5px 10px;
  border-radius:20px;
  background:#a855f725;
  color:#d8b4fe;
  font-size:11px;
  font-weight:700;
}

.osw-user-action {
  width:100%;
  margin-top:14px;
  padding:12px;
  border-radius:12px;
  background:#ef444415;
  border:1px solid #ef444440;
  color:#f87171;
}

.osw-user-unblock {
  background:#22c55e15;
  border-color:#22c55e40;
  color:#4ade80;
}

#adminUserSearch {
  width:100%;
  padding:14px;
  border-radius:14px;
  margin:12px 0;
  background:#191222;
  border:1px solid #a855f740;
  color:#fff;
}

#adminUsersView[hidden] {
  display:none !important;
}
`;

document.head.append(style);

const view = document.createElement('div');

view.id = 'adminUsersView';
view.hidden = true;

view.innerHTML = `
<div style="margin:20px 0">

  <span class="osw-admin-badge">
    OWNER
  </span>

  <h2>Пользователи</h2>

  <p class="muted">
    Управление аккаунтами RESET
  </p>

  <input
    id="adminUserSearch"
    type="search"
    placeholder="Поиск по email..."
    autocomplete="off"
  >

  <button id="adminUsersRefresh">
    Обновить список
  </button>

  <button id="adminUsersClose">
    Закрыть
  </button>

  <p id="adminUsersStatus"
     class="muted">
  </p>

  <div id="adminUsersList"></div>

</div>
`;

menu.after(view);

const el = id =>
  document.getElementById(id);

function formatDate(value) {

  if (!value) return 'Нет данных';

  return new Date(value)
    .toLocaleString('ru-RU');
}

function closeUsers() {

  generation++;
  allowed = false;
  busy = false;
  users = [];

  view.hidden = true;

  el('adminUsersList').replaceChildren();
  el('adminUserSearch').value = '';
  el('adminUsersStatus').textContent = '';
}

async function checkAccess() {

  const {data,error} = await client.rpc(
    'reset_is_owner'
  );

  return !error && data === true;
}

function renderUsers() {

  const list = el('adminUsersList');

  list.replaceChildren();

  if (!allowed) return;

  const query = el('adminUserSearch')
    .value.trim().toLowerCase();

  const filtered = users.filter(user =>
    String(user.email || '')
      .toLowerCase()
      .includes(query)
  );

  el('adminUsersStatus').textContent =
    'Найдено: ' + filtered.length +
    ' из ' + users.length;

  if (!filtered.length) {

    list.textContent =
      'Пользователи не найдены';

    return;
  }

  filtered.forEach(user => {

    const card = document.createElement('div');
    card.className = 'osw-user-card';

    const role = document.createElement('span');
    role.className = 'osw-user-role';

    role.textContent =
      String(user.role).toUpperCase();

    const email = document.createElement('div');

    email.className = 'osw-user-email';

    email.textContent =
      user.email || 'Без email';

    const details =
      document.createElement('div');

    details.className = 'osw-user-details';

    const lines = [
      'Регистрация: ' +
        formatDate(user.registered_at),

      'Последний вход: ' +
        formatDate(user.last_login),

      'Почта: ' +
        (user.confirmed
          ? 'Подтверждена'
          : 'Не подтверждена'),

      'Статус: ' +
        (user.blocked
          ? 'Заблокирован'
          : 'Не заблокирован')
    ];

    lines.forEach(line => {

      const row = document.createElement('div');

      row.textContent = line;
      details.append(row);
    });

    const action =
      document.createElement('button');

    action.className = 'osw-user-action';

    if (user.role === 'owner') {

      action.textContent =
        'Защищённый аккаунт';

      action.disabled = true;

      action.style.opacity = '0.5';

    } else {

      action.textContent = user.blocked
        ? 'Разблокировать аккаунт'
        : 'Заблокировать аккаунт';

      if (user.blocked) {

        action.classList.add(
          'osw-user-unblock'
        );
      }

      action.disabled = busy;

      action.onclick = () =>
        changeBlock(user);
    }

    card.append(
      role,
      email,
      details,
      action
    );

    list.append(card);
  });
}

async function loadUsers() {

  if (busy) return;

  const token = ++generation;

  busy = true;
  allowed = false;
  users = [];

  el('adminUsersList').replaceChildren();

  el('adminUsersStatus').textContent =
    'Проверка доступа...';

  try {

    const access = await checkAccess();

    if (token !== generation) return;

    if (!access) {

      closeUsers();
      return;
    }

    el('adminUsersStatus').textContent =
      'Загрузка пользователей...';

    const {data,error} = await client.rpc(
      'reset_admin_users'
    );

    if (token !== generation) return;

    if (error) throw error;

    allowed = true;
    users = Array.isArray(data) ? data : [];

    renderUsers();

  } catch (error) {

    if (token !== generation) return;

    allowed = false;
    users = [];

    el('adminUsersList').replaceChildren();

    el('adminUsersStatus').textContent =
      'Не удалось получить список.';

  } finally {

    if (token === generation) {

      busy = false;

      if (allowed) renderUsers();
    }
  }
}

async function changeBlock(user) {

  if (!allowed || busy) return;

  if (user.role === 'owner') return;

  const blocked = !user.blocked;

  const action = blocked
    ? 'Заблокировать'
    : 'Разблокировать';

  if (!confirm(
    action + ' аккаунт?\n\n' + user.email
  )) return;

  const token = generation;

  busy = true;

  renderUsers();

  try {

    const {data,error} = await client.rpc(
      'reset_admin_set_block',
      {
        p_user_id: user.user_id,
        p_blocked: blocked
      }
    );

    if (token !== generation) return;

    if (error || data !== true) {

      throw error || new Error(
        'Operation failed'
      );
    }

    busy = false;

    await loadUsers();

  } catch (error) {

    if (token !== generation) return;

    busy = false;

    renderUsers();

    alert(
      'Не удалось выполнить операцию.'
    );
  }
}

const items = menu.querySelectorAll(
  '.osw-admin-menu'
);

items.forEach(item => {

  const title = item.querySelector(
    '.osw-admin-menu-title'
  );

  if (title?.textContent !== 'Пользователи') {
    return;
  }

  const status = item.querySelector(
    '.osw-admin-menu-status'
  );

  if (status) {

    status.textContent =
      'Управление аккаунтами';
  }

  item.style.cursor = 'pointer';

  item.onclick = async () => {

    view.hidden = false;

    await loadUsers();

    if (!view.hidden) {

      view.scrollIntoView({
        behavior:'smooth',
        block:'start'
      });
    }
  };
});

el('adminUserSearch').oninput =
  renderUsers;

el('adminUsersRefresh').onclick =
  loadUsers;

el('adminUsersClose').onclick =
  closeUsers;

el('adminBack')?.addEventListener(
  'click',
  closeUsers
);

client.auth.onAuthStateChange(
  (event) => {

    if (
      event === 'SIGNED_OUT' ||
      event === 'SIGNED_IN' ||
      event === 'USER_UPDATED'
    ) {
      closeUsers();
    }
  }
);

console.log(
  'RESET 3.3 — User Management'
);

})();
