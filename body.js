(function () {
'use strict';

const style = document.createElement('style');
style.textContent = `
#liveBody {
  background: radial-gradient(ellipse at center,
    #14291e 0%, #090e0b 70%);
  border: 1px solid #293d30;
  border-radius: 24px;
  padding: 18px;
  margin: 15px 0;
  overflow: hidden;
}
.lb-title {
  color: #b7f34b;
  font-size: 24px;
  font-weight: 900;
  letter-spacing: 1px;
}
.lb-sub {
  color: #91a497;
  font-size: 10px;
  letter-spacing: 2px;
  margin-top: 6px;
}
.lb-model {
  width: 100%;
  max-width: 380px;
  display: block;
  margin: auto;
}
.lb-lungs {
  transform-box: fill-box;
  transform-origin: center;
  animation: lbBreath 4s ease-in-out infinite;
}
.lb-heart {
  transform-box: fill-box;
  transform-origin: center;
  animation: lbHeart .85s infinite;
}
.lb-brain {
  animation: lbBrain 2.5s ease-in-out infinite;
}
.lb-flow {
  stroke-dasharray: 4 15;
  animation: lbFlow 2s linear infinite;
}
.lb-ecg {
  stroke-dasharray: 100 300;
  animation: lbFlow 2s linear infinite;
}
.lb-organ {
  cursor: pointer;
  transition: filter .2s;
}
.lb-organ:hover,
.lb-organ:focus {
  filter: brightness(1.5);
}
.lb-panel {
  background: #151f18;
  border: 1px solid #2c4031;
  border-radius: 16px;
  padding: 15px;
  margin-top: 12px;
}
.lb-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 12px;
}
.lb-buttons button {
  font-size: 13px;
  text-align: left;
}
.lb-buttons button.selected {
  color: #b7f34b;
  outline: 1px solid #b7f34b;
}
.lb-muted {
  color: #91a497;
  font-size: 12px;
  line-height: 1.5;
}
.lb-status {
  color: #b7f34b;
  font-size: 11px;
  letter-spacing: 1px;
}
#liveBody.paused * {
  animation-play-state: paused !important;
}
@keyframes lbBreath {
  0%,100% {transform: scale(.94)}
  50% {transform: scale(1.06)}
}
@keyframes lbHeart {
  0%,45%,100% {transform: scale(1)}
  15% {transform: scale(1.15)}
  30% {transform: scale(1.06)}
}
@keyframes lbBrain {
  0%,100% {opacity:.55}
  50% {opacity:1}
}
@keyframes lbFlow {
  to {stroke-dashoffset:-400}
}
@media (prefers-reduced-motion: reduce) {
  #liveBody * {animation:none !important}
}
`;
document.head.appendChild(style);

const model = `
<svg class="lb-model" viewBox="0 0 300 440"
xmlns="http://www.w3.org/2000/svg"
aria-label="Схематическая модель организма">

<defs>
<linearGradient id="lbSkin" x2="1" y2="1">
<stop stop-color="#557e65" stop-opacity=".3"/>
<stop offset="1" stop-color="#172b21"
stop-opacity=".4"/>
</linearGradient>

<radialGradient id="lbLung">
<stop stop-color="#78d8ba"/>
<stop offset="1" stop-color="#215c4a"/>
</radialGradient>

<radialGradient id="lbHeart">
<stop stop-color="#ff8b87"/>
<stop offset="1" stop-color="#942e38"/>
</radialGradient>

<radialGradient id="lbLiver">
<stop stop-color="#d8a36e"/>
<stop offset="1" stop-color="#754329"/>
</radialGradient>

<filter id="lbGlow">
<feGaussianBlur stdDeviation="3" result="blur"/>
<feMerge>
<feMergeNode in="blur"/>
<feMergeNode in="SourceGraphic"/>
</feMerge>
</filter>

<pattern id="lbGrid" width="20" height="20"
patternUnits="userSpaceOnUse">
<path d="M20 0H0V20" fill="none"
stroke="#263d2c" stroke-width=".5"/>
</pattern>
</defs>

<rect width="300" height="440"
fill="url(#lbGrid)" opacity=".4"/>

<!-- Силуэт человека -->
<path d="
M150 12
C123 12 111 32 114 55
Q115 75 132 85
L131 99
Q96 103 77 119
Q65 137 59 176
L35 267
Q32 280 43 283
Q52 284 57 272
L91 191 L100 166
L105 231
Q94 261 101 287
L113 342 L116 404
Q130 413 140 404
L150 300 L160 404
Q173 413 185 404
L187 342 L199 287
Q206 261 195 231
L200 166 L209 191
L243 272
Q248 284 257 283
Q268 280 265 267
L241 176
Q235 137 223 119
Q204 103 169 99
L168 85
Q185 75 186 55
C189 32 177 12 150 12Z"
fill="url(#lbSkin)"
stroke="#739680" stroke-width="1.3"/>

<!-- Позвоночник -->
<path d="M150 87V286"
stroke="#c2d5bd" stroke-width="5"
opacity=".18"/>

<!-- Сосуды -->
<g fill="none" stroke-width="2"
opacity=".5">
<path stroke="#b94d55"
d="M150 175V90
M150 175V285
M150 130L90 160L48 270
M150 130L210 160L252 270
M150 280L126 340L128 400
M150 280L174 340L172 400"/>
<path stroke="#458bc1"
d="M158 175V90
M158 175V275
M158 140L217 170L257 265
M142 140L83 170L43 265
M142 280L119 340L121 400
M158 280L181 340L179 400"/>
</g>

<!-- Движение крови -->
<g class="lb-flow" fill="none"
stroke="#ff7777" stroke-width="2">
<path d="M150 175V90"/>
<path d="M150 175V285L126 340L128 400"/>
<path d="M150 285L174 340L172 400"/>
<path d="M150 130L90 160L48 270"/>
<path d="M150 130L210 160L252 270"/>
</g>

<!-- Мозг -->
<g class="lb-brain lb-organ"
data-organ="brain" tabindex="0"
role="button" aria-label="Головной мозг">
<path d="M149 29
C137 18 122 32 124 44
C116 57 132 69 148 62Z"
fill="#a9c7a5" stroke="#d7f0cc"/>
<path d="M152 29
C165 18 180 32 178 44
C186 57 170 69 152 62Z"
fill="#a9c7a5" stroke="#d7f0cc"/>
<g fill="none" stroke="#547c5a">
<path d="M137 29Q129 38 139 44
T136 61"/>
<path d="M161 29Q171 38 161 44
T165 61"/>
<path d="M126 45Q138 40 148 49"/>
<path d="M174 45Q162 40 152 49"/>
</g>
<circle cx="137" cy="39" r="2"
fill="#b7f34b" filter="url(#lbGlow)"/>
<circle cx="164" cy="52" r="2"
fill="#b7f34b" filter="url(#lbGlow)"/>
</g>

<!-- Дыхательные пути -->
<path d="M150 98V132
M150 132L125 153
M150 132L175 153"
fill="none" stroke="#9bd1b8"
stroke-width="5" opacity=".8"/>

<!-- Лёгкие -->
<g class="lb-lungs lb-organ"
data-organ="lungs" tabindex="0"
role="button" aria-label="Лёгкие"
fill="url(#lbLung)" stroke="#8bd9bb">
<path d="M140 123
C119 111 99 145 99 174
Q96 205 119 207
Q141 207 141 185Z"/>
<path d="M160 123
C181 111 201 145 201 174
Q204 205 181 207
Q159 207 159 185Z"/>
<g fill="none" stroke="#b2e8ce"
stroke-width="1" opacity=".6">
<path d="M132 139L115 168L110 191
M115 168L131 184"/>
<path d="M168 139L185 168L190 191
M185 168L169 184"/>
</g>
</g>

<!-- Сердце -->
<g class="lb-heart lb-organ"
data-organ="heart" tabindex="0"
role="button" aria-label="Сердце">
<path d="M155 163V147L166 140"
stroke="#d35a60" stroke-width="6"
fill="none"/>
<path d="M150 162
C137 146 124 165 135 183
L159 207
C180 183 184 163 171 157
Q159 152 150 162Z"
fill="url(#lbHeart)"
stroke="#ff9990"
filter="url(#lbGlow)"/>
<path d="M153 167L149 181L158 190"
stroke="#ffd1bf" fill="none"
opacity=".6"/>
</g>

<!-- Печень -->
<g class="lb-organ" data-organ="liver"
tabindex="0" role="button"
aria-label="Печень">
<path d="M107 216
Q132 204 171 219
L163 242
Q125 253 105 239Z"
fill="url(#lbLiver)"
stroke="#d3a275"/>
</g>

<!-- Пищеварительная система -->
<g class="lb-organ" data-organ="digest"
tabindex="0" role="button"
aria-label="Пищеварительная система">
<path d="M172 222
Q190 221 185 242
Q180 256 163 250
Q151 243 166 237Z"
fill="#bc8b82" stroke="#d7aaa0"/>
<path d="M123 256
Q178 244 178 258
Q178 269 126 269
Q116 281 175 282
Q185 295 130 295"
fill="none" stroke="#b99b80"
stroke-width="7" stroke-linecap="round"/>
</g>

<!-- Нервные импульсы -->
<g fill="none" stroke="#b7f34b"
stroke-width="1" opacity=".55"
class="lb-flow">
<path d="M150 65V120L85 150L45 265"/>
<path d="M150 120L215 150L255 265"/>
<path d="M150 120V290L125 395"/>
<path d="M150 290L175 395"/>
</g>

<!-- Подписи -->
<g fill="#b7f34b" font-size="9"
stroke="#b7f34b" stroke-width=".7">
<path d="M180 44H226"/>
<text x="228" y="47" stroke="none">МОЗГ</text>
<path d="M101 167H45"/>
<text x="5" y="170" stroke="none">ЛЁГКИЕ</text>
<path d="M175 185H228"/>
<text x="230" y="188" stroke="none">СЕРДЦЕ</text>
<path d="M108 230H48"/>
<text x="5" y="233" stroke="none">ПЕЧЕНЬ</text>
</g>
</svg>
`;

const organs = {
brain: {
name: 'Головной мозг',
text: 'Мозг участвует в формировании привычек, мотивации и реакции на вознаграждение. Изменение привычек требует времени и практики.'
},
lungs: {
name: 'Лёгкие',
text: 'Лёгкие обеспечивают газообмен между воздухом и кровью.'
},
heart: {
name: 'Сердце',
text: 'Сердце обеспечивает циркуляцию крови и доставку кислорода к тканям.'
},
liver: {
name: 'Печень',
text: 'Печень участвует в обмене веществ и переработке многих соединений.'
},
digest: {
name: 'Пищеварительная система',
text: 'Пищеварительная система обеспечивает переработку пищи и усвоение питательных веществ.'
},
nerves: {
name: 'Нервная система',
text: 'Нервная система регулирует работу организма и участвует в реакции на стресс.'
}
};

const recoveryInfo = {
smoke: {
lungs: 'После отказа от сигарет кашель и одышка со временем могут уменьшаться.',
heart: 'Отказ от курения постепенно снижает риск сердечно-сосудистых заболеваний.',
brain: 'При прекращении употребления никотина возможны временная тяга и раздражительность.',
nerves: 'В период никотиновой отмены возможны изменения сна и настроения.'
},
vape: {
lungs: 'Прекращение использования вейпа исключает дальнейшее воздействие его аэрозоля. Точные сроки восстановления индивидуальны.',
brain: 'Если вейп содержал никотин, возможны симптомы никотиновой отмены.',
heart: 'Отказ от никотина устраняет его дальнейшее стимулирующее воздействие.'
},
nicotine: {
brain: 'После отказа от никотина возможны временные трудности с концентрацией и тяга.',
nerves: 'Раздражительность и изменения сна могут сопровождать никотиновую отмену.'
},
alcohol: {
liver: 'Прекращение употребления алкоголя может способствовать улучшению состояния печени. Степень восстановления зависит от имеющихся повреждений.',
brain: 'При алкогольной зависимости отмена может быть опасной и требует медицинской оценки.',
nerves: 'Судороги, галлюцинации и спутанность сознания требуют экстренной медицинской помощи.'
},
energy: {
brain: 'Снижение потребления кофеина может временно сопровождаться головной болью и усталостью.',
nerves: 'Изменения сна и самочувствия зависят от общего потребления кофеина.'
}
};

let activeOrgan = 'heart';

function updateOrgan(key) {
  if (!organs[key]) return;
  activeOrgan = key;

  const title = document.getElementById('lbOrganName');
  const desc = document.getElementById('lbOrganText');
  const recovery = document.getElementById('lbRecovery');

  if (!title || !desc || !recovery) return;

  title.textContent = organs[key].name;
  desc.textContent = organs[key].text;

  let habit = null;

  if (typeof current === 'function') {
    habit = current();
  }

  recovery.textContent =
    recoveryInfo[habit?.type]?.[key] ||
    'Для выбранной привычки нет универсального срока восстановления этого органа.';

  document.querySelectorAll('#liveBody button[data-organ]')
    .forEach(b => {
      b.classList.toggle(
        'selected',
        b.dataset.organ === key
      );
    });
}

function mountBody() {
  const page = document.getElementById('body');

  if (!page || document.getElementById('liveBody')) {
    return;
  }

  const root = document.createElement('div');
  root.id = 'liveBody';

  root.innerHTML = `
    <div class="lb-title">LIVE BODY</div>
    <div class="lb-sub">RESET / ЖИВАЯ АНАТОМИЯ</div>

    ${model}

    <div class="lb-panel">
      <div class="lb-status">СЕРДЕЧНЫЙ РИТМ</div>

      <svg viewBox="0 0 280 55"
      style="width:100%;height:65px">

      <path d="M0 30H45L53 22L60 30H80
      L90 44L101 4L113 48L123 30H150
      Q162 12 176 30H280"
      fill="none" stroke="#344a35"
      stroke-width="2"/>

      <path class="lb-ecg"
      d="M0 30H45L53 22L60 30H80
      L90 44L101 4L113 48L123 30H150
      Q162 12 176 30H280"
      fill="none" stroke="#b7f34b"
      stroke-width="2"/>
      </svg>

      <div class="lb-muted">
        Демонстрационная анимация.
        Не измерение пульса или дыхания.
      </div>
    </div>

    <div class="lb-buttons">
      <button data-organ="brain">Мозг</button>
      <button data-organ="heart">Сердце</button>
      <button data-organ="lungs">Лёгкие</button>
      <button data-organ="liver">Печень</button>
      <button data-organ="digest">Пищеварение</button>
      <button data-organ="nerves">Нервная система</button>
    </div>

    <div class="lb-panel">
      <div class="lb-status">ТВОЙ ОРГАНИЗМ</div>
      <h3 id="lbOrganName"></h3>
      <p id="lbOrganText"></p>
      <div class="lb-status">ПОСЛЕ ОТКАЗА</div>
      <p id="lbRecovery" class="lb-muted"></p>
    </div>

    <button id="lbPause"
    style="width:100%;margin-top:12px">
      Остановить анимацию
    </button>

    <p class="lb-muted">
      Модель схематическая.
      Цвета органов и анимация не отражают
      фактическое состояние твоего здоровья.
    </p>
  `;

  const target = document.getElementById('recovery');
  if (target) page.insertBefore(root, target);
  else page.appendChild(root);

  root.querySelectorAll('[data-organ]')
    .forEach(el => {
      el.addEventListener('click', () => {
        updateOrgan(el.dataset.organ);
      });

      if (el.tagName.toLowerCase() !== 'button') {
        el.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            updateOrgan(el.dataset.organ);
          }
        });
      }
    });

  document.getElementById('lbPause')
    .addEventListener('click', function () {
      const paused = root.classList.toggle('paused');

      this.textContent = paused
        ? 'Запустить анимацию'
        : 'Остановить анимацию';
    });

  updateOrgan(activeOrgan);

  if (target) {
    new MutationObserver(() => {
      updateOrgan(activeOrgan);
    }).observe(target, {
      childList: true
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener(
    'DOMContentLoaded', mountBody
  );
} else {
  mountBody();
}

})();

