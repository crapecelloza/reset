
/*
 * RESET 3.4 — RPG Administration
 * Obsidian Software Works
 */

(function () {
'use strict';

const client = window.RESET_CLOUD;
const menu = document.getElementById('adminMenu');
const art = window.RESET_RPG_ITEMS;

if (!client || !menu || !art) return;

const view = document.createElement('div');
view.id = 'adminRpg';
view.hidden = true;
menu.after(view);

let generation = 0;
let busy = false;
let tab = 'shop';
let rows = [];
let editing = null;

const configs = {
  shop: {
    title: 'Магазин',
    table: 'reset_rpg_shop',
    rpc: 'reset_admin_save_shop_item',
    fields: [
      ['title','Название','text',''],
      ['description','Описание','textarea',''],
      ['item_type','Категория',art.categories,'frame'],
      ['rarity','Редкость',art.rarities,'common'],
      ['price','Цена','number',100],
      ['required_level','Уровень','number',1],
      ['collection','Коллекция','text','classic'],
      ['appearance','Оформление JSON','json',{}],
      ['enabled','Активен','checkbox',true],
      ['sort_order','Порядок','number',0]
    ]
  },

  quests: {
    title: 'Задания',
    table: 'reset_rpg_quests',
    rpc: 'reset_admin_save_quest',
    fields: [
      ['title','Название','text',''],
      ['description','Описание','textarea',''],
      ['period','Период',{
        daily:'Ежедневное',
        weekly:'Еженедельное'
      },'daily'],
      ['action_type','Действие',{
        checkin:'Активность',
        diary:'Дневник'
      },'checkin'],
      ['target','Цель','number',1],
      ['xp_reward','Награда XP','number',50],
      ['crystal_reward','Кристаллы','number',5],
      ['enabled','Активно','checkbox',true],
      ['sort_order','Порядок','number',0]
    ]
  },

  achievements: {
    title: 'Достижения',
    table: 'reset_rpg_achievements',
    rpc: 'reset_admin_save_achievement',
    fields: [
      ['title','Название','text',''],
      ['description','Описание','textarea',''],
      ['icon','Иконка','text','trophy'],
      ['rarity','Редкость',art.rarities,'common'],
      ['condition_type','Условие',{
        checkin_days:'Дни активности',
        diary_days:'Дни дневника',
        quests_completed:'Выполненные задания',
        level:'Уровень'
      },'checkin_days'],
      ['target','Цель','number',1],
      ['xp_reward','Награда XP','number',50],
      ['crystal_reward','Кристаллы','number',5],
      ['enabled','Активно','checkbox',true],
      ['sort_order','Порядок','number',0]
    ]
  }
};

function el(tag,text,cls) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}

function button(text,fn,primary=false) {
  const b = el(
    'button',text,
    'rpg-button' +
    (primary?' rpg-button-primary':'')
  );

  b.type = 'button';
  b.disabled = busy;
  b.onclick = fn;

  return b;
}

function close() {
  generation++;
  busy = false;
  rows = [];
  editing = null;
  view.hidden = true;
  view.replaceChildren();
}

async function owner() {
  const {data,error} = await client.rpc(
    'reset_is_owner'
  );

  return !error && data === true;
}

async function load() {
  if (view.hidden || busy) return;

  const token = ++generation;

  busy = true;
  rows = [];
  render();

  try {
    if (!await owner()) {
      if (token === generation) close();
      return;
    }

    const {data,error} = await client
      .from(configs[tab].table)
      .select('*')
      .order('sort_order')
      .order('id')
      .limit(1000);

    if (token !== generation) return;
    if (error) throw error;

    rows = data || [];

  } catch (error) {
    if (token === generation) {
      toast('Не удалось загрузить каталог');
      console.warn('RESET RPG Admin:',error);
    }
  } finally {
    if (token === generation) {
      busy = false;
      render();
    }
  }
}

function openEditor(item) {
  editing = item || {};
  render();
  view.scrollIntoView({block:'start'});
}

function renderEditor() {
  const config = configs[tab];

  const form = el(
    'form',undefined,
    'rpg-admin-form rpg-admin-card'
  );

  form.append(el(
    'h3',
    editing.id
      ? 'Редактирование'
      : 'Новая запись'
  ));

  const inputs = {};

  config.fields.forEach(
    ([key,label,type,initial]) => {

      const wrap = el('div');
      const caption = el('label',label);

      const value = editing[key] ?? initial;

      let input;

      if (typeof type === 'object') {
        input = el('select');

        Object.entries(type).forEach(
          ([k,v]) => {
            const option = el('option',v);
            option.value = k;
            input.append(option);
          }
        );

        input.value = value;

      } else if (
        type === 'textarea' ||
        type === 'json'
      ) {
        input = el('textarea');

        input.value = type === 'json'
          ? JSON.stringify(value,null,2)
          : value;

      } else {
        input = el('input');
        input.type = type;

        if (type === 'checkbox') {
          input.checked = value === true;
        } else {
          input.value = value;
        }

        if (type === 'number') {
          input.min = '0';
          input.step = '1';
          input.required = true;
        }
      }

      if (
        editing.id &&
        [
          'item_type',
          'period',
          'action_type',
          'condition_type'
        ].includes(key)
      ) {
        input.disabled = true;
      }

      input.id = 'rpgAdminField_' + key;
      caption.htmlFor = input.id;

      inputs[key] = {input,type};

      wrap.append(caption,input);
      form.append(wrap);
    }
  );

  const saveButton = el(
    'button','Сохранить',
    'rpg-button rpg-button-primary'
  );

  saveButton.type = 'submit';
  saveButton.disabled = busy;

  form.append(
    saveButton,
    button('Отмена',() => {
      editing = null;
      render();
    })
  );

  form.onsubmit = async event => {
    event.preventDefault();

    if (busy || view.hidden) return;

    const args = {
      p_id:editing.id || null
    };

    try {
      Object.entries(inputs).forEach(
        ([key,{input,type}]) => {

          let value = input.value;

          if (type === 'number') {
            value = Number(value);

            if (!Number.isSafeInteger(value)) {
              throw Error('Invalid number');
            }
          }

          if (type === 'checkbox') {
            value = input.checked;
          }

          if (type === 'json') {
            value = JSON.parse(value);
          }

          args['p_' + key] = value;
        }
      );
    } catch (_) {
      toast('Проверь значения и JSON');
      return;
    }

    if (!confirm('Сохранить изменения?')) {
      return;
    }

    const token = generation;

    busy = true;

    form.querySelectorAll('button')
      .forEach(b => b.disabled = true);

    try {
      if (!await owner()) {
        if (token === generation) close();
        return;
      }

      if (token !== generation) return;

      const {error} = await client.rpc(
        config.rpc,args
      );

      if (token !== generation) return;
      if (error) throw error;

      editing = null;
      busy = false;

      toast('Изменения сохранены');

      await load();

    } catch (error) {
      if (token !== generation) return;

      busy = false;

      form.querySelectorAll('button')
        .forEach(b => b.disabled = false);

      toast(
        'Ошибка сохранения: ' +
        (error.message || 'неизвестная ошибка')
      );
    }
  };

  view.append(form);
}

function renderList() {
  const search = el('input');
  search.type = 'search';
  search.placeholder = 'Поиск по названию';

  const list = el('div');

  function update() {
    list.replaceChildren();

    const query = search.value
      .trim().toLowerCase();

    rows.filter(item =>
      item.title.toLowerCase().includes(query)
    ).forEach(item => {

      const c = el(
        'div',undefined,'rpg-admin-card'
      );

      c.append(
        el('h3',item.title),
        el(
          'p',
          item.enabled
            ? 'Активно'
            : 'Отключено',
          'rpg-muted'
        )
      );

      if (tab === 'shop') {
        c.append(el(
          'p',
          (art.categories[item.item_type]
            || item.item_type) +
          ' · ' + item.price + ' кристаллов',
          'rpg-muted'
        ));
      } else {
        c.append(el(
          'p',
          'Цель: ' + item.target +
          ' · +' + item.xp_reward +
          ' XP · +' + item.crystal_reward +
          ' кристаллов',
          'rpg-muted'
        ));
      }

      c.append(button(
        'Редактировать',
        () => openEditor(item)
      ));

      list.append(c);
    });

    if (!list.children.length) {
      list.append(el(
        'p','Записи не найдены','rpg-muted'
      ));
    }
  }

  search.oninput = update;

  view.append(search,list);
  update();
}

function render() {
  view.replaceChildren();

  if (view.hidden) return;

  view.append(
    el('div','RPG CONTROL','rpg-eyebrow'),
    el('h2','Игровая система')
  );

  const actions = el(
    'div',undefined,'rpg-admin-actions'
  );

  actions.append(
    button('Обновить',load),
    button('Закрыть',close)
  );

  view.append(actions);

  const tabs = el(
    'div',undefined,'rpg-tabs'
  );

  Object.entries(configs).forEach(
    ([key,config]) => {

      const b = button(
        config.title,
        () => {
          tab = key;
          editing = null;
          load();
        }
      );

      b.className =
        'rpg-tab' +
        (tab === key?' active':'');

      tabs.append(b);
    }
  );

  view.append(tabs);

  if (busy) {
    view.append(el(
      'p','Загрузка...','rpg-loading'
    ));
    return;
  }

  view.append(el(
    'p',
    'Записей: ' + rows.length,
    'rpg-muted'
  ));

  if (editing) {
    renderEditor();
  } else {
    view.append(button(
      '+ Добавить',
      () => openEditor(null),
      true
    ));

    renderList();
  }

  view.append(el(
    'div',
    'Obsidian Software Works',
    'rpg-footer'
  ));
}

menu.querySelectorAll('.osw-admin-menu')
  .forEach(item => {

    const title = item.querySelector(
      '.osw-admin-menu-title'
    );

    if (
      title?.textContent.trim() !==
      'Игровая система'
    ) return;

    const status = item.querySelector(
      '.osw-admin-menu-status'
    );

    if (status) {
      status.textContent =
        'Магазин, задания, достижения';
    }

    item.style.cursor = 'pointer';

    item.onclick = async () => {
      close();

      view.hidden = false;
      tab = 'shop';

      await load();

      if (!view.hidden) {
        view.scrollIntoView({
          block:'start'
        });
      }
    };
  });

document.getElementById('adminBack')
  ?.addEventListener('click',close);

client.auth.onAuthStateChange(event => {
  if (
    event === 'SIGNED_OUT' ||
    event === 'SIGNED_IN' ||
    event === 'USER_UPDATED'
  ) {
    close();
  }
});

console.log(
  'RESET 3.4 — RPG Administration'
);

})();
