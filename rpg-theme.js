
/*
 * RESET 3.4 — Theme Integration
 * Obsidian Software Works
 */

(function () {
'use strict';

const client = window.RESET_CLOUD;
const art = window.RESET_RPG_ITEMS;

if (!client || !art) return;

const root = document.documentElement;

let user = null;
let generation = 0;
let request = 0;
let applied = '';
let busy = false;

const style = document.createElement('style');

style.textContent = `
body.obsidian.rpg-custom-theme {
  background:
    radial-gradient(
      ellipse at 85% 0%,
      var(--theme-glow),
      transparent 50%
    ),
    var(--bg);
}

body.rpg-custom-theme .card {
  background:var(--card);
  border-color:var(--line);
}

body.rpg-custom-theme .logo,
body.rpg-custom-theme .green,
body.rpg-custom-theme .badge {
  color:var(--green);
}

body.rpg-custom-theme .primary {
  background:var(--green);
  color:#09070e;
}

body.rpg-custom-theme nav {
  background:var(--card);
  border-color:var(--line);
}

body.rpg-custom-theme nav button.active {
  color:var(--green);
  background:var(--theme-glow);
}

body.rpg-custom-theme .osw-habit-icon {
  color:var(--green);
  background:var(--theme-glow);
  border-color:var(--line);
}

body.rpg-custom-theme input,
body.rpg-custom-theme select,
body.rpg-custom-theme textarea {
  background:var(--bg);
  border-color:var(--line);
}

body.rpg-custom-theme #rpg {
  --rpg-accent:var(--green);
}

body.rpg-custom-theme .rpg-card,
body.rpg-custom-theme .rpg-menu-card,
body.rpg-custom-theme .rpg-item {
  background:var(--card);
  border-color:var(--line);
}

body.rpg-custom-theme .rpg-button-primary {
  background:var(--green);
  color:#09070e;
}

body.rpg-custom-theme .rpg-wallet {
  color:var(--green);
  background:var(--theme-glow);
  border-color:var(--line);
}
`;

document.head.append(style);

const keys = [
  '--bg',
  '--green',
  '--card',
  '--line',
  '--theme-glow'
];

const original = new Map(
  keys.map(key => [
    key,
    {
      value:root.style.getPropertyValue(key),
      priority:root.style.getPropertyPriority(key)
    }
  ])
);

function resetTheme() {
  applied = '';

  document.body.classList.remove(
    'rpg-custom-theme'
  );

  keys.forEach(key => {
    const old = original.get(key);

    if (old.value) {
      root.style.setProperty(
        key,old.value,old.priority
      );
    } else {
      root.style.removeProperty(key);
    }
  });
}

function applyTheme(item) {
  if (!item) {
    resetTheme();
    return;
  }

  const a = art.appearance(item);

  const signature = [
    item.key,
    a.accent,
    a.background,
    a.glow
  ].join(':');

  if (signature === applied) return;

  root.style.setProperty(
    '--bg',a.background
  );

  root.style.setProperty(
    '--green',a.accent
  );

  root.style.setProperty(
    '--card',a.background
  );

  root.style.setProperty(
    '--line',a.accent + '40'
  );

  root.style.setProperty(
    '--theme-glow',a.glow + '30'
  );

  document.body.classList.add(
    'rpg-custom-theme'
  );

  applied = signature;
}

function enabled() {
  return window.RESET_FEATURES
    ?.isEnabled('rpg') === true;
}

async function refreshTheme() {
  if (!user || !enabled()) {
    resetTheme();
    return;
  }

  if (busy || !navigator.onLine) return;

  const token = generation;
  const id = ++request;

  busy = true;

  try {
    const {data,error} = await client.rpc(
      'reset_rpg_store'
    );

    if (
      token !== generation ||
      id !== request ||
      !enabled()
    ) return;

    if (error) throw error;

    const key = data?.equipped?.theme;

    const item = data?.items?.find(i =>
      i.key === key &&
      i.type === 'theme' &&
      i.owned === true
    );

    applyTheme(item);

  } catch (error) {
    console.warn(
      'RESET: theme unavailable',
      error
    );
  } finally {
    if (token === generation) {
      busy = false;
    }
  }
}

function changeUser(id) {
  if (user === id) return;

  generation++;
  request++;
  busy = false;
  user = id;

  resetTheme();

  if (user) refreshTheme();
}

client.auth.onAuthStateChange(
  (event,session) => {
    const id = session?.user?.id || null;

    changeUser(id);

    setTimeout(refreshTheme,0);
  }
);

client.auth.getSession().then(result => {
  changeUser(
    result.data?.session?.user?.id || null
  );
});

let previousEnabled = enabled();

setInterval(() => {
  const value = enabled();

  if (value !== previousEnabled) {
    previousEnabled = value;

    if (value) {
      refreshTheme();
    } else {
      generation++;
      request++;
      busy = false;
      resetTheme();
    }
  }
},1000);

setInterval(() => {
  if (!document.hidden) refreshTheme();
},30000);

window.addEventListener(
  'online',refreshTheme
);

document.addEventListener(
  'visibilitychange',() => {
    if (!document.hidden) refreshTheme();
  }
);

window.RESET_RPG_THEME = {
  refresh:refreshTheme,
  reset:resetTheme
};

console.log(
  'RESET 3.4 — Theme Integration'
);

})();
