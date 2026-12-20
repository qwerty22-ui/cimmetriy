// ===== Симметрия в музыке — презентация =====

// ---------- навигация ----------
const слайды = [...document.querySelectorAll('.слайд')];
const полоса = document.getElementById('полоса');
const счётчикСлайдов = document.getElementById('счётчик-слайдов');
let текущий = 0;

function показать(номер) {
  if (номер < 0 || номер >= слайды.length) return;
  слайды[текущий].classList.remove('активен');
  текущий = номер;
  слайды[текущий].classList.add('активен');
  слайды[текущий].scrollTop = 0;
  полоса.style.width = ((текущий + 1) / слайды.length * 100) + '%';
  счётчикСлайдов.textContent = (текущий + 1) + ' / ' + слайды.length;
}

function перейти(id) {
  const индекс = слайды.findIndex(с => с.id === id);
  if (индекс >= 0) показать(индекс);
}

// все кнопки с data-переход
document.querySelectorAll('[data-переход]').forEach(к => {
  к.addEventListener('click', () => { закрытьОглавление(); перейти(к.dataset.переход); });
  к.addEventListener('keydown', е => {
    if (е.key === 'Enter' || е.key === ' ') { е.preventDefault(); закрытьОглавление(); перейти(к.dataset.переход); }
  });
});

document.getElementById('вперёд').onclick = () => показать(текущий + 1);
document.getElementById('назад').onclick = () => показать(текущий - 1);

document.addEventListener('keydown', е => {
  if (е.target.tagName === 'INPUT' || е.target.tagName === 'TEXTAREA') return;
  if (е.key === 'ArrowRight' || е.key === ' ' || е.key === 'PageDown') { е.preventDefault(); показать(текущий + 1); }
  if (е.key === 'ArrowLeft' || е.key === 'PageUp') { е.preventDefault(); показать(текущий - 1); }
  if (е.key === 'Escape') закрытьОглавление();
});

// ---------- оглавление ----------
const оглавление = document.getElementById('оглавление');
function закрытьОглавление() { оглавление.hidden = true; }
document.getElementById('кнопка-оглавления').onclick = () => { оглавление.hidden = !оглавление.hidden; };
document.getElementById('закрыть-оглавление').onclick = закрытьОглавление;

// ---------- звук ----------
let звукВкл = true;
document.getElementById('кнопка-звука').onclick = function () {
  звукВкл = !звукВкл;
  this.textContent = звукВкл ? '🔊' : '🔇';
};

// простые ноты через Web Audio
let аудио = null;
function нота(ступень, длительность) {
  if (!звукВкл) return;
  try {
    if (!аудио) аудио = new (window.AudioContext || window.webkitAudioContext)();
    if (аудио.state === 'suspended') аудио.resume();
    const осц = аудио.createOscillator();
    const усил = аудио.createGain();
    осц.type = 'triangle';
    осц.frequency.value = 261.63 * Math.pow(2, (ступень - 1) / 12);
    усил.gain.setValueAtTime(0.001, аудио.currentTime);
    усил.gain.exponentialRampToValueAtTime(0.25, аудио.currentTime + 0.02);
    усил.gain.exponentialRampToValueAtTime(0.001, аудио.currentTime + (длительность || 0.4));
    осц.connect(усил).connect(аудио.destination);
    осц.start();
    осц.stop(аудио.currentTime + (длительность || 0.4) + 0.05);
  } catch (е) { /* без звука тоже живём */ }
}
function мелодия(ступени, темп) {
  ступени.forEach((с, и) => setTimeout(() => нота(с, 0.45), и * (темп || 380)));
}
function победа() { мелодия([1, 3, 5, 8], 180); }

// ---------- пианино ----------
document.querySelectorAll('.клавиша').forEach(к => {
  const ступень = Number(к.dataset.нота);
  const жать = () => {
    к.classList.add('нажата');
    нота(ступень, 0.5);
    setTimeout(() => к.classList.remove('нажата'), 220);
  };
  к.addEventListener('click', жать);
});

// ---------- демонстрация 1: мелодия и ракоход ----------
const демоКнопка1 = document.getElementById('запустить-демо');
if (демоКнопка1) демоКнопка1.addEventListener('click', () => {
  const верх = [...document.querySelectorAll('#столбики-1 span')];
  const низ = [...document.querySelectorAll('#столбики-2 span')];
  верх.forEach((с, и) => setTimeout(() => { с.classList.add('живой'); нота([1, 3, 5, 3][и], 0.4); }, и * 400));
  setTimeout(() => {
    низ.forEach((с, и) => setTimeout(() => { с.classList.add('живой'); нота([3, 5, 3, 1][и], 0.4); }, и * 400));
    setTimeout(() => { верх.forEach(с => с.classList.remove('живой')); низ.forEach(с => с.classList.remove('живой')); }, 2400);
  }, верх.length * 400 + 600);
});

// ---------- демонстрация 2: перевернуть мелодию ----------
const демоКнопка2 = document.getElementById('перевернуть-цепочку');
if (демоКнопка2) демоКнопка2.addEventListener('click', () => {
  const цепочка = document.getElementById('цепочка-1');
  const перевёрнута = цепочка.classList.toggle('перевёрнута');
  // переставляем числа визуально
  const числа = [...цепочка.querySelectorAll('span')].map(s => s.textContent);
  числа.reverse();
  const спаны = [...цепочка.querySelectorAll('span')];
  числа.forEach((ч, и) => setTimeout(() => { спаны[и].textContent = ч; спаны[и].classList.add('живой'); нота(Number(ч), 0.4); }, и * 400));
  setTimeout(() => спаны.forEach(s => s.classList.remove('живой')), числа.length * 400 + 600);
  демоКнопка2.textContent = перевёрнута ? 'Показать оригинал' : 'Перевернуть';
});

// ---------- демонстрация 3: горка и обращение ----------
const демоКнопка3 = document.getElementById('отразить-цепочку');
if (демоКнопка3) демоКнопка3.addEventListener('click', () => {
  const цепочка = document.getElementById('цепочка-2');
  const спаны = [...цепочка.querySelectorAll('span')];
  const перевёрнута = цепочка.classList.toggle('перевёрнута');
  спаны.forEach((с, и) => setTimeout(() => {
    с.style.transform = перевёрнута ? 'rotate(180deg) translateY(6px)' : '';
    с.classList.add('живой');
    нота(перевёрнута ? [3, 2, 1][и] || 1 : [1, 2, 3][и] || 3, 0.4);
  }, и * 450));
  setTimeout(() => спаны.forEach(s => s.classList.remove('живой')), 2200);
  демоКнопка3.textContent = перевёрнута ? 'Показать горку' : 'Показать обращение';
});

// ---------- задания из книг ----------
let решёноЗаданий = 0;
const счётчикЗаданий = document.getElementById('счётчик-заданий');

document.querySelectorAll('.задание').forEach(задание => {
  const кнопки = [...задание.querySelectorAll('button')];
  const верный = Number(задание.dataset.correct);
  const книжное = задание.dataset.книжное;
  const подсказка = задание.querySelector('.подсказка');
  кнопки.forEach((к, и) => {
    к.addEventListener('click', () => {
      if (задание.classList.contains('решено')) return;
      if (и === верный) {
        к.classList.add('верно');
        задание.classList.add('решено');
        кнопки.forEach(b => b.disabled = true);
        победа();
        задание.parentElement.classList.add('сияние');
        setTimeout(() => задание.parentElement.classList.remove('сияние'), 1700);
        if (!книжное) {
          решёноЗаданий++;
          счётчикЗаданий.textContent = 'Решено заданий: ' + решёноЗаданий + ' из 7';
        }
      } else {
        к.classList.add('неверно');
        к.disabled = true;
        if (подсказка) подсказка.classList.add('показана');
        нота(5, 0.3);
        setTimeout(() => нота(3, 0.4), 220);
      }
    });
  });
});

// ---------- тест ----------
let отвечено = 0, верныхОтветов = 0;
const итог = document.getElementById('итог-теста');
const кольцо = document.getElementById('кольцо-заливка');
const кольцоЧисло = document.getElementById('кольцо-число');
const текстИтога = document.getElementById('текст-итога');

document.querySelectorAll('.вопрос-теста').forEach(вопрос => {
  const кнопки = [...вопрос.querySelectorAll('button')];
  const объяснение = вопрос.querySelector('.объяснение');
  кнопки.forEach(к => {
    к.addEventListener('click', () => {
      if (вопрос.dataset.отвечено) return;
      вопрос.dataset.отвечено = '1';
      кнопки.forEach(b => b.disabled = true);
      const верно = к.dataset.верно === '1';
      к.classList.add(верно ? 'верно' : 'неверно');
      if (!верно) {
        const правильная = кнопки.find(b => b.dataset.верно === '1');
        if (правильная) правильная.classList.add('верно');
      }
      if (объяснение) объяснение.classList.add('показана');
      if (верно) { верныхОтветов++; победа(); } else { нота(5, 0.3); setTimeout(() => нота(3, 0.4), 220); }
      отвечено++;
      if (отвечено === 7) setTimeout(показатьИтог, 700);
    });
  });
});

function показатьИтог() {
  итог.hidden = false;
  кольцоЧисло.textContent = верныхОтветов + '/7';
  const длина = 2 * Math.PI * 52;
  кольцо.style.strokeDasharray = длина;
  кольцо.style.strokeDashoffset = длина * (1 - верныхОтветов / 7);
  if (верныхОтветов === 7) {
    текстИтога.textContent = 'Блестяще! Все семь ответов верны — ты настоящий хранитель музыкальных зеркал.';
    победа();
    конфетти();
  } else if (верныхОтветов >= 5) {
    текстИтога.textContent = 'Отличный результат! ' + верныхОтветов + ' из 7 — почти без промаха.';
    конфетти();
  } else if (верныхОтветов >= 3) {
    текстИтога.textContent = 'Хорошо! ' + верныхОтветов + ' из 7. Полистай книги снова — и станет лучше.';
  } else {
    текстИтога.textContent = верныхОтветов + ' из 7. Не страшно: пройди заново — зеркала подскажут.';
  }
  итог.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

document.getElementById('перезапуск').onclick = () => {
  отвечено = 0; верныхОтветов = 0; решёноЗаданий = 0;
  итог.hidden = true;
  кольцо.style.strokeDashoffset = 327;
  кольцоЧисло.textContent = '0/7';
  счётчикЗаданий.textContent = 'Решено заданий: 0 из 7';
  document.querySelectorAll('.вопрос-теста').forEach(в => {
    delete в.dataset.отвечено;
    в.querySelectorAll('button').forEach(b => { b.disabled = false; b.classList.remove('верно', 'неверно'); });
    const об = в.querySelector('.объяснение');
    if (об) об.classList.remove('показана');
  });
};

// ---------- зеркальная строка ----------
const зеркальнаяСтрока = document.getElementById('зеркальная-строка');
зеркальнаяСтрока.addEventListener('click', () => {
  зеркальнаяСтрока.classList.toggle('отражено');
  мелодия([1, 3, 5, 3, 1], 260);
});

// ---------- конфетти ----------
function конфетти() {
  const цвета = ['#c9a24b', '#e8cf9a', '#7d3038', '#2f5d50', '#2e4057', '#5d3a5e'];
  for (let и = 0; и < 50; и++) {
    const кусок = document.createElement('div');
    кусок.className = 'конфетти';
    кусок.style.left = Math.random() * 100 + 'vw';
    кусок.style.background = цвета[Math.floor(Math.random() * цвета.length)];
    кусок.style.animationDelay = Math.random() * 0.8 + 's';
    кусок.style.animationDuration = 2 + Math.random() * 1.5 + 's';
    document.body.appendChild(кусок);
    setTimeout(() => кусок.remove(), 4000);
  }
}

// старт
показать(0);
