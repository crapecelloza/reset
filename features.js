
/*
 * RESET 3.3 — Feature Control
 * Obsidian Software Works
 */

(function () {
'use strict';

const client = window.RESET_CLOUD;
const menu = document.getElementById('adminMenu');

if (!client || !menu) return;

let features = {
  diary: true,
  statistics: true,
  health: true,
  announcements: true,
  rpg: false,
  feedback: false
};

let generation = 0;
let requestId = 0;
let busy = false;

const pages = {
  diary: 'diary',
  stats: 'statistics',
  body: 'health'
};

const style = document.createElement('style');

style.textContent = `
#adminFeatures[hidden],
.reset-feature-disabled {
  display:none !important;
}

.osw-feature-card {
  background:linear-gradient(
    145deg,#261a34,#17101f
  );
  border:1px solid #a855f735;
  border-radius:20px;
  padding:16px;
  margin:12px 0;
}

.osw-feature-row {
  display:flex;
  align-items:center;
  gap:14px;
}

.osw-feature-info {
  flex:1;
  min-width:0;
}

.osw-feature-title {
  font-size:15px;
  font-weight:700;
}

.osw-feature-description {
  font-size:12px;
  color:#a19aad;
  line-height:1.6;
  margin-top:5px;
}

.osw-feature-state {
  font-size:11px;
  margin-top:8px;
}

.osw-feature-switch {
  position:relative;
  width:48px;
  height:28px;
  min-width:48px;
  padding:0;
  border:0;
  border-radius:30px;
  background:#45404e;
  transition:background .2s;
}

.osw-feature-switch.enabled {
  background:#9333ea;
}

.osw-feature-switch::after {
  content:'';
  position:absolute;
  top:4px;
  left:4px;
  width:20px;
  height:20px;
  background:white;
  border-radius:50%;
  transition:transform .2s;
}

.osw-feature-switch.enabled::after {
  transform:translateX(20px);
}

.osw-feature-switch:disabled {
  opacity:.45;
}
`;

document.head.append(style);

// Административный интерфейс

const view = document.createElement('div');

view.id = 'adminFeatures';
view.hidden = true;

view.innerHTML = `
<div style="margin:20px 0">

  <span class="osw-admin-badge">
    FEATURE CONTROL
  </span>

  <h2>Управление функциями</h2>

  <p class="muted">
    Удалённое управление разделами RESET.
    Данные пользователей сохраняются.
  </p>

  <button id="featuresRefresh">
    Обновить
  </button>

  <button id="featuresClose">
    Закрыть
  </button>

  <p id="featuresStatus" class="muted"></p>

  <div id="featuresList"></div>

  <p class="muted" style="font-size:11px">
    Obsidian Software Works
  </p>

</div>
`;

menu.after(view);

const el = id =>
  document.getElementById(id);

function closeView() {

  generation++;
  busy = false;

  view.hidden = true;

  el('featuresList').replaceChildren();
  el('featuresStatus').textContent = '';
}

// Применение настроек

function applyFeatures() {

  Object.entries(pages).forEach(
    ([page,key]) => {

      const enabled = features[key] !== false;

      const selectors = [
        '[data-page="' + page + '"]',
        '[data-go="' + page + '"]',
        '[data-tab="' + page + '"]',
        '[data-target="' + page + '"]'
      ];

      document.querySelectorAll(
        selectors.join(',')
      ).forEach(item => {

        item.classList.toggle(
          'reset-feature-disabled',
          !enabled
        );
      });

      const section = el(page);

      if (
        !enabled &&
        section?.classList.contains('active')
      ) {
        go('home');
      }
    }
  );

  const announcements =
    el('resetAnnouncements');

  if (announcements) {

    announcements.classList.toggle(
      'reset-feature-disabled',
      features.announcements === false
    );
  }
}

// Защита переходов в отключённые разделы

const previousGo = go;

go = function(id) {

  const key = pages[id];

  if (key && features[key] === false) {

    if (typeof toast === 'function') {

      toast(
        'Раздел временно недоступен'
      );

    } else {

      alert(
        'Раздел временно недоступен'
      );
    }

    return;
  }

  return previousGo(id);
};

// Загрузка серверных настроек

async function loadFeatures() {

  const token = ++requestId;

  const {data,error} = await client
    .from('reset_features')
    .select(
      'id,feature_key,title,description,enabled'
    )
    .order('feature_key');

  if (token !== requestId) return null;

  if (error) throw error;

  const rows = Array.isArray(data)
    ? data
    : [];

  rows.forEach(item => {

    features[item.feature_key] =
      item.enabled;
  });

  applyFeatures();

  return rows;
}

// Интерфейс переключателей

function renderFeatures(rows) {

  const list = el('featuresList');

  list.replaceChildren();

  rows.forEach(item => {

    const card =
      document.createElement('div');

    card.className = 'osw-feature-card';

    const row =
      document.createElement('div');

    row.className = 'osw-feature-row';

    const info =
      document.createElement('div');

    info.className = 'osw-feature-info';

    const title =
      document.createElement('div');

    title.className = 'osw-feature-title';
    title.textContent = item.title;

    const description =
      document.createElement('div');

    description.className =
      'osw-feature-description';

    description.textContent =
      item.description;

    const status =
      document.createElement('div');

    status.className = 'osw-feature-state';

    status.textContent = item.enabled
      ? 'Включено'
      : 'Выключено';

    status.style.color = item.enabled
      ? '#4ade80'
      : '#a19aad';

    const toggle =
      document.createElement('button');

    toggle.className =
      'osw-feature-switch';

    toggle.classList.toggle(
      'enabled',
      item.enabled
    );

    toggle.setAttribute('role','switch');

    toggle.setAttribute(
      'aria-checked',
      String(item.enabled)
    );

    toggle.setAttribute(
      'aria-label',
      item.title
    );

    toggle.disabled = busy;

    toggle.onclick = () =>
      changeFeature(item);

    info.append(
      title,
      description,
      status
    );

    row.append(info,toggle);
    card.append(row);
    list.append(card);
  });
}

// Проверка полномочий

async function loadAdmin() {

  if (view.hidden || busy) return;

  const token = ++generation;

  el('featuresList').replaceChildren();

  el('featuresStatus').textContent =
    'Проверка доступа...';

  try {

    const access = await client.rpc(
      'reset_is_owner'
    );

    if (token !== generation) return;

    if (
      access.error ||
      access.data !== true
    ) {

      closeView();
      return;
    }

    const rows = await loadFeatures();

    if (token !== generation) return;

    if (!rows) {

      el('featuresStatus').textContent =
        'Обнови список повторно.';

      return;
    }

    renderFeatures(rows);

    el('featuresStatus').textContent =
      'Функций: ' + rows.length;

  } catch (error) {

    if (token !== generation) return;

    el('featuresStatus').textContent =
      'Не удалось загрузить настройки.';
  }
}

// Изменение функции

async function changeFeature(item) {

  if (busy || view.hidden) return;

  const enabled = !item.enabled;

  const action = enabled
    ? 'Включить'
    : 'Отключить';

  if (!confirm(
    action + ' функцию «' +
    item.title + '»?'
  )) return;

  const token = generation;

  busy = true;

  el('featuresList')
    .querySelectorAll('button')
    .forEach(button => {

      button.disabled = true;
    });

  try {

    const {data,error} = await client.rpc(
      'reset_admin_set_feature',
      {
        p_key: item.feature_key,
        p_enabled: enabled
      }
    );

    if (token !== generation) return;

    if (error || data !== true) {

      throw error || new Error(
        'Update failed'
      );
    }

    features[item.feature_key] = enabled;

    applyFeatures();

  } catch (error) {

    if (token !== generation) return;

    alert(
      'Не удалось изменить настройку.'
    );

  } finally {

    if (token === generation) {

      busy = false;

      await loadAdmin();
    }
  }
}

// Подключение к меню

menu.querySelectorAll('.osw-admin-menu')
  .forEach(item => {

    const title = item.querySelector(
      '.osw-admin-menu-title'
    );

    if (
      title?.textContent !==
      'Управление функциями'
    ) return;

    const status = item.querySelector(
      '.osw-admin-menu-status'
    );

    if (status) {

      status.textContent =
        'Удалённые переключатели';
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

el('featuresRefresh').onclick =
  loadAdmin;

el('featuresClose').onclick =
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

    setTimeout(refreshFeatures,0);
  }
});

// Автоматическое обновление

async function refreshFeatures() {

  if (busy || !view.hidden) return;

  try {

    await loadFeatures();

  } catch (error) {

    console.warn(
      'RESET: feature settings unavailable'
    );
  }
}

window.addEventListener(
  'online',
  refreshFeatures
);

document.addEventListener(
  'visibilitychange',
  () => {

    if (!document.hidden) {
      refreshFeatures();
    }
  }
);

setInterval(refreshFeatures,60000);

window.RESET_FEATURES = {
  isEnabled: key =>
    features[key] === true
};

refreshFeatures();

console.log(
  'RESET 3.3 — Feature Control'
);

})();
