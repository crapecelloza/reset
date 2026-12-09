
/*
 * RESET 3.4 — Cosmetic Graphics Engine
 * Obsidian Software Works
 * © 2026 Obsidian Software Works
 */

(function () {
'use strict';

const NS = 'http://www.w3.org/2000/svg';

const categories = {
  frame: 'Рамки профиля',
  theme: 'Темы оформления',
  title: 'Титулы',
  avatar: 'Аватары',
  background: 'Фоны профиля',
  effect: 'Анимированные эффекты',
  crystal_style: 'Стили кристаллов',
  banner: 'Баннеры',
  levelup_effect: 'Эффекты уровня',
  emblem: 'Эмблемы'
};

const rarities = {
  common: 'Обычный',
  rare: 'Редкий',
  epic: 'Эпический',
  legendary: 'Легендарный',
  mythic: 'Мифический'
};

const rarityColors = {
  common: '#b0b0bd',
  rare: '#60a5fa',
  epic: '#c084fc',
  legendary: '#fbbf24',
  mythic: '#f472d0'
};

function color(value, fallback) {
  return typeof value === 'string'
    && /^#[0-9a-f]{6}$/i.test(value)
    ? value
    : fallback;
}

function appearance(item = {}) {
  const a = item.appearance || {};

  return {
    accent: color(a.accent, '#c084fc'),
    background: color(
      a.background, '#100b17'
    ),
    glow: color(a.glow, '#a855f7'),
    variant: Math.max(
      1,
      Math.min(
        9999,
        Math.floor(Number(a.variant) || 1)
      )
    ),
    animated: a.animated === true
  };
}

function element(tag, attrs = {}) {
  const e = document.createElementNS(
    NS, tag
  );

  Object.entries(attrs).forEach(
    ([key, value]) => {
      e.setAttribute(key, String(value));
    }
  );

  return e;
}

function svg() {
  return element('svg', {
    viewBox: '0 0 160 160',
    'aria-hidden': 'true',
    focusable: 'false'
  });
}

function path(parent, d, fill, stroke, width = 2) {
  const p = element('path', {
    d,
    fill,
    stroke,
    'stroke-width': width,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round'
  });

  parent.append(p);

  return p;
}

function circle(parent, x, y, r, fill, stroke = 'none') {
  const c = element('circle', {
    cx: x,
    cy: y,
    r,
    fill,
    stroke,
    'stroke-width': 2
  });

  parent.append(c);

  return c;
}

function rect(parent, x, y, w, h, fill, radius = 8) {
  const r = element('rect', {
    x, y,
    width: w,
    height: h,
    rx: radius,
    fill
  });

  parent.append(r);

  return r;
}

function polygonPoints(
  count, radius, rotation = -90
) {
  return Array.from(
    {length: count},
    (_, i) => {
      const a = (
        rotation + i * 360 / count
      ) * Math.PI / 180;

      return (
        80 + Math.cos(a) * radius
      ).toFixed(2) + ',' + (
        80 + Math.sin(a) * radius
      ).toFixed(2);
    }
  ).join(' ');
}

/* CRYSTALS */

function crystal(parent, a, scale = 1) {
  const g = element('g', {
    transform:
      'translate(80 80) scale(' +
      scale +
      ') translate(-80 -80)'
  });

  const shapes = [
    'M80 20L120 55L108 112L80 140L42 106L38 55Z',
    'M80 15L125 65L80 145L35 65Z',
    'M55 25H105L137 65L80 140L23 65Z',
    'M80 18L130 50L130 110L80 142L30 110L30 50Z',
    'M80 12L110 48L125 100L80 148L35 100L50 48Z'
  ];

  path(
    g,
    shapes[(a.variant - 1) % shapes.length],
    a.accent,
    '#ffffff55',
    1.5
  );

  path(
    g,
    'M80 25L80 80L40 58Z',
    '#ffffff55',
    'none'
  );

  path(
    g,
    'M80 80L110 110L80 135Z',
    '#00000055',
    'none'
  );

  path(
    g,
    'M80 25L115 58L80 80Z',
    '#ffffff22',
    'none'
  );

  parent.append(g);
}

/* PROFILE FRAMES */

function frame(item) {
  const a = appearance(item);
  const s = svg();

  const sides = 5 + a.variant % 6;

  circle(
    s,80,80,73,
    'none',a.accent + '55'
  ).setAttribute(
    'stroke-dasharray',
    '3 6'
  );

  s.append(element('polygon', {
    points: polygonPoints(sides,69),
    fill: 'none',
    stroke: a.accent,
    'stroke-width': 3
  }));

  s.append(element('polygon', {
    points: polygonPoints(sides,61),
    fill: 'none',
    stroke: a.glow,
    'stroke-width': 1.5
  }));

  circle(
    s,80,80,54,
    'none',a.accent
  );

  const ornaments = 4 + a.variant % 5;

  for (let i = 0; i < ornaments; i++) {
    const g = element('g', {
      transform:
        'rotate(' +
        i * 360 / ornaments +
        ' 80 80)'
    });

    path(
      g,
      'M80 2L87 12L80 24L73 12Z',
      a.accent,
      '#ffffff55',
      1
    );

    s.append(g);
  }

  return s;
}

/* AVATARS */

function avatar(item) {
  const a = appearance(item);
  const s = svg();

  circle(
    s,80,80,75,
    a.background
  );

  const type = (a.variant - 1) % 8;

  switch (type) {

    case 0:
      crystal(s,a);
      break;

    case 1:
      path(
        s,
        'M80 20L128 45L115 110L80 140L45 110L32 45Z',
        a.accent + '44',
        a.accent,3
      );

      path(
        s,
        'M43 62L69 74L55 87ZM117 62L91 74L105 87Z',
        a.accent,'none'
      );
      break;

    case 2:
      path(
        s,
        'M25 25L60 43L80 34L100 43L135 25L122 105L80 142L38 105Z',
        a.accent + '44',
        a.accent,3
      );

      path(
        s,
        'M48 72L68 82M112 72L92 82M70 111L80 119L90 111',
        'none',a.accent,4
      );
      break;

    case 3:
      path(
        s,
        'M80 25L135 42L110 85L80 145L50 85L25 42L65 60Z',
        a.accent + '55',
        a.accent,2
      );

      circle(s,70,65,4,'#ffffff');
      circle(s,90,65,4,'#ffffff');
      break;

    case 4:
      path(
        s,
        'M45 115C140 135 135 35 65 35C15 35 25 95 85 80',
        'none',a.accent,16
      );

      circle(s,65,35,5,'#ffffff');
      break;

    case 5:
      path(
        s,
        'M80 15C120 60 145 85 110 130C80 150 35 130 35 95C35 65 65 50 80 15Z',
        a.accent,
        '#ffffff33'
      );

      path(
        s,
        'M80 65C105 100 105 130 80 135C55 130 55 100 80 65Z',
        '#ffffff88','none'
      );
      break;

    case 6:
      path(
        s,
        'M35 55L80 20L125 55L115 120L80 140L45 120Z',
        a.accent + '33',
        a.accent,3
      );

      path(
        s,
        'M80 35V120M50 55L110 105M110 55L50 105',
        'none',a.accent,5
      );
      break;

    case 7:
      rect(
        s,35,35,90,90,
        a.accent + '33',22
      );

      rect(
        s,45,65,70,20,
        a.accent,6
      );

      circle(s,62,75,5,'#ffffff');
      circle(s,98,75,5,'#ffffff');

      path(
        s,
        'M60 105H100M80 15V35',
        'none',a.accent,4
      );
      break;
  }

  return s;
}

/* LANDSCAPES */

function landscape(item) {
  const a = appearance(item);
  const s = svg();

  rect(s,0,0,160,160,a.background,15);

  for (let i = 0; i < 32; i++) {
    const x = (i * 73 + a.variant * 17) % 160;
    const y = (i * 41 + a.variant * 11) % 110;

    circle(
      s,x,y,
      i % 5 === 0 ? 1.7 : .7,
      '#ffffff66'
    );
  }

  circle(
    s,
    35 + a.variant * 13 % 90,
    42,
    15 + a.variant % 13,
    a.accent + '55'
  );

  path(
    s,
    'M0 130L40 55L75 110L115 45L160 120V160H0Z',
    a.accent + '44',
    a.accent + '55',
    1
  );

  path(
    s,
    'M0 145L50 100L90 145L130 95L160 135V160H0Z',
    a.background,
    a.accent + '44',
    1
  );

  return s;
}

/* THEME PREVIEWS */

function theme(item) {
  const a = appearance(item);
  const s = svg();

  rect(s,20,5,120,150,a.background,18);

  rect(s,32,20,45,9,a.accent,4);

  rect(
    s,30,40,100,60,
    a.accent + '22',10
  );

  circle(
    s,80,67,20,
    'none',a.accent
  );

  rect(
    s,45,90,70,4,
    a.accent,2
  );

  rect(
    s,30,110,46,22,
    a.accent + '33',6
  );

  rect(
    s,84,110,46,22,
    a.accent + '33',6
  );

  rect(s,60,143,40,4,'#ffffff55',2);

  return s;
}

/* TITLES AND EMBLEMS */

function emblem(item) {
  const a = appearance(item);
  const s = svg();

  const sides = 3 + a.variant % 6;

  s.append(element('polygon', {
    points: polygonPoints(sides,65),
    fill: a.accent + '18',
    stroke: a.accent,
    'stroke-width': 3
  }));

  s.append(element('polygon', {
    points: polygonPoints(sides,52,90),
    fill: 'none',
    stroke: a.accent + '88',
    'stroke-width': 2
  }));

  crystal(s,a,.55);

  return s;
}

/* ENERGY EFFECTS */

function effect(item) {
  const a = appearance(item);
  const s = svg();

  for (let i = 0; i < 18; i++) {
    const angle = i * Math.PI / 9;
    const r = 30 + (
      i * 13 + a.variant * 7
    ) % 45;

    const x = 80 + Math.cos(angle) * r;
    const y = 80 + Math.sin(angle) * r;

    circle(
      s,x,y,
      1 + i % 4,
      a.accent + 'bb'
    );
  }

  for (let i = 0; i < 3; i++) {
    const c = circle(
      s,80,80,
      22 + i * 18,
      'none',
      a.accent + '66'
    );

    c.setAttribute(
      'stroke-dasharray',
      (5 + a.variant % 10) + ' 8'
    );
  }

  crystal(s,a,.45);

  return s;
}

/* BANNERS */

function banner(item) {
  const a = appearance(item);
  const s = svg();

  path(
    s,
    'M30 15H130V120L80 150L30 120Z',
    a.background,
    a.accent,3
  );

  path(
    s,
    'M40 25H120V112L80 137L40 112Z',
    a.accent + '22',
    a.accent,1
  );

  crystal(s,a,.65);

  return s;
}

/* MAIN RENDERER */

function render(item = {}) {
  const type =
    item.type || item.item_type;

  switch (type) {

    case 'frame': {
      const s = frame(item);
      const a = appearance(item);
      const inner = svg();

      crystal(inner,a,.55);

      while (inner.firstChild) {
        s.prepend(inner.firstChild);
      }

      return s;
    }

    case 'avatar':
      return avatar(item);

    case 'theme':
      return theme(item);

    case 'background':
      return landscape(item);

    case 'banner':
      return banner(item);

    case 'effect':
    case 'levelup_effect':
      return effect(item);

    case 'title':
    case 'emblem':
      return emblem(item);

    case 'crystal_style': {
      const s = svg();
      crystal(s,appearance(item));
      return s;
    }

    default:
      return emblem(item);
  }
}

/* PROFILE PARTICLES */

function particles(container, item) {
  const a = appearance(item);

  const layer = document.createElement('div');

  layer.className = 'rpg-effect-layer';

  layer.setAttribute('aria-hidden','true');

  if (
    document.body.classList.contains(
      'rpg-reduced-motion'
    ) ||
    window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
  ) {
    return layer;
  }

  const count = 8 + a.variant % 9;

  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');

    p.className = 'rpg-particle';

    p.style.color = a.accent;
    p.style.left = (i * 37 % 100) + '%';
    p.style.top = (i * 23 % 100) + '%';

    p.style.animationDelay =
      -(i * .4) + 's';

    p.style.animationDuration =
      (4 + i % 4) + 's';

    layer.append(p);
  }

  if (container) container.append(layer);

  return layer;
}

/* THEME TOKENS */

function themeTokens(item) {
  const a = appearance(item);

  return {
    '--bg': a.background,
    '--green': a.accent,
    '--card': a.background,
    '--line': a.accent + '40',
    '--rpg-accent': a.accent,
    '--rpg-bg': a.background
  };
}

/* PUBLIC API */

window.RESET_RPG_ITEMS = Object.freeze({
  version: '3.4',
  categories: Object.freeze(categories),
  rarities: Object.freeze(rarities),
  rarityColors: Object.freeze(rarityColors),
  appearance,
  render,
  frame,
  avatar,
  landscape,
  particles,
  themeTokens
});

console.log(
  'RESET 3.4 — Cosmetic Graphics Engine'
);

})();
