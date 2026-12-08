
/*
 * RESET 3.3 — Announcements
 * Obsidian Software Works
 */

(function () {
'use strict';

const client = window.RESET_CLOUD;
const menu = document.getElementById('adminMenu');

if (!client || !menu) return;

let editingId = null;
let generation = 0;
let busy = false;

const categories = {
  news: 'Новости',
  update: 'Обновление',
  warning: 'Предупреждение',
  maintenance: 'Технические работы'
};

const colors = {
  news: '#c084fc',
  update: '#60a5fa',
  warning: '#fbbf24',
  maintenance: '#fb923c'
};

const style = document.createElement('style');

style.textContent = `
#adminAnnouncements[hidden],
#resetAnnouncements[hidden] {
  display:none !important;
}

.osw-announcement {
  background:linear-gradient(
    145deg,#261a34,#17101f
  );
  border:1px solid #a855f740;
  border-radius:20px;
  padding:16px;
  margin:12px 0;
}

.osw-announcement-title {
  font-size:17px;
  font-weight:750;
  margin:12px 0;
  overflow-wrap:anywhere;
}

.osw-announcement-message {
  color:#d5cddd;
  font-size:14px;
  line-height:1.6;
  white-space:pre-wrap;
  overflow-wrap:anywhere;
}

.osw-announcement-meta {
  color:#a19aad;
  font-size:11px;
  margin-top:12px;
}

.osw-announcement-form input:not([type=checkbox]),
.osw-announcement-form textarea,
.osw-announcement-form select {
  width:100%;
  box-sizing:border-box;
  background:#191222;
  border:1px solid #a855f740;
  color:#fff;
  border-radius:14px;
  padding:14px;
  margin:8px 0;
  font-size:16px;
}

.osw-announcement-form textarea {
  min-height:130px;
  resize:vertical;
}

.osw-announcement-actions {
  display:flex;
  flex-wrap:wrap;
  gap:8px;
  margin-top:14px;
}

.osw-announcement-actions button {
  flex:1;
}

.osw-announcement-delete {
  color:#f87171 !important;
}
`;

document.head.append(style);

const view = document.createElement('div');

view.id = 'adminAnnouncements';
view.hidden = true;

view.innerHTML = `
<div style="margin:20px 0">

  <span class="osw-admin-badge">
    ANNOUNCEMENTS
  </span>

  <h2>Объявления</h2>

  <p class="muted">
    Новости и уведомления RESET
  </p>

  <div class="osw-announcement
              osw-announcement-form">

    <h3 id="announcementFormTitle">
      Новое объявление
    </h3>

    <input
      id="announcementTitle"
      placeholder="Заголовок"
      maxlength="120"
    >

    <textarea
      id="announcementMessage"
      placeholder="Текст объявления"
      maxlength="3000"
    ></textarea>

    <select id="announcementCategory">
      <option value="news">Новости</option>
      <option value="update">Обновление</option>
      <option value="warning">Предупреждение</option>
      <option value="maintenance">
        Технические работы
      </option>
    </select>

    <label style="
      display:flex;
      align-items:center;
      gap:10px;
      margin:15px 0
    ">
      <input
        id="announcementPublished"
        type="checkbox"
      >
      Опубликовать для всех
    </label>

    <button
      class="primary full"
      id="announcementSave">
      Сохранить объявление
    </button>

    <button
      class="full"
      id="announcementCancel">
      Очистить форму
    </button>

  </div>

  <button id="announcementRefresh">
    Обновить список
  </button>

  <button id="announcementClose">
    Закрыть
  </button>

  <p class="muted" id="announcementStatus">
  </p>

  <div id="announcementList"></div>

</div>
`;

menu.after(view);

const el = id =>
  document.getElementById(id);

function resetForm() {

  editingId = null;

  el('announcementTitle').value = '';
  el('announcementMessage').value = '';
  el('announcementCategory').value = 'news';
  el('announcementPublished').checked = false;

  el('announcementFormTitle').textContent =
    'Новое объявление';
}

function closeView() {

  generation++;
  busy = false;

  view.hidden = true;

  resetForm();

  el('announcementList').replaceChildren();
  el('announcementStatus').textContent = '';
  el('announcementSave').disabled = false;
}

async function checkOwner() {

  const {data,error} = await client.rpc(
    'reset_is_owner'
  );

  return !error && data === true;
}

function createCard(item,admin = false) {

  const card = document.createElement('div');

  card.className = 'osw-announcement';

  const badge = document.createElement('span');

  badge.className = 'osw-admin-badge';

  badge.textContent =
    categories[item.category] || 'Новости';

  badge.style.color =
    colors[item.category] || '#c084fc';

  const title = document.createElement('div');

  title.className = 'osw-announcement-title';
  title.textContent = item.title;

  const message = document.createElement('div');

  message.className =
    'osw-announcement-message';

  message.textContent = item.message;

  const meta = document.createElement('div');

  meta.className = 'osw-announcement-meta';

  meta.textContent =
    'Obsidian Software Works · ' +
    new Date(item.updated_at)
      .toLocaleDateString('ru-RU');

  card.append(badge,title,message,meta);

  if (admin) {

    const status = document.createElement('div');

    status.style.marginTop = '10px';
    status.style.fontSize = '12px';

    status.style.color = item.published
      ? '#4ade80'
      : '#fbbf24';

    status.textContent = item.published
      ? 'Опубликовано'
      : 'Черновик';

    const actions = document.createElement('div');

    actions.className =
      'osw-announcement-actions';

    const edit = document.createElement('button');

    edit.textContent = 'Редактировать';

    edit.onclick = () => {

      if (busy) return;

      editingId = item.id;

      el('announcementTitle').value =
        item.title;

      el('announcementMessage').value =
        item.message;

      el('announcementCategory').value =
        item.category;

      el('announcementPublished').checked =
        item.published;

      el('announcementFormTitle').textContent =
        'Редактирование объявления';

      el('announcementFormTitle')
        .scrollIntoView({
          behavior:'smooth',
          block:'center'
        });
    };

    const remove =
      document.createElement('button');

    remove.textContent = 'Удалить';

    remove.className =
      'osw-announcement-delete';

    remove.onclick = () =>
      deleteAnnouncement(item);

    actions.append(edit,remove);

    card.append(status,actions);
  }

  return card;
}

async function loadAdmin() {

  if (view.hidden || busy) return;

  const token = ++generation;

  el('announcementList').replaceChildren();

  el('announcementStatus').textContent =
    'Загрузка...';

  try {

    const access = await checkOwner();

    if (token !== generation) return;

    if (!access) {
      closeView();
      return;
    }

    const {data,error} = await client
      .from('reset_announcements')
      .select('*')
      .order('updated_at',{
        ascending:false
      })
      .limit(100);

    if (token !== generation) return;

    if (error) throw error;

    el('announcementStatus').textContent =
      'Объявлений: ' + data.length;

    data.forEach(item => {

      el('announcementList').append(
        createCard(item,true)
      );
    });

  } catch (error) {

    if (token !== generation) return;

    el('announcementStatus').textContent =
      'Не удалось загрузить объявления.';
  }
}

async function saveAnnouncement() {

  if (busy || view.hidden) return;

  const title =
    el('announcementTitle').value.trim();

  const message =
    el('announcementMessage').value.trim();

  const category =
    el('announcementCategory').value;

  const published =
    el('announcementPublished').checked;

  if (!title || !message) {

    alert('Заполни заголовок и сообщение.');
    return;
  }

  if (published && !confirm(
    'Опубликовать объявление для всех?'
  )) return;

  const token = generation;

  busy = true;

  el('announcementSave').disabled = true;

  try {

    const {data,error} = await client.rpc(
      'reset_admin_save_announcement',
      {
        p_id: editingId,
        p_title: title,
        p_message: message,
        p_category: category,
        p_published: published
      }
    );

    if (token !== generation) return;

    if (error || !data) {

      throw error || new Error(
        'Save failed'
      );
    }

    resetForm();

    alert(
      published
        ? 'Объявление опубликовано.'
        : 'Черновик сохранён.'
    );

  } catch (error) {

    if (token !== generation) return;

    alert('Не удалось сохранить объявление.');

  } finally {

    if (token === generation) {

      busy = false;

      el('announcementSave').disabled = false;

      loadAdmin();
      loadPublic();
    }
  }
}

async function deleteAnnouncement(item) {

  if (busy || view.hidden) return;

  if (!confirm(
    'Удалить объявление?\n\n' + item.title
  )) return;

  const token = generation;

  busy = true;

  try {

    const {data,error} = await client.rpc(
      'reset_admin_delete_announcement',
      {
        p_id: item.id
      }
    );

    if (token !== generation) return;

    if (error || data !== true) {

      throw error || new Error(
        'Delete failed'
      );
    }

    resetForm();

  } catch (error) {

    if (token !== generation) return;

    alert('Не удалось удалить объявление.');

  } finally {

    if (token === generation) {

      busy = false;

      loadAdmin();
      loadPublic();
    }
  }
}

// Публичные объявления

const publicView =
  document.createElement('div');

publicView.id = 'resetAnnouncements';
publicView.hidden = true;

const main = document.querySelector('main');

main.before(publicView);

let publicGeneration = 0;

async function loadPublic() {

  const token = ++publicGeneration;

  try {

    const {data,error} = await client
      .from('reset_announcements')
      .select(
        'id,title,message,category,updated_at'
      )
      .eq('published',true)
      .order('updated_at',{
        ascending:false
      })
      .limit(5);

    if (token !== publicGeneration) return;

    if (error) throw error;

    publicView.replaceChildren();

    publicView.hidden = !data.length;

    data.forEach(item => {

      const card = createCard(item);

      const close =
        document.createElement('button');

      close.textContent = 'Закрыть';

      close.style.marginTop = '12px';

      close.onclick = () => {

        card.remove();

        if (!publicView.children.length) {
          publicView.hidden = true;
        }
      };

      card.append(close);

      publicView.append(card);
    });

  } catch (error) {

    if (token !== publicGeneration) return;

    publicView.replaceChildren();
    publicView.hidden = true;
  }
}

// Подключение к административному меню

menu.querySelectorAll('.osw-admin-menu')
  .forEach(item => {

    const title = item.querySelector(
      '.osw-admin-menu-title'
    );

    if (
      title?.textContent !== 'Объявления'
    ) return;

    const status = item.querySelector(
      '.osw-admin-menu-status'
    );

    if (status) {

      status.textContent =
        'Новости и уведомления';
    }

    item.style.cursor = 'pointer';

    item.onclick = async () => {

      view.hidden = false;

      await loadAdmin();

      if (!view.hidden) {

        view.scrollIntoView({
          behavior:'smooth',
          block:'start'
        });
      }
    };
  });

el('announcementSave').onclick =
  saveAnnouncement;

el('announcementCancel').onclick =
  resetForm;

el('announcementRefresh').onclick =
  loadAdmin;

el('announcementClose').onclick =
  closeView;

el('adminBack')?.addEventListener(
  'click',
  closeView
);

client.auth.onAuthStateChange(event => {

  if (
    event === 'SIGNED_OUT' ||
    event === 'SIGNED_IN' ||
    event === 'USER_UPDATED'
  ) {
    closeView();

    setTimeout(loadPublic,0);
  }
});

window.addEventListener(
  'online',
  loadPublic
);

loadPublic();

console.log(
  'RESET 3.3 — Announcements'
);

})();
