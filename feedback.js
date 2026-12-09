
/*
 * RESET 3.3 — Feedback System
 * Developed by Obsidian Software Works
 * © 2026 Obsidian Software Works
 */

(function () {
'use strict';

const client = window.RESET_CLOUD;
const menu = document.getElementById('adminMenu');
const settings = document.getElementById('settings');

if (!client || !menu || !settings) return;

const categories = {
  bug: 'Ошибка',
  suggestion: 'Предложение',
  review: 'Отзыв',
  other: 'Другое'
};

const statuses = {
  new: 'Новое',
  in_progress: 'В обработке',
  resolved: 'Решено',
  closed: 'Закрыто'
};

const colors = {
  new: '#60a5fa',
  in_progress: '#fbbf24',
  resolved: '#4ade80',
  closed: '#9ca3af'
};

let user = null;
let generation = 0;
let sending = false;
let adminRows = [];
let adminLoading = false;

const el = id => document.getElementById(id);

function enabled() {
  return window.RESET_FEATURES
    ?.isEnabled('feedback') === true;
}

const style = document.createElement('style');

style.textContent = `
#feedbackEntry[hidden],
#feedbackView[hidden],
#adminFeedback[hidden] {
  display:none !important;
}

.osw-feedback-card {
  background:#20162c;
  border:1px solid #a855f735;
  border-radius:18px;
  padding:16px;
  margin:12px 0;
}

.osw-feedback-card textarea,
.osw-feedback-card select,
.osw-feedback-card input {
  width:100%;
  box-sizing:border-box;
  background:#191222;
  color:#fff;
  border:1px solid #a855f740;
  border-radius:14px;
  padding:14px;
  font-size:16px;
  margin:8px 0;
}

.osw-feedback-card textarea {
  min-height:110px;
  resize:vertical;
}

.osw-feedback-message {
  white-space:pre-wrap;
  overflow-wrap:anywhere;
  line-height:1.6;
  margin:12px 0;
  font-size:14px;
}

.osw-feedback-meta {
  color:#a19aad;
  font-size:12px;
  line-height:1.7;
}

.osw-feedback-reply {
  background:#a855f712;
  border-left:3px solid #a855f7;
  border-radius:10px;
  padding:12px;
  margin-top:12px;
}

.osw-feedback-status {
  font-size:12px;
  font-weight:700;
}
`;

document.head.append(style);

// Пользовательский интерфейс

const entry = document.createElement('div');

entry.id = 'feedbackEntry';
entry.className = 'osw-feedback-card';
entry.hidden = true;

entry.innerHTML = `
<h3>Обратная связь</h3>

<p class="muted">
  Помоги сделать RESET лучше.
</p>

<button id="feedbackOpen" class="full">
  Написать разработчику
</button>
`;

settings.append(entry);

const view = document.createElement('div');

view.id = 'feedbackView';
view.hidden = true;

view.innerHTML = `
<div class="osw-feedback-card">

  <h2>Обратная связь</h2>

  <p class="muted">
    Сообщи об ошибке или предложи улучшение.
  </p>

  <select id="feedbackCategory">
    <option value="bug">
      Сообщить об ошибке
    </option>
    <option value="suggestion">
      Предложить улучшение
    </option>
    <option value="review">
      Оставить отзыв
    </option>
    <option value="other">
      Другое
    </option>
  </select>

  <textarea
    id="feedbackMessage"
    maxlength="3000"
    placeholder="Опиши проблему или предложение..."
  ></textarea>

  <p id="feedbackCounter"
     class="osw-feedback-meta">
    0 / 3000
  </p>

  <p class="osw-feedback-meta">
    Не указывай пароли, медицинские данные
    и другую конфиденциальную информацию.
    Обращение увидит владелец RESET.
  </p>

  <button
    id="feedbackSend"
    class="primary full">
    Отправить обращение
  </button>

  <p id="feedbackStatus"
     class="osw-feedback-meta"></p>

  <button
    id="feedbackClose"
    class="full">
    Закрыть
  </button>

</div>

<div class="osw-feedback-card">

  <h3>Мои обращения</h3>

  <button id="feedbackRefresh">
    Обновить
  </button>

  <div id="feedbackHistory"></div>

</div>
`;

entry.after(view);

function dateText(value) {
  return new Date(value).toLocaleString('ru-RU');
}

function makeText(tag, text, className) {

  const node = document.createElement(tag);

  node.textContent = text;

  if (className) {
    node.className = className;
  }

  return node;
}

function makeCard(item) {

  const card = document.createElement('div');

  card.className = 'osw-feedback-card';

  const category = makeText(
    'strong',
    categories[item.category] || item.category
  );

  const status = makeText(
    'div',
    statuses[item.status] || item.status,
    'osw-feedback-status'
  );

  status.style.color =
    colors[item.status] || '#aaa';

  const message = makeText(
    'div',
    item.message,
    'osw-feedback-message'
  );

  const date = makeText(
    'div',
    dateText(item.created_at),
    'osw-feedback-meta'
  );

  card.append(category,status,message,date);

  return card;
}

function closeUser() {

  view.hidden = true;

  el('feedbackHistory').replaceChildren();
}

async function loadHistory() {

  if (!user || view.hidden || !enabled()) return;

  const token = generation;
  const uid = user.id;
  const history = el('feedbackHistory');

  history.textContent = 'Загрузка...';

  try {

    const {data,error} = await client
      .from('reset_feedback')
      .select('*')
      .eq('user_id',uid)
      .order('created_at',{
        ascending:false
      })
      .limit(100);

    if (
      token !== generation ||
      view.hidden ||
      user?.id !== uid
    ) return;

    if (error) throw error;

    history.replaceChildren();

    if (!data?.length) {

      history.textContent =
        'У тебя пока нет обращений.';

      return;
    }

    data.forEach(item => {

      const card = makeCard(item);

      if (item.admin_reply) {

        const reply = document.createElement('div');

        reply.className = 'osw-feedback-reply';

        reply.append(
          makeText('strong','Ответ разработчика'),
          makeText(
            'div',
            item.admin_reply,
            'osw-feedback-message'
          )
        );

        card.append(reply);
      }

      history.append(card);
    });

  } catch (error) {

    if (token !== generation) return;

    history.textContent =
      'Не удалось загрузить обращения.';
  }
}

function updateCounter() {

  el('feedbackCounter').textContent =
    el('feedbackMessage').value.length +
    ' / 3000';
}

function errorMessage(error) {

  const message = error?.message || '';

  if (message.includes(
    'Daily feedback limit reached'
  )) {
    return 'Достигнут лимит: 5 обращений за 24 часа.';
  }

  if (message.includes(
    'Please wait before submitting'
  )) {
    return 'Подожди 60 секунд перед новой отправкой.';
  }

  if (message.includes('Account unavailable')) {
    return 'Отправка недоступна для этого аккаунта.';
  }

  return 'Не удалось отправить обращение. Проверь интернет.';
}

async function sendFeedback() {

  if (sending || !user || !enabled()) return;

  const message =
    el('feedbackMessage').value.trim();

  const category =
    el('feedbackCategory').value;

  if (message.length < 10 ||
      message.length > 3000) {

    el('feedbackStatus').textContent =
      'Введи от 10 до 3000 символов.';

    return;
  }

  const token = generation;

  sending = true;

  el('feedbackSend').disabled = true;

  el('feedbackStatus').textContent =
    'Отправка...';

  try {

    const {data,error} = await client.rpc(
      'reset_submit_feedback',
      {
        p_category:category,
        p_message:message
      }
    );

    if (token !== generation) return;

    if (error || !data) {

      throw error || new Error('Send failed');
    }

    el('feedbackMessage').value = '';

    updateCounter();

    el('feedbackStatus').textContent =
      'Обращение успешно отправлено.';

    await loadHistory();

  } catch (error) {

    if (token !== generation) return;

    el('feedbackStatus').textContent =
      errorMessage(error);

  } finally {

    if (token === generation) {

      sending = false;

      el('feedbackSend').disabled = false;
    }
  }
}

el('feedbackOpen').onclick = () => {

  if (!user || !enabled()) return;

  view.hidden = false;

  loadHistory();

  view.scrollIntoView({
    behavior:'smooth',
    block:'start'
  });
};

el('feedbackClose').onclick = closeUser;

el('feedbackMessage').oninput =
  updateCounter;

el('feedbackSend').onclick =
  sendFeedback;

el('feedbackRefresh').onclick =
  loadHistory;

// Административный интерфейс

const admin = document.createElement('div');

admin.id = 'adminFeedback';
admin.hidden = true;

admin.innerHTML = `
<div class="osw-feedback-card">

  <h2>Обращения пользователей</h2>

  <p class="muted">
    Управление обратной связью RESET
  </p>

  <select id="adminFeedbackFilter">
    <option value="">Все обращения</option>
    <option value="new">Новые</option>
    <option value="in_progress">
      В обработке
    </option>
    <option value="resolved">Решённые</option>
    <option value="closed">Закрытые</option>
  </select>

  <button id="adminFeedbackRefresh">
    Обновить
  </button>

  <button id="adminFeedbackClose">
    Закрыть
  </button>

  <p id="adminFeedbackStatus"
     class="osw-feedback-meta"></p>

  <div id="adminFeedbackList"></div>

</div>
`;

menu.after(admin);

function closeAdmin() {

  admin.hidden = true;
  adminRows = [];
  adminLoading = false;

  el('adminFeedbackList').replaceChildren();

  el('adminFeedbackStatus').textContent = '';
}

function renderAdmin() {

  const list = el('adminFeedbackList');

  list.replaceChildren();

  if (admin.hidden) return;

  const filter =
    el('adminFeedbackFilter').value;

  const filtered = adminRows.filter(
    item => !filter || item.status === filter
  );

  el('adminFeedbackStatus').textContent =
    'Обращений: ' + filtered.length;

  if (!filtered.length) {

    list.textContent = 'Нет обращений.';

    return;
  }

  filtered.forEach(item => {

    const card = makeCard(item);

    card.append(
      makeText(
        'div',
        'ID пользователя: ' + item.user_id,
        'osw-feedback-meta'
      )
    );

    const select = document.createElement('select');

    Object.entries(statuses).forEach(
      ([value,label]) => {

        const option =
          document.createElement('option');

        option.value = value;
        option.textContent = label;

        select.append(option);
      }
    );

    select.value = item.status;

    const reply = document.createElement('textarea');

    reply.maxLength = 3000;

    reply.placeholder =
      'Ответ пользователю...';

    reply.value = item.admin_reply || '';

    const save = document.createElement('button');

    save.className = 'primary full';

    save.textContent =
      'Сохранить ответ и статус';

    save.onclick = async () => {

      if (save.disabled || admin.hidden) return;

      const token = generation;

      save.disabled = true;

      save.textContent = 'Сохранение...';

      try {

        const {data,error} = await client.rpc(
          'reset_admin_reply_feedback',
          {
            p_id:item.id,
            p_status:select.value,
            p_reply:reply.value.trim()
          }
        );

        if (token !== generation ||
            admin.hidden) return;

        if (error || data !== true) {

          throw error || new Error('Save failed');
        }

        alert('Ответ и статус сохранены.');

        await loadAdmin();

      } catch (error) {

        if (token !== generation) return;

        alert('Не удалось сохранить ответ.');

      } finally {

        save.disabled = false;

        save.textContent =
          'Сохранить ответ и статус';
      }
    };

    card.append(select,reply,save);

    list.append(card);
  });
}

async function loadAdmin() {

  if (admin.hidden || adminLoading) return;

  const token = generation;

  adminLoading = true;

  el('adminFeedbackStatus').textContent =
    'Загрузка...';

  try {

    const access = await client.rpc(
      'reset_is_owner'
    );

    if (token !== generation ||
        admin.hidden) return;

    if (access.error || access.data !== true) {

      closeAdmin();

      return;
    }

    const {data,error} = await client
      .from('reset_feedback')
      .select('*')
      .order('created_at',{
        ascending:false
      })
      .limit(200);

    if (token !== generation ||
        admin.hidden) return;

    if (error) throw error;

    adminRows = data || [];

    renderAdmin();

  } catch (error) {

    if (token !== generation) return;

    el('adminFeedbackStatus').textContent =
      'Не удалось загрузить обращения.';

  } finally {

    if (token === generation) {
      adminLoading = false;
    }
  }
}

menu.querySelectorAll('.osw-admin-menu')
  .forEach(item => {

    const title = item.querySelector(
      '.osw-admin-menu-title'
    );

    if (
      title?.textContent.trim() !== 'Обратная связь'
    ) return;

    const status = item.querySelector(
      '.osw-admin-menu-status'
    );

    if (status) {

      status.textContent =
        'Обращения пользователей';
    }

    item.style.cursor = 'pointer';

    item.onclick = async () => {

      admin.hidden = false;

      await loadAdmin();

      if (!admin.hidden) {

        admin.scrollIntoView({
          behavior:'smooth',
          block:'start'
        });
      }
    };
  });

el('adminFeedbackFilter').onchange =
  renderAdmin;

el('adminFeedbackRefresh').onclick =
  loadAdmin;

el('adminFeedbackClose').onclick =
  closeAdmin;

el('adminBack')?.addEventListener(
  'click',
  closeAdmin
);

// Авторизация и переключатель функций

function refreshVisibility() {

  entry.hidden = !user || !enabled();

  if (entry.hidden) {
    closeUser();
  }
}

function applySession(session) {

  const nextUser = session?.user || null;

  if (user?.id !== nextUser?.id) {

    generation++;

    sending = false;

    el('feedbackSend').disabled = false;

    el('feedbackMessage').value = '';

    el('feedbackStatus').textContent = '';

    updateCounter();

    closeUser();
    closeAdmin();
  }

  user = nextUser;

  refreshVisibility();
}

client.auth.onAuthStateChange(
  (event,session) => {

    applySession(session);
  }
);

const initialGeneration = generation;

client.auth.getSession().then(
  ({data}) => {

    if (generation === initialGeneration) {

      applySession(data?.session);
    }
  }
);

setInterval(refreshVisibility,1000);

window.addEventListener('online',() => {

  refreshVisibility();

  if (!view.hidden) loadHistory();

  if (!admin.hidden) loadAdmin();
});

console.log(
  'RESET 3.3 — Feedback System'
);

})();
