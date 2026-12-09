
/*
 * RESET 3.6 — Account Deletion
 * Obsidian Software Works
 */

(function () {
'use strict';

const client = window.RESET_CLOUD;
const settings = document.getElementById('settings');

if (!client || !settings) return;

let busy = false;

const section = document.createElement('div');

section.className = 'card';
section.hidden = true;

section.style.border = '1px solid #ef444455';
section.style.marginTop = '24px';

section.innerHTML = `
<h3 style="color:#ff9aab">
Удаление аккаунта
</h3>

<p class="muted">
Безвозвратное удаление аккаунта,
облачного прогресса, дневника,
достижений и игровых предметов.
</p>

<button id="resetDeleteOpen"
class="danger full">
Удалить аккаунт
</button>

<div id="resetDeleteForm" hidden>

<p>
Для подтверждения введи пароль
и слово УДАЛИТЬ.
</p>

<input id="resetDeletePassword"
type="password"
autocomplete="current-password"
placeholder="Текущий пароль">

<input id="resetDeleteConfirm"
type="text"
autocomplete="off"
placeholder="УДАЛИТЬ"
style="margin-top:12px">

<button id="resetDeleteSubmit"
class="danger full"
style="margin-top:12px">
Удалить аккаунт навсегда
</button>

<button id="resetDeleteCancel"
class="full"
style="margin-top:12px">
Отмена
</button>

<p id="resetDeleteStatus"
role="status"
class="muted"></p>

</div>
`;

settings.append(section);

const get = id =>
  document.getElementById(id);

const form = get('resetDeleteForm');
const password = get('resetDeletePassword');
const confirmation = get('resetDeleteConfirm');
const status = get('resetDeleteStatus');
const submit = get('resetDeleteSubmit');

function closeForm() {
  form.hidden = true;
  password.value = '';
  confirmation.value = '';
  status.textContent = '';
}

get('resetDeleteOpen').onclick = () => {
  form.hidden = false;
};

get('resetDeleteCancel').onclick = () => {
  if (!busy) closeForm();
};

submit.onclick = async () => {
  if (busy) return;

  if (
    confirmation.value !== 'УДАЛИТЬ' ||
    !password.value
  ) {
    status.textContent =
      'Введи пароль и слово УДАЛИТЬ.';
    return;
  }

  if (!confirm(
    'Удалить аккаунт навсегда? ' +
    'Восстановить данные будет невозможно.'
  )) return;

  busy = true;
  submit.disabled = true;

  status.textContent =
    'Проверка и удаление аккаунта...';

  try {
    const sessionResult =
      await client.auth.getSession();

    const session =
      sessionResult.data?.session;

    if (!session) {
      throw new Error('NO_SESSION');
    }

    const userId = session.user.id;

    const result =
      await client.functions.invoke(
        'delete-account',
        {
          headers: {
            Authorization:
              'Bearer ' + session.access_token
          },
          body: {
            confirmation: confirmation.value,
            password: password.value
          }
        }
      );

    if (
      result.error ||
      result.data?.success !== true
    ) {
      throw new Error('DELETE_FAILED');
    }

    password.value = '';
    confirmation.value = '';

    try {
      localStorage.removeItem(
        'reset_cloud_account_' + userId
      );

      localStorage.removeItem(
        'reset_rpg_theme_cache_v1'
      );
    } catch (_) {}

    try {
      await client.auth.signOut({
        scope: 'local'
      });
    } catch (_) {}

    alert(
      'Аккаунт удалён с сервера.'
    );

    location.reload();

  } catch (_) {
    status.textContent =
      'Не удалось подтвердить удаление. ' +
      'Проверь пароль и подключение. ' +
      'Аккаунт владельца защищён.';

  } finally {
    password.value = '';
    busy = false;
    submit.disabled = false;
  }
};

let generation = 0;

async function updateVisibility(session) {
  const token = ++generation;

  section.hidden = true;
  closeForm();

  if (!session?.user) return;

  try {
    const result = await client.rpc(
      'reset_is_owner'
    );

    if (token !== generation) return;

    if (result.error) return;

    section.hidden =
      result.data === true;

  } catch (_) {
    section.hidden = true;
  }
}

client.auth.onAuthStateChange(
  (event, session) => {
    setTimeout(() => {
      updateVisibility(session);
    }, 0);
  }
);

client.auth.getSession().then(result => {
  updateVisibility(
    result.data?.session
  );
});

console.log(
  'RESET 3.6 — Account Deletion'
);

})();
