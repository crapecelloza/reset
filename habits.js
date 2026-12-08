
/*
 * RESET 3.0 — Habit Catalog
 * Developed by Obsidian Software Works
 * © 2026 Obsidian Software Works
 */

(function () {
'use strict';

const groups = [

{
  id: 'nicotine',
  name: 'Никотин и табак',
  items: [
    ['smoke', 'Сигареты'],
    ['vape', 'Вейп'],
    ['nicotine', 'Никотиновые пакетики'],
    ['disposable', 'Одноразовые вейпы'],
    ['snus', 'Снюс'],
    ['hookah', 'Кальян'],
    ['cigars', 'Сигары'],
    ['heated_tobacco', 'Нагреваемый табак'],
    ['pipe', 'Курительная трубка'],
    ['chewing_tobacco', 'Жевательный табак']
  ]
},

{
  id: 'alcohol',
  name: 'Алкоголь',
  items: [
    ['alcohol', 'Алкоголь'],
    ['beer', 'Пиво'],
    ['wine', 'Вино'],
    ['vodka', 'Водка'],
    ['whiskey', 'Виски'],
    ['cocktails', 'Алкогольные коктейли'],
    ['spirits', 'Крепкий алкоголь'],
    ['weekend_drinking', 'Алкоголь по выходным']
  ]
},

{
  id: 'substances',
  name: 'Психоактивные вещества',
  items: [
    ['cannabis', 'Каннабис'],
    ['stimulants', 'Стимуляторы'],
    ['opioids', 'Опиоиды'],
    ['cocaine', 'Кокаин'],
    ['amphetamine', 'Амфетамин'],
    ['methamphetamine', 'Метамфетамин'],
    ['mdma', 'МДМА'],
    ['sedatives', 'Немедицинское употребление седативных препаратов'],
    ['inhalants', 'Ингалянты'],
    ['substance_other', 'Другие психоактивные вещества']
  ]
},

{
  id: 'gambling',
  name: 'Азартные игры',
  items: [
    ['gambling', 'Азартные игры'],
    ['casino', 'Казино'],
    ['sports_betting', 'Ставки на спорт'],
    ['slots', 'Игровые автоматы'],
    ['online_casino', 'Онлайн-казино'],
    ['lottery', 'Лотереи'],
    ['lootboxes', 'Лутбоксы'],
    ['skin_gambling', 'Азартные игры со скинами'],
    ['compulsive_trading', 'Компульсивный трейдинг']
  ]
},

{
  id: 'digital',
  name: 'Цифровые привычки',
  items: [
    ['social', 'Социальные сети'],
    ['tiktok', 'TikTok'],
    ['instagram', 'Instagram'],
    ['youtube', 'YouTube'],
    ['shorts', 'YouTube Shorts'],
    ['reels', 'Reels'],
    ['doomscrolling', 'Думскроллинг'],
    ['phone', 'Чрезмерное использование телефона'],
    ['gaming', 'Чрезмерное увлечение видеоиграми'],
    ['night_phone', 'Телефон перед сном'],
    ['notifications', 'Постоянная проверка уведомлений'],
    ['news', 'Бесконечное чтение новостей'],
    ['messengers', 'Навязчивая проверка мессенджеров'],
    ['streaming', 'Чрезмерный просмотр сериалов'],
    ['internet', 'Бесцельный интернет-сёрфинг']
  ]
},

{
  id: 'sexual',
  name: 'Интимные привычки',
  items: [
    ['porn', 'Порнография'],
    ['compulsive_masturbation', 'Компульсивная мастурбация'],
    ['adult_content', 'Навязчивый просмотр контента 18+'],
    ['compulsive_sexting', 'Компульсивный секстинг']
  ]
},

{
  id: 'food',
  name: 'Пищевые привычки',
  items: [
    ['fastfood', 'Чрезмерное употребление фастфуда'],
    ['sugar', 'Избыток сладкого'],
    ['soda', 'Сладкие газированные напитки'],
    ['chips', 'Чрезмерное употребление чипсов'],
    ['night_eating', 'Ночные перекусы'],
    ['stress_eating', 'Заедание стресса'],
    ['mindless_eating', 'Неосознанные перекусы'],
    ['fast_eating', 'Слишком быстрый приём пищи'],
    ['irregular_meals', 'Нерегулярное питание'],
    ['excess_salt', 'Избыточное потребление соли'],
    ['food_delivery', 'Чрезмерные заказы доставки']
  ]
},

{
  id: 'caffeine',
  name: 'Кофеин и напитки',
  items: [
    ['energy', 'Энергетики'],
    ['coffee', 'Избыточное употребление кофе'],
    ['caffeine', 'Избыточное потребление кофеина'],
    ['strong_tea', 'Избыточное употребление крепкого чая'],
    ['preworkout', 'Чрезмерное употребление стимуляторов перед тренировкой'],
    ['night_caffeine', 'Кофеин перед сном']
  ]
},

{
  id: 'behavior',
  name: 'Поведенческие привычки',
  items: [
    ['procrastination', 'Прокрастинация'],
    ['nail_biting', 'Обкусывание ногтей'],
    ['skin_picking', 'Расковыривание кожи'],
    ['lip_biting', 'Обкусывание губ'],
    ['hair_pulling', 'Выдёргивание волос'],
    ['lateness', 'Постоянные опоздания'],
    ['interrupting', 'Перебивание собеседников'],
    ['swearing', 'Чрезмерное употребление мата'],
    ['gossip', 'Сплетни'],
    ['lying', 'Привычка обманывать'],
    ['anger', 'Импульсивные вспышки гнева'],
    ['avoidance', 'Избегание важных дел'],
    ['overworking', 'Работа без отдыха'],
    ['perfectionism', 'Мешающий жизни перфекционизм']
  ]
},

{
  id: 'finance',
  name: 'Финансовые привычки',
  items: [
    ['shopping', 'Компульсивные покупки'],
    ['impulse_buying', 'Импульсивные покупки'],
    ['overspending', 'Необдуманные траты'],
    ['microtransactions', 'Чрезмерные траты в играх'],
    ['unnecessary_subscriptions', 'Ненужные подписки'],
    ['impulse_loans', 'Необдуманные займы'],
    ['emotional_shopping', 'Покупки на эмоциях'],
    ['unplanned_expenses', 'Незапланированные расходы']
  ]
},

{
  id: 'lifestyle',
  name: 'Образ жизни',
  items: [
    ['late_sleep', 'Поздний отход ко сну'],
    ['sleep_deprivation', 'Привычка сокращать время сна'],
    ['irregular_sleep', 'Нерегулярный режим сна'],
    ['sedentary', 'Длительное сидение без перерывов'],
    ['no_walks', 'Недостаток прогулок'],
    ['snooze', 'Постоянное откладывание будильника'],
    ['no_breaks', 'Отсутствие перерывов'],
    ['night_work', 'Необязательная работа по ночам'],
    ['poor_posture', 'Длительное пребывание в неудобной позе'],
    ['bed_scrolling', 'Просмотр телефона в кровати']
  ]
},

{
  id: 'personal',
  name: 'Личные цели',
  items: [
    ['self_criticism', 'Чрезмерная самокритика'],
    ['comparison', 'Постоянное сравнение себя с другими'],
    ['people_pleasing', 'Согласие в ущерб себе'],
    ['overcommitment', 'Привычка брать слишком много обязательств'],
    ['ignoring_rest', 'Игнорирование потребности в отдыхе'],
    ['custom', 'Своя привычка']
  ]
}

];

const catalog = groups.flatMap(group =>
  group.items.map(([id, name]) => ({
    id,
    name,
    category: group.id,
    categoryName: group.name
  }))
);

const names = Object.fromEntries(
  catalog.map(item => [item.id, item.name])
);

const legacyNames = {
  custom: 'Моя привычка'
};

Object.assign(names, legacyNames);

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .trim();
}

function search(query = '', category = '') {
  const words = normalize(query)
    .split(/\s+/)
    .filter(Boolean);

  return catalog.filter(item => {
    if (category && item.category !== category) {
      return false;
    }

    const text = normalize(
      item.name + ' ' + item.categoryName
    );

    return words.every(word => text.includes(word));
  });
}

function get(id) {
  return catalog.find(item => item.id === id) || null;
}

function medicalWarning(id) {
  const item = get(id);
  if (!item) return '';

  if (item.category === 'alcohol') {
    return 'При физической зависимости резкий отказ от алкоголя может быть опасен. Обсуди безопасный план с врачом.';
  }

  if (item.category === 'substances') {
    return 'Самостоятельная отмена некоторых веществ и препаратов может быть опасной. Обратись за медицинской помощью. Не прекращай назначенное лечение без консультации врача.';
  }

  return '';
}

function recoveryType(id) {
  const item = get(id);
  if (!item) return 'custom';

  if (item.category === 'alcohol') {
    return 'alcohol';
  }

  if (id === 'smoke') return 'smoke';

  if (['vape', 'disposable'].includes(id)) {
    return 'vape';
  }

  if (['nicotine', 'snus'].includes(id)) {
    return 'nicotine';
  }

  if (item.category === 'caffeine') {
    return 'energy';
  }

  return 'custom';
}

window.RESET_CATALOG = {
  version: '3.0',
  groups,
  catalog,
  names,
  search,
  get,
  medicalWarning,
  recoveryType,
  count: catalog.length
};

})();
