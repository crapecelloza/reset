
/*
 * RESET 3.4 — Premium Navigation
 * Obsidian Software Works
 */

(function () {
'use strict';

const nav = document.querySelector('nav');
if (!nav) return;

const style = document.createElement('style');

style.textContent = `
body.obsidian nav.osw-premium-nav {
  position:fixed !important;
  left:10px !important;
  right:10px !important;
  bottom:calc(
    8px + env(safe-area-inset-bottom)
  ) !important;

  width:auto !important;
  max-width:660px;
  margin:auto;

  display:flex !important;
  align-items:center;
  justify-content:space-evenly;

  gap:2px;
  padding:10px 4px !important;

  background:#181122e8 !important;
  border:1px solid #c084fc40 !important;
  border-radius:28px !important;

  backdrop-filter:blur(28px);
  -webkit-backdrop-filter:blur(28px);

  box-shadow:
    0 12px 35px #0008,
    inset 0 1px 0 #ffffff0c;

  z-index:90;
}

.osw-premium-nav button {
  flex:1 1 0 !important;
  min-width:0 !important;
  width:auto !important;

  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;

  gap:5px;
  padding:5px 0 !important;
  margin:0 !important;

  background:transparent !important;
  border:0 !important;
  box-shadow:none !important;

  color:#a49bad;
  font-size:9px !important;
  font-weight:650;
  white-space:nowrap;
}

.osw-premium-nav button[hidden],
.osw-premium-nav .osw-rpg-hidden,
.osw-premium-nav .reset-feature-disabled,
.osw-premium-nav .premium-profile-hidden {
  display:none !important;
}

.osw-premium-nav button span {
  width:30px;
  height:30px;
  margin:0 !important;

  display:grid;
  place-items:center;
}

.osw-premium-nav button svg {
  width:24px;
  height:24px;
}

.osw-premium-nav button.active {
  color:var(--green,#c084fc) !important;
}

.osw-premium-nav
button[data-page="rpg"] span {
  width:48px !important;
  height:48px !important;
  border-radius:18px;

  background:linear-gradient(
    145deg,#a855f7,#6d28d9
  );

  color:white;
  border:1px solid #d8b4fe65;

  box-shadow:
    0 5px 18px #9333ea55,
    inset 0 1px 0 #ffffff30;
}

.osw-premium-nav
button[data-page="rpg"] svg {
  width:28px;
  height:28px;
}

.osw-premium-nav
button[data-page="rpg"].active span {
  box-shadow:
    0 0 20px #a855f780,
    inset 0 1px 0 #ffffff50;
}

body.obsidian main {
  padding-bottom:calc(
    135px + env(safe-area-inset-bottom)
  ) !important;
}

/* RPG spacing */

#rpg .rpg-profile {
  padding:20px 16px;
  margin-bottom:16px;
}

#rpg .rpg-profile-art {
  width:125px;
  height:125px;
  margin-bottom:10px;
}

#rpg .rpg-avatar {
  width:85px;
  height:85px;
}

#rpg .rpg-level {
  font-size:30px;
}

#rpg .rpg-grid {
  gap:12px;
  margin:14px 0;
}

#rpg .rpg-menu-card {
  min-height:115px;
  padding:14px;
}

#rpg .rpg-button-full {
  margin-top:10px;
  min-height:46px;
}

#rpg .rpg-checkin {
  margin:14px 0;
}

#rpg .rpg-card {
  margin:14px 0;
}

@media(max-width:360px) {
  .osw-premium-nav button {
    font-size:8px !important;
  }

  .osw-premium-nav
  button[data-page="rpg"] span {
    width:42px !important;
    height:42px !important;
  }
}
`;
style.textContent += `
#toast {
  bottom:calc(
    125px + env(safe-area-inset-bottom)
  ) !important;

  z-index:999 !important;
  border-radius:18px;
  padding:15px 18px;
  background:#281b38;
  color:#f5efff;
  border:1px solid #c084fc60;
  box-shadow:0 8px 30px #0008;
  text-align:center;
  font-size:14px;
  font-weight:650;
  pointer-events:none;
}
`;
  style.textContent += `
.osw-rpg-modal button + button {
  margin-top:12px !important;
}

#rpg button.rpg-button-full + button.rpg-button-full {
  margin-top:12px !important;
}
`;
  style.textContent += `
body.obsidian.rpg-custom-theme
nav.osw-premium-nav {
  background:var(--card) !important;
  border-color:var(--line) !important;
}
`;
document.head.append(style);

nav.classList.add('osw-premium-nav');

const icons = {
  home:
    '<path d="M3 10L12 3L21 10V21H15V14H9V21H3Z"/>',

  body:
    '<path d="M20 5C17 2 13 4 12 7C11 4 7 2 4 5C-1 10 5 17 12 22C19 17 25 10 20 5Z"/>' +
    '<path d="M3 12H8L10 8L13 16L16 12H21"/>',

  stats:
    '<rect x="3" y="13" width="4" height="8" rx="1"/>' +
    '<rect x="10" y="8" width="4" height="13" rx="1"/>' +
    '<rect x="17" y="3" width="4" height="18" rx="1"/>',

  diary:
    '<rect x="4" y="3" width="16" height="18" rx="3"/>' +
    '<path d="M8 8H16M8 12H16M8 16H13"/>',

  rpg:
    '<rect x="2" y="6" width="20" height="12" rx="6"/>' +
    '<path d="M7 9V15M4 12H10"/>' +
    '<circle cx="16" cy="10" r="1"/>' +
    '<circle cx="19" cy="13" r="1"/>'
};

function svg(name) {
  return '<svg viewBox="0 0 24 24" ' +
    'fill="none" stroke="currentColor" ' +
    'stroke-width="1.7" ' +
    'stroke-linecap="round" ' +
    'stroke-linejoin="round" ' +
    'aria-hidden="true">' +
    icons[name] +
    '</svg>';
}

const order = [
  'home','body','rpg','stats','diary'
];

const labels = {
  home:'Главная',
  body:'Организм',
  rpg:'RPG',
  stats:'Прогресс',
  diary:'Дневник'
};

function setupNavigation() {
  const buttons = Array.from(
    nav.querySelectorAll('button')
  );

  const profile = buttons.find(b =>
    b.dataset.page === 'profile' ||
    b.textContent.trim().includes('Профиль')
  );

  if (profile) {
    profile.classList.add(
      'premium-profile-hidden'
    );

    const settings =
      document.getElementById('settings');

    if (
      settings &&
      !document.getElementById(
        'premiumProfileButton'
      )
    ) {
      const shortcut =
        document.createElement('button');

      shortcut.id = 'premiumProfileButton';
      shortcut.className = 'full';
      shortcut.textContent = 'Мой профиль';
      shortcut.style.margin = '10px 0';

      shortcut.onclick = () => {
        profile.click();
      };

      settings.querySelector('h1')
        ?.after(shortcut);
    }
  }

  order.forEach((name,index) => {
    const b = nav.querySelector(
      'button[data-page="' + name + '"]'
    );

    if (!b) return;

    b.style.order = index;

    b.innerHTML =
      '<span>' + svg(name) + '</span>' +
      labels[name];

    b.setAttribute(
      'aria-label',labels[name]
    );
  });
}

setupNavigation();

console.log(
  'RESET 3.4 — Premium Navigation'
);

})();
