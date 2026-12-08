
/*
 * RESET 3.2 — Cloud Sync
 * Obsidian Software Works
 * © 2026 Obsidian Software Works
 */

(function () {
'use strict';

const client = window.RESET_CLOUD;

if (!client) return;

const LOCAL = 'reset_v1';


let owner = localStorage.getItem('reset_active_owner') || null;
let revision = null;
let baseline = null;
let ready = false;
let busy = false;
let timer = null;
let generation = 0;

const originalSave = save;

const panel = document.createElement('div');

panel.className = 'card';
panel.id = 'resetSync';
panel.hidden = true;

panel.innerHTML = `
  <div class="badge">CLOUD SYNC</div>
  <h3>Облачная синхронизация</h3>

  <p class="muted" id="syncStatus">
    Подключение...
  </p>

  <button class="primary full"
    id="syncEnable">
    Подключить синхронизацию
  </button>

  <button class="full"
    id="syncNow"
    style="margin-top:8px"
    hidden>
    Синхронизировать
  </button>

  <button class="full"
    id="syncResolve"
    style="margin-top:8px"
    hidden>
    Разрешить конфликт
  </button>

  <button class="full"
    id="syncDisable"
    style="margin-top:8px"
    hidden>
    Отключить синхронизацию
  </button>

  <p class="muted">
    Привычки, дневник и история
    могут содержать чувствительные
    личные данные.
    Синхронизация добровольная.
  </p>
`;

document.getElementById('cloudAccount')
  .after(panel);

function status(text) {
  $('syncStatus').textContent = text;
}

function controls(active, conflict = false) {
  $('syncEnable').hidden = active || conflict;
  $('syncNow').hidden = !active;
  $('syncDisable').hidden = !active && !conflict;
  $('syncResolve').hidden = !conflict;
}

function snapshot() {
  return JSON.stringify(state);
}

function valid(data) {
  return data &&
    Array.isArray(data.habits) &&
    Array.isArray(data.notes) &&
    data.habits.every(h =>
      h &&
      typeof h.id === 'string' &&
      typeof h.name === 'string' &&
      typeof h.type === 'string' &&
      Number.isFinite(h.start) &&
      Number.isFinite(h.cost) &&
      Array.isArray(h.slips) &&
      h.slips.every(s =>
        s &&
        Number.isFinite(s.date) &&
        Number.isFinite(s.duration)
      )
    );
}

function localKey(id) {
  return 'reset_account_' + id;
}

function preserveLocal() {
  const key =
    'reset_recovery_' +
    Date.now() + '_' +
    Math.random().toString(36).slice(2);

  localStorage.setItem(key, snapshot());
}

function apply(data) {
  if (!valid(data)) {
    throw new Error('Invalid cloud data');
  }

  preserveLocal();

  const previous = state;

  state = JSON.parse(JSON.stringify(data));

  if (!originalSave()) {
    state = previous;
    throw new Error('Local save failed');
  }

  render();
}

async function read(id) {
  const {data,error} = await client
    .from('reset_progress')
    .select('data,revision')
    .eq('user_id',id)
    .maybeSingle();

  if (error) throw error;

  return data;
}

function conflict() {
  ready = false;
  clearTimeout(timer);

  controls(false,true);

  status(
    'Обнаружены разные версии прогресса. ' +
    'Автоматическая запись остановлена.'
  );
}

function active(id,token) {
  return owner === id &&
    generation === token;
}

async function sync() {
  if (!owner || !ready || busy) return;

  if (!navigator.onLine) {
    status(
      'Нет интернета. Изменения сохранены локально.'
    );
    return;
  }

  busy = true;

  const id = owner;
  const token = generation;

  try {
    const remote = await read(id);

    if (!active(id,token) || !ready) return;

    const local = snapshot();

    if (!remote) {
      conflict();
      return;
    }

    const remoteRevision =
      Number(remote.revision);

    if (remoteRevision !== revision) {

      if (local !== baseline) {
        conflict();
        return;
      }

      apply(remote.data);

      revision = remoteRevision;
      baseline = snapshot();

      status('Получены данные из облака.');
      return;
    }

    if (local === baseline) {
      status('Все данные синхронизированы.');
      return;
    }

    const {data,error} = await client
      .from('reset_progress')
      .update({
        data:JSON.parse(local)
      })
      .eq('user_id',id)
      .eq('revision',revision)
      .select('revision')
      .maybeSingle();

    if (!active(id,token) || !ready) return;

    if (error) throw error;

    if (!data) {
      conflict();
      return;
    }

    revision = Number(data.revision);
    baseline = local;

    status(
      'Сохранено в облаке: ' +
      new Date().toLocaleTimeString('ru-RU')
    );

  } catch (error) {
    if (active(id,token)) {
      status(
        'Ошибка синхронизации. ' +
        'Локальные данные сохранены.'
      );
    }
  } finally {
    busy = false;
  }
}

async function enable() {
  if (!owner || busy) return;

  if (!confirm(
    'Разрешить хранение привычек, дневника ' +
    'и истории в облаке RESET?'
  )) return;

  busy = true;

  const id = owner;
  const token = generation;

  try {
    const remote = await read(id);

    if (!active(id,token)) return;

    if (remote) {
      const local = snapshot();

      if (
        JSON.stringify(remote.data) !== local
      ) {
        conflict();
        return;
      }

      revision = Number(remote.revision);

    } else {
      const local = snapshot();

      const {data,error} = await client
        .from('reset_progress')
        .insert({
          user_id:id,
          data:JSON.parse(local)
        })
        .select('revision')
        .single();

      if (!active(id,token)) return;

      if (error) throw error;

      revision = Number(data.revision);
    }

    baseline = snapshot();
    ready = true;

    controls(true);
    status('Синхронизация подключена.');

  } catch (error) {
    status(
      'Не удалось подключить синхронизацию.'
    );
  } finally {
    busy = false;
  }
}

async function resolve() {
  if (!owner || busy) return;

  busy = true;

  const id = owner;
  const token = generation;

  try {
    const remote = await read(id);

    if (!active(id,token)) return;

    if (!remote) {
      status(
        'Облачная версия отсутствует. ' +
        'Отключи и подключи синхронизацию заново.'
      );
      return;
    }

    const choice = prompt(
      'Обнаружены две версии данных.\n\n' +
      'На устройстве: ' +
      state.habits.length + ' целей.\n' +
      'В облаке: ' +
      remote.data.habits.length + ' целей.\n\n' +
      'Перед выбором экспортируй JSON.\n' +
      'Введи 1 — загрузить облачную версию.\n' +
      'Введи 2 — сохранить локальную версию ' +
      'вместо облачной.\n' +
      'Отмена — ничего не менять.'
    );

    if (!active(id,token)) return;

    if (choice === '1') {

      if (!confirm(
        'Заменить текущий прогресс облачной версией?'
      )) return;

      apply(remote.data);

      revision = Number(remote.revision);
      baseline = snapshot();

    } else if (choice === '2') {

      if (!confirm(
        'Заменить облачный прогресс локальной версией?'
      )) return;

      localStorage.setItem(
        'reset_cloud_backup_' + Date.now(),
        JSON.stringify(remote.data)
      );

      const local = snapshot();

      const {data,error} = await client
        .from('reset_progress')
        .update({
          data:JSON.parse(local)
        })
        .eq('user_id',id)
        .eq('revision',remote.revision)
        .select('revision')
        .maybeSingle();

      if (!active(id,token)) return;

      if (error) throw error;

      if (!data) {
        conflict();
        return;
      }

      revision = Number(data.revision);
      baseline = local;

    } else {
      return;
    }

    ready = true;
    controls(true);

    status('Версия данных выбрана.');

  } catch (error) {
    status(
      'Не удалось разрешить конфликт.'
    );
  } finally {
    busy = false;
  }
}

save = function () {
  const ok = originalSave();

  if (!ok) return false;

  if (owner) {
    try {
      localStorage.setItem(
        localKey(owner),
        snapshot()
      );
    } catch (error) {
      ready = false;
      status(
        'Ошибка локального хранения. ' +
        'Сделай резервную копию.'
      );
      return false;
    }
  }

  if (ready) {
    clearTimeout(timer);
    timer = setTimeout(sync,1500);
  }

  return true;
};

function switchAccount(session) {
  const next = session?.user?.id || null;

  if (next === owner) return;

  ready = false;
  generation++;

  clearTimeout(timer);

  try {
    if (owner) {
      localStorage.setItem(
        localKey(owner),
        snapshot()
      );

      const guest = JSON.parse(
        localStorage.getItem('reset_guest')
        || '{"habits":[],"notes":[],"selected":null}'
      );

      apply(guest);

    } else if (next) {

      localStorage.setItem(
        'reset_guest',
        snapshot()
      );
    }

    
owner = next;

if (owner) {
  localStorage.setItem(
    'reset_active_owner', owner
  );
} else {
  localStorage.removeItem(
    'reset_active_owner'
  );
}
    revision = null;
    baseline = null;

    if (owner) {
      const stored = localStorage.getItem(
        localKey(owner)
      );

      if (stored) {
        apply(JSON.parse(stored));
      } else {
        apply({
          habits:[],
          notes:[],
          selected:null
        });
      }
    }

    panel.hidden = !owner;

    controls(false);

    status(
      'Синхронизация отключена. ' +
      'Подключи её при необходимости.'
    );

  } catch (error) {
    ready = false;
    panel.hidden = false;
    status(
      'Ошибка переключения данных. ' +
      'Не подключай синхронизацию.'
    );
  }
}


const importGuest = document.createElement('button');

importGuest.className = 'full';
importGuest.textContent = 'Перенести гостевой прогресс';
importGuest.style.marginTop = '10px';

panel.append(importGuest);

importGuest.onclick = () => {
  if (!owner || busy || ready) {
    toast('Сначала отключи синхронизацию.');
    return;
  }

  try {
    const guest = JSON.parse(
      localStorage.getItem('reset_guest') || 'null'
    );

    if (!valid(guest) || !guest.habits.length) {
      toast('Гостевой прогресс не найден.');
      return;
    }

    if (state.habits.length || state.notes.length) {
      toast('Аккаунт уже содержит данные.');
      return;
    }

    if (!confirm(
      'Скопировать гостевые привычки и дневник в аккаунт?'
    )) return;

    apply(guest);
    save();

    toast('Гостевой прогресс скопирован.');

  } catch (error) {
    toast('Не удалось перенести данные.');
  }
};
$('syncEnable').onclick = enable;
$('syncNow').onclick = sync;
$('syncResolve').onclick = resolve;

$('syncDisable').onclick = () => {
  ready = false;
  generation++;

  clearTimeout(timer);

  controls(false);

  status(
    'Синхронизация отключена. ' +
    'Облачные данные не удалены.'
  );
};

window.addEventListener('online',sync);

setInterval(() => {
  if (!document.hidden) sync();
},30000);

client.auth.onAuthStateChange(
  (event,session) => {
    setTimeout(() => {
      switchAccount(session);
    },0);
  }
);

client.auth.getSession().then(({data}) => {
  switchAccount(data.session);
});

})();
