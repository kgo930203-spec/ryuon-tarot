/* ============================================================
 * 2027 정미년 신년운세 · 사주 계산 엔진
 * ------------------------------------------------------------
 * 만세력 기준으로 년주·월주·일주·시주를 계산하고,
 * 오행 분포 / 신강·신약 / 용신 / 2027년 정미년 세운과 월운을 뽑는다.
 *
 * 의존: calendar-data.js (음력 테이블 + 24절기 시각)
 * DOM을 건드리지 않는 순수 계산 모듈이라 브라우저와 Node 양쪽에서 쓸 수 있다.
 * ============================================================ */
(function (root, factory) {
  var CAL = null;
  if (typeof SAJU_CAL !== 'undefined') {
    CAL = SAJU_CAL;
  } else if (typeof require === 'function') {
    try {
      CAL = require('./calendar-data.js');
    } catch (e) {
      CAL = null;
    }
  }
  var api = factory(CAL);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.SajuEngine = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (CAL) {
  'use strict';

  if (!CAL) {
    throw new Error('calendar-data.js 를 먼저 불러와야 합니다.');
  }

  /* ------------------------------------------------------------
   * 1. 기본 상수
   * ---------------------------------------------------------- */

  var STEMS = [
    { han: '甲', ko: '갑', el: '목', yy: '양' },
    { han: '乙', ko: '을', el: '목', yy: '음' },
    { han: '丙', ko: '병', el: '화', yy: '양' },
    { han: '丁', ko: '정', el: '화', yy: '음' },
    { han: '戊', ko: '무', el: '토', yy: '양' },
    { han: '己', ko: '기', el: '토', yy: '음' },
    { han: '庚', ko: '경', el: '금', yy: '양' },
    { han: '辛', ko: '신', el: '금', yy: '음' },
    { han: '壬', ko: '임', el: '수', yy: '양' },
    { han: '癸', ko: '계', el: '수', yy: '음' }
  ];

  var BRANCHES = [
    { han: '子', ko: '자', el: '수', animal: '쥐' },
    { han: '丑', ko: '축', el: '토', animal: '소' },
    { han: '寅', ko: '인', el: '목', animal: '호랑이' },
    { han: '卯', ko: '묘', el: '목', animal: '토끼' },
    { han: '辰', ko: '진', el: '토', animal: '용' },
    { han: '巳', ko: '사', el: '화', animal: '뱀' },
    { han: '午', ko: '오', el: '화', animal: '말' },
    { han: '未', ko: '미', el: '토', animal: '양' },
    { han: '申', ko: '신', el: '금', animal: '원숭이' },
    { han: '酉', ko: '유', el: '금', animal: '닭' },
    { han: '戌', ko: '술', el: '토', animal: '개' },
    { han: '亥', ko: '해', el: '수', animal: '돼지' }
  ];

  // 지지에 숨은 천간(장간)과 비중. 본기 > 중기 > 여기.
  var HIDDEN = [
    [{ s: 9, w: 1.0 }],
    [{ s: 5, w: 0.6 }, { s: 9, w: 0.3 }, { s: 7, w: 0.1 }],
    [{ s: 0, w: 0.6 }, { s: 2, w: 0.3 }, { s: 4, w: 0.1 }],
    [{ s: 1, w: 1.0 }],
    [{ s: 4, w: 0.6 }, { s: 1, w: 0.3 }, { s: 9, w: 0.1 }],
    [{ s: 2, w: 0.6 }, { s: 6, w: 0.3 }, { s: 4, w: 0.1 }],
    [{ s: 3, w: 0.7 }, { s: 5, w: 0.3 }],
    [{ s: 5, w: 0.6 }, { s: 3, w: 0.3 }, { s: 1, w: 0.1 }],
    [{ s: 6, w: 0.6 }, { s: 8, w: 0.3 }, { s: 4, w: 0.1 }],
    [{ s: 7, w: 1.0 }],
    [{ s: 4, w: 0.6 }, { s: 7, w: 0.3 }, { s: 3, w: 0.1 }],
    [{ s: 8, w: 0.7 }, { s: 0, w: 0.3 }]
  ];

  var ELEMENTS = ['목', '화', '토', '금', '수'];
  var EL_INDEX = { 목: 0, 화: 1, 토: 2, 금: 3, 수: 4 };
  var EL_COLOR = { 목: '#4f8a5b', 화: '#c0524a', 토: '#b08b45', 금: '#8c8f96', 수: '#3f5f88' };
  var EL_COLOR_SOFT = { 목: '#dfeadf', 화: '#f6e0dc', 토: '#f0e6cf', 금: '#e8e8ea', 수: '#dee6f0' };
  var EL_HANJA = { 목: '木', 화: '火', 토: '土', 금: '金', 수: '水' };

  // 시진 (자시 23:00~00:59 ...)
  var HOURS = [
    { idx: 0, name: '자시', han: '子時', time: '23:00~00:59', label: '밤 11시 ~ 새벽 1시' },
    { idx: 1, name: '축시', han: '丑時', time: '01:00~02:59', label: '새벽 1시 ~ 3시' },
    { idx: 2, name: '인시', han: '寅時', time: '03:00~04:59', label: '새벽 3시 ~ 5시' },
    { idx: 3, name: '묘시', han: '卯時', time: '05:00~06:59', label: '새벽 5시 ~ 7시' },
    { idx: 4, name: '진시', han: '辰時', time: '07:00~08:59', label: '아침 7시 ~ 9시' },
    { idx: 5, name: '사시', han: '巳時', time: '09:00~10:59', label: '아침 9시 ~ 11시' },
    { idx: 6, name: '오시', han: '午時', time: '11:00~12:59', label: '낮 11시 ~ 1시' },
    { idx: 7, name: '미시', han: '未時', time: '13:00~14:59', label: '낮 1시 ~ 3시' },
    { idx: 8, name: '신시', han: '申時', time: '15:00~16:59', label: '오후 3시 ~ 5시' },
    { idx: 9, name: '유시', han: '酉時', time: '17:00~18:59', label: '저녁 5시 ~ 7시' },
    { idx: 10, name: '술시', han: '戌時', time: '19:00~20:59', label: '저녁 7시 ~ 9시' },
    { idx: 11, name: '해시', han: '亥時', time: '21:00~22:59', label: '밤 9시 ~ 11시' }
  ];

  // 24절기 중 '절'에 해당하는 것 → 월지
  var JEOL_TO_BRANCH = {
    0: 1, 2: 2, 4: 3, 6: 4, 8: 5, 10: 6,
    12: 7, 14: 8, 16: 9, 18: 10, 20: 11, 22: 0
  };

  /* ------------------------------------------------------------
   * 2. 날짜 유틸
   *    모든 시각은 'KST 벽시계를 UTC 필드에 담은' 값으로 다룬다.
   * ---------------------------------------------------------- */

  var DAY_MS = 86400000;

  function wallMs(y, m, d, hh, mm) {
    return Date.UTC(y, m - 1, d, hh || 0, mm || 0);
  }

  function jdnFromYmd(y, m, d) {
    var a = Math.floor((14 - m) / 12);
    var yy = y + 4800 - a;
    var mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy +
      Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }

  function daysInMonth(y, m) {
    return new Date(Date.UTC(y, m, 0)).getUTCDate();
  }

  /* ------------------------------------------------------------
   * 3. 24절기 테이블
   * ---------------------------------------------------------- */

  var termCache = {};

  function termTable(year) {
    if (termCache[year]) { return termCache[year]; }
    var t = CAL.terms;
    if (year < t.from || year > t.to) { return null; }
    var raw = t.data[year - t.from];
    var base = Date.UTC(year, 0, 1);
    var out = [];
    for (var i = 0; i < 24; i++) {
      out.push(base + parseInt(raw.substr(i * 4, 4), 36) * 60000);
    }
    termCache[year] = out;
    return out;
  }

  function termDate(year, index) {
    var table = termTable(year);
    return table ? new Date(table[index]) : null;
  }

  // 주어진 시각이 속한 절월(節月)
  function jeolMonthOf(ms) {
    var y = new Date(ms).getUTCFullYear();
    var candidates = [];
    [y - 1, y].forEach(function (yy) {
      var table = termTable(yy);
      if (!table) { return; }
      Object.keys(JEOL_TO_BRANCH).forEach(function (k) {
        var idx = parseInt(k, 10);
        candidates.push({ ms: table[idx], branch: JEOL_TO_BRANCH[idx], termYear: yy, termIdx: idx });
      });
    });
    candidates.sort(function (a, b) { return a.ms - b.ms; });
    var found = null;
    for (var i = 0; i < candidates.length; i++) {
      if (candidates[i].ms <= ms) { found = candidates[i]; } else { break; }
    }
    return found;
  }

  /* ------------------------------------------------------------
   * 4. 음력 ↔ 양력
   * ---------------------------------------------------------- */

  var LUN = CAL.lunar;
  var LUN_BASE_MS = Date.UTC(1900, 0, 1);

  function lunarValue(y) { return LUN.data[y - LUN.from]; }
  function lunarLeapMonth(y) { return (lunarValue(y) >> 12) & 0x0F; }
  function lunarMonthLen(y, m) { return ((lunarValue(y) >> (12 - m)) & 0x01) ? 30 : 29; }
  function lunarLeapMonthLen(y) { return ((lunarValue(y) >> 16) & 0x01) ? 30 : 29; }
  function lunarYearStartDays(y) { return LUN.starts[y - LUN.from]; }

  function lunarYearRange() {
    return { from: LUN.from, to: LUN.from + LUN.data.length - 1 };
  }

  function lunarToSolar(ly, lm, ld, leap) {
    var range = lunarYearRange();
    if (ly < range.from || ly > range.to) { return null; }
    var start = lunarYearStartDays(ly);
    var leapM = lunarLeapMonth(ly);
    var off = 0;
    for (var m = 1; m < lm; m++) {
      off += lunarMonthLen(ly, m);
      if (leapM && m === leapM) { off += lunarLeapMonthLen(ly); }
    }
    if (leap) {
      if (leapM !== lm) { return null; }
      off += lunarMonthLen(ly, lm);
    }
    off += ld - 1;
    var dt = new Date(LUN_BASE_MS + (start + off) * DAY_MS);
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
  }

  function solarToLunar(y, m, d) {
    var days = Math.round((Date.UTC(y, m - 1, d) - LUN_BASE_MS) / DAY_MS);
    var range = lunarYearRange();
    var ly = null;
    for (var yy = range.to; yy >= range.from; yy--) {
      if (lunarYearStartDays(yy) <= days) { ly = yy; break; }
    }
    if (ly === null) { return null; }
    var rem = days - lunarYearStartDays(ly);
    var leapM = lunarLeapMonth(ly);
    var month = 1, leap = false;
    for (var mm = 1; mm <= 12; mm++) {
      var len = lunarMonthLen(ly, mm);
      if (rem < len) { month = mm; leap = false; break; }
      rem -= len;
      if (leapM === mm) {
        var llen = lunarLeapMonthLen(ly);
        if (rem < llen) { month = mm; leap = true; break; }
        rem -= llen;
      }
    }
    return { y: ly, m: month, d: rem + 1, leap: leap };
  }

  /* ------------------------------------------------------------
   * 5. 사주 계산
   * ---------------------------------------------------------- */

  function dayPillarIndex(y, m, d) {
    // (1993-02-03 = 乙卯, 2027-02-07 = 丁巳 로 검증)
    return ((jdnFromYmd(y, m, d) + 49) % 60 + 60) % 60;
  }

  function yearPillarIndex(solarYear, ms) {
    var ipchun = termDate(solarYear, 2); // 입춘
    var y = (ipchun && ms < ipchun.getTime()) ? solarYear - 1 : solarYear;
    return { year: y, index: ((y - 4) % 60 + 60) % 60 };
  }

  function monthPillar(stemYearIndex, branch) {
    var tigerOffset = (branch - 2 + 12) % 12;       // 인월 = 0
    var base = ((stemYearIndex % 10) % 5) * 2 + 2;  // 인월 천간
    return { stem: (base + tigerOffset) % 10, branch: branch };
  }

  function hourPillar(dayStem, hourIdx) {
    if (hourIdx === null || hourIdx === undefined) { return null; }
    return { stem: ((dayStem % 5) * 2 + hourIdx) % 10, branch: hourIdx };
  }

  function ganjiIndex(stem, branch) {
    for (var i = 0; i < 60; i++) {
      if (i % 10 === stem && i % 12 === branch) { return i; }
    }
    return 0;
  }

  function buildPillars(solar, hourIdx) {
    var ms = wallMs(solar.y, solar.m, solar.d, 12, 0);
    if (hourIdx !== null && hourIdx !== undefined) {
      var from = HOURS[hourIdx].time.split('~')[0].split(':');
      ms = wallMs(solar.y, solar.m, solar.d, parseInt(from[0], 10), parseInt(from[1], 10));
    }
    var yp = yearPillarIndex(solar.y, ms);
    var dayIdx = dayPillarIndex(solar.y, solar.m, solar.d);
    var jm = jeolMonthOf(ms);
    var mp = monthPillar(yp.index % 10, jm ? jm.branch : 2);
    var dp = { stem: dayIdx % 10, branch: dayIdx % 12 };
    var hp = hourPillar(dp.stem, hourIdx);
    return {
      year: { stem: yp.index % 10, branch: yp.index % 12, ganji: yp.index },
      month: { stem: mp.stem, branch: mp.branch, ganji: ganjiIndex(mp.stem, mp.branch) },
      day: { stem: dp.stem, branch: dp.branch, ganji: dayIdx },
      hour: hp ? { stem: hp.stem, branch: hp.branch, ganji: ganjiIndex(hp.stem, hp.branch) } : null,
      sajuYear: yp.year,
      jeolMonth: jm
    };
  }

  /* ------------------------------------------------------------
   * 6. 십신 / 오행 / 신강약 / 용신
   * ---------------------------------------------------------- */

  function tenGod(dayStem, otherStem) {
    var d = STEMS[dayStem], o = STEMS[otherStem];
    var de = EL_INDEX[d.el], oe = EL_INDEX[o.el];
    var same = d.yy === o.yy;
    if (oe === de) { return same ? '비견' : '겁재'; }
    if ((de + 1) % 5 === oe) { return same ? '식신' : '상관'; }
    if ((oe + 1) % 5 === de) { return same ? '편인' : '정인'; }
    if ((de + 2) % 5 === oe) { return same ? '편재' : '정재'; }
    return same ? '편관' : '정관';
  }

  var GOD_GROUP = {
    비견: '비겁', 겁재: '비겁', 식신: '식상', 상관: '식상',
    편재: '재성', 정재: '재성', 편관: '관성', 정관: '관성',
    편인: '인성', 정인: '인성'
  };

  function elementScores(pillars) {
    var score = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
    var chars = [
      { stem: pillars.year.stem, branch: pillars.year.branch },
      { stem: pillars.month.stem, branch: pillars.month.branch },
      { stem: pillars.day.stem, branch: pillars.day.branch }
    ];
    if (pillars.hour) {
      chars.push({ stem: pillars.hour.stem, branch: pillars.hour.branch });
    }
    chars.forEach(function (c) {
      score[STEMS[c.stem].el] += 1.0;
      HIDDEN[c.branch].forEach(function (h) {
        score[STEMS[h.s].el] += h.w;
      });
    });
    // 월령(계절) 가중
    score[BRANCHES[pillars.month.branch].el] += 0.7;

    var total = 0;
    ELEMENTS.forEach(function (el) { total += score[el]; });
    var pct = {};
    ELEMENTS.forEach(function (el) { pct[el] = Math.round((score[el] / total) * 1000) / 10; });
    return { score: score, pct: pct, total: total };
  }

  function strengthAnalysis(pillars, elScore) {
    var dayEl = STEMS[pillars.day.stem].el;
    var de = EL_INDEX[dayEl];
    var groups = { 비겁: 0, 식상: 0, 재성: 0, 관성: 0, 인성: 0 };
    ELEMENTS.forEach(function (el) {
      var i = EL_INDEX[el];
      var v = elScore.score[el];
      if (i === de) { groups.비겁 += v; }
      else if ((de + 1) % 5 === i) { groups.식상 += v; }
      else if ((de + 2) % 5 === i) { groups.재성 += v; }
      else if ((de + 3) % 5 === i) { groups.관성 += v; }
      else { groups.인성 += v; }
    });
    var support = groups.비겁 + groups.인성;
    var drain = groups.식상 + groups.재성 + groups.관성;
    var ratio = support / (support + drain);
    var monthBase = STEMS[HIDDEN[pillars.month.branch][0].s].el;
    var deukryeong = (monthBase === dayEl) || ((EL_INDEX[monthBase] + 1) % 5 === de);
    var adjusted = ratio + (deukryeong ? 0.06 : 0);
    var label = adjusted >= 0.55 ? '신강' : (adjusted <= 0.44 ? '신약' : '중화');
    return {
      label: label, ratio: Math.round(adjusted * 100), groups: groups,
      support: support, drain: drain, deukryeong: deukryeong, dayEl: dayEl
    };
  }

  var EL_STORY = {
    목: { name: '나무', key: '성장과 기획' },
    화: { name: '불', key: '표현과 확산' },
    토: { name: '흙', key: '안정과 저장' },
    금: { name: '쇠', key: '결단과 정리' },
    수: { name: '물', key: '지혜와 유통' }
  };

  function yongsinOf(pillars, strength, elScore) {
    var g = strength.groups;
    var total = elScore.total;
    var pick;
    if (strength.label === '신강') {
      if (g.재성 / total < 0.18 && g.재성 > 0) { pick = '재성'; }
      else if (g.식상 / total < 0.18) { pick = '식상'; }
      else { pick = '관성'; }
    } else if (strength.label === '신약') {
      pick = (g.인성 / total < 0.2) ? '인성' : '비겁';
    } else {
      pick = '균형';
    }
    var de = EL_INDEX[strength.dayEl];
    var elByGroup = {
      비겁: strength.dayEl,
      식상: ELEMENTS[(de + 1) % 5],
      재성: ELEMENTS[(de + 2) % 5],
      관성: ELEMENTS[(de + 3) % 5],
      인성: ELEMENTS[(de + 4) % 5]
    };
    var el;
    if (pick === '균형') {
      var weakest = ELEMENTS[0];
      ELEMENTS.forEach(function (e) { if (elScore.score[e] < elScore.score[weakest]) { weakest = e; } });
      el = weakest;
      pick = '보완';
    } else {
      el = elByGroup[pick];
    }
    var heisin = ELEMENTS[(EL_INDEX[el] + 4) % 5];
    return {
      group: pick, el: el, hanja: EL_HANJA[el], name: EL_STORY[el].name,
      heisin: heisin, heisinHanja: EL_HANJA[heisin]
    };
  }

  /* ------------------------------------------------------------
   * 7. 지지·천간 관계
   * ---------------------------------------------------------- */

  var YUKHAP = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
  var CHUNG = [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]];
  var PA = [[0, 9], [1, 4], [2, 11], [3, 6], [5, 8], [7, 10]];
  var HAE = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];
  var HYUNG = [[2, 5], [5, 8], [2, 8], [1, 10], [10, 7], [1, 7], [0, 3]];
  var SELF_HYUNG = [4, 6, 9, 11]; // 진·오·유·해 자형
  var SAMHAP = [
    { branches: [8, 0, 4], el: '수' }, { branches: [11, 3, 7], el: '목' },
    { branches: [2, 6, 10], el: '화' }, { branches: [5, 9, 1], el: '금' }
  ];
  var STEM_HAP = [[0, 5], [1, 6], [2, 7], [3, 8], [4, 9]];
  var STEM_CHUNG = [[0, 6], [1, 7], [2, 8], [3, 9]];

  function hasPair(list, a, b) {
    for (var i = 0; i < list.length; i++) {
      if ((list[i][0] === a && list[i][1] === b) || (list[i][0] === b && list[i][1] === a)) { return true; }
    }
    return false;
  }

  function branchRelations(target, branches) {
    var out = [];
    branches.forEach(function (b) {
      if (b === null || b === undefined) { return; }
      if (b === target) {
        if (SELF_HYUNG.indexOf(b) >= 0) { out.push({ type: '자형', with: b }); }
        return;
      }
      if (hasPair(YUKHAP, target, b)) { out.push({ type: '육합', with: b }); }
      if (hasPair(CHUNG, target, b)) { out.push({ type: '충', with: b }); }
      if (hasPair(PA, target, b)) { out.push({ type: '파', with: b }); }
      if (hasPair(HAE, target, b)) { out.push({ type: '해', with: b }); }
      if (hasPair(HYUNG, target, b)) { out.push({ type: '형', with: b }); }
      SAMHAP.forEach(function (s) {
        if (s.branches.indexOf(target) >= 0 && s.branches.indexOf(b) >= 0) {
          out.push({ type: '반합', with: b, el: s.el });
        }
      });
    });
    // 중복 정리
    var seen = {}, uniq = [];
    out.forEach(function (r) {
      var key = r.type + '-' + r.with;
      if (!seen[key]) { seen[key] = 1; uniq.push(r); }
    });
    var order = { 충: 0, 형: 1, 파: 2, 해: 3, 육합: 4, 반합: 5, 자형: 6 };
    uniq.sort(function (a, b) {
      var oa = order.hasOwnProperty(a.type) ? order[a.type] : 9;
      var ob = order.hasOwnProperty(b.type) ? order[b.type] : 9;
      return oa - ob;
    });
    return uniq;
  }

  /* ------------------------------------------------------------
   * 8. 세운 점수 모델
   * ---------------------------------------------------------- */

  var GOD_MONEY = {
    정재: 15, 편재: 17, 정관: 5, 편관: -1,
    식신: 12, 상관: 9, 정인: 5, 편인: 1,
    비견: -7, 겁재: -12
  };

  var GOD_FLOW = {
    정재: '꾸준히 버는 돈이 쌓이는 흐름',
    편재: '크게 들어오고 크게 나가는 흐름',
    정관: '자리가 안정되며 소득이 붙는 흐름',
    편관: '책임이 늘고 지출도 함께 느는 흐름',
    식신: '내 재능이 돈으로 바뀌는 흐름',
    상관: '아이디어와 영업이 통하는 흐름',
    정인: '문서와 배움이 돈의 길을 여는 흐름',
    편인: '생각이 많아지고 속도가 더뎌지는 흐름',
    비견: '내 힘으로 벌지만 나눌 일도 많은 흐름',
    겁재: '경쟁과 분산으로 돈이 새기 쉬운 흐름'
  };

  var GOD_ADVICE = {
    정재: '가게 단가표와 고정비를 정리하고, 반복 손님을 늘리는 쪽에 힘을 쓰세요.',
    편재: '새 채널·새 상품처럼 판을 넓히는 시도가 잘 먹힙니다. 다만 한 번에 크게 걸지는 마세요.',
    정관: '대표 이름으로 계약·인증·제휴를 정리하기 좋습니다. 서류를 미리 갖춰 두세요.',
    편관: '해야 할 일이 몰립니다. 일정을 쪼개고 혼자 다 짊어지지 마세요.',
    식신: '메뉴·서비스 하나를 깊게 다듬으면 그게 그대로 매출이 됩니다.',
    상관: '말과 콘텐츠가 힘을 냅니다. 릴스·블로그·입소문을 적극적으로 쓰세요.',
    정인: '자격·교육·문서로 신뢰를 쌓는 쪽이 이득입니다. 준비하는 시간을 아끼지 마세요.',
    편인: '혼자 오래 고민하기보다 작게라도 먼저 내놓는 게 낫습니다.',
    비견: '동업·공동구매·협업 제안이 들어오기 쉬운 때입니다. 지분과 역할은 문서로 남기세요.',
    겁재: '지인과의 돈거래, 보증, 외상이 이 해의 가장 큰 함정입니다.'
  };

  var GOD_MONTH_TIP = {
    정재: '매출 정산하고 재고를 정리하기 좋은 달',
    편재: '새 손님·새 채널을 여는 달',
    정관: '계약·인증·공식 일정을 처리하는 달',
    편관: '일이 몰리니 체력을 먼저 챙기는 달',
    식신: '메뉴와 서비스를 다듬어 매출로 잇는 달',
    상관: '콘텐츠와 입소문을 크게 쓰는 달',
    정인: '공부·자격·문서로 기반을 다지는 달',
    편인: '혼자 정리하고 속도를 늦추는 달',
    비견: '협업·공동구매 제안이 오는 달',
    겁재: '지출과 돈거래를 조심하는 달'
  };

  var GOD_STORY = {
    정재: '내가 통제할 수 있는 자리에서 버는 돈',
    편재: '판을 넓혀 들어오는 돈',
    정관: '평판과 자리를 통해 붙는 돈',
    편관: '책임을 지는 대신 크게 움직이는 돈',
    식신: '내 손에서 나온 것이 돈이 되는 구조',
    상관: '재치와 콘텐츠가 돈이 되는 구조',
    정인: '배움과 신뢰가 돈의 문을 여는 구조',
    편인: '기획과 아이디어가 돈이 되는 자리',
    비견: '내 몫을 스스로 챙기는 돈',
    겁재: '나누고 경쟁하며 줄어드는 돈'
  };

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function moneyScore(baseGod, branchGod, rels, seunEls, yongEl, heisinEl, strengthLabel) {
    var s = 50;
    s += GOD_MONEY[baseGod] || 0;
    s += (GOD_MONEY[branchGod] || 0) * 0.8;
    rels.forEach(function (r) {
      if (r.type === '육합') { s += 7; }
      if (r.type === '반합') { s += 6; }
      if (r.type === '충') { s -= 11; }
      if (r.type === '형') { s -= 6; }
      if (r.type === '파') { s -= 4; }
      if (r.type === '해') { s -= 5; }
    });
    seunEls.forEach(function (el) {
      if (el === yongEl) { s += 7; }
      else if (el === heisinEl) { s += 4; }
    });
    if (strengthLabel === '신강' && GOD_GROUP[baseGod] === '재성') { s += 5; }
    if (strengthLabel === '신약' && GOD_GROUP[baseGod] === '재성') { s -= 6; }
    if (strengthLabel === '신약' && GOD_GROUP[baseGod] === '인성') { s += 4; }
    return Math.round(clamp(s, 8, 97));
  }

  function scoreBand(score) {
    if (score >= 68) { return { key: 'peak', tag: '돈 들어오는 달', line: '들어오는 길이 열려 있습니다.' }; }
    if (score >= 58) { return { key: 'good', tag: '흐름 좋은 달', line: '작은 성과가 쌓이는 시기입니다.' }; }
    if (score >= 45) { return { key: 'flat', tag: '무난한 달', line: '평소대로 흐르니 욕심은 내려놓으세요.' }; }
    if (score >= 36) { return { key: 'watch', tag: '지출 주의', line: '나가는 돈을 한 번 더 확인하세요.' }; }
    return { key: 'low', tag: '지켜야 하는 달', line: '새로 벌이기보다 지키는 쪽이 이득입니다.' };
  }

  /* ------------------------------------------------------------
   * 9. 2027년 월운 (정미년 12절월)
   * ---------------------------------------------------------- */

  function fmtRange(a, b) {
    return (a.getUTCMonth() + 1) + '/' + a.getUTCDate() + '~' + (b.getUTCMonth() + 1) + '/' + b.getUTCDate();
  }

  function monthsOf2027(pillars, yongEl, heisinEl, strengthLabel) {
    var t27 = termTable(2027);
    var t28 = termTable(2028);
    if (!t27 || !t28) { return []; }
    var natalBranches = [pillars.year.branch, pillars.month.branch, pillars.day.branch];
    if (pillars.hour) { natalBranches.push(pillars.hour.branch); }
    var dayStem = pillars.day.stem;

    var seq = [];
    [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22].forEach(function (i) {
      seq.push({ ms: t27[i], branch: JEOL_TO_BRANCH[i] });
    });
    seq.push({ ms: t28[0], branch: 1 });   // 2028 소한 → 축월
    seq.push({ ms: t28[2], branch: 2 });   // 2028 입춘 (끝 경계)

    var out = [];
    for (var i = 0; i < 12; i++) {
      var from = seq[i].ms;
      var to = seq[i + 1].ms - 60000;
      var branch = seq[i].branch;
      var mp = monthPillar(3, branch); // 정미년(丁) 천간
      var stemGod = tenGod(dayStem, mp.stem);
      var branchGod = tenGod(dayStem, HIDDEN[branch][0].s);
      var rels = branchRelations(branch, natalBranches);
      var score = moneyScore(stemGod, branchGod, rels,
        [STEMS[mp.stem].el, BRANCHES[branch].el], yongEl, heisinEl, strengthLabel);
      var band = scoreBand(score);
      var fromDate = new Date(from), toDate = new Date(to);
      out.push({
        branch: branch, stem: mp.stem,
        ganji: STEMS[mp.stem].han + BRANCHES[branch].han,
        ganjiKo: STEMS[mp.stem].ko + BRANCHES[branch].ko,
        from: fromDate, to: toDate,
        year: fromDate.getUTCFullYear(),
        monthLabel: (fromDate.getUTCMonth() + 1) + '월',
        fullLabel: (fromDate.getUTCMonth() + 1) + '월',
        yearLabel: fromDate.getUTCFullYear(),
        stemGod: stemGod, branchGod: branchGod, score: score,
        tag: band.tag, band: band.key, line: band.line,
        tip: GOD_MONTH_TIP[stemGod],
        rels: rels,
        rangeLabel: (fromDate.getUTCFullYear() === 2027 ? '' : fromDate.getUTCFullYear() + ' ') +
          fmtRange(fromDate, toDate)
      });
    }
    return out;
  }

  /* ------------------------------------------------------------
   * 10. 문장 도우미 (조사 처리)
   * ---------------------------------------------------------- */

  function hasJong(word) {
    if (!word) { return false; }
    var c = word.charCodeAt(word.length - 1);
    if (c < 0xAC00 || c > 0xD7A3) { return false; }
    return (c - 0xAC00) % 28 !== 0;
  }

  function jongIndex(word) {
    if (!word) { return 0; }
    var c = word.charCodeAt(word.length - 1);
    if (c < 0xAC00 || c > 0xD7A3) { return 0; }
    return (c - 0xAC00) % 28;
  }

  // pair 예: '을/를', '이/가', '은/는', '과/와'
  function josa(word, pair) {
    var parts = pair.split('/');
    return word + (hasJong(word) ? parts[0] : parts[1]);
  }

  // '으로/로' 는 ㄹ 받침이면 '로'
  function josaRo(word) {
    var j = jongIndex(word);
    return word + (j === 0 || j === 8 ? '로' : '으로');
  }

  function elLabel(el) { return el + '(' + EL_HANJA[el] + ')'; }

  function ganjiLabel(stem, branch) {
    return STEMS[stem].ko + BRANCHES[branch].ko + '(' + STEMS[stem].han + BRANCHES[branch].han + ')';
  }

  var REL_HANJA = { 육합: '六合', 반합: '半合', 충: '沖', 형: '刑', 파: '破', 해: '害', 자형: '自刑', 천간합: '合', 천간충: '沖' };

  function branchRelSentence(rels) {
    var groups = {}, order = [];
    rels.forEach(function (r) {
      if (!groups[r.with]) { groups[r.with] = []; order.push(r.with); }
      groups[r.with].push(r.type + '(' + REL_HANJA[r.type] + ')');
    });
    return order.map(function (k) {
      var b = BRANCHES[k];
      return b.han + '(' + b.ko + ')' + (hasJong(b.ko) ? '과는' : '와는') + ' ' + groups[k].join('·');
    }).join(', ');
  }

  function stemRelSentence(rels) {
    var groups = {}, order = [];
    rels.forEach(function (r) {
      if (!groups[r.with]) { groups[r.with] = []; order.push(r.with); }
      groups[r.with].push(r.type + '(' + REL_HANJA[r.type] + ')');
    });
    return order.map(function (k) {
      var st = STEMS[k];
      return st.han + '(' + st.ko + ')' + (hasJong(st.ko) ? '과는' : '와는') + ' ' + groups[k].join('·');
    }).join(', ');
  }

  /* ------------------------------------------------------------
   * 11. 리포트 본문
   * ---------------------------------------------------------- */

  var DAY_MASTER = {
    0: { title: '큰 나무', text: '곧게 뻗는 큰 나무의 기운입니다. 한번 정한 방향을 오래 밀고 나가는 힘이 있고, 주변을 자연스럽게 키웁니다.' },
    1: { title: '풀과 덩굴', text: '유연하게 휘어지며 자라는 풀의 기운입니다. 부드럽게 상황을 받아들이면서도 자기 자리는 놓치지 않습니다.' },
    2: { title: '큰 불', text: '환하게 비추는 큰 불의 기운입니다. 존재만으로 분위기를 밝히고, 망설임 없이 앞장섭니다.' },
    3: { title: '촛불', text: '은은하게 주위를 밝히는 촛불의 기운입니다. 섬세하게 살피고 자기 색을 지키는 사람입니다.' },
    4: { title: '큰 산', text: '움직이지 않고 중심을 잡는 산의 기운입니다. 쉽게 흔들리지 않고 사람과 돈을 품습니다.' },
    5: { title: '기름진 흙', text: '무엇이든 자라게 하는 기름진 흙의 기운입니다. 실무를 챙기고 뒤에서 판을 정리합니다.' },
    6: { title: '큰 쇠', text: '단단하게 벼려진 쇠의 기운입니다. 기준이 분명하고 결단이 빠릅니다.' },
    7: { title: '보석', text: '다듬을수록 빛나는 보석의 기운입니다. 감각이 예리하고 완성도를 봅니다.' },
    8: { title: '큰 바다', text: '모든 물이 모이는 바다의 기운입니다. 생각이 넓고 유연하며 흐름을 읽는 눈이 있습니다.' },
    9: { title: '이슬비', text: '조용히 스며드는 이슬비의 기운입니다. 관찰이 세밀하고 겉으로 드러내지 않습니다.' }
  };

  var GOUN = {
    목: { color: '청록·연두', place: '동쪽', item: '화분이나 나무 소품', act: '아침 산책, 새 메뉴 기획', food: '신맛·잎채소' },
    화: { color: '붉은색·주황', place: '남쪽', item: '조명이나 향초', act: '사람 만나기, 촬영·발표', food: '쓴맛·따뜻한 차' },
    토: { color: '노랑·베이지', place: '가게 중앙', item: '도자기나 황토색 패브릭', act: '정리정돈, 장부 마감', food: '단맛·곡물' },
    금: { color: '흰색·은색', place: '서쪽', item: '금속 소품이나 시계', act: '계약서 검토, 정리와 폐기', food: '매운맛·견과' },
    수: { color: '검정·남색', place: '북쪽', item: '물그릇이나 수경식물', act: '독서, 충분한 수면, 이동', food: '짠맛·해조류' }
  };

  function seunHeadline(score) {
    if (score >= 80) { return '돈이 크게 트이는 해'; }
    if (score >= 68) { return '재물의 흐름이 살아나는 해'; }
    if (score >= 56) { return '차곡차곡 쌓이는 해'; }
    if (score >= 44) { return '관리와 정리가 필요한 해'; }
    return '지키는 쪽이 이기는 해';
  }

  function keywordSet(stemGod, branchGod, rels) {
    var byGod = {
      정재: ['단단한 현금흐름', '단가 정산', '반복 매출'],
      편재: ['새로운 매출처', '과감한 확장', '영업'],
      정관: ['자리와 평판', '공식 계약', '인증'],
      편관: ['일이 몰리는 해', '책임', '체력 관리'],
      식신: ['내 상품', '꾸준한 실행', '재방문'],
      상관: ['콘텐츠·영업', '입소문', '감각'],
      정인: ['문서·자격', '신뢰 쌓기', '배움'],
      편인: ['생각이 많은 해', '준비', '정리'],
      비견: ['내 힘으로', '동업·협업', '분담'],
      겁재: ['경쟁', '지출 경계', '돈거래 주의']
    };
    var k = (byGod[stemGod] || byGod['정재']).slice();
    if (branchGod && GOD_GROUP[branchGod] === '재성') { k.push('재물 그릇'); }
    rels.forEach(function (r) {
      if (r.type === '충') { k.push('자리 이동'); }
      if (r.type === '육합' || r.type === '반합') { k.push('사람을 통한 돈'); }
      if (r.type === '형') { k.push('문서 정리'); }
    });
    var seen = {}, out = [];
    k.forEach(function (w) {
      if (!seen[w] && out.length < 3) { seen[w] = 1; out.push(w); }
    });
    ['한 해의 기회', '현금 흐름', '건강한 루틴'].forEach(function (w) {
      if (out.length < 3 && !seen[w]) { seen[w] = 1; out.push(w); }
    });
    return out;
  }

  function buildReport(ctx) {
    var p = ctx.pillars, s = ctx.seun, y = ctx.yong, st = ctx.strength, el = ctx.elScore;
    var dayLabel = p.day ? ganjiLabel(p.day.stem, p.day.branch) : '';
    var dayMaster = STEMS[p.day.stem];
    var dayName = dayMaster.ko + dayMaster.el + '(' + dayMaster.han + EL_HANJA[dayMaster.el] + ')';
    var who = ctx.name ? ctx.name + ' 님' : '고객님';

    var months = ctx.months.slice();
    var good = months.slice().sort(function (a, b) { return b.score - a.score; });
    var bad = months.slice().sort(function (a, b) { return a.score - b.score; });
    var bestMonths = good.slice(0, 3);
    var worstMonths = bad.slice(0, 3);

    var branchRelText = branchRelSentence(s.rels);
    var stemRelText = stemRelSentence(s.stemRels);

    /* --- 총평 --- */
    var overview = [];
    overview.push(
      '2027년은 정미(丁未)년입니다. 하늘에서는 丁火가, 땅에서는 未土가 함께 오는 해입니다. ' +
      who + '의 일간은 ' + dayName + '입니다. 일간 기준으로 丁火는 ' + s.stemGod + ', ' +
      '未土는 ' + josa(s.branchGod, '으로/로') + ' 들어옵니다. ' +
      '그래서 올해 돈의 성격은 "' + GOD_FLOW[s.stemGod] + '"에 가깝습니다. ' +
      GOD_STORY[s.stemGod] + '라는 뜻이기도 합니다.'
    );

    var weakest = ELEMENTS[0];
    ELEMENTS.forEach(function (e) { if (el.pct[e] < el.pct[weakest]) { weakest = e; } });
    overview.push(
      '재물 지수는 100점 만점에 ' + s.score + '점입니다. "' + s.headline + '"' +
      (hasJong(s.headline) ? '이라고' : '라고') + ' 읽습니다. ' +
      '사주에서 ' + elLabel(y.el) + ' 기운이 ' + el.pct[y.el] + '%로 ' +
      (el.pct[y.el] < 10 ? '거의 비어 있고 ' : (el.pct[y.el] < 18 ? '얇게 자리하고 ' : '자리를 잡고 ')) +
      (el.pct[weakest] === el.pct[y.el]
        ? '가장 얇은 축입니다. '
        : '가장 얇은 축은 ' + elLabel(weakest) + '(' + el.pct[weakest] + '%)입니다. ') +
      '올해는 ' + josa(elLabel(y.el), '을/를') + ' 채우는 쪽으로 움직일 때 흐름이 트입니다.'
    );

    var relSentence = '';
    if (branchRelText) {
      relSentence += '未土가 ' + branchRelText + '으로 사주와 얽혀 있습니다. ';
    } else {
      relSentence += '未土가 사주 지지와 크게 부딪히지 않아 무난하게 흐릅니다. ';
    }
    if (stemRelText) {
      relSentence += '천간으로도 ' + stemRelText + '의 관계가 있습니다. ';
    }
    overview.push(
      relSentence +
      (s.rels.some(function (r) { return r.type === '충'; })
        ? '충(沖)이 걸린 자리는 자리 이동이나 계약 변경으로 나타나기 쉬우니, 일정과 문서를 한 번 더 확인하세요. '
        : '') +
      '가장 힘이 실리는 달은 ' + bestMonths[0].rangeLabel + ' ' + bestMonths[0].ganjiKo + '월이고, ' +
      '가장 조심할 달은 ' + worstMonths[0].rangeLabel + ' ' + worstMonths[0].ganjiKo + '월입니다.'
    );

    /* --- 재물 그릇 --- */
    var jaeScore = el.pct[ELEMENTS[(EL_INDEX[st.dayEl] + 2) % 5]] || 0;
    var stars = jaeScore >= 30 ? 5 : jaeScore >= 22 ? 4 : jaeScore >= 15 ? 3 : jaeScore >= 8 ? 2 : 1;
    var vesselText = {
      5: '재물을 담는 그릇이 큰 편입니다. 번 돈이 그대로 쌓이지 않아도, 판을 키우는 데 쓰면 오래 남습니다.',
      4: '재물 그릇이 단단합니다. 한 번 만든 수익 구조가 쉽게 무너지지 않습니다.',
      3: '그릇은 평범하지만 꾸준합니다. 크게 벌기보다 반복되는 수입을 늘리는 쪽이 맞습니다.',
      2: '돈이 들어와도 머무는 힘이 약합니다. 통장을 나누고 자동이체로 묶어 두는 방식이 잘 맞습니다.',
      1: '돈이 스치는 사주입니다. 오래 들고 있기보다 재고·설비·교육처럼 구조로 바꾸는 편이 유리합니다.'
    }[stars];

    /* --- 사업 / 이직 / 투자 --- */
    var business = [];
    business.push(
      '사업 확장은 ' + bestMonths[0].rangeLabel + '과 ' + bestMonths[1].rangeLabel + '에 힘이 실립니다. ' +
      '이 두 구간에 새 메뉴·새 채널·제휴 제안을 실제로 꺼내 보세요. ' +
      '특히 ' + bestMonths[0].ganjiKo + '월은 ' + GOD_ADVICE[bestMonths[0].stemGod]
    );
    var contractMonths = months.filter(function (m) {
      return m.stemGod === '정관' || m.branchGod === '정관';
    });
    business.push(contractMonths.length
      ? '계약과 재계약은 ' + contractMonths.slice(0, 2).map(function (m) { return m.rangeLabel; }).join(', ') +
        ' 구간이 가장 매끄럽습니다. 조건은 문서로 남기세요.'
      : '계약과 재계약은 급하게 밀지 말고, ' + bestMonths[0].rangeLabel + ' 이후로 미루는 편이 안전합니다.');
    business.push(
      '반대로 ' + worstMonths[0].rangeLabel + '(' + worstMonths[0].ganjiKo + '월)에는 신규 투자·대출·동업 이야기를 미루세요. ' +
      (worstMonths[0].rels.length
        ? '사주와 ' + worstMonths[0].rels.map(function (r) { return r.type; }).join('·') + '이 걸려 판단이 흐려지기 쉬운 구간입니다.'
        : '지출이 새기 쉬운 구간입니다.')
    );

    var investment = [];
    investment.push(
      '사주에서 재성은 ' + jaeScore + '%입니다. ' +
      (st.label === '신강'
        ? '기운이 강한 편이라 밀어붙이는 투자가 통할 수 있지만, 그만큼 손실도 크게 나옵니다. 한 곳에 몰지 마세요.'
        : '기운이 약한 편이라 크게 거는 투자보다 적립과 분산이 맞습니다. 수익률보다 현금흐름을 먼저 보세요.')
    );
    var invWindow = months.filter(function (m) { return m.score >= 60; }).slice(0, 2);
    investment.push(invWindow.length
      ? '자금을 움직일 창은 ' + invWindow.map(function (m) { return m.rangeLabel + '(' + m.ganjiKo + '월)'; }).join(', ') +
        '입니다. 결정은 이 구간에 하고, 나머지 달에는 관망하세요.'
      : '올해는 투자 창이 좁습니다. 큰 결정은 2028년으로 넘기고 현금을 쌓는 쪽이 낫습니다.');
    investment.push('공통적으로 ' + worstMonths.slice(0, 2).map(function (m) { return m.rangeLabel; }).join(', ') +
      '에는 어떤 형태의 투자도 피하세요.');

    var job = [];
    job.push(
      st.label === '신강'
        ? '일이 주어지는 자리보다 내가 판을 만드는 자리가 맞습니다. 올해는 새 일을 벌이기보다 이미 하는 일의 구조를 바꾸는 쪽이 이득입니다.'
        : '혼자 밀어붙이기보다 조직이나 팀 안에서 힘을 내는 편이 맞습니다. 올해는 내 자리를 넓혀 주는 제안을 받아들일 만합니다.'
    );
    var jobMonths = months.filter(function (m) {
      return m.stemGod === '정관' || m.stemGod === '편관' || m.branchGod === '정관';
    });
    job.push(jobMonths.length
      ? '이직·직책 변경·새 제안은 ' + jobMonths.slice(0, 3).map(function (m) { return m.rangeLabel; }).join(', ') +
        '에 움직이면 결과가 남습니다. 면접과 미팅 날짜를 이 구간에 잡으세요.'
      : '올해는 크게 옮기기보다 지금 자리에서 실적을 쌓는 편이 낫습니다. 이동은 내년으로 미루세요.');

    /* --- 피해야 할 달 --- */
    var cautionSrc = months.filter(function (m) { return m.band === 'watch' || m.band === 'low'; })
      .sort(function (a, b) { return a.score - b.score; });
    if (cautionSrc.length < 2) {
      worstMonths.forEach(function (m) {
        if (cautionSrc.length < 2 && cautionSrc.indexOf(m) < 0) { cautionSrc.push(m); }
      });
    }
    cautionSrc = cautionSrc.slice(0, 3);
    var caution = cautionSrc.map(function (m) {
      var relWords = m.rels.map(function (r) { return r.type; }).join('·');
      var lastRel = m.rels.length ? m.rels[m.rels.length - 1].type : '';
      var reason = m.rels.length
        ? '사주와 ' + relWords + (hasJong(lastRel) ? '이' : '가') + ' 부딪힙니다.'
        : '기운이 비켜 가는 달입니다.';
      return {
        rangeLabel: m.rangeLabel, ganjiKo: m.ganjiKo, score: m.score,
        why: reason,
        tip: m.stemGod === '겁재' || m.stemGod === '비견'
          ? '지출·외상·보증을 정리하고, 큰 결제는 다음 달로 미루세요.'
          : (m.band === 'low' || m.band === 'watch'
            ? '새 계약과 큰 지출을 미루고, 이미 있는 일을 마무리하는 데 쓰세요.'
            : '무리한 확장보다 내부 정리에 쓰면 손실이 적습니다.')
      };
    });

    /* --- 개운법 --- */
    var goun = GOUN[y.el];
    var habits = [
      { k: '색', v: goun.color + ' 계열을 유니폼이나 소품에 한 번씩 써 보세요.' },
      { k: '자리', v: goun.place + ' 자리에 중요한 서류나 계산기를 두면 결정이 빨라집니다.' },
      { k: '물건', v: josa(goun.item, '을/를') + ' 가게나 책상에 하나 두세요.' },
      { k: '행동', v: goun.act + '를 일과에 넣으세요.' },
      { k: '음식', v: josa(goun.food, '이/가') + ' 기운을 채웁니다.' }
    ];

    var closing =
      '정리하면 2027년은 "' + s.headline + '"입니다. ' + elLabel(y.el) + ' 기운을 일상에 조금씩 넣고, ' +
      bestMonths[0].rangeLabel + '에 승부를 걸고, ' + worstMonths[0].rangeLabel + '에는 지키는 쪽을 택하세요. ' +
      '그것만 지켜도 이 해의 재물 흐름은 훨씬 편해집니다.';

    return {
      who: who,
      dayName: dayName,
      dayLabel: dayLabel,
      monthNote: '2027년 1월은 병오년의 마지막 달(계축월)이라 새해 운에 넣지 않았습니다. 정미년의 운은 입춘인 2027년 2월 4일부터 시작됩니다.',
      seun: {
        year: 2027, han: '丁未', score: s.score, headline: s.headline,
        keywords: s.keywords, stemGod: s.stemGod, branchGod: s.branchGod,
        summary: '일간 ' + dayName + ' 기준, 丁火는 ' + s.stemGod + ', 未土는 ' + s.branchGod + '. ' + GOD_FLOW[s.stemGod] + '.',
        advice: GOD_ADVICE[s.stemGod]
      },
      overview: overview,
      moneyVessel: { stars: stars, text: vesselText, jaeScore: jaeScore },
      business: business,
      investment: investment,
      job: job,
      habits: habits,
      closing: closing,
      caution: caution,
      bestMonths: bestMonths,
      worstMonths: worstMonths
    };
  }

  /* ------------------------------------------------------------
   * 12. 메인
   * ---------------------------------------------------------- */

  function compute(input) {
    input = input || {};
    var name = (input.name ? String(input.name).trim() : '');
    var gender = input.gender === 'male' ? 'male' : 'female';
    var calendar = input.calendar === 'lunar' ? 'lunar' : 'solar';
    var y = parseInt(input.y, 10), m = parseInt(input.m, 10), d = parseInt(input.d, 10);
    var leap = !!input.leap;
    var hourIdx = (input.hour !== null && input.hour !== undefined && input.hour !== '')
      ? parseInt(input.hour, 10) : null;

    if (!y || !m || !d) { return { ok: false, error: '생년월일을 입력해 주세요.' }; }
    if (y < 1930 || y > 2026) { return { ok: false, error: '1930년부터 2026년 출생까지 볼 수 있어요.' }; }

    var solar;
    if (calendar === 'lunar') {
      solar = lunarToSolar(y, m, d, leap);
      if (!solar) { return { ok: false, error: '음력 날짜를 확인해 주세요. (윤달 여부 포함)' }; }
    } else {
      if (m < 1 || m > 12 || d < 1 || d > daysInMonth(y, m)) {
        return { ok: false, error: '생년월일을 확인해 주세요.' };
      }
      solar = { y: y, m: m, d: d };
    }
    if (hourIdx !== null && (hourIdx < 0 || hourIdx > 11)) { hourIdx = null; }

    var pillars = buildPillars(solar, hourIdx);
    var natalBranches = [pillars.year.branch, pillars.month.branch, pillars.day.branch];
    if (pillars.hour) { natalBranches.push(pillars.hour.branch); }

    var elScore = elementScores(pillars);
    var strength = strengthAnalysis(pillars, elScore);
    var yong = yongsinOf(pillars, strength, elScore);

    // 2027 정미년 세운
    var seunStem = 3, seunBranch = 7;
    var seunStemGod = tenGod(pillars.day.stem, seunStem);
    var seunBranchGod = tenGod(pillars.day.stem, HIDDEN[seunBranch][0].s);
    var seunRels = branchRelations(seunBranch, natalBranches);
    var stemRels = [];
    [pillars.year.stem, pillars.month.stem, pillars.day.stem]
      .concat(pillars.hour ? [pillars.hour.stem] : [])
      .forEach(function (st) {
        var seen = stemRels.some(function (r) { return r.with === st; });
        if (seen) { return; }
        if (hasPair(STEM_HAP, st, seunStem)) { stemRels.push({ type: '천간합', with: st }); }
        else if (hasPair(STEM_CHUNG, st, seunStem)) { stemRels.push({ type: '천간충', with: st }); }
      });

    var seunScore = moneyScore(seunStemGod, seunBranchGod, seunRels,
      [STEMS[seunStem].el, BRANCHES[seunBranch].el], yong.el, yong.heisin, strength.label);
    if (stemRels.some(function (r) { return r.type === '천간합'; })) { seunScore += 3; }
    if (stemRels.some(function (r) { return r.type === '천간충'; })) { seunScore -= 3; }
    seunScore = clamp(Math.round(seunScore), 8, 97);

    var months = monthsOf2027(pillars, yong.el, yong.heisin, strength.label);

    var seun = {
      stem: seunStem, branch: seunBranch, stemGod: seunStemGod, branchGod: seunBranchGod,
      rels: seunRels, stemRels: stemRels, score: seunScore,
      headline: seunHeadline(seunScore),
      keywords: keywordSet(seunStemGod, seunBranchGod, seunRels)
    };

    var report = buildReport({
      name: name, gender: gender, solar: solar, pillars: pillars,
      elScore: elScore, strength: strength, yong: yong, seun: seun, months: months
    });

    return {
      ok: true,
      input: { name: name, gender: gender, calendar: calendar, leap: leap, hour: hourIdx },
      solar: solar,
      lunar: solarToLunar(solar.y, solar.m, solar.d),
      pillars: pillars,
      dayMaster: {
        stem: pillars.day.stem,
        han: STEMS[pillars.day.stem].han,
        ko: STEMS[pillars.day.stem].ko,
        el: STEMS[pillars.day.stem].el,
        yy: STEMS[pillars.day.stem].yy,
        title: DAY_MASTER[pillars.day.stem].title,
        text: DAY_MASTER[pillars.day.stem].text
      },
      elements: elScore,
      strength: strength,
      yongsin: yong,
      seun: report.seun,
      months: months,
      report: report
    };
  }

  return {
    compute: compute,
    _internal: {
      STEMS: STEMS, BRANCHES: BRANCHES, HOURS: HOURS, ELEMENTS: ELEMENTS,
      EL_COLOR: EL_COLOR, EL_COLOR_SOFT: EL_COLOR_SOFT, EL_HANJA: EL_HANJA,
      EL_STORY: EL_STORY, tenGod: tenGod, lunarToSolar: lunarToSolar,
      solarToLunar: solarToLunar, dayPillarIndex: dayPillarIndex,
      termTable: termTable, termNames: CAL.terms.names, ganjiIndex: ganjiIndex,
      lunarLeapMonth: lunarLeapMonth, lunarMonthLen: lunarMonthLen,
      lunarYearRange: lunarYearRange, jdnFromYmd: jdnFromYmd, josa: josa,
      buildPillars: buildPillars, elementScores: elementScores, strengthAnalysis: strengthAnalysis
    }
  };
});
