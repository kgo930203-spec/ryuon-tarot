/* ============================================================
   2027 정미년 신년운세 — 화면 로직
   ============================================================ */
(function () {
  'use strict';

  var ENGINE = window.SajuEngine;
  if (!ENGINE) {
    document.body.innerHTML = '<p style="padding:40px;font-family:sans-serif">사주 엔진을 불러오지 못했습니다. calendar-data.js 와 saju-engine.js 파일을 확인해 주세요.</p>';
    return;
  }

  var IN = ENGINE._internal;
  var STEMS = IN.STEMS, BRANCHES = IN.BRANCHES, HOURS = IN.HOURS;
  var EL_COLOR = IN.EL_COLOR, EL_HANJA = IN.EL_HANJA, ELEMENTS = IN.ELEMENTS;

  var PRICE = 3900;
  var ORDER_NAME = '2027 정미년 상세 재물운 리포트';
  var PAYMENT = window.SajuPayment;
  var STORE_KEY = 'saju2027.state.v1';

  var state = {
    screen: 'landing',
    gender: 'female',
    calendar: 'solar',
    hour: null,
    paid: false,
    result: null
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // 오행 이름 뒤에 붙는 조사 (목·토·금은 받침 있음)
  function elJosa(el, pair) {
    var parts = pair.split('/');
    return (el === '목' || el === '토' || el === '금') ? parts[0] : parts[1];
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* ---------------- 사업자 정보 푸터 ---------------- */

  // 랜딩에 있는 사업자 정보 푸터(#businessFooter)를 결과·리포트 화면용으로 복제합니다.
  // 사업자 정보 문자열은 index.html 한 곳에만 두고 여기서는 복제만 합니다.
  function businessFooter() {
    var base = $('#businessFooter');
    if (!base) { return ''; }
    var node = base.cloneNode(true);
    node.removeAttribute('id');
    node.className = 'site-foot site-foot--paper';
    return node.outerHTML;
  }

  /* ---------------- 화면 전환 ---------------- */

  function go(screen) {
    state.screen = screen;
    $$('.screen').forEach(function (s) { s.classList.remove('is-active'); });
    var el = $('#screen-' + screen);
    if (!el) { return; }
    el.classList.add('is-active');
    window.scrollTo(0, 0);
    $('#resultDock').classList.toggle('is-visible', screen === 'result' && !state.paid);
  }

  /* ---------------- 입력 UI 준비 ---------------- */

  function fillSelects() {
    var monthSel = $('#monthInput');
    monthSel.innerHTML = '';
    for (var m = 1; m <= 12; m++) {
      var o = document.createElement('option');
      o.value = String(m);
      o.textContent = String(m);
      monthSel.appendChild(o);
    }
    monthSel.value = '2';
    rebuildDays(3);
  }

  function currentYearValue() {
    var v = parseInt($('#yearInput').value, 10);
    return isNaN(v) ? 1993 : v;
  }

  function rebuildDays(preferred) {
    var daySel = $('#dayInput');
    var m = parseInt($('#monthInput').value, 10) || 1;
    var y = currentYearValue();
    var max = 30;
    if (state.calendar === 'lunar') {
      max = 30;
      var leap = IN.lunarLeapMonth && y >= 1930 && y <= 2050 ? IN.lunarLeapMonth(y) : 0;
      var leapWrap = $('#leapWrap');
      var leapInput = $('#leapInput');
      if (leap > 0) {
        leapWrap.hidden = false;
        leapInput.parentNode.querySelector('span').textContent = '윤달입니다 (윤' + leap + '월)';
      } else {
        leapWrap.hidden = true;
        leapInput.checked = false;
      }
    } else {
      max = new Date(Date.UTC(y, m, 0)).getUTCDate();
      $('#leapWrap').hidden = true;
      $('#leapInput').checked = false;
    }
    var prev = preferred || (daySel.value ? parseInt(daySel.value, 10) : 3);
    daySel.innerHTML = '';
    for (var d = 1; d <= max; d++) {
      var o = document.createElement('option');
      o.value = String(d);
      o.textContent = String(d);
      daySel.appendChild(o);
    }
    daySel.value = String(Math.min(prev, max));
  }

  function buildHourGrid() {
    var grid = $('#hourGrid');
    grid.innerHTML = HOURS.map(function (h) {
      return '<button type="button" class="hour-btn" role="radio" aria-checked="false" data-hour="' + h.idx + '">' +
        '<b>' + h.name + '</b><span>' + h.time + '</span></button>';
    }).join('') +
      '<button type="button" class="hour-btn hour-btn--unknown is-selected" role="radio" aria-checked="true" data-hour="none">' +
      '<b>모름</b><span>시주를 빼고 3주로 봅니다</span></button>';
  }

  function selectHour(val) {
    state.hour = (val === 'none' || val === null) ? null : parseInt(val, 10);
    $$('#hourGrid .hour-btn').forEach(function (b) {
      var on = (b.dataset.hour === 'none' && state.hour === null) ||
        (b.dataset.hour !== 'none' && parseInt(b.dataset.hour, 10) === state.hour);
      b.classList.toggle('is-selected', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  }

  /* ---------------- 결과 계산 ---------------- */

  function readInput() {
    return {
      name: $('#nameInput').value.trim(),
      gender: state.gender,
      calendar: state.calendar,
      y: parseInt($('#yearInput').value, 10),
      m: parseInt($('#monthInput').value, 10),
      d: parseInt($('#dayInput').value, 10),
      leap: $('#leapInput').checked,
      hour: state.hour
    };
  }

  function showError(msg) {
    var el = $('#formError');
    el.textContent = msg;
    el.hidden = !msg;
  }

  function analyze() {
    showError('');
    var input = readInput();
    if (!input.y) { showError('태어난 연도를 입력해 주세요.'); return; }
    if (input.y < 1930 || input.y > 2026) { showError('1930년 ~ 2026년 출생까지 볼 수 있어요.'); return; }

    var result = ENGINE.compute(input);
    if (!result.ok) { showError(result.error); return; }

    state.result = result;
    state.paid = false;
    saveState();

    var lines = ['만세력과 대조하고 있어요', '사주 네 기둥을 세우고 있어요', '오행의 무게를 재고 있어요', '정미년 세운을 얹고 있어요'];
    var i = 0;
    $('#loadingText').textContent = lines[0];
    go('loading');
    var timer = setInterval(function () {
      i = Math.min(i + 1, lines.length - 1);
      $('#loadingText').textContent = lines[i];
    }, 420);

    setTimeout(function () {
      clearInterval(timer);
      renderResult();
      go('result');
    }, 1500);
  }

  /* ---------------- 무료 결과 ---------------- */

  function pillarCell(label, p, isDay) {
    if (!p) {
      return '<div class="pillar pillar--empty">' +
        '<div class="pillar__label">' + label + '</div>' +
        '<span class="pillar__han">⋯</span>' +
        '<span class="pillar__ko">모름</span></div>';
    }
    var sEl = STEMS[p.stem].el, bEl = BRANCHES[p.branch].el;
    return '<div class="pillar' + (isDay ? ' pillar--day' : '') + '">' +
      '<div class="pillar__label">' + label + '</div>' +
      '<div class="char">' +
        '<span class="pillar__han" style="color:' + EL_COLOR[sEl] + '">' + STEMS[p.stem].han + '</span>' +
        '<span class="pillar__ko">' + STEMS[p.stem].ko + '·' + sEl + '</span>' +
      '</div>' +
      '<div class="char">' +
        '<span class="pillar__han" style="color:' + EL_COLOR[bEl] + '">' + BRANCHES[p.branch].han + '</span>' +
        '<span class="pillar__ko">' + BRANCHES[p.branch].ko + '·' + BRANCHES[p.branch].animal + '</span>' +
      '</div>' +
      '</div>';
  }

  function renderResult() {
    var r = state.result;
    if (!r) { return; }
    var rep = r.report;
    var name = r.input.name ? r.input.name : '고객님';
    var p = r.pillars;
    var months = r.months;

    var hourLabel = r.input.hour === null ? '시간 모름' : HOURS[r.input.hour].name;
    var solarLine = '양력 ' + r.solar.y + '.' + r.solar.m + '.' + r.solar.d;
    var lunarLine = r.lunar ? '음력 ' + r.lunar.y + '.' + r.lunar.m + '.' + r.lunar.d +
      (r.lunar.leap ? ' (윤달)' : '') : '';
    var inputLine = r.input.calendar === 'lunar' ? lunarLine + ' · ' + solarLine : solarLine + ' · ' + lunarLine;

    var half = months.slice(0, 6);
    var halfAvg = Math.round(half.reduce(function (a, m) { return a + m.score; }, 0) / half.length);
    var secondHalf = months.slice(6);
    var secondAvg = Math.round(secondHalf.reduce(function (a, m) { return a + m.score; }, 0) / secondHalf.length);
    var best = rep.bestMonths[0];

    var elRows = ELEMENTS.map(function (el) {
      var pct = r.elements.pct[el];
      return '<div class="el-row">' +
        '<div class="el-row__name" style="color:' + EL_COLOR[el] + '">' + el + '<i>' + EL_HANJA[el] + '</i></div>' +
        '<div class="el-track"><i data-w="' + Math.max(pct, 1.5) + '" style="background:' + EL_COLOR[el] + '"></i></div>' +
        '<div class="el-row__pct">' + pct + '%</div>' +
        '</div>';
    }).join('');

    var weakest = ELEMENTS.slice().sort(function (a, b) { return r.elements.pct[a] - r.elements.pct[b]; });
    var strongest = ELEMENTS.slice().sort(function (a, b) { return r.elements.pct[b] - r.elements.pct[a]; });

    var chart = months.map(function (m, i) {
      var band = m.band === 'low' ? ' mc--low' : (m.band === 'watch' ? ' mc--watch' : '');
      var locked = i >= 6;
      return '<div class="mc' + (locked ? ' is-locked' : '') + band + '" title="' +
        (locked ? '잠김' : esc(m.fullLabel + ' ' + m.ganjiKo)) + '">' +
        '<i data-h="' + Math.max(m.score - 20, 8) + '"></i></div>';
    }).join('');

    var axis = months.map(function (m, i) {
      var label = m.year === 2028 ? '1' : String(m.from.getUTCMonth() + 1);
      return '<span class="' + (i >= 6 ? 'is-locked' : '') + '">' + label + '</span>';
    }).join('');

    var html =
      '<div class="hero">' +
        '<div class="hero__top">' +
          '<span class="hero__year">2027 丁未年</span>' +
          '<span class="hero__name">' + esc(name) + ' 님</span>' +
        '</div>' +
        '<h1 class="hero__headline">' + esc(rep.seun.headline) + '</h1>' +
        '<p class="hero__summary">' + esc(rep.seun.summary) + '</p>' +
        '<div class="keywords">' + rep.seun.keywords.map(function (k) { return '<span>' + esc(k) + '</span>'; }).join('') + '</div>' +
        '<div class="hero__foot">' +
          '<div class="hero__score"><b>' + rep.seun.score + '</b><span>재물 지수</span></div>' +
          '<div class="hero__meter"><i data-w="' + rep.seun.score + '"></i></div>' +
        '</div>' +
      '</div>' +

      '<section class="section">' +
        '<div class="section__head"><h2 class="section__title">내 사주 팔자</h2>' +
          '<span class="section__note">' + esc(inputLine) + ' · ' + hourLabel + '</span></div>' +
        '<div class="panel">' +
          '<div class="pillars">' +
            pillarCell('시주', p.hour, false) +
            pillarCell('일주', p.day, true) +
            pillarCell('월주', p.month, false) +
            pillarCell('년주', p.year, false) +
          '</div>' +
          '<div class="pillar-legend">' +
            '<span>일간 <b>' + r.dayMaster.ko + r.dayMaster.el + '(' + r.dayMaster.han + EL_HANJA[r.dayMaster.el] + ')</b></span>' +
            '<span>신강·신약 <b>' + r.strength.label + '</b></span>' +
            '<span>용신 <b>' + r.yongsin.el + '(' + r.yongsin.hanja + ')</b></span>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="section">' +
        '<div class="section__head"><h2 class="section__title">오행 밸런스</h2>' +
          '<span class="section__note">목·화·토·금·수</span></div>' +
        '<div class="panel">' + elRows +
          '<p class="el-summary">' +
            '<b>' + strongest[0] + '(' + EL_HANJA[strongest[0]] + ')</b>' + elJosa(strongest[0], '이/가') + ' ' +
            r.elements.pct[strongest[0]] + '%로 가장 많고, ' +
            '<b>' + weakest[0] + '(' + EL_HANJA[weakest[0]] + ')</b>' + elJosa(weakest[0], '이/가') + ' ' +
            r.elements.pct[weakest[0]] + '%로 가장 얇습니다. ' +
            '2027년에는 ' + r.yongsin.el + '(' + EL_HANJA[r.yongsin.el] + ')을 채우는 쪽이 흐름을 엽니다.' +
          '</p>' +
        '</div>' +
      '</section>' +

      '<section class="section">' +
        '<div class="section__head"><h2 class="section__title">나의 일간</h2>' +
          '<span class="section__note">' + r.dayMaster.yy + '의 기운</span></div>' +
        '<div class="panel"><div class="dm">' +
          '<div class="dm__seal" style="color:' + EL_COLOR[r.dayMaster.el] + '">' + r.dayMaster.han + '</div>' +
          '<div class="dm__body">' +
            '<h3>' + r.dayMaster.ko + r.dayMaster.el + ' <span>· ' + r.dayMaster.title + '</span></h3>' +
            '<p>' + esc(r.dayMaster.text) + '</p>' +
          '</div>' +
        '</div></div>' +
      '</section>' +

      '<section class="section">' +
        '<div class="section__head"><h2 class="section__title">2027 재물운 요약</h2>' +
          '<span class="section__note">정미년 세운</span></div>' +
        '<div class="panel">' +
          '<p class="prose">' + esc(rep.overview[1]) + '</p>' +
          '<div class="quote">' + esc(rep.seun.advice) + '</div>' +
        '</div>' +
      '</section>' +

      '<section class="section">' +
        '<div class="section__head"><h2 class="section__title">월별 돈의 흐름</h2>' +
          '<span class="section__note">2027.2 ~ 2028.1</span></div>' +
        '<div class="panel">' +
          '<div class="month-chart">' + chart + '</div>' +
          '<div class="month-axis">' + axis + '</div>' +
          '<div class="half-notes">' +
            '<div class="half-note"><b>상반기</b><p>' + esc(halfNoteText(half, halfAvg)) + '</p></div>' +
            '<div class="half-note"><b>하반기</b><p style="filter:blur(4px);user-select:none">' +
              '가장 힘이 실리는 달은 ' + esc(best.rangeLabel) + '이고, 이때 승부를 걸면 결과가 남습니다.</p></div>' +
          '</div>' +
          '<p class="locked-hint">' +
            '<svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>' +
            '하반기 흐름과 핵심 달은 상세 리포트에서 열립니다' +
          '</p>' +
        '</div>' +
      '</section>' +

      '<div class="paywall">' +
        '<p class="paywall__eyebrow">상세 리포트</p>' +
        '<h3>달마다 다른 돈의 답,<br/>12개월 전체를 엽니다</h3>' +
        '<ul>' +
          '<li><b>1</b>월별 돈 들어오는 달 · 나가는 달 (12개월 전체)</li>' +
          '<li><b>2</b>사업 / 이직 / 투자 타이밍</li>' +
          '<li><b>3</b>2027년 피해야 할 달과 개운법</li>' +
        '</ul>' +
        '<div class="paywall__cta">' +
          '<div class="paywall__price"><b>' + PRICE.toLocaleString('ko-KR') + '원</b><span>한 번 결제 · 계속 열람</span></div>' +
          '<button class="btn btn--gold" data-action="pay">전체 리포트 보기</button>' +
        '</div>' +
      '</div>' +

      '<footer class="rep-foot">' +
        '<p>사주는 입춘과 절기 시각(한국천문연구원 월력요항 기준)으로 계산했습니다. ' +
        '태어난 시각을 모르는 경우 시주를 뺀 세 기둥으로 풀이합니다.</p>' +
        '<p>재미와 참고를 위한 풀이이며, 투자·의료·법률 판단의 근거가 아닙니다.</p>' +
      '</footer>' +
      businessFooter();

    $('#resultBody').innerHTML = html;

    requestAnimationFrame(function () {
      setTimeout(function () {
        $$('#resultBody .el-track i').forEach(function (b) { b.style.width = b.dataset.w + '%'; });
        $$('#resultBody .mc i').forEach(function (b) { b.style.height = b.dataset.h + '%'; });
        $$('#resultBody .hero__meter i').forEach(function (b) { b.style.width = b.dataset.w + '%'; });
      }, 60);
    });
  }

  function halfNoteText(months, avg) {
    var top = months.slice().sort(function (a, b) { return b.score - a.score; })[0];
    var low = months.slice().sort(function (a, b) { return a.score - b.score; })[0];
    return '평균 ' + avg + '점. ' + top.rangeLabel + ' ' + top.ganjiKo + '월이 가장 좋고, ' +
      low.rangeLabel + '은 지출을 줄이는 게 좋습니다.';
  }

  /* ---------------- 상세 리포트 ---------------- */

  function renderReport() {
    var r = state.result;
    if (!r) { return; }
    var rep = r.report;
    var name = r.input.name ? r.input.name : '고객님';
    var p = r.pillars;
    var months = r.months;

    var monthRows = months.map(function (m) {
      return '<div class="month-row month-row--' + m.band + '">' +
        '<div class="month-row__when"><b>' + esc(m.fullLabel) + '</b><span>' + esc(m.rangeLabel) + '</span></div>' +
        '<div class="month-row__mid">' +
          '<div class="month-row__top">' +
            '<span class="tag tag--' + m.band + '">' + esc(m.tag) + '</span>' +
            '<span class="month-row__ganji">' + esc(m.ganjiKo) + '월</span>' +
          '</div>' +
          '<div class="month-row__line">' + esc(m.tip) + '</div>' +
        '</div>' +
        '<div class="month-row__score">' + m.score + '<small>점</small></div>' +
      '</div>';
    }).join('');

    var starHtml = '';
    for (var i = 1; i <= 5; i++) { starHtml += '<i class="' + (i <= rep.moneyVessel.stars ? 'on' : '') + '"></i>'; }

    var habitRows = rep.habits.map(function (h) {
      return '<div class="habit"><b>' + esc(h.k) + '</b><div>' + esc(h.v) + '</div></div>';
    }).join('');

    var cautionHtml = rep.caution.map(function (c) {
      return '<div class="caution__item">' +
        '<div class="caution__head"><b>' + esc(c.rangeLabel) + ' ' + esc(c.ganjiKo) + '월</b>' +
        '<span>' + c.score + '점</span></div>' +
        '<p>' + esc(c.why) + '</p>' +
        '<p>' + esc(c.tip) + '</p>' +
      '</div>';
    }).join('');

    var html =
      '<div class="report-cover">' +
        '<p>2027 丁未年 상세 리포트</p>' +
        '<h2>' + esc(name) + ' 님의<br/>한 해 돈의 지도</h2>' +
        '<dl>' +
          '<div><dt>재물 지수</dt><dd>' + rep.seun.score + '점</dd></div>' +
          '<div><dt>재물 그릇</dt><dd><span class="stars">' + starHtml + '</span></dd></div>' +
          '<div><dt>용신</dt><dd>' + r.yongsin.el + '(' + r.yongsin.hanja + ')</dd></div>' +
          '<div><dt>일간</dt><dd>' + r.dayMaster.ko + r.dayMaster.el + '</dd></div>' +
          '<div><dt>신강·신약</dt><dd>' + r.strength.label + '</dd></div>' +
          '<div><dt>세운</dt><dd>정미(丁未)</dd></div>' +
        '</dl>' +
      '</div>' +

      '<nav class="toc">' +
        '<button data-jump="sec1">① 월별 돈 흐름</button>' +
        '<button data-jump="sec2">② 사업·이직·투자</button>' +
        '<button data-jump="sec3">③ 피할 달·개운법</button>' +
      '</nav>' +

      '<section class="rep-section" id="sec0">' +
        '<div class="rep-section__head"><span class="rep-section__num">序</span><h3 class="rep-section__title">2027년 한 해 총평</h3></div>' +
        '<div class="panel">' +
          rep.overview.map(function (t, idx) { return '<p class="prose' + (idx ? '' : '') + '">' + esc(t) + '</p>'; }).join('') +
          '<div class="quote"><b>재물 그릇 ' + rep.moneyVessel.stars + '/5</b> — ' + esc(rep.moneyVessel.text) + '</div>' +
        '</div>' +
      '</section>' +

      '<section class="rep-section" id="sec1">' +
        '<div class="rep-section__head"><span class="rep-section__num">1</span><h3 class="rep-section__title">월별 돈 들어오는 달 · 나가는 달</h3></div>' +
        '<p class="prose" style="margin-bottom:12px">' +
          '정미년의 12절월입니다. 점수는 재물 흐름 지수(100점 만점)이고, ' +
          '초록빛 월은 들어오는 달, 붉은 월은 나가는 달로 보시면 됩니다.</p>' +
        '<div class="months">' + monthRows + '</div>' +
        '<p class="prose" style="margin-top:12px;font-size:12px;color:var(--text-3)">' + esc(rep.monthNote) + '</p>' +
      '</section>' +

      '<section class="rep-section" id="sec2">' +
        '<div class="rep-section__head"><span class="rep-section__num">2</span><h3 class="rep-section__title">사업 · 이직 · 투자 타이밍</h3></div>' +
        '<div class="panel">' +
          '<h4 class="sub-h">사업</h4>' +
          rep.business.map(function (t) { return '<p class="prose">' + esc(t) + '</p>'; }).join('') +
          '<h4 class="sub-h">투자</h4>' +
          rep.investment.map(function (t) { return '<p class="prose">' + esc(t) + '</p>'; }).join('') +
          '<h4 class="sub-h">이직 · 직장</h4>' +
          rep.job.map(function (t) { return '<p class="prose">' + esc(t) + '</p>'; }).join('') +
        '</div>' +
      '</section>' +

      '<section class="rep-section" id="sec3">' +
        '<div class="rep-section__head"><span class="rep-section__num">3</span><h3 class="rep-section__title">피해야 할 달과 개운법</h3></div>' +
        '<div class="caution">' + cautionHtml + '</div>' +
        '<div class="panel" style="margin-top:12px">' +
          '<h4 class="sub-h" style="margin-top:0">' + r.yongsin.el + '(' + r.yongsin.hanja + ') 기운을 채우는 개운법</h4>' +
          '<div class="habits">' + habitRows + '</div>' +
        '</div>' +
      '</section>' +

      '<section class="rep-section">' +
        '<div class="panel">' +
          '<p class="prose">' + esc(rep.closing) + '</p>' +
        '</div>' +
      '</section>' +

      '<footer class="rep-foot">' +
        '<p>사주는 입춘과 24절기 시각(한국천문연구원 월력요항 기준)으로 계산했습니다. ' +
        '정미년의 운은 2027년 2월 4일 입춘부터 2028년 2월 3일까지를 기준으로 나눴습니다.</p>' +
        '<p>재미와 참고를 위한 풀이이며, 투자·의료·법률 판단의 근거가 아닙니다.</p>' +
        '<button class="btn btn--ink" data-action="back-to-result">무료 결과 다시 보기</button>' +
      '</footer>' +
      businessFooter();

    $('#reportBody').innerHTML = html;
    $('#paidBadge').textContent = '결제 완료';

    $$('#reportBody .toc button').forEach(function (b) {
      b.addEventListener('click', function () {
        var target = $('#' + b.dataset.jump);
        if (target) { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      });
    });
  }

  /* ---------------- 결제 시트 ---------------- */

  var payState = { method: 'toss', busy: false };

  var PAY_HINT_DEMO = {
    toss: '토스 앱에서 결제를 승인하는 화면이 열립니다. (테스트)',
    kakao: '카카오톡으로 결제를 승인하는 화면이 열립니다. (테스트)',
    card: '카드 정보는 입력받지 않습니다. 버튼을 누르면 바로 완료됩니다. (테스트)'
  };
  var PAY_HINT_LIVE = {
    toss: '토스페이먼츠 결제창이 열립니다. 토스페이를 골라 결제를 진행해 주세요.',
    kakao: '토스페이먼츠 결제창이 열립니다. 카카오페이를 골라 결제를 진행해 주세요.',
    card: '토스페이먼츠 결제창에서 카드 정보를 입력하고 결제를 진행해 주세요.'
  };

  function isLivePay() { return !!(PAYMENT && PAYMENT.isLive()); }
  function payHint(method) { return (isLivePay() ? PAY_HINT_LIVE : PAY_HINT_DEMO)[method] || PAY_HINT_DEMO.toss; }

  // demo → 테스트 결제 안내(지금), live → 실결제 안내로 문구를 바꿉니다.
  function applyPaymentMode() {
    var live = isLivePay();
    $$('[data-demo-only]').forEach(function (el) { el.hidden = live; });
    var btn = $('#payConfirm');
    if (btn) {
      btn.textContent = live ? PRICE.toLocaleString('ko-KR') + '원 결제하기' : '테스트 결제 완료하기';
    }
    var hint = $('#payHint');
    if (hint) { hint.textContent = payHint(payState.method); }
  }

  function setPayMethod(method) {
    payState.method = method;
    $$('[data-method]').forEach(function (b) {
      var on = b.dataset.method === method;
      b.classList.toggle('is-selected', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    var hint = $('#payHint');
    if (hint) { hint.textContent = payHint(method); }
  }

  function openSheet() {
    applyPaymentMode();
    setPayMethod(payState.method);
    $('#sheetBackdrop').hidden = false;
    $('#paySheet').hidden = false;
    $('#sheetCheckout').hidden = false;
    $('#sheetProcessing').hidden = true;
    $('#sheetDone').hidden = true;
    $('#sheetError').hidden = true;
    document.body.classList.add('is-locked');
    requestAnimationFrame(function () {
      $('#sheetBackdrop').classList.add('is-show');
      $('#paySheet').classList.add('is-open');
    });
  }

  function closeSheet() {
    $('#sheetBackdrop').classList.remove('is-show');
    $('#paySheet').classList.remove('is-open');
    document.body.classList.remove('is-locked');
    setTimeout(function () {
      $('#sheetBackdrop').hidden = true;
      $('#paySheet').hidden = true;
    }, 340);
  }

  function confirmPay() {
    if (payState.busy) { return; }
    if (!PAYMENT) {
      failPayment('결제 모듈을 불러오지 못했습니다. 페이지를 새로고침해 주세요.');
      return;
    }
    payState.busy = true;
    $('#sheetCheckout').hidden = true;
    $('#sheetDone').hidden = true;
    $('#sheetError').hidden = true;
    $('#sheetProcessing').hidden = false;

    PAYMENT.requestPayment({
      amount: PRICE,
      orderName: ORDER_NAME,
      method: payState.method,
      customerName: $('#nameInput').value.trim() || undefined
    }).then(function (res) {
      if (res && res.demo) {
        // demo: 결제창 없이 바로 테스트 결제 체험 (기존 동작 유지)
        setTimeout(function () {
          payState.busy = false;
          finishPayment();
        }, 1600);
        return;
      }
      // live: 인증을 마치면 successUrl 로 페이지가 이동하므로 보통 여기까지 오지 않습니다.
      payState.busy = false;
    }).catch(function (err) {
      payState.busy = false;
      failPayment((err && err.message) ? err.message : '결제를 시작하지 못했습니다. 잠시 후 다시 시도해 주세요.');
    });
  }

  function finishPayment() {
    $('#sheetProcessing').hidden = true;
    $('#sheetDone').hidden = false;
    setTimeout(function () {
      closeSheet();
      state.paid = true;
      saveState();
      $('#resultDock').classList.remove('is-visible');
      renderReport();
      go('report');
      // 잠금이 풀린 뒤 리포트 상단으로
      setTimeout(function () { window.scrollTo({ top: 0, behavior: 'auto' }); }, 30);
    }, 1100);
  }

  function failPayment(msg) {
    $('#sheetProcessing').hidden = true;
    $('#sheetErrorMsg').textContent = msg;
    $('#sheetError').hidden = false;
  }

  function retryPay() {
    $('#sheetError').hidden = true;
    $('#sheetCheckout').hidden = false;
  }

  /* ---------------- 토스페이먼츠 리다이렉트 복귀 (live 전용) ---------------- */

  function handlePaymentReturn(ret) {
    PAYMENT.clearRedirect();

    if (ret.status === 'fail') {
      go('landing');
      toast(ret.message ? '결제가 취소되었습니다. (' + ret.message + ')' : '결제가 취소되었습니다.');
      return;
    }

    // 결제 금액 조작 방지: 요청 금액과 돌아온 금액을 대조합니다.
    if (ret.amount !== PRICE) {
      go('landing');
      toast('결제 금액이 일치하지 않아 승인을 진행하지 않았습니다. 고객센터로 문의해 주세요.');
      return;
    }

    PAYMENT.confirmPayment(ret).then(function () {
      var r = ENGINE.compute(readInput());
      if (!r.ok) { go('landing'); return; }
      state.result = r;
      state.paid = true;
      saveState();
      renderReport();
      go('report');
      toast('결제가 완료되었습니다');
    }).catch(function (err) {
      go('landing');
      toast((err && err.message) ? err.message : '결제 승인에 실패했습니다. 고객센터로 문의해 주세요.');
    });
  }

  /* ---------------- 약관 모달 ---------------- */

  function setLegalTab(doc) {
    $$('[data-legal-tab]').forEach(function (b) {
      var on = b.dataset.legalTab === doc;
      b.classList.toggle('is-selected', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $$('[data-legal-doc]').forEach(function (sec) {
      sec.hidden = sec.dataset.legalDoc !== doc;
    });
    var body = $('#legalModalBody');
    if (body) { body.scrollTop = 0; }
  }

  function openLegal(doc) {
    var modal = $('#legalModal');
    if (!modal) { return; }
    setLegalTab(doc || 'terms');
    $('#legalBackdrop').hidden = false;
    modal.hidden = false;
    requestAnimationFrame(function () {
      $('#legalBackdrop').classList.add('is-show');
      modal.classList.add('is-open');
    });
    document.body.classList.add('is-locked');
  }

  function closeLegal() {
    var modal = $('#legalModal');
    if (!modal || !modal.classList.contains('is-open')) { return; }
    modal.classList.remove('is-open');
    $('#legalBackdrop').classList.remove('is-show');
    // 결제 시트에서 열었다면 시트가 아직 떠 있으므로 화면 잠금은 그대로 둡니다.
    if (!$('#paySheet').classList.contains('is-open')) {
      document.body.classList.remove('is-locked');
    }
    setTimeout(function () {
      modal.hidden = true;
      $('#legalBackdrop').hidden = true;
    }, 300);
  }

  /* ---------------- 저장/복원 ---------------- */

  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        input: readInput(),
        paid: state.paid
      }));
    } catch (e) { /* 저장 실패는 무시 */ }
  }

  function restoreState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) { return false; }
      var saved = JSON.parse(raw);
      if (!saved || !saved.input) { return false; }
      var inp = saved.input;
      if (inp.y) { $('#yearInput').value = inp.y; }
      if (inp.m) { $('#monthInput').value = inp.m; }
      rebuildDays(inp.d);
      if (inp.name) { $('#nameInput').value = inp.name; }
      state.gender = inp.gender === 'male' ? 'male' : 'female';
      $$('[data-gender]').forEach(function (b) {
        var on = b.dataset.gender === state.gender;
        b.classList.toggle('is-selected', on);
        b.setAttribute('aria-checked', on ? 'true' : 'false');
      });
      setCalendar(inp.calendar === 'lunar' ? 'lunar' : 'solar');
      selectHour(inp.hour === null || inp.hour === undefined ? 'none' : String(inp.hour));
      return !!saved.paid;
    } catch (e) { return false; }
  }

  function setCalendar(cal) {
    state.calendar = cal;
    $$('[data-calendar]').forEach(function (b) {
      var on = b.dataset.calendar === cal;
      b.classList.toggle('is-selected', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    $('#dateHint').textContent = cal === 'lunar'
      ? '음력으로 입력하면 양력으로 바꿔 계산합니다.'
      : '양력 기준으로 계산합니다. 음력 생일이면 위에서 바꿔 주세요.';
    rebuildDays();
  }

  /* ---------------- 토스트 / 복사 ---------------- */

  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.hidden = false;
    requestAnimationFrame(function () { el.classList.add('is-show'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-show');
      setTimeout(function () { el.hidden = true; }, 260);
    }, 2200);
  }

  function copySummary() {
    var r = state.result;
    if (!r) { return; }
    var text = '2027 정미년 재물운 · ' + (r.input.name || '나') + '\n' +
      r.report.seun.headline + ' (' + r.report.seun.score + '점)\n' +
      r.report.seun.summary + '\n' +
      '키워드: ' + r.report.seun.keywords.join(', ') + '\n' +
      '일간 ' + r.dayMaster.ko + r.dayMaster.el + ' · 용신 ' + r.yongsin.el;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast('요약을 복사했어요'); },
        function () { toast('복사에 실패했어요'); });
    } else {
      toast('복사는 https 환경에서 동작해요');
    }
  }

  /* ---------------- 이벤트 ---------------- */

  function bind() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action], [data-gender], [data-calendar], [data-hour], [data-method], [data-legal-tab]');
      if (!btn) { return; }

      if (btn.dataset.action) {
        var a = btn.dataset.action;
        if (a === 'start') { go('input'); }
        if (a === 'back') { go('landing'); }
        if (a === 'back-to-input') { go('input'); }
        if (a === 'pay') {
          if (state.paid) { renderReport(); go('report'); } else { openSheet(); }
        }
        if (a === 'close-pay') { closeSheet(); }
        if (a === 'confirm-pay') { confirmPay(); }
        if (a === 'retry-pay') { retryPay(); }
        if (a === 'copy') { copySummary(); }
        if (a === 'back-to-result') { go('result'); }
        if (a === 'open-legal') { openLegal(btn.dataset.legal); }
        if (a === 'close-legal') { closeLegal(); }
        return;
      }

      if (btn.dataset.legalTab) {
        setLegalTab(btn.dataset.legalTab);
        return;
      }

      if (btn.dataset.gender) {
        state.gender = btn.dataset.gender;
        $$('[data-gender]').forEach(function (b) {
          var on = b.dataset.gender === state.gender;
          b.classList.toggle('is-selected', on);
          b.setAttribute('aria-checked', on ? 'true' : 'false');
        });
        return;
      }

      if (btn.dataset.calendar) {
        setCalendar(btn.dataset.calendar);
        return;
      }

      if (btn.dataset.hour) {
        selectHour(btn.dataset.hour);
        return;
      }

      if (btn.dataset.method) {
        setPayMethod(btn.dataset.method);
      }
    });

    $('#sheetBackdrop').addEventListener('click', closeSheet);
    $('#legalBackdrop').addEventListener('click', closeLegal);

    $('#sajuForm').addEventListener('submit', function (e) {
      e.preventDefault();
      analyze();
    });

    $('#yearInput').addEventListener('change', function () { rebuildDays(); });
    $('#monthInput').addEventListener('change', function () { rebuildDays(1); });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') { return; }
      if ($('#legalModal').classList.contains('is-open')) { closeLegal(); return; }
      if ($('#paySheet').classList.contains('is-open')) { closeSheet(); }
    });
  }

  /* ---------------- 시작 ---------------- */

  function syncPrice() {
    var priceText = PRICE.toLocaleString('ko-KR');
    $$('.cta-dock__price').forEach(function (el) {
      el.innerHTML = priceText + '<span>원</span>';
    });
    var sum = $('#paySheet .pay-summary strong');
    if (sum) { sum.textContent = priceText + '원'; }
  }

  function init() {
    syncPrice();
    fillSelects();
    buildHourGrid();
    bind();
    setCalendar('solar');
    selectHour('none');
    applyPaymentMode();

    // 지난번에 결제까지 마친 기록이 있으면 리포트로 바로 이어 준다.
    var wasPaid = restoreState();

    // 토스페이먼츠 결제창에서 돌아온 경우 (live 전용)
    var ret = PAYMENT ? PAYMENT.readRedirect() : null;
    if (ret) {
      handlePaymentReturn(ret);
      return;
    }
    if (wasPaid) {
      var r = ENGINE.compute(readInput());
      if (r.ok) {
        state.result = r;
        state.paid = true;
        renderReport();
        go('report');
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
