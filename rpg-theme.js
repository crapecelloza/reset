
/*
 * RESET 3.4 — Instant Theme Engine
 * Obsidian Software Works
 */

(function () {
'use strict';

const client = window.RESET_CLOUD;
const art = window.RESET_RPG_ITEMS;
const root = document.documentElement;
const CACHE_KEY = 'reset_rpg_theme_cache_v1';

let user = null;
let generation = 0;
let request = 0;
let applied = '';
let busy = false;
let authReady = false;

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

const style = document.createElement('style');

style.textContent = `
body.obsidian.rpg-custom-theme {
  background:
    radial-gradient(
      ellipse at 85% 0%,
      var(--theme-glow),
      transparent 50%
    ),
    var(--bg) !important;
}

body.rpg-custom-theme .card,
body.rpg-custom-theme .rpg-card,
body.rpg-custom-theme .rpg-menu-card,
body.rpg-custom-theme .rpg-item {
  background:var(--card);
  border-color:var(--line);
}

body.rpg-custom-theme .logo,
body.rpg-custom-theme .green,
body.rpg-custom-theme .badge {
  color:var(--green);
}

body.rpg-custom-theme .primary,
body.rpg-custom-theme .rpg-button-primary {
  background:var(--green) !important;
  color:#09070e !important;
}

body.rpg-custom-theme nav.osw-premium-nav {
  background:var(--card) !important;
  border-color:var(--line) !important;
}

body.rpg-custom-theme nav button.active {
  color:var(--green) !important;
}

body.rpg-custom-theme
.osw-premium-nav button[data-page="rpg"] span {
  background:linear-gradient(
    145deg,
    var(--green),
    var(--bg)
  ) !important;

  border-color:var(--green) !important;

  box-shadow:
    0 5px 18px var(--theme-glow),
    inset 0 1px 0 #ffffff30 !important;
}

body.rpg-custom-theme
.osw-premium-nav button[data-page="rpg"].active span {
  box-shadow:
    0 0 24px var(--theme-glow),
    inset 0 1px 0 #ffffff50 !important;
}

body.rpg-custom-theme .osw-habit-icon {
  color:var(--green);
  background:var(--theme-glow);
  border-color:var(--line);
}

body.rpg-custom-theme input,
body.rpg-custom-theme select,
body.rpg-custom-theme textarea {
  background:var(--bg) !important;
  border-color:var(--line) !important;
}

body.rpg-custom-theme #rpg {
  --rpg-accent:var(--green);
}

body.rpg-custom-theme .rpg-wallet {
  color:var(--green);
  background:var(--theme-glow);
  border-color:var(--line);
}

body.rpg-custom-theme .rpg-button:not(.rpg-button-primary) {
  background:var(--card);
  border-color:var(--line);
}

body.rpg-custom-theme #toast {
  background:var(--card) !important;
  border-color:var(--line) !important;
}

body.rpg-custom-theme
.osw-rpg-modal button + button {
  margin-top:12px !important;
}
`;

document.head.append(style);

function validColor(value) {
  return typeof value === 'string' &&
    /^#[0-9a-f]{6}$/i.test(value);
}

function validTheme(a) {
  return a &&
    validColor(a.accent) &&
    validColor(a.background) &&
    validColor(a.glow);
}

function readCache() {
  try {
    const data = JSON.parse(
      localStorage.getItem(CACHE_KEY) || 'null'
    );

    if (
      !data ||
      typeof data.user !== 'string' ||
      !validTheme(data)
    ) return null;

    return data;

  } catch {
    return null;
  }
}

function saveCache(theme) {
  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify(theme)
    );
  } catch {}
}

function clearCache() {
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch {}
}

function resetTheme(removeCache = true) {
  applied = '';

  root.classList.remove(
    'rpg-theme-preload'
  );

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

  if (removeCache) clearCache();
}

function applyColors(a) {
  if (!validTheme(a)) return;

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

  root.classList.remove(
    'rpg-theme-preload'
  );
}

function applyCachedTheme(id) {
  const cached = readCache();

  if (!cached || cached.user !== id) {
    return false;
  }

  applyColors(cached);

  applied = [
    cached.key,
    cached.accent,
    cached.background,
    cached.glow
  ].join(':');

  return true;
}

function applyTheme(item) {
  if (!item) {
    resetTheme();
    return;
  }

  const a = art.appearance(item);

  if (!validTheme(a)) return;

  const signature = [
    item.key,
    a.accent,
    a.background,
    a.glow
  ].join(':');

  if (signature !== applied) {
    applyColors(a);
    applied = signature;
  }

  saveCache({
    user:user,
    key:item.key,
    accent:a.accent,
    background:a.background,
    glow:a.glow
  });
}

function enabled() {
  return window.RESET_FEATURES
    ?.isEnabled('rpg') === true;
}

async function refreshTheme() {
  if (!client || !art || !authReady) return;
  if (!user || !enabled()) return;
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
      'RESET: theme sync unavailable',
      error
    );
  } finally {
    if (token === generation) {
      busy = false;
    }
  }
}

function changeUser(id) {
  if (authReady && user === id) return;

  generation++;
  request++;
  busy = false;
  user = id;
  authReady = true;

  if (!user) {
    resetTheme();
    return;
  }

  if (!applyCachedTheme(user)) {
    resetTheme();
  }

  setTimeout(refreshTheme,0);
}

/* Restore cached appearance */

const cached = readCache();

if (cached) {
  applyColors(cached);
}

/* Account synchronization */

if (client && art) {

  client.auth.onAuthStateChange(
    (event,session) => {
      if (event === 'SIGNED_OUT') {
        changeUser(null);
        return;
      }

      changeUser(
        session?.user?.id || null
      );

      setTimeout(refreshTheme,0);
    }
  );

  client.auth.getSession().then(result => {
    if (result.error) return;

    changeUser(
      result.data?.session?.user?.id || null
    );
  }).catch(() => {});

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
  },60000);

  window.addEventListener(
    'online',refreshTheme
  );

  document.addEventListener(
    'visibilitychange',() => {
      if (!document.hidden) refreshTheme();
    }
  );
}

window.RESET_RPG_THEME = {
  refresh:refreshTheme,
  reset:resetTheme
};

console.log(
  'RESET 3.4 — Instant Theme Engine'
);

})();
