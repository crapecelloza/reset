
/*
 * RESET 3.3 — Cloud Catalog
 * Developed by Obsidian Software Works
 * © 2026 Obsidian Software Works
 */

(function () {
'use strict';

const client = window.RESET_CLOUD;
const catalog = window.RESET_CATALOG;
const menu = document.getElementById('adminMenu');

if (!client || !catalog || !menu) return;

let editing = null;
let rows = [];
let busy = false;
let generation = 0;
let publicGeneration = 0;

const originalItems = catalog.catalog.map(
  item => ({...item})
);

const knownItems = new Map(
  originalItems.map(item => [item.id,item])
);

const style = document.createElement('style');

style.textContent = `
#adminCatalog[hidden] {
  display:none !important;
}

.osw-catalog-card {
  background:#20162c;
  border:1px solid #a855f735;
  border-radius:18px;
  padding:16px;
  margin:10px 0;
}

.osw-catalog-form input,
.osw-catalog-form select,
.osw-catalog-form textarea,
#catalogSearch {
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

.osw-catalog-form textarea {
  min-height:80px;
}

.osw-catalog-name {
  font-size:15px;
  font-weight:700;
  margin:10px 0;
  overflow-wrap:anywhere;
}

.osw-catalog-meta {
  color:#a19aad;
  font-size:12px;
  line-height:1.7;
}

.osw-catalog-actions {
  display:flex;
  gap:8px;
  margin-top:12px;
}

.osw-catalog-actions button {
  flex:1;
}
`;

document.head.append(style);

// Облачный каталог

async function loadPublicCatalog() {

  const token = ++publicGeneration;

  try {

    const {data,error} = await client
      .from('reset_catalog')
      .select(
        'habit_key,name,category_key,category,' +
        'category_order,sort_order'
      )
      .eq('enabled',true)
      .order('category_order')
      .order('sort_order')
      .order('habit_key');

    if (token !== publicGeneration) return;

    if (error || !Array.isArray(data)) {
      return;
    }

    const items = data
      .filter(item =>
        item.habit_key &&
        item.category_key
      )
      .map(item => ({
        id:item.habit_key,
        name:item.name,
        category:item.category_key,
        categoryName:item.category
      }));

    const groups = new Map();

    items.forEach(item => {

      knownItems.set(item.id,item);

      if (!groups.has(item.category)) {

        groups.set(item.category,{
          id:item.category,
          name:item.categoryName,
          items:[]
        });
      }

      groups.get(item.category)
        .items.push([
          item.id,
          item.name
        ]);

      catalog.names[item.id] = item.name;
    });

    catalog.catalog.splice(
      0,
      catalog.catalog.length,
      ...items
    );

    catalog.groups.splice(
      0,
      catalog.groups.length,
      ...groups.values()
    );

    catalog.count = items.length;
    catalog.version = '3.3';

  } catch (error) {

    console.warn(
      'RESET: local catalog retained'
    );
  }
}

// Сохранение совместимости со старыми целями

catalog.get = function(id) {

  return catalog.catalog.find(
    item => item.id === id
  ) || knownItems.get(id) || null;
};

catalog.medicalWarning = function(id) {

  const item = catalog.get(id);

  if (!item) return '';

  const original = originalItems.find(
    habit => habit.id === id
  );

  const categories = [
    item.category,
    original?.category
  ];

  if (categories.includes('alcohol')) {

    return 'При физической зависимости ' +
      'резкий отказ от алкоголя может быть ' +
      'опасен. Обсуди безопасный план с врачом.';
  }

  if (categories.includes('substances')) {

    return 'Самостоятельная отмена некоторых ' +
      'веществ и препаратов может быть опасной. ' +
      'Обратись за медицинской помощью. ' +
      'Не прекращай назначенное лечение ' +
      'без консультации врача.';
  }

  return '';
};

catalog.recoveryType = function(id) {

  const item = originalItems.find(
    habit => habit.id === id
  ) || catalog.get(id);

  if (!item) return 'custom';

  if (item.category === 'alcohol') {
    return 'alcohol';
  }

  if (id === 'smoke') return 'smoke';

  if (['vape','disposable'].includes(id)) {
    return 'vape';
  }

  if (['nicotine','snus'].includes(id)) {
    return 'nicotine';
  }

  if (item.category === 'caffeine') {
    return 'energy';
  }

  return 'custom';
};

// Административный интерфейс

const view = document.createElement('div');

view.id = 'adminCatalog';
view.hidden = true;

view.innerHTML = `
<div style="margin:20px 0">

  <span class="osw-admin-badge">
    CLOUD CATALOG
  </span>

  <h2>Каталог привычек</h2>

  <p class="muted">
    Управление общим каталогом RESET
  </p>

  <div class="osw-catalog-card
              osw-catalog-form">

    <h3 id="catalogFormTitle">
      Новая привычка
    </h3>

    <input
      id="catalogName"
      placeholder="Название привычки"
      maxlength="120"
    >

    <select id="catalogCategory"></select>

    <textarea
      id="catalogDescription"
      placeholder="Описание"
      maxlength="1000"
    ></textarea>

    <input
      id="catalogOrder"
      type="number"
      placeholder="Порядок сортировки"
      value="100"
      min="0"
      max="10000"
    >

    <label style="
      display:flex;
      align-items:center;
      gap:10px;
      margin:15px 0
    ">
      <input
        id="catalogEnabled"
        type="checkbox"
        checked
      >
      Отображать в каталоге
    </label>

    <button
      class="primary full"
      id="catalogSave">
      Сохранить привычку
    </button>

    <button
      class="full"
      id="catalogCancel">
      Очистить форму
    </button>

  </div>

  <input
    id="catalogSearch"
    type="search"
    placeholder="Поиск привычек..."
  >

  <button id="catalogRefresh">
    Обновить
  </button>

  <button id="catalogClose">
    Закрыть
  </button>

  <p id="catalogStatus" class="muted"></p>

  <div id="catalogList"></div>

</div>
`;

menu.after(view);

const el = id =>
  document.getElementById(id);

// Исходные категории

const categories = [
  ...new Map(
    originalItems.map(item => [
      item.category,
      {
        key:item.category,
        name:item.categoryName
      }
    ])
  ).values()
].map((item,index) => ({
  ...item,
  order:index + 1
}));

categories.forEach(item => {

  const option =
    document.createElement('option');

  option.value = item.key;
  option.textContent = item.name;

  el('catalogCategory').append(option);
});

function resetForm() {

  editing = null;

  el('catalogName').value = '';
  el('catalogDescription').value = '';
  el('catalogOrder').value = '100';
  el('catalogEnabled').checked = true;
  el('catalogCategory').selectedIndex = 0;

  el('catalogFormTitle').textContent =
    'Новая привычка';
}

function closeView() {

  generation++;
  busy = false;
  rows = [];

  view.hidden = true;

  resetForm();

  el('catalogSave').disabled = false;
  el('catalogList').replaceChildren();
  el('catalogSearch').value = '';
  el('catalogStatus').textContent = '';
}

function normalize(text) {

  return String(text || '')
    .toLowerCase()
    .replace(/ё/g,'е')
    .trim();
}

function renderCatalog() {

  const list = el('catalogList');

  list.replaceChildren();

  if (view.hidden) return;

  const query = normalize(
    el('catalogSearch').value
  );

  const filtered = rows.filter(item =>
    normalize(
      item.name + ' ' + item.category
    ).includes(query)
  );

  el('catalogStatus').textContent =
    'Найдено: ' + filtered.length +
    ' из ' + rows.length;

  filtered.forEach(item => {

    const card = document.createElement('div');

    card.className = 'osw-catalog-card';

    const badge = document.createElement('span');

    badge.className = 'osw-admin-badge';
    badge.textContent = item.category;

    const name = document.createElement('div');

    name.className = 'osw-catalog-name';
    name.textContent = item.name;

    const status = document.createElement('div');

    status.className = 'osw-catalog-meta';

    status.textContent =
      item.enabled ? 'Отображается' : 'Скрыта';

    status.style.color =
      item.enabled ? '#4ade80' : '#fbbf24';

    const actions = document.createElement('div');

    actions.className =
      'osw-catalog-actions';

    const edit = document.createElement('button');

    edit.textContent = 'Редактировать';
    edit.disabled = busy;

    edit.onclick = () => {

      if (busy) return;

      editing = item.id;

      el('catalogName').value = item.name;

      el('catalogCategory').value =
        item.category_key;

      el('catalogDescription').value =
        item.description || '';

      el('catalogOrder').value =
        item.sort_order;

      el('catalogEnabled').checked =
        item.enabled;

      el('catalogFormTitle').textContent =
        'Редактирование привычки';

      el('catalogFormTitle')
        .scrollIntoView({
          behavior:'smooth',
          block:'center'
        });
    };

    const toggle =
      document.createElement('button');

    toggle.textContent =
      item.enabled ? 'Скрыть' : 'Показать';

    toggle.disabled = busy;

    toggle.onclick = () =>
      toggleHabit(item);

    actions.append(edit,toggle);

    card.append(
      badge,
      name,
      status,
      actions
    );

    list.append(card);
  });
}

// Загрузка полного каталога для OWNER

async function loadAdmin() {

  if (view.hidden || busy) return;

  const token = ++generation;

  rows = [];

  el('catalogList').replaceChildren();

  el('catalogStatus').textContent =
    'Загрузка каталога...';

  try {

    const access = await client.rpc(
      'reset_is_owner'
    );

    if (token !== generation) return;

    if (access.error || access.data !== true) {

      closeView();
      return;
    }

    const {data,error} = await client
      .from('reset_catalog')
      .select('*')
      .order('category_order')
      .order('sort_order')
      .order('habit_key');

    if (token !== generation) return;

    if (error) throw error;

    rows = Array.isArray(data) ? data : [];

    renderCatalog();

  } catch (error) {

    if (token !== generation) return;

    el('catalogStatus').textContent =
      'Не удалось загрузить каталог.';
  }
}

// Сохранение на сервере

async function saveHabit(payload) {

  if (busy || view.hidden) return;

  const token = ++generation;

  busy = true;

  el('catalogSave').disabled = true;

  renderCatalog();

  try {

    const {data,error} = await client.rpc(
      'reset_admin_save_habit',
      payload
    );

    if (token !== generation) return;

    if (error || !data) {

      throw error || new Error(
        'Save failed'
      );
    }

    resetForm();

    alert('Изменения сохранены.');

  } catch (error) {

    if (token !== generation) return;

    alert('Не удалось сохранить привычку.');

  } finally {

    if (token === generation) {

      busy = false;

      el('catalogSave').disabled = false;

      await loadPublicCatalog();
      await loadAdmin();
    }
  }
}

el('catalogSave').onclick = () => {

  const name =
    el('catalogName').value.trim();

  const category = categories.find(
    item => item.key ===
      el('catalogCategory').value
  );

  const order = Number(
    el('catalogOrder').value
  );

  if (
    !name ||
    !category ||
    !Number.isInteger(order) ||
    order < 0 ||
    order > 10000
  ) {

    alert('Проверь поля формы.');
    return;
  }

  if (
    editing &&
    rows.find(item => item.id === editing)
      ?.habit_key === 'custom' &&
    !el('catalogEnabled').checked
  ) {

    alert(
      'Свою привычку скрывать нельзя.'
    );

    return;
  }

  saveHabit({
    p_id:editing,
    p_name:name,
    p_category:category.name,
    p_description:
      el('catalogDescription').value.trim(),
    p_enabled:el('catalogEnabled').checked,
    p_sort_order:order,
    p_category_key:category.key,
    p_category_order:category.order
  });
};

function toggleHabit(item) {

  if (item.habit_key === 'custom') {

    alert(
      'Свою привычку скрывать нельзя.'
    );

    return;
  }

  if (!confirm(
    (item.enabled ? 'Скрыть' : 'Показать') +
    ' привычку «' + item.name + '»?'
  )) return;

  saveHabit({
    p_id:item.id,
    p_name:item.name,
    p_category:item.category,
    p_description:item.description || '',
    p_enabled:!item.enabled,
    p_sort_order:item.sort_order,
    p_category_key:item.category_key,
    p_category_order:item.category_order
  });
}

// Подключение к административному меню

menu.querySelectorAll('.osw-admin-menu')
  .forEach(item => {

    const title = item.querySelector(
      '.osw-admin-menu-title'
    );

    if (
      title?.textContent !== 'Каталог привычек'
    ) return;

    const status = item.querySelector(
      '.osw-admin-menu-status'
    );

    if (status) {

      status.textContent =
        'Облачный каталог';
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

el('catalogSearch').oninput =
  renderCatalog;

el('catalogRefresh').onclick =
  loadAdmin;

el('catalogCancel').onclick =
  resetForm;

el('catalogClose').onclick =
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

    setTimeout(loadPublicCatalog,0);
  }
});

window.addEventListener(
  'online',
  loadPublicCatalog
);

setInterval(
  loadPublicCatalog,
  60000
);

loadPublicCatalog();

console.log(
  'RESET 3.3 — Cloud Catalog'
);

})();
