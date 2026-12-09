
/*
 * RESET 3.2 — Cloud System
 * Developed by Obsidian Software Works
 * © 2026 Obsidian Software Works
 */

(function () {
'use strict';

const URL =
  'https://irckuzjlmjjweznvmhjn.supabase.co';

const KEY =
  'sb_publishable_SK1YIU4xsOCPOlOFa10YDw_MZhCjUw7';

const SITE =
  'https://crapecelloza.github.io/reset/';

async function init() {

  if (!window.supabase?.createClient) {
    throw new Error('Supabase SDK unavailable');
  }

  const client = window.supabase.createClient(
    URL,
    KEY,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    }
  );

  window.RESET_CLOUD = client;
  const css = document.createElement('style');

  css.textContent = `
    #cloudAccount {
      background:linear-gradient(
        145deg,#241830,#100d18
      );
      border:1px solid #a855f740;
      border-radius:22px;
      padding:18px;
      margin:15px 0;
    }

    .cloud-avatar {
      width:58px;
      height:58px;
      display:grid;
      place-items:center;
      border-radius:20px;
      background:#a855f725;
      color:#d8b4fe;
      margin-bottom:15px;
    }

    .cloud-avatar svg {
      width:30px;
      height:30px;
    }

    .cloud-status {
      color:#c084fc;
      font-size:12px;
      margin:10px 0;
    }

    .cloud-actions {
      display:grid;
      gap:8px;
      margin-top:15px;
    }

    #cloudMessage {
      font-size:13px;
      line-height:1.6;
      overflow-wrap:anywhere;
      color:#d8b4fe;
    }

    #cloudAccount [hidden] {
      display:none !important;
    }
  `;

  document.head.append(css);

  const root = document.createElement('div');

  root.id = 'cloudAccount';

  root.innerHTML = `
    <div class="cloud-avatar">
      <svg viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6">
        <circle cx="12" cy="8" r="4"/>
        <path d="M4 21v-2a8 8 0 0116 0v2"/>
      </svg>
    </div>

    <h2>Аккаунт RESET</h2>

    <div id="cloudGuest">

      <p class="muted">
        Облачная синхронизация временно
        доступна только разработчику. 
        Используй RESET без регистрации.
      </p>

      <label>Электронная почта</label>

      <input id="cloudEmail"
        type="email"
        autocomplete="email"
        placeholder="name@example.com">

      <label>Пароль</label>

      <input id="cloudPassword"
        type="password"
        autocomplete="current-password"
        placeholder="Минимум 12 символов">

      <div class="cloud-actions">

        <button class="primary full"
          id="cloudLogin">
          Войти
        </button>

        <button class="full" style="display:none!important"
          id="cloudRegister">
          Создать аккаунт
        </button>

        <button class="full"
          id="cloudForgot">
          Забыли пароль?
        </button>

      </div>
    </div>

    <div id="cloudUser" hidden>

      <h3 id="cloudUserEmail"></h3>

      <div class="cloud-status">
        Аккаунт подключён
      </div>

      <p class="muted">
        Облачная синхронизация пока
        не активирована.
      </p>

      <button class="full"
        id="cloudLogout">
        Выйти из аккаунта
      </button>

    </div>

    <div id="cloudRecovery" hidden>

      <h3>Новый пароль</h3>

      <input id="cloudNewPassword"
        type="password"
        autocomplete="new-password"
        placeholder="Минимум 12 символов">

      <button class="primary full"
        id="cloudChangePassword"
        style="margin-top:12px">
        Сохранить пароль
      </button>

    </div>

    <p id="cloudMessage"
      role="status"></p>
  `;

  const settings =
    document.getElementById('settings');

  settings.querySelector('h1').after(root);

  const el = id =>
    document.getElementById(id);

  let busy = false;
  let recovering = false;

  function message(text) {
    el('cloudMessage').textContent = text;
  }

  function showUser(session) {

    const user = session?.user;

    el('cloudGuest').hidden =
      !!user || recovering;

    el('cloudUser').hidden =
      !user || recovering;

    el('cloudRecovery').hidden =
      !recovering;

    el('cloudUserEmail').textContent =
      user?.email || '';
  }

  function errorText(error) {

    const code = error?.code;

    const errors = {
      invalid_credentials:
        'Неверная почта или пароль.',

      email_not_confirmed:
        'Подтверди электронную почту.',

      weak_password:
        'Пароль недостаточно надёжный.',

      over_email_send_rate_limit:
        'Слишком много запросов. Попробуй позже.',

      user_already_exists:
        'Попробуй войти в существующий аккаунт.'
    };

    return errors[code] ||
      'Не удалось выполнить запрос. Проверь интернет и настройки авторизации.';
  }

  async function run(action) {

    if (busy) return;

    busy = true;

    const buttons =
      root.querySelectorAll('button');

    buttons.forEach(b => b.disabled = true);

    try {
      await action();
    } catch (error) {
      message(errorText(error));
    } finally {
      busy = false;
      buttons.forEach(b => b.disabled = false);
    }
  }

  function credentials() {
    return {
      email:el('cloudEmail').value.trim(),
      password:el('cloudPassword').value
    };
  }

  el('cloudRegister').onclick = () =>
    run(async () => {

      const {email,password} = credentials();

      if (!email || password.length < 12) {
        message(
          'Укажи почту и пароль от 12 символов.'
        );
        return;
      }

      const {data,error} =
        await client.auth.signUp({
          email,
          password,
          options:{
            emailRedirectTo:SITE
          }
        });

      if (error) throw error;

      el('cloudPassword').value = '';

      if (data.session) {
        showUser(data.session);
        message('Аккаунт создан.');
      } else {
        message(
          'Проверь почту для подтверждения регистрации.'
        );
      }
    });

  el('cloudLogin').onclick = () =>
    run(async () => {

      const {email,password} = credentials();

      if (!email || !password) {
        message('Введи почту и пароль.');
        return;
      }

      const {data,error} =
        await client.auth.signInWithPassword({
          email,
          password
        });

      if (error) throw error;

      el('cloudPassword').value = '';

      showUser(data.session);
      message('Вход выполнен.');
    });

  el('cloudForgot').onclick = () =>
    run(async () => {

      const email =
        el('cloudEmail').value.trim();

      if (!email) {
        message('Сначала введи почту.');
        return;
      }

      const {error} =
        await client.auth.resetPasswordForEmail(
          email,
          {redirectTo:SITE}
        );

      if (error) throw error;

      message(
        'Если аккаунт существует, проверь почту.'
      );
    });

  el('cloudChangePassword').onclick = () =>
    run(async () => {

      const password =
        el('cloudNewPassword').value;

      if (password.length < 12) {
        message(
          'Минимальная длина — 12 символов.'
        );
        return;
      }

      const {error} =
        await client.auth.updateUser({
          password
        });

      if (error) throw error;

      recovering = false;

      el('cloudNewPassword').value = '';

      const {data} =
        await client.auth.getSession();

      showUser(data.session);

      message('Пароль изменён.');
    });

  el('cloudLogout').onclick = () =>
    run(async () => {

      const {error} =
        await client.auth.signOut();

      if (error) throw error;

      recovering = false;

      showUser(null);

      message(
        'Выход выполнен. Локальный прогресс сохранён.'
      );
    });

  client.auth.onAuthStateChange(
    (event,session) => {

      if (event === 'PASSWORD_RECOVERY') {
        recovering = true;
        go('settings');
      }

      if (event === 'SIGNED_OUT') {
        recovering = false;
      }

      showUser(session);
    }
  );

  const {data,error} =
    await client.auth.getSession();

  if (error) throw error;

  showUser(data.session);
}

init().catch(error => {
  console.error('RESET Cloud:',error);
});

})();
