
/*
 * RESET 3.2 — Cloud Sync
 * Obsidian Software Works
 * © 2026 Obsidian Software Works
 */

(function () {
'use strict';

const client = window.RESET_CLOUD;
const account = document.getElementById('cloudAccount');

if (!client || !account) return;

const originalSave = save;

let guest = JSON.parse(JSON.stringify(state));
let owner = null;
let meta = {};
let generation = 0;
let busy = false;
let timer = null;
let conflictFound = false;
let blocked = false;

const empty = () => ({
  habits: [],
  notes: [],
  selected: null
});

const clone = data =>
  JSON.parse(JSON.stringify(data));

const key = id =>
  'reset_cloud_account_' + id;

function canonical(value) {
  if (Array.isArray(value)) {
    return '[' + value.map(canonical).join(',') + ']';
  }

  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort()
      .map(k =>
        JSON.stringify(k) + ':' +
        canonical(value[k])
      ).join(',') + '}';
  }

  return JSON.stringify(value);
}

function valid(data) {
  return data &&
    Array.isArray(data.habits) &&
    Array.isArray(data.notes) &&
    data.habits.every(h =>
      h &&
      typeof h.id === 'string' &&
      typeof h.name === 'string' &&
      typeof h.why === 'string' &&
      typeof h.type === 'string' &&
      Number.isFinite(h.start) &&
      h.start >= 0 &&
      h.start <= Date.now() &&
      Number.isFinite(h.cost) &&
      h.cost >= 0 &&
      Array.isArray(h.slips) &&
      h.slips.every(s =>
        s &&
        Number.isFinite(s.date) &&
        Number.isFinite(s.duration) &&
        s.duration >= 0
      )
    ) &&
    data.notes.every(n =>
      n &&
      typeof n.id === 'string' &&
      typeof n.habit === 'string' &&
      typeof n.text === 'string' &&
      Number.isFinite(n.date) &&
      Number.isFinite(n.urge)
    );
}

const panel = document.createElement('div');

panel.className = 'card';
panel.id = 'resetSync';
panel.hidden = true;

panel.innerHTML = `
<div class="badge">CLOUD SYNC</div>
<h3>Облачная синхронизация</h3>

<p class="muted" id="syncStatus">
  Проверка аккаунта...
</p>

<button class="primary full" id="syncEnable">
  Подключить синхронизацию
</button>

<button class="full" id="syncNow"
  style="margin-top:8px">
  Синхронизировать
</button>

<button class="full" id="syncResolve"
  style="margin-top:8px">
  Разрешить конфликт
</button>

<button class="full" id="syncImport"
  style="margin-top:8px">
  Перенести гостевой прогресс
</button>

<button class="full" id="syncDisable"
  style="margin-top:8px">
  Отключить синхронизацию
</button>

<p class="muted">
  Синхронизация добровольная.
  При подключении привычки, дневник
  и история сохраняются на сервере.
</p>
`;

account.after(panel);

function status(text) {
  $('syncStatus').textContent = text;
}

function controls() {
  $('syncEnable').hidden =
    !!meta.enabled || conflictFound;

  $('syncNow').hidden =
    !meta.enabled || conflictFound;

  $('syncResolve').hidden =
    !conflictFound;

  $('syncDisable').hidden =
    !meta.enabled && !conflictFound;

  $('syncImport').hidden =
    !!meta.enabled || conflictFound;

  panel.querySelectorAll('button')
    .forEach(b => {
      b.disabled = busy || blocked;
    });
}

function persist() {
  if (!owner || blocked) return false;

  try {
    localStorage.setItem(
      key(owner),
      JSON.stringify({
        data: state,
        meta: meta
      })
    );

    return true;

  } catch (error) {
    status(
      'Ошибка сохранения. Экспортируй резервную копию.'
    );

    return false;
  }
}

function apply(data, revision) {
  if (!valid(data)) {
    throw new Error('Invalid data');
  }

  const previous = state;
  const previousMeta = clone(meta);

  state = clone(data);

  meta.revision = revision;
  meta.baseline = canonical(state);

  if (!persist()) {
    state = previous;
    meta = previousMeta;
    throw new Error('Local save failed');
  }

  render();
}

function markConflict() {
  conflictFound = true;

  status(
    'Локальные и облачные данные различаются. ' +
    'Выбери нужную версию вручную.'
  );

  controls();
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

function active(id, token) {
  return owner === id &&
    generation === token &&
    !blocked;
}

async function sync() {
  if (
    !owner ||
    !meta.enabled ||
    busy ||
    blocked ||
    conflictFound
  ) return;

  if (!navigator.onLine) {
    status(
      'Офлайн. Изменения остаются на устройстве.'
    );
    return;
  }

  busy = true;
  controls();

  const id = owner;
  const token = generation;

  try {
    const remote = await read(id);

    if (!active(id,token)) return;

    const local = clone(state);
    const localHash = canonical(local);

    if (!remote) {

      if (meta.revision != null) {
        markConflict();
        return;
      }

      const {data,error} = await client
        .from('reset_progress')
        .insert({
          user_id:id,
          data:local
        })
        .select('revision')
        .single();

      if (!active(id,token)) return;
      if (error) throw error;

      meta.revision = Number(data.revision);
      meta.baseline = localHash;

    } else {

      if (!valid(remote.data)) {
        throw new Error('Invalid remote data');
      }

      const remoteRevision =
        Number(remote.revision);

      const remoteHash =
        canonical(remote.data);

      if (localHash === remoteHash) {

        meta.revision = remoteRevision;
        meta.baseline = localHash;

      } else if (meta.revision == null) {

        markConflict();
        return;

      } else if (
        remoteRevision !== meta.revision
      ) {

        if (localHash !== meta.baseline) {
          markConflict();
          return;
        }

        apply(remote.data,remoteRevision);

      } else {

        const {data,error} = await client
          .from('reset_progress')
          .update({data:local})
          .eq('user_id',id)
          .eq('revision',meta.revision)
          .select('revision')
          .maybeSingle();

        if (!active(id,token)) return;
        if (error) throw error;

        if (!data) {
          markConflict();
          return;
        }

        meta.revision =
          Number(data.revision);

        meta.baseline = localHash;
      }
    }

    if (!persist()) return;

    status(
      'Синхронизировано в ' +
      new Date().toLocaleTimeString('ru-RU')
    );

  } catch (error) {

    if (active(id,token)) {
      status(
        'Ошибка подключения. ' +
        'Локальные данные сохранены.'
      );
    }

  } finally {
    busy = false;
    controls();

    if (owner && meta.enabled &&
        !conflictFound && !blocked &&
        canonical(state) !== meta.baseline) {

      clearTimeout(timer);
      timer = setTimeout(sync,30000);
    }
  }
}

save = function () {

  if (blocked) {
    toast('Ошибка профиля. Экспортируй данные.');
    return false;
  }

  if (!owner) {
    const ok = originalSave();

    if (ok) guest = clone(state);

    return ok;
  }

  const ok = persist();

  if (ok && meta.enabled) {
    clearTimeout(timer);
    timer = setTimeout(sync,1500);
  }

  return ok;
};

function switchAccount(session) {

  const next = session?.user?.id || null;

  if (next === owner && !blocked) return;

  generation++;
  clearTimeout(timer);

  try {

    if (owner && !persist()) {
      throw new Error('Save failed');
    }

    if (!owner && !blocked) {
      guest = clone(state);
    }

    let nextState = clone(guest);
    let nextMeta = {};

    if (next) {

      const raw = localStorage.getItem(
        key(next)
      );

      if (raw) {

        const stored = JSON.parse(raw);

        if (!valid(stored.data)) {
          throw new Error('Invalid account data');
        }

        nextState = stored.data;
        nextMeta = stored.meta || {};

      } else {
        nextState = empty();
      }
    }

    owner = next;
    state = nextState;
    meta = nextMeta;

    blocked = false;
    conflictFound = false;

    panel.hidden = !owner;

    render();
    controls();

    status(
      meta.enabled
        ? 'Синхронизация подключена.'
        : 'Синхронизация отключена.'
    );

    if (owner && meta.enabled) {
      setTimeout(sync,100);
    }

  } catch (error) {

    blocked = true;
    generation++;

    state = empty();

    panel.hidden = false;

    status(
      'Ошибка переключения профиля. ' +
      'Перезапусти приложение.'
    );

    render();
    controls();
  }
}

$('syncEnable').onclick = () => {

  if (!owner || busy || blocked) return;

  if (!confirm(
    'Разрешить облачное хранение личных данных?'
  )) return;

  meta.enabled = true;
  conflictFound = false;

  if (!persist()) {
    meta.enabled = false;
    controls();
    return;
  }

  controls();
  sync();
};

$('syncNow').onclick = sync;

$('syncDisable').onclick = () => {

  generation++;
  clearTimeout(timer);

  meta.enabled = false;
  conflictFound = false;

  if (persist()) {
    status(
      'Синхронизация отключена. ' +
      'Облачная копия сохранена.'
    );
  }

  controls();
};

$('syncImport').onclick = () => {

  if (!owner || busy || blocked ||
      meta.enabled) return;

  if (!guest.habits.length &&
      !guest.notes.length) {
    toast('Гостевой прогресс не найден.');
    return;
  }

  if (state.habits.length ||
      state.notes.length) {
    toast('Аккаунт уже содержит данные.');
    return;
  }

  if (!confirm(
    'Скопировать гостевой прогресс в аккаунт?'
  )) return;

  const previous = state;

  state = clone(guest);

  if (!persist()) {
    state = previous;
    return;
  }

  render();

  toast('Гостевой прогресс скопирован.');
};

$('syncResolve').onclick = async () => {

  if (!owner || busy || blocked) return;

  busy = true;
  controls();

  const id = owner;
  const token = generation;

  try {

    const remote = await read(id);

    if (!active(id,token)) return;

    if (!remote || !valid(remote.data)) {
      status(
        'Облачная копия отсутствует ' +
        'или повреждена.'
      );
      return;
    }

    const choice = prompt(
      'На устройстве: ' +
      state.habits.length + ' целей.\n' +
      'В облаке: ' +
      remote.data.habits.length + ' целей.\n\n' +
      '1 — оставить облачную версию.\n' +
      '2 — оставить локальную версию.\n' +
      'Отмена — ничего не менять.'
    );

    if (!active(id,token)) return;

    if (choice !== '1' &&
        choice !== '2') return;

    if (!confirm(
      'Подтвердить замену версии данных?'
    )) return;

    localStorage.setItem(
      key(id) + '_backup',
      JSON.stringify({
        local:state,
        remote:remote.data
      })
    );

    if (choice === '1') {

      apply(
        remote.data,
        Number(remote.revision)
      );

    } else {

      const local = clone(state);

      const {data,error} = await client
        .from('reset_progress')
        .update({data:local})
        .eq('user_id',id)
        .eq('revision',remote.revision)
        .select('revision')
        .maybeSingle();

      if (!active(id,token)) return;
      if (error) throw error;

      if (!data) {
        markConflict();
        return;
      }

      meta.revision =
        Number(data.revision);

      meta.baseline = canonical(local);
    }

    meta.enabled = true;
    conflictFound = false;

    if (persist()) {
      status('Версия данных выбрана.');
    }

  } catch (error) {

    if (active(id,token)) {
      status(
        'Не удалось разрешить конфликт.'
      );
    }

  } finally {
    busy = false;
    controls();
  }
};

window.addEventListener('online',sync);

document.addEventListener(
  'visibilitychange',
  () => {
    if (!document.hidden) sync();
  }
);

setInterval(() => {
  if (!document.hidden) sync();
},30000);

client.auth.onAuthStateChange(
  (event,session) => {
    switchAccount(session);
  }
);

controls();

})();
