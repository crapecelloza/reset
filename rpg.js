
/*
 * RESET 3.4 — RPG Core
 * Obsidian Software Works
 * © 2026 Obsidian Software Works
 */

(function () {
'use strict';

const client = window.RESET_CLOUD;
const art = window.RESET_RPG_ITEMS;

if (!client || !art) return;

const ranks = {
  novice: 'Новичок',
  seeker: 'Искатель',
  guardian: 'Хранитель',
  master: 'Мастер',
  legend: 'Легенда',
  obsidian: 'Обсидиан'
};

const game = {
  user: null,
  dashboard: null,
  store: null,
  achievements: null,
  tab: 'main',
  category: 'all',
  rarity: 'all',
  collection: 'all',
  search: '',
  achievementFilter: 'all',
  busy: false,
  generation: 0,
  error: ''
};

const page = document.createElement('section');

page.id = 'rpg';
page.className = 'page';

document.querySelector('main').append(page);

const navigation = document.createElement('button');

navigation.dataset.page = 'rpg';
navigation.hidden = true;

navigation.innerHTML = `
<span>
<svg viewBox="0 0 24 24"
fill="none" stroke="currentColor"
stroke-width="1.7">
<rect x="3" y="6" width="18"
height="12" rx="5"/>
<path d="M7 10v4M5 12h4"/>
<circle cx="16" cy="10" r="1"/>
<circle cx="18" cy="14" r="1"/>
</svg>
</span>
RPG
`;

navigation.onclick = () => go('rpg');

document.querySelector('nav').append(navigation);

/* HELPERS */

function el(tag, text, cls) {
  const e = document.createElement(tag);

  if (text !== undefined) {
    e.textContent = text;
  }

  if (cls) e.className = cls;

  return e;
}

function number(value) {
  return Number(value || 0)
    .toLocaleString('ru-RU');
}

function button(text, fn, primary = false) {
  const b = el(
    'button',
    text,
    'rpg-button rpg-button-full' +
    (primary ? ' rpg-button-primary' : '')
  );

  b.disabled = game.busy;
  b.onclick = fn;

  return b;
}

function card(parent, title, description) {
  const c = el('div',undefined,'rpg-card');

  if (title) c.append(el('h3',title));

  if (description) {
    c.append(
      el('p',description,'rpg-muted')
    );
  }

  parent.append(c);

  return c;
}

function enabled() {
  return window.RESET_FEATURES
    ?.isEnabled('rpg') === true;
}

function active() {
  return page.classList.contains('active');
}

function progress(parent, value, max) {
  const bar = el(
    'div',undefined,'rpg-progress'
  );

  const fill = el(
    'div',undefined,'rpg-progress-fill'
  );

  const percent = max > 0
    ? Math.max(
        0,
        Math.min(100,value / max * 100)
      )
    : 0;

  fill.style.width = percent + '%';

  bar.append(fill);
  parent.append(bar);
}

function rewards(xp, crystals) {
  const row = el(
    'div',undefined,'rpg-rewards'
  );

  row.append(
    el('span','+' + number(xp) + ' XP','rpg-xp'),
    el(
      'span',
      '+' + number(crystals) + ' кристаллов',
      'rpg-crystal'
    )
  );

  return row;
}

function notice(text, type = '') {
  return el(
    'div',text,'rpg-notice ' + type
  );
}

function footer() {
  const f = el(
    'div',undefined,'rpg-footer'
  );

  f.append(
    el('div','RESET 3.4 / RPG EDITION'),
    el('div','Obsidian Software Works')
  );

  page.append(f);
}

async function rpc(name, args) {
  const result = await client.rpc(
    name,args || {}
  );

  if (result.error) throw result.error;

  return result.data;
}

function findItem(key) {
  return game.store?.items?.find(
    item => item.key === key
  );
}

/* SESSION PROTECTION */

function clearGame() {
  game.generation++;
  game.dashboard = null;
  game.store = null;
  game.achievements = null;
  game.busy = false;
  game.error = '';
  game.tab = 'main';

  closeModal();
  page.replaceChildren();
}

function valid(token, user) {
  return token === game.generation
    && user === game.user
    && enabled();
}

function setUser(id) {
  if (game.user === id) return;

  clearGame();

  game.user = id;

  if (active()) {
    renderGame();

    if (id && enabled()) refresh();
  }
}

/* SERVER DATA */

async function refresh() {
  if (!game.user || !enabled()) return;
  if (game.busy) return;

  if (!navigator.onLine) {
    game.error = 'Для обновления нужен интернет.';
    renderGame();
    return;
  }

  const token = game.generation;
  const user = game.user;

  game.busy = true;
  game.error = '';

  renderGame();

  try {
    const data = await Promise.all([
      rpc('reset_rpg_dashboard'),
      rpc('reset_rpg_store'),
      rpc('reset_rpg_achievement_list')
    ]);

    if (!valid(token,user)) return;

    game.dashboard = data[0];
    game.store = data[1];
    game.achievements = data[2];

  } catch (error) {
    if (!valid(token,user)) return;

    game.error =
      'Не удалось загрузить игровой прогресс.';

    console.warn('RESET RPG:',error);

  } finally {
    if (valid(token,user)) {
      game.busy = false;
      renderGame();
    }
  }
}

/* SERVER ACTIONS */

async function action(name,args,message) {
  if (
    game.busy ||
    !game.user ||
    !enabled()
  ) return;

  if (!navigator.onLine) {
    toast('Для этого действия нужен интернет');
    return;
  }

  const token = game.generation;
  const user = game.user;
  const oldLevel = game.dashboard?.level;

  game.busy = true;
  game.error = '';

  closeModal();
  renderGame();

  try {
    const result = await rpc(name,args);

    if (!valid(token,user)) return;

    const messages = {
      already_owned: 'Предмет уже куплен',
      level_required: 'Недостаточный уровень',
      insufficient_crystals:
        'Недостаточно кристаллов',
      item_not_owned: 'Предмет не куплен',
      already_claimed: 'Награда уже получена',
      quest_incomplete: 'Задание ещё не выполнено',
      no_synced_note:
        'Сначала синхронизируй запись дневника'
    };

    if (
      result?.success === false ||
      result?.purchased === false ||
      result?.rewarded === false
    ) {
      toast(
        messages[result.reason] ||
        'Награда уже получена или недоступна'
      );
    } else {
      toast(message || 'Готово');
    }

    if (
      name === 'reset_rpg_checkin' ||
      name === 'reset_rpg_diary' ||
      name === 'reset_rpg_claim_quest'
    ) {
      const unlocked = await rpc(
        'reset_rpg_unlock_achievements'
      );

      if (!valid(token,user)) return;

      if (unlocked?.count > 0) {
        toast(
          'Новых достижений: ' +
          unlocked.count
        );
      }
    }

    const data = await Promise.all([
      rpc('reset_rpg_dashboard'),
      rpc('reset_rpg_store'),
      rpc('reset_rpg_achievement_list')
    ]);

    if (!valid(token,user)) return;

    game.dashboard = data[0];
    game.store = data[1];
    game.achievements = data[2];
    if (name === 'reset_rpg_equip_item') {
  window.RESET_RPG_THEME?.refresh();
    }

    if (
      oldLevel &&
      game.dashboard.level > oldLevel
    ) {
      showLevelUp(game.dashboard.level);
    }

  } catch (error) {
    if (!valid(token,user)) return;

    game.error =
      'Не удалось подтвердить результат. Обнови данные.';

    console.warn('RESET RPG:',error);

  } finally {
    if (valid(token,user)) {
      game.busy = false;
      renderGame();
    }
  }
}

/* HEADER */

function renderHeader() {
  const header = el(
    'div',undefined,'rpg-header'
  );

  const title = el('div');

  title.append(
    el('div','OBSIDIAN RPG','rpg-eyebrow'),
    el('div','Твой путь','rpg-heading')
  );

  header.append(
    title,
    el(
      'div',
      '◇ ' + number(
        game.store?.crystals ??
        game.dashboard?.crystals
      ),
      'rpg-wallet'
    )
  );

  page.append(header);
}

function openTab(tab) {
  game.tab = tab;
  renderGame();
  window.scrollTo(0,0);
}

/* PLAYER PROFILE */

function renderProfile(parent) {
  const d = game.dashboard;
  const s = game.store;

  const profile = el(
    'div',undefined,'rpg-profile'
  );

  const equipped = s?.equipped || {};

  const avatarItem = findItem(equipped.avatar);
  const frameItem = findItem(equipped.frame);
  const titleItem = findItem(equipped.title);
  const background = findItem(equipped.background);
  const effect = findItem(equipped.effect);
  const emblem = findItem(equipped.emblem);
  const banner = findItem(equipped.banner);

  if (background) {
    const a = art.appearance(background);

    profile.style.background =
      'radial-gradient(ellipse at top,' +
      a.accent + '44,transparent 70%),' +
      a.background;
  }

  const picture = el(
    'div',undefined,'rpg-profile-art'
  );

  const avatar = el(
    'div',undefined,'rpg-avatar'
  );

  avatar.append(
    art.avatar(avatarItem || {
      appearance: {variant:1}
    })
  );

  picture.append(avatar);

  if (frameItem) {
    const frame = el(
      'div',undefined,'rpg-frame'
    );

    frame.append(art.frame(frameItem));
    picture.append(frame);
  }

  profile.append(picture);

  if (effect) {
    art.particles(profile,effect);
  }

  profile.append(
    el(
      'div',
      ranks[d.rank] || d.rank,
      'rpg-rank'
    ),
    el(
      'div',
      'Уровень ' + d.level,
      'rpg-level'
    )
  );

  if (titleItem) {
    profile.append(
      el(
        'div',
        titleItem.title,
        'rpg-player-title'
      )
    );
  }

  if (emblem) {
    const badge = el(
      'div',undefined,'rpg-emblem'
    );

    badge.append(art.render(emblem));
    profile.append(badge);
  }

  if (banner) {
    const b = el(
      'div',undefined,'rpg-banner'
    );

    const a = art.appearance(banner);

    b.style.background =
      'linear-gradient(110deg,' +
      a.background + ',' +
      a.accent + ',' +
      a.background + ')';

    profile.append(b);
  }

  progress(
    profile,
    d.xp - d.level_start_xp,
    d.next_level_xp - d.level_start_xp
  );

  profile.append(
    el(
      'div',
      number(d.xp) + ' / ' +
      number(d.next_level_xp) + ' XP',
      'rpg-muted'
    )
  );

  const stats = el(
    'div',undefined,'rpg-stats'
  );

  [
    [number(d.xp),'Опыт'],
    [
      (game.achievements
        ?.unlocked_achievements || 0) +
      '/' +
      (game.achievements
        ?.total_achievements || 0),
      'Достижения'
    ],
    [
      (s?.owned_items || 0) +
      '/' +
      (s?.total_items || 0),
      'Коллекция'
    ]
  ].forEach(([value,label]) => {
    const box = el(
      'div',undefined,'rpg-stat'
    );

    box.append(
      el('div',value,'rpg-stat-value'),
      el('div',label,'rpg-stat-label')
    );

    stats.append(box);
  });

  profile.append(stats);
  parent.append(profile);
}

/* MAIN MENU */

function renderMain() {
  renderProfile(page);

  const grid = el(
    'div',undefined,'rpg-grid'
  );

  const menus = [
    ['◎','Активность','Ежедневная награда','activity'],
    ['◇','Задания','Твои цели','quests'],
    ['☆','Достижения','Коллекция наград','achievements'],
    ['▣','Магазин','Косметические предметы','shop'],
    ['▤','Инвентарь','Твоя коллекция','inventory'],
    ['◈','Профиль','Персонализация','profile']
  ];

  menus.forEach(([icon,title,desc,tab]) => {
    const b = el(
      'button',undefined,'rpg-menu-card'
    );

    const symbol = el('div',icon);

    symbol.style.fontSize = '30px';
    symbol.style.color = '#c084fc';

    b.append(
      symbol,
      el('div',title,'rpg-menu-title'),
      el('div',desc,'rpg-menu-description')
    );

    b.onclick = () => openTab(tab);

    grid.append(b);
  });

  page.append(grid);
}

/* DAILY ACTIVITY */

function renderActivity() {
  const d = game.dashboard;

  const c = el(
    'div',undefined,'rpg-checkin'
  );

  c.append(
    el('h2','Ежедневная активность'),
    el(
      'p',
      'Отметь своё участие в RESET сегодня.',
      'rpg-muted'
    ),
    rewards(50,5)
  );

  const checkin = button(
    d.checkin_today
      ? 'Сегодня уже отмечено'
      : 'Отметить активность',
    () => action(
      'reset_rpg_checkin',
      {},
      'Активность отмечена'
    ),
    true
  );

  checkin.disabled =
    game.busy || d.checkin_today;

  c.append(checkin);
  page.append(c);

  const diary = card(
    page,
    'Личный дневник',
    'Сохрани и синхронизируй запись за сегодня.'
  );

  diary.append(rewards(20,2));

  const claim = button(
    d.diary_today
      ? 'Награда получена'
      : 'Получить награду',
    () => action(
      'reset_rpg_diary',
      {},
      'Награда дневника получена'
    ),
    true
  );

  claim.disabled =
    game.busy ||
    d.diary_today ||
    !window.RESET_FEATURES
      ?.isEnabled('diary');

  diary.append(
    claim,
    button(
      'Открыть дневник',
      () => go('diary')
    )
  );

  page.append(notice(
    'Игровые дни обновляются в 00:00 UTC. ' +
    'Активность не является подтверждением воздержания.'
  ));
}

/* QUESTS */

function renderQuests() {
  const quests = game.dashboard.quests || [];

  ['daily','weekly'].forEach(period => {
    page.append(el(
      'div',
      period === 'daily'
        ? 'Ежедневные задания'
        : 'Еженедельные задания',
      'rpg-section-title'
    ));

    quests.filter(
      q => q.period === period
    ).forEach(q => {

      const c = el(
        'div',undefined,'rpg-quest'
      );

      c.append(
        el('div',q.title,'rpg-quest-title'),
        el(
          'div',
          q.description,
          'rpg-quest-description'
        )
      );

      progress(c,q.progress,q.target);

      c.append(
        el(
          'div',
          Math.min(q.progress,q.target) +
          ' / ' + q.target,
          'rpg-muted'
        ),
        rewards(q.xp_reward,q.crystal_reward)
      );

      const b = button(
        q.claimed
          ? 'Награда получена'
          : q.progress >= q.target
            ? 'Получить награду'
            : 'В процессе',
        () => action(
          'reset_rpg_claim_quest',
          {p_quest_key:q.key},
          'Задание выполнено'
        ),
        true
      );

      b.disabled =
        game.busy ||
        q.claimed ||
        q.progress < q.target;

      c.append(b);
      page.append(c);
    });
  });
}

/* ACHIEVEMENTS */

function renderAchievements() {
  const data = game.achievements;

  const summary = card(
    page,
    'Твои достижения',
    data.unlocked_achievements +
    ' из ' +
    data.total_achievements
  );

  progress(
    summary,
    data.unlocked_achievements,
    data.total_achievements
  );

  summary.append(button(
    'Проверить новые достижения',
    () => action(
      'reset_rpg_unlock_achievements',
      {},
      'Достижения обновлены'
    ),
    true
  ));

  const tabs = el(
    'div',undefined,'rpg-tabs'
  );

  [
    ['all','Все'],
    ['owned','Получены'],
    ['locked','Закрыты']
  ].forEach(([key,label]) => {
    const b = el(
      'button',
      label,
      'rpg-tab' +
      (game.achievementFilter === key
        ? ' active' : '')
    );

    b.onclick = () => {
      game.achievementFilter = key;
      renderGame();
    };

    tabs.append(b);
  });

  page.append(tabs);

  data.achievements.filter(a =>
    game.achievementFilter === 'all' ||
    (
      game.achievementFilter === 'owned'
        ? a.unlocked
        : !a.unlocked
    )
  ).forEach(a => {

    const c = el(
      'div',undefined,'rpg-achievement'
    );

    c.dataset.rarity = a.rarity;

    c.classList.add(
      a.unlocked
        ? 'is-unlocked'
        : 'is-locked'
    );

    c.append(
      el(
        'div',
        (a.unlocked ? '✓ ' : '☆ ') +
        a.title,
        'rpg-achievement-title'
      ),
      el(
        'div',
        art.rarities[a.rarity] || a.rarity,
        'rpg-rarity'
      ),
      el(
        'div',
        a.description,
        'rpg-achievement-description'
      )
    );

    progress(c,a.progress,a.target);

    c.append(
      el(
        'div',
        a.progress + ' / ' + a.target,
        'rpg-muted'
      ),
      rewards(a.xp_reward,a.crystal_reward)
    );

    page.append(c);
  });
}

/* SHOP FILTERS */

function selectFilter(options,value,fn) {
  const select = el('select');

  options.forEach(([key,label]) => {
    const option = el('option',label);

    option.value = key;
    select.append(option);
  });

  select.value = value;

  select.onchange = () => fn(select.value);

  return select;
}

function renderShop(inventory = false) {
  const data = game.store;

  if (inventory) {
    const c = card(
      page,
      'Твоя коллекция',
      data.owned_items +
      ' / ' + data.total_items
    );

    progress(
      c,
      data.owned_items,
      data.total_items
    );
  }

  const search = el('input');

  search.type = 'search';
  search.placeholder = 'Поиск предметов';
  search.value = game.search;

  const filters = el(
    'div',undefined,'rpg-filters'
  );

  const collections = [
    ...new Set(
      data.items.map(i => i.collection)
    )
  ];

  const grid = el(
    'div',undefined,'rpg-shop-grid'
  );

  function updateGrid() {
    grid.replaceChildren();

    const items = data.items.filter(item => {
      if (inventory && !item.owned) return false;

      if (
        game.category !== 'all' &&
        item.type !== game.category
      ) return false;

      if (
        game.rarity !== 'all' &&
        item.rarity !== game.rarity
      ) return false;

      if (
        game.collection !== 'all' &&
        item.collection !== game.collection
      ) return false;

      return item.title
        .toLowerCase()
        .includes(game.search.toLowerCase());
    });

    items.forEach(item => {
      grid.append(itemCard(item));
    });

    if (!items.length) {
      grid.append(
        el(
          'div',
          'Предметы не найдены',
          'rpg-empty'
        )
      );
    }
  }

  search.oninput = () => {
    game.search = search.value;
    updateGrid();
  };

  filters.append(
    selectFilter(
      [
        ['all','Все категории'],
        ...Object.entries(art.categories)
      ],
      game.category,
      value => {
        game.category = value;
        updateGrid();
      }
    ),
    selectFilter(
      [
        ['all','Любая редкость'],
        ...Object.entries(art.rarities)
      ],
      game.rarity,
      value => {
        game.rarity = value;
        updateGrid();
      }
    ),
    selectFilter(
      [
        ['all','Все коллекции'],
        ...collections.map(c => [c,c])
      ],
      game.collection,
      value => {
        game.collection = value;
        updateGrid();
      }
    )
  );

  page.append(search,filters,grid);

  updateGrid();
}

function itemCard(item) {
  const c = el(
    'div',undefined,'rpg-item'
  );

  c.dataset.rarity = item.rarity;

  if (item.equipped) {
    c.classList.add('is-equipped');
  }

  const picture = el(
    'div',undefined,'rpg-item-art'
  );

  picture.append(art.render(item));

  c.append(
    picture,
    el(
      'div',
      art.rarities[item.rarity],
      'rpg-rarity'
    ),
    el('div',item.title,'rpg-item-name'),
    el(
      'div',
      'Уровень ' + item.required_level + '+',
      'rpg-item-meta'
    ),
    el(
      'div',
      item.equipped
        ? 'Экипировано'
        : item.owned
          ? 'В коллекции'
          : item.price === 0
            ? 'Бесплатно'
            : '◇ ' + number(item.price),
      'rpg-item-price'
    ),
    button(
      'Подробнее',
      () => previewItem(item)
    )
  );

  return c;
}

/* MODALS */

let modal = null;

function closeModal() {
  if (modal) modal.remove();

  modal = null;
}

function createModal(title) {
  closeModal();

  modal = el(
    'div',undefined,'osw-rpg-modal'
  );

  const panel = el(
    'div',undefined,'rpg-modal-panel'
  );

  modal.setAttribute('role','dialog');
  modal.setAttribute('aria-modal','true');
  modal.setAttribute('aria-label',title);

  panel.append(
    el('div',undefined,'rpg-modal-handle'),
    el('h2',title)
  );

  modal.append(panel);

  modal.onclick = event => {
    if (event.target === modal) closeModal();
  };

  document.body.append(modal);

  return panel;
}

function previewItem(item) {
  const panel = createModal(item.title);

  panel.dataset.rarity = item.rarity;

  const picture = el(
    'div',undefined,'rpg-modal-art'
  );

  picture.append(art.render(item));

  panel.append(
    picture,
    el(
      'div',
      art.rarities[item.rarity],
      'rpg-rarity'
    ),
    el('p',item.description),
    el(
      'p',
      'Коллекция: ' + item.collection,
      'rpg-muted'
    ),
    el(
      'p',
      'Требуемый уровень: ' +
      item.required_level,
      'rpg-muted'
    )
  );

  if (item.owned) {
    panel.append(button(
      item.equipped
        ? 'Снять предмет'
        : 'Экипировать',
      () => action(
        'reset_rpg_equip_item',
        {
          p_item_type:item.type,
          p_item_key:
            item.equipped ? null : item.key
        },
        'Оформление обновлено'
      ),
      true
    ));

  } else {

    const b = button(
      item.price === 0
        ? 'Получить бесплатно'
        : 'Купить за ' +
          number(item.price) +
          ' кристаллов',
      () => {
        if (!confirm(
          'Получить предмет «' +
          item.title +
          '» за ' +
          number(item.price) +
          ' кристаллов?'
        )) return;

        action(
          'reset_rpg_buy_item',
          {p_item_key:item.key},
          'Предмет добавлен в коллекцию'
        );
      },
      true
    );

    b.disabled =
      game.busy || !item.can_buy;

    panel.append(b);

    if (!item.level_available) {
      panel.append(notice(
        'Требуется более высокий уровень.'
      ));
    } else if (!item.can_buy) {
      panel.append(notice(
        'Покупка сейчас недоступна.'
      ));
    }
  }

  panel.append(button(
    'Закрыть',
    closeModal
  ));
}
function showLevelUp(level) {
  const panel = createModal('Новый уровень');

  const box = el(
    'div',undefined,'rpg-levelup'
  );

  box.append(
    el(
      'div',
      String(level),
      'rpg-levelup-number'
    ),
    el('p','Твой игровой уровень повышен.')
  );

  const continueButton = button(
    'Продолжить',
    closeModal,
    true
  );

  continueButton.disabled = false;
  panel.append(box,continueButton);
}
/* PERSONALIZATION */

function renderPersonalization() {
  renderProfile(page);

  const grid = el(
    'div',undefined,'rpg-equipment-grid'
  );

  Object.entries(art.categories)
    .forEach(([type,label]) => {

      const item = findItem(
        game.store.equipped[type]
      );

      const slot = el(
        'div',undefined,'rpg-equipment-slot'
      );

      slot.append(
        el('div',label,'rpg-muted')
      );

      if (item) {
        slot.classList.add('filled');
        slot.append(
          art.render(item),
          el('p',item.title),
          button(
            'Снять',
            () => action(
              'reset_rpg_equip_item',
              {
                p_item_type:type,
                p_item_key:null
              },
              'Предмет снят'
            )
          )
        );
      } else {
        slot.append(el('p','Не выбрано'));
      }

      slot.append(button(
        'Выбрать',
        () => {
          game.category = type;
          game.rarity = 'all';
          game.collection = 'all';
          game.search = '';
          openTab('inventory');
        }
      ));

      grid.append(slot);
    });

  page.append(grid);

  const settings = card(
    page,
    'Анимации',
    'Отключение эффектов уменьшает нагрузку.'
  );

  const reduced = document.body.classList
    .contains('rpg-reduced-motion');

  settings.append(button(
    reduced
      ? 'Включить анимации'
      : 'Отключить анимации',
    () => {
      const value = !reduced;

      document.body.classList.toggle(
        'rpg-reduced-motion',value
      );

      try {
        localStorage.setItem(
          'reset_rpg_reduced_motion',
          value ? '1' : '0'
        );
      } catch (_) {}

      renderGame();
    }
  ));
}

/* MAIN RENDER */

function renderGame() {
  page.replaceChildren();

  if (!enabled()) return;

  renderHeader();

  if (!game.user) {
    const c = card(
      page,
      'Игровой аккаунт',
      'Войди в аккаунт RESET, чтобы сохранять игровой прогресс.'
    );

    c.append(button(
      'Открыть настройки',
      () => go('settings'),
      true
    ));

    footer();
    return;
  }

  if (game.error) {
    page.append(notice(
      game.error,'error'
    ));
  }

  if (!navigator.onLine) {
    page.append(notice(
      'Офлайн. Игровые операции требуют интернета.',
      'offline'
    ));
  }

  if (
    !game.dashboard ||
    !game.store ||
    !game.achievements
  ) {
    page.append(
      el(
        'div',
        game.busy
          ? 'Загрузка игрового профиля...'
          : 'Игровые данные не загружены',
        'rpg-loading'
      )
    );

    if (!game.busy) {
      page.append(button(
        'Повторить загрузку',
        refresh,true
      ));
    }

    return;
  }

  if (game.tab !== 'main') {
    page.append(button(
      '‹ Игровой центр',
      () => openTab('main')
    ));
  }

  switch (game.tab) {
    case 'activity':
      renderActivity();
      break;

    case 'quests':
      renderQuests();
      break;

    case 'achievements':
      renderAchievements();
      break;

    case 'shop':
      renderShop(false);
      break;

    case 'inventory':
      renderShop(true);
      break;

    case 'profile':
      renderPersonalization();
      break;

    default:
      renderMain();
  }

  page.append(button(
    game.busy
      ? 'Обновление...'
      : 'Обновить игровой прогресс',
    refresh
  ));

  footer();
}

/* NAVIGATION INTEGRATION */

const previousGo = go;

go = function(id) {
  if (id === 'rpg' && !enabled()) {
    toast('Игровой раздел недоступен');
    return;
  }

  closeModal();

  const result = previousGo(id);

  if (id === 'rpg') {
    renderGame();
    refresh();
  }

  return result;
};

let previousEnabled = null;

function applyFeature() {
  const value = enabled();

  navigation.hidden = !value;

  navigation.classList.toggle(
    'osw-rpg-hidden',!value
  );

  if (value !== previousEnabled) {
    previousEnabled = value;

    if (!value) {
      clearGame();

      if (active()) go('home');
    }
  }
}

/* AUTHENTICATION */

client.auth.onAuthStateChange(
  (event,session) => {
    const id = session?.user?.id || null;

    setTimeout(() => {
      setUser(id);
      applyFeature();
    },0);
  }
);

client.auth.getSession().then(result => {
  setUser(
    result.data?.session?.user?.id || null
  );
});

window.addEventListener('online',() => {
  if (active()) refresh();
});

window.addEventListener('offline',() => {
  if (active()) renderGame();
});

document.addEventListener(
  'visibilitychange',
  () => {
    if (!document.hidden && active()) {
      refresh();
    }
  }
);

document.addEventListener(
  'keydown',
  event => {
    if (event.key === 'Escape') closeModal();
  }
);

try {
  document.body.classList.toggle(
    'rpg-reduced-motion',
    localStorage.getItem(
      'reset_rpg_reduced_motion'
    ) === '1'
  );
} catch (_) {}

setInterval(applyFeature,1000);

applyFeature();

window.RESET_RPG = Object.freeze({
  version:'3.4',
  refresh,
  open:() => go('rpg')
});

console.log('RESET 3.4 — RPG Core');

})();
