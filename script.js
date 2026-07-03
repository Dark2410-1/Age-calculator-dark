(function () {
  'use strict';

  const WEEKDAYS_UZ = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
  const ZODIAC = [
    { name: 'Uloq (Kozerog)', icon: '♑', from: [12, 22], to: [1, 19] },
    { name: 'Dalv (Aqvarius)', icon: '♒', from: [1, 20], to: [2, 18] },
    { name: 'Baliqlar (Pisces)', icon: '♓', from: [2, 19], to: [3, 20] },
    { name: 'Qo\u2018y (Aries)', icon: '♈', from: [3, 21], to: [4, 19] },
    { name: 'Ho\u2018kiz (Taurus)', icon: '♉', from: [4, 20], to: [5, 20] },
    { name: 'Egizaklar (Gemini)', icon: '♊', from: [5, 21], to: [6, 20] },
    { name: 'Saraton (Cancer)', icon: '♋', from: [6, 21], to: [7, 22] },
    { name: 'Sher (Leo)', icon: '♌', from: [7, 23], to: [8, 22] },
    { name: 'Sunbula (Virgo)', icon: '♍', from: [8, 23], to: [9, 22] },
    { name: 'Tarozi (Libra)', icon: '♎', from: [9, 23], to: [10, 22] },
    { name: 'Chayon (Scorpio)', icon: '♏', from: [10, 23], to: [11, 21] },
    { name: 'Qavs (Sagittarius)', icon: '♐', from: [11, 22], to: [12, 21] },
  ];

  const AVG_LIFESPAN_YEARS = 73;
  const DAY_MS = 86400000;
  const DIAL_CIRCUMFERENCE = 2 * Math.PI * 96;

  const el = {
    form: document.getElementById('ageForm'),
    birthDate: document.getElementById('birthDate'),
    compareDate: document.getElementById('compareDate'),
    errorMsg: document.getElementById('errorMsg'),
    dialProgress: document.getElementById('dialProgress'),
    dialTicks: document.getElementById('dialTicks'),
    dialYears: document.getElementById('dialYears'),
    dialCaption: document.getElementById('dialCaption'),
    bdYears: document.getElementById('bdYears'),
    bdMonths: document.getElementById('bdMonths'),
    bdDays: document.getElementById('bdDays'),
    statTotalDays: document.getElementById('statTotalDays'),
    statTotalHours: document.getElementById('statTotalHours'),
    statTotalMinutes: document.getElementById('statTotalMinutes'),
    statNextBday: document.getElementById('statNextBday'),
    statWeekday: document.getElementById('statWeekday'),
    statZodiac: document.getElementById('statZodiac'),
    statsSection: document.getElementById('statsSection'),
    lifePercent: document.getElementById('lifePercent'),
    lifeBarFill: document.getElementById('lifeBarFill'),
    lifeNote: document.getElementById('lifeNote'),
  };

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function daysInMonth(year, monthIndex0) {
    return new Date(year, monthIndex0 + 1, 0).getDate();
  }

  function calendarDiff(birth, compare) {
    let y = compare.getFullYear() - birth.getFullYear();
    let m = compare.getMonth() - birth.getMonth();
    let d = compare.getDate() - birth.getDate();

    if (d < 0) {
      m -= 1;
      const prevMonthIndex = (compare.getMonth() - 1 + 12) % 12;
      const prevMonthYear = compare.getMonth() === 0 ? compare.getFullYear() - 1 : compare.getFullYear();
      d += daysInMonth(prevMonthYear, prevMonthIndex);
    }
    if (m < 0) {
      y -= 1;
      m += 12;
    }
    return { years: y, months: m, days: d };
  }

  function getZodiac(monthIndex0, day) {
    const month = monthIndex0 + 1;
    for (const z of ZODIAC) {
      const [fm, fd] = z.from;
      const [tm, td] = z.to;
      if (fm > tm) {
        if ((month === fm && day >= fd) || (month === tm && day <= td)) return z;
      } else {
        if ((month === fm && day >= fd) || (month === tm && day <= td) || (month > fm && month < tm)) return z;
      }
    }
    return ZODIAC[0];
  }

  function nextBirthdayInfo(birth, compare) {
    const y = compare.getFullYear();
    let next = new Date(y, birth.getMonth(), birth.getDate());
    if (next.getTime() < stripTime(compare).getTime()) {
      next = new Date(y + 1, birth.getMonth(), birth.getDate());
    }
    let last = new Date(next.getFullYear() - 1, birth.getMonth(), birth.getDate());
    if (stripTime(compare).getTime() === next.getTime()) {
      last = new Date(next.getFullYear() - 1, birth.getMonth(), birth.getDate());
    }
    return { next, last };
  }

  function stripTime(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function animateNumber(elNode, target, opts) {
    const duration = (opts && opts.duration) || 900;
    const start = 0;
    const startTime = performance.now();
    const decimals = (opts && opts.decimals) || 0;
    const suffix = (opts && opts.suffix) || '';

    function frame(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = start + (target - start) * eased;
      elNode.textContent = decimals > 0
        ? value.toFixed(decimals) + suffix
        : Math.round(value).toLocaleString('en-US') + suffix;
      if (progress < 1) requestAnimationFrame(frame);
      else {
        elNode.textContent = decimals > 0
          ? target.toFixed(decimals) + suffix
          : Math.round(target).toLocaleString('en-US') + suffix;
      }
    }
    requestAnimationFrame(frame);
  }

  function buildTicks() {
    const svgNS = 'http://www.w3.org/2000/svg';
    const cx = 110, cy = 110, rOuter = 96, tickLen = 6;
    for (let i = 0; i < 60; i++) {
      if (i % 5 !== 0) continue;
      const angle = (i / 60) * 2 * Math.PI;
      const x1 = cx + (rOuter + 8) * Math.cos(angle);
      const y1 = cy + (rOuter + 8) * Math.sin(angle);
      const x2 = cx + (rOuter + 8 - tickLen) * Math.cos(angle);
      const y2 = cy + (rOuter + 8 - tickLen) * Math.sin(angle);
      const line = document.createElementNS(svgNS, 'line');
      line.setAttribute('x1', x1.toFixed(2));
      line.setAttribute('y1', y1.toFixed(2));
      line.setAttribute('x2', x2.toFixed(2));
      line.setAttribute('y2', y2.toFixed(2));
      el.dialTicks.appendChild(line);
    }
  }

  function showError(msg) {
    el.errorMsg.textContent = msg;
  }

  function clearError() {
    el.errorMsg.textContent = '';
  }

  function calculate(e) {
    if (e) e.preventDefault();
    clearError();

    const birthVal = el.birthDate.value;
    const compareVal = el.compareDate.value;

    if (!birthVal) {
      showError('Iltimos, tug\u2018ilgan sanani kiriting.');
      return;
    }

    const birth = stripTime(new Date(birthVal + 'T00:00:00'));
    const compare = compareVal ? stripTime(new Date(compareVal + 'T00:00:00')) : stripTime(new Date());

    if (isNaN(birth.getTime())) {
      showError('Tug\u2018ilgan sana noto\u2018g\u2018ri kiritildi.');
      return;
    }
    if (birth.getTime() > compare.getTime()) {
      showError('Tug\u2018ilgan sana hisoblash sanasidan keyin bo\u2018lishi mumkin emas.');
      return;
    }
    const minYear = 1900;
    if (birth.getFullYear() < minYear) {
      showError(`Iltimos, ${minYear}-yildan keyingi sanani kiriting.`);
      return;
    }

    const { years, months, days } = calendarDiff(birth, compare);
    const totalMs = compare.getTime() - birth.getTime();
    const totalDays = Math.floor(totalMs / DAY_MS);
    const totalHours = totalDays * 24;
    const totalMinutes = totalHours * 60;

    const { next, last } = nextBirthdayInfo(birth, compare);
    const periodDays = Math.round((next.getTime() - last.getTime()) / DAY_MS);
    const elapsedInPeriod = Math.round((compare.getTime() - last.getTime()) / DAY_MS);
    const daysToNext = Math.round((next.getTime() - compare.getTime()) / DAY_MS);
    const progressRatio = periodDays > 0 ? Math.min(Math.max(elapsedInPeriod / periodDays, 0), 1) : 0;

    const weekday = WEEKDAYS_UZ[birth.getDay()];
    const zodiac = getZodiac(birth.getMonth(), birth.getDate());

    const lifeTotalDays = AVG_LIFESPAN_YEARS * 365.25;
    const lifePercent = Math.min((totalDays / lifeTotalDays) * 100, 100);

    renderResults({
      years, months, days,
      totalDays, totalHours, totalMinutes,
      daysToNext, progressRatio,
      weekday, zodiac, lifePercent,
    });
  }

  function renderResults(r) {
    animateNumber(el.dialYears, r.years, { duration: 800 });
    animateNumber(el.bdYears, r.years, { duration: 700 });
    animateNumber(el.bdMonths, r.months, { duration: 700 });
    animateNumber(el.bdDays, r.days, { duration: 700 });

    el.dialCaption.textContent = r.daysToNext === 0
      ? 'Bugun tug\u2018ilgan kuningiz! \u{1F389}'
      : `keyingi tug\u2018ilgan kuningizgacha ${r.daysToNext.toLocaleString('en-US')} kun`;

    const offset = DIAL_CIRCUMFERENCE * (1 - r.progressRatio);
    requestAnimationFrame(() => {
      el.dialProgress.style.strokeDashoffset = offset.toFixed(2);
    });

    animateNumber(el.statTotalDays, r.totalDays, { duration: 1100 });
    animateNumber(el.statTotalHours, r.totalHours, { duration: 1200 });
    animateNumber(el.statTotalMinutes, r.totalMinutes, { duration: 1300 });
    el.statNextBday.textContent = r.daysToNext.toLocaleString('en-US');
    el.statWeekday.textContent = r.weekday;
    el.statZodiac.textContent = `${r.zodiac.icon} ${r.zodiac.name}`;

    animateNumber(el.lifePercent, r.lifePercent, { duration: 1100, decimals: 1, suffix: '%' });
    requestAnimationFrame(() => {
      el.lifeBarFill.style.width = `${Math.max(r.lifePercent, 1.5)}%`;
    });
    el.lifeNote.textContent = r.lifePercent < 100
      ? `Statistik o\u2018rtacha umr davomiyligining ${r.lifePercent.toFixed(1)}% qismini bosib o\u2018tdingiz.`
      : 'Bu shunchaki statistik o\u2018rtacha ko\u2018rsatkich \u2014 har bir inson hayoti o\u2018ziga xos.';

    el.statsSection.classList.add('visible');
  }

  function init() {
    buildTicks();
    el.birthDate.max = todayStr();
    el.form.addEventListener('submit', calculate);
    el.birthDate.addEventListener('input', clearError);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
