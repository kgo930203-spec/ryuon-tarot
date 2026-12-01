/* ==========================================================
   류온 티 타로 · app
   ========================================================== */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var state = {
    theme: null,        // 'all' | 'love' | 'work' | 'rest' | null
    hand: [],           // 지금 펼쳐진 카드 5장
    chosen: null,       // 고른 카드
    lastCard: null,     // 결과 카드
    flipping: false,
    lastUrl: null,
    edited: false       // 저장된(사장님 수정) 메뉴가 적용 중인지
  };

  var FAN_SIZE = 5;
  var LS_KEY = 'ryuon-tea-tarot:deck:v1';

  /* ---------- 저장된 메뉴 (localStorage) ---------- */
  function deepClone(o) { return JSON.parse(JSON.stringify(o)); }

  function isEdited() {
    try { return !!localStorage.getItem(LS_KEY); } catch (e) { return false; }
  }

  function normalizeCard(raw, idx) {
    raw = raw || {};
    var menu = raw.menu || {};
    var pair = raw.pairing || {};
    var reading = raw.reading || {};
    var themes = raw.themes || {};
    return {
      id: raw.id || ('custom-' + Date.now().toString(36) + '-' + idx),
      num: raw.num || '',
      name: (raw.name || '').trim() || '새 타로 카드',
      en: raw.en || 'RYUON TEA TAROT',
      mood: raw.mood || '오늘의 기운',
      symbol: raw.symbol || '류온의 한 잔',
      summary: raw.summary || '새로 추가한 메뉴로 뽑은 오늘의 카드',
      art: raw.art || artForSeed(idx),
      menu: {
        name: (menu.name || '').trim() || '메뉴 이름',
        price: Number(menu.price) || 0,
        cat: menu.cat || '류온 메뉴'
      },
      menuWhy: raw.menuWhy || '사장님이 새로 추가한 메뉴입니다.',
      pairing: {
        name: (pair.name || '').trim() || '페어링 디저트',
        price: Number(pair.price) || 0,
        why: pair.why || '함께 곁들이기 좋은 디저트입니다.'
      },
      reading: {
        overall: reading.overall || '새로 추가된 카드의 기운입니다. 오늘은 평소와 다른 선택을 한 번 해 보세요. 낯선 쪽으로 반 발짝만 움직여도 하루의 결이 달라집니다.',
        work: reading.work || '새로 시작하는 일에 작은 기회가 붙습니다. 완벽하게 준비되기 전에 한 번 시도해 보세요.',
        love: reading.love || '새로운 사람에게 마음을 열어도 좋은 날. 다만 서두르지 말고 대화의 속도를 상대에게 맞춰 주세요.'
      },
      word: raw.word || '오늘의 한 잔은, 새로운 시작에 바치는 잔.',
      themes: {
        all: themes.all || '오늘은 새로운 쪽으로 반 발짝 움직여 보세요.',
        love: themes.love || '새로운 인연이 인사를 건넬 수 있는 날입니다.',
        work: themes.work || '새 메뉴, 새 아이디어를 꺼내 놓기 좋은 날입니다.',
        rest: themes.rest || '낯선 차 한 잔으로 기분을 바꿔 보세요.'
      },
      visible: raw.visible !== false
    };
  }

  function applyDeck(cards) {
    DECK.length = 0;
    Array.prototype.push.apply(DECK, cards);
  }

  function persistDeck() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(DECK)); return true; }
    catch (e) { return false; }
  }

  function loadStoredDeck() {
    var raw = null;
    try { raw = localStorage.getItem(LS_KEY); } catch (e) { return; }
    if (!raw) return;
    try {
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr) || !arr.length) return;
      applyDeck(arr.map(normalizeCard));
      state.edited = true;
    } catch (e) { /* 손상된 저장값은 무시하고 기본 메뉴 사용 */ }
  }

  /* ---------- 유틸 ---------- */
  function won(n) { return n.toLocaleString('ko-KR') + '원'; }

  function todayLabel() {
    try {
      return new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' }).format(new Date());
    } catch (e) {
      var d = new Date();
      return (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
    }
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-on'); }, 2600);
  }

  function showScreen(id) {
    $$('.screen').forEach(function (s) { s.classList.toggle('is-active', s.id === id); });
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
  }

  /* ---------- 테마 ---------- */
  function renderThemes() {
    var box = $('#themes');
    box.innerHTML = THEMES.map(function (t) {
      return '<button type="button" class="theme" aria-pressed="false" data-theme="' + t.key + '">' +
        '<span class="theme__label">' + t.label + '</span>' +
        '<span class="theme__hint">' + t.hint + '</span>' +
        '</button>';
    }).join('');

    box.addEventListener('click', function (e) {
      var btn = e.target.closest('.theme');
      if (!btn) return;
      var key = btn.getAttribute('data-theme');
      state.theme = (state.theme === key) ? null : key;
      $$('.theme', box).forEach(function (b) {
        var on = b.getAttribute('data-theme') === state.theme;
        b.classList.toggle('is-selected', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var label = state.theme ? THEMES.filter(function (t) { return t.key === state.theme; })[0].label : '';
      $('#pickHint').textContent = state.theme
        ? '‘' + label + '’의 기운으로 읽어 드릴게요. 끌리는 카드를 눌러 주세요.'
        : '숨을 한 번 고르고, 끌리는 카드를 눌러 주세요.';
    });
  }

  /* ---------- 카드 펼치기 ---------- */
  function dealCards() {
    var fan = $('#fan');
    fan.classList.remove('is-locked');
    state.flipping = false;
    state.chosen = null;

    var pool = DECK.filter(function (c) { return c.visible !== false; });
    if (!pool.length) pool = DECK.slice();
    var n = Math.min(FAN_SIZE, pool.length);
    state.hand = shuffle(pool).slice(0, n);
    fan.classList.toggle('fan--few', n < 4);

    fan.innerHTML = state.hand.map(function (card, i) {
      return '<button type="button" class="fan__card" data-index="' + i + '" aria-label="' + (i + 1) + '번째 타로 카드 뒤집기">' +
        '<span class="fan__inner">' +
          '<span class="fan__face fan__face--back">' + CARD_BACK_SVG + '</span>' +
          '<span class="fan__face fan__face--front">' + card.art + '</span>' +
        '</span>' +
      '</button>';
    }).join('');
  }

  function bindFan() {
    $('#fan').addEventListener('click', function (e) {
      var btn = e.target.closest('.fan__card');
      if (!btn || state.flipping || $('#fan').classList.contains('is-locked')) return;
      var card = state.hand[Number(btn.getAttribute('data-index'))];
      if (!card) return;

      state.flipping = true;
      state.chosen = card;
      $('#fan').classList.add('is-locked');
      btn.classList.add('is-flipped');

      if (navigator.vibrate) { try { navigator.vibrate(12); } catch (err) { /* 무시 */ } }

      setTimeout(function () {
        renderResult(card);
        showScreen('screen-result');
        state.flipping = false;
      }, 1150);
    });
  }

  /* ---------- 결과 ---------- */
  function renderResult(card) {
    state.lastCard = card;
    var themeObj = state.theme ? THEMES.filter(function (t) { return t.key === state.theme; })[0] : null;
    var quest = '';
    if (themeObj) {
      quest = '<div class="quest">' +
        '<span class="quest__label">지금 마음에 물으신 것 · ' + themeObj.label + '</span>' +
        '<p class="quest__text">' + card.themes[themeObj.key] + '</p>' +
      '</div>';
    }

    var html =
      '<div class="result">' +
        '<div class="result__top">' +
          '<p class="eyebrow">오늘의 카드 · Tea Tarot</p>' +
          '<span class="result__num">CARD ' + card.num + '</span>' +
        '</div>' +

        '<div class="hero">' +
          '<div class="hero__card">' + card.art + '</div>' +
          '<h2 class="hero__name" id="resultTitle">' + card.name + '</h2>' +
          '<p class="hero__en">' + card.en + '</p>' +
          '<p class="hero__summary">' + card.summary + '</p>' +
          '<div class="hero__moods">' +
            '<span class="chip">' + card.mood + '</span>' +
            '<span class="chip">' + todayLabel() + '</span>' +
          '</div>' +
        '</div>' +

        quest +

        '<section class="sect">' +
          '<h3 class="sect__label">전반운</h3>' +
          '<p class="sect__body">' + card.reading.overall + '</p>' +
        '</section>' +
        '<section class="sect">' +
          '<h3 class="sect__label">일 · 재물</h3>' +
          '<p class="sect__body">' + card.reading.work + '</p>' +
        '</section>' +
        '<section class="sect">' +
          '<h3 class="sect__label">인연 · 관계</h3>' +
          '<p class="sect__body">' + card.reading.love + '</p>' +
        '</section>' +

        '<div class="word">' +
          '<span class="word__label">오늘의 한마디</span>' +
          '<p class="word__text">' + card.word + '</p>' +
        '</div>' +

        '<section class="rec" aria-label="오늘의 추천 류온 메뉴">' +
          '<div class="rec__head">' +
            '<p class="rec__eyebrow">TODAY’S CUP</p>' +
            '<p class="rec__kicker">이 카드의 기운에 맞는 류온의 한 잔</p>' +
          '</div>' +
          '<div class="rec__body">' +
            '<div class="rec__menu">' +
              '<span class="rec__name">' + card.menu.name + '</span>' +
              '<span class="rec__price">' + won(card.menu.price) + '</span>' +
            '</div>' +
            '<p class="rec__cat">' + card.menu.cat + '</p>' +
            '<p class="rec__why">' + card.menuWhy + '</p>' +
            '<div class="pair">' +
              '<span class="pair__label">＋ 함께 곁들이기 좋은 디저트</span>' +
              '<div class="pair__menu">' +
                '<span class="pair__name">' + card.pairing.name + '</span>' +
                '<span class="pair__price">' + won(card.pairing.price) + '</span>' +
              '</div>' +
              '<p class="pair__why">' + card.pairing.why + '</p>' +
            '</div>' +
            '<p class="rec__src">' + (isEdited()
              ? '류온 행궁동점 메뉴 · 사장님이 직접 수정한 가격입니다. 매장 사정에 따라 달라질 수 있습니다.'
              : RYUON_MENU_SOURCE + ' · 매장 사정에 따라 달라질 수 있습니다.') + '</p>' +
          '</div>' +
        '</section>' +

        '<div class="actions">' +
          '<button class="btn btn--primary" type="button" id="shareBtn">인스타 공유용 카드 보기</button>' +
          '<button class="btn btn--ghost" type="button" id="againBtn">다른 카드 뽑기</button>' +
        '</div>' +

        '<button class="year" type="button" id="yearBtn">' +
          '<span>' +
            '<span class="year__label">2027 丁未年 · 신년운세</span>' +
            '<span class="year__title">정미년 상세 재물운 보러가기</span>' +
          '</span>' +
          '<span class="year__arrow" aria-hidden="true">→</span>' +
        '</button>' +

        '<p class="result__foot">류온 행궁동점 · 수원시 팔달구 창룡대로7번길 16<br>' +
          '<button class="ownerlink" type="button" id="openEditorResult">메뉴 편집 · 사장님용</button>' +
        '</p>' +
      '</div>';

    $('#resultBody').innerHTML = html;
    $('#shareBtn').addEventListener('click', function () { openShare(card); });
    $('#againBtn').addEventListener('click', function () {
      dealCards();
      $('#pickHint').textContent = '한 장 더. 이번엔 다른 카드가 끌릴 거예요.';
      showScreen('screen-pick');
    });
    $('#yearBtn').addEventListener('click', function () { window.location.href = './saju/'; });
    $('#openEditorResult').addEventListener('click', function () { openEditor('result'); });
  }

  /* ---------- 모달 ---------- */
  var lastFocus = null;

  function openModal(which) {
    lastFocus = document.activeElement;
    var el = $('#shareModal');
    el.hidden = false;
    document.body.style.overflow = 'hidden';
    var x = $('.modal__x', el);
    if (x) setTimeout(function () { try { x.focus({ preventScroll: true }); } catch (e) {} }, 40);
  }

  function closeModal(which) {
    var el = $('#shareModal');
    if (!el) return;
    el.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }

  document.addEventListener('click', function (e) {
    var closer = e.target.closest('[data-close]');
    if (closer) closeModal(closer.getAttribute('data-close'));
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!$('#shareModal').hidden) closeModal('share');
  });

  /* ---------- 공유 카드 ---------- */
  function openShare(card) {
    state.lastCard = card;
    $('#storyCard').innerHTML =
      '<div class="story__brand">류온</div>' +
      '<div class="story__tag">RYUON TEA TAROT</div>' +
      '<div class="story__art">' + card.art + '</div>' +
      '<div class="story__name">' + card.name + '</div>' +
      '<div class="story__en">' + card.en + '</div>' +
      '<p class="story__summary">' + card.summary + '</p>' +
      '<div class="story__rule"></div>' +
      '<div class="story__pick">오늘의 차</div>' +
      '<p class="story__menu">' + card.menu.name + '</p>' +
      '<p class="story__price">' + won(card.menu.price) + ' · ' + card.pairing.name + '</p>' +
      '<p class="story__word">' + card.word + '</p>' +
      '<div class="story__foot">류온 행궁동점 · 수원시 팔달구 창룡대로7번길 16<br>오늘의 차 한 잔, 류온에서</div>';
    openModal('share');
  }

  /* ---------- 스토리 카드 PNG (1080×1920) ---------- */
  var W = 1080, H = 1920;

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function setSpacing(ctx, px) {
    try { ctx.letterSpacing = px + 'px'; } catch (e) { /* 미지원 브라우저 */ }
  }

  function wrapText(ctx, text, maxWidth) {
    var words = text.split(' ');
    var lines = [], line = '';
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = words[i];
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function loadSvg(svg) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }

  function drawStoryInto(canvas, card, done) {
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');

    // 배경
    var g = ctx.createRadialGradient(W / 2, 240, 60, W / 2, H / 2, H * 0.85);
    g.addColorStop(0, '#FAF6ED');
    g.addColorStop(0.55, '#F2EBDD');
    g.addColorStop(1, '#E8DDC8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // 테두리
    ctx.strokeStyle = 'rgba(176,137,74,.62)';
    ctx.lineWidth = 2;
    ctx.strokeRect(64, 64, W - 128, H - 128);
    ctx.strokeStyle = 'rgba(176,137,74,.28)';
    ctx.lineWidth = 1;
    ctx.strokeRect(82, 82, W - 164, H - 164);

    // 브랜드
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#28402F';
    ctx.font = '600 46px "Noto Serif KR","Noto Serif CJK KR","AppleMyungjo",serif';
    setSpacing(ctx, 14);
    ctx.fillText('류온', W / 2, 176);

    ctx.fillStyle = '#B0894A';
    ctx.font = '600 19px "Noto Sans KR","Noto Sans CJK KR","Apple SD Gothic Neo",sans-serif';
    setSpacing(ctx, 9);
    ctx.fillText('RYUON TEA TAROT', W / 2, 220);

    ctx.strokeStyle = 'rgba(176,137,74,.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 60, 252);
    ctx.lineTo(W / 2 + 60, 252);
    ctx.stroke();

    var ax = (W - 470) / 2, ay = 300, aw = 470, ah = 705;

    loadSvg(card.art).then(function (img) {
      if (img) {
        ctx.save();
        roundRect(ctx, ax, ay, aw, ah, 4);
        ctx.clip();
        ctx.drawImage(img, ax, ay, aw, ah);
        ctx.restore();
      }
      ctx.strokeStyle = 'rgba(176,137,74,.45)';
      ctx.lineWidth = 1.4;
      roundRect(ctx, ax, ay, aw, ah, 4);
      ctx.stroke();

      var y = ay + ah + 90;

      ctx.textAlign = 'center';
      ctx.fillStyle = '#28402F';
      ctx.font = '600 58px "Noto Serif KR","Noto Serif CJK KR","AppleMyungjo",serif';
      setSpacing(ctx, 2);
      ctx.fillText(card.name, W / 2, y);

      ctx.fillStyle = '#B0894A';
      ctx.font = '500 18px "Noto Sans KR","Noto Sans CJK KR",sans-serif';
      setSpacing(ctx, 8);
      ctx.fillText(card.en, W / 2, y + 42);

      ctx.fillStyle = '#4A5349';
      ctx.font = '400 32px "Noto Serif KR","Noto Serif CJK KR",serif';
      setSpacing(ctx, 0);
      var lines = wrapText(ctx, card.summary, W - 300).slice(0, 2);
      lines.forEach(function (line, i) {
        ctx.fillText(line, W / 2, y + 108 + i * 46);
      });

      var ry = y + 108 + lines.length * 46 + 16;

      ctx.strokeStyle = 'rgba(176,137,74,.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 40, ry);
      ctx.lineTo(W / 2 + 40, ry);
      ctx.stroke();

      ctx.fillStyle = '#B0894A';
      ctx.font = '500 18px "Noto Sans KR","Noto Sans CJK KR",sans-serif';
      setSpacing(ctx, 7);
      ctx.fillText('오늘의 차', W / 2, ry + 44);

      ctx.fillStyle = '#28402F';
      ctx.font = '600 40px "Noto Serif KR","Noto Serif CJK KR",serif';
      setSpacing(ctx, 0);
      ctx.fillText(card.menu.name, W / 2, ry + 100);

      ctx.fillStyle = '#6C8172';
      ctx.font = '400 24px "Noto Sans KR","Noto Sans CJK KR",sans-serif';
      ctx.fillText(won(card.menu.price) + '  ·  ' + card.pairing.name + ' 페어링', W / 2, ry + 144);

      // 오늘의 한마디
      if (card.word) {
        ctx.strokeStyle = 'rgba(176,137,74,.35)';
        ctx.beginPath();
        ctx.moveTo(W / 2 - 28, ry + 186);
        ctx.lineTo(W / 2 + 28, ry + 186);
        ctx.stroke();
        ctx.fillStyle = 'rgba(58,86,65,.92)';
        ctx.font = '400 27px "Noto Serif KR","Noto Serif CJK KR",serif';
        setSpacing(ctx, 0);
        wrapText(ctx, card.word, W - 300).slice(0, 2).forEach(function (line, i) {
          ctx.fillText(line, W / 2, ry + 228 + i * 40);
        });
      }

      // 하단 상호
      ctx.fillStyle = 'rgba(74,83,73,.78)';
      ctx.font = '400 21px "Noto Sans KR","Noto Sans CJK KR",sans-serif';
      setSpacing(ctx, 1);
      ctx.fillText('류온 행궁동점', W / 2, H - 170);
      ctx.fillStyle = 'rgba(74,83,73,.6)';
      ctx.font = '400 19px "Noto Sans KR","Noto Sans CJK KR",sans-serif';
      ctx.fillText('수원시 팔달구 창룡대로7번길 16 · 수원천 앞', W / 2, H - 134);
      ctx.fillStyle = 'rgba(176,137,74,.95)';
      ctx.font = '500 19px "Noto Serif KR","Noto Serif CJK KR",serif';
      setSpacing(ctx, 4);
      ctx.fillText('오늘의 차 한 잔, 류온에서', W / 2, H - 94);

      if (done) done(canvas);
    });
  }

  function saveStory() {
    var card = state.lastCard;
    if (!card) return;
    var hold = $('#storyCanvasHold');
    hold.innerHTML = '';
    var c = document.createElement('canvas');
    hold.appendChild(c);
    drawStoryInto(c, card, function (canvas) {
      try {
        var url = canvas.toDataURL('image/png');
        state.lastUrl = url;
        var a = document.createElement('a');
        a.href = url;
        a.download = 'ryuon-tea-tarot-' + card.id + '.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        toast('이미지로 저장했어요 · 스토리에 올려 보세요');
      } catch (err) {
        toast('이미지를 길게 눌러 저장해 주세요');
      }
    });
  }

  /* ---------- 사장님 메뉴 편집 ---------- */
  var editor = { draft: [], returnTo: 'screen-landing', openId: null, resetArmed: false };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function fieldHtml(label, path, value, price) {
    return '<label class="field"><span class="field__label">' + label + '</span>' +
      '<input type="text" ' + (price ? 'inputmode="numeric" ' : '') +
      'data-f="' + path + '" value="' + esc(value) + '"></label>';
  }

  function editorRow(card, i) {
    var open = editor.openId === card.id;
    var off = card.visible === false;
    return '<article class="row' + (off ? ' is-off' : '') + (open ? ' is-open' : '') + '" data-id="' + esc(card.id) + '">' +
      '<div class="row__head" role="button" tabindex="0" aria-expanded="' + (open ? 'true' : 'false') + '">' +
        '<span class="row__num">' + esc(card.num || ('0' + (i + 1)).slice(-2)) + '</span>' +
        '<span class="row__main">' +
          '<span class="row__name">' + esc(card.name) + '</span>' +
          '<span class="row__menu">' + esc(card.menu.name) + ' · ' + won(card.menu.price) + '</span>' +
        '</span>' +
        '<span class="switch"><input type="checkbox" data-act="visible"' + (off ? '' : ' checked') +
          ' aria-label="' + esc(card.name) + ' 카드 노출"><span></span></span>' +
      '</div>' +
      '<div class="row__edit">' +
        fieldHtml('카드 이름', 'name', card.name) +
        fieldHtml('한 줄 기운 (결과 상단 문장)', 'summary', card.summary) +
        '<div class="field field--grid">' +
          fieldHtml('추천 메뉴', 'menu.name', card.menu.name) +
          fieldHtml('가격(원)', 'menu.price', card.menu.price, true) +
        '</div>' +
        '<label class="field"><span class="field__label">추천 이유 (결과 설명)</span>' +
          '<textarea data-f="menuWhy">' + esc(card.menuWhy) + '</textarea></label>' +
        '<div class="field field--grid">' +
          fieldHtml('페어링 디저트', 'pairing.name', card.pairing.name) +
          fieldHtml('가격(원)', 'pairing.price', card.pairing.price, true) +
        '</div>' +
        '<button class="row__del" type="button" data-act="delete">이 카드 삭제</button>' +
      '</div>' +
    '</article>';
  }

  function renderEditor() {
    $('#editorList').innerHTML = editor.draft.length
      ? editor.draft.map(editorRow).join('')
      : '<p class="editor__src">카드가 없습니다. 아래에서 새 메뉴를 추가해 주세요.</p>';
  }

  function cardFromEvent(e) {
    var row = e.target.closest('.row');
    if (!row) return null;
    var id = row.getAttribute('data-id');
    for (var i = 0; i < editor.draft.length; i++) {
      if (editor.draft[i].id === id) return editor.draft[i];
    }
    return null;
  }

  function setField(card, path, value) {
    var parts = path.split('.');
    if (/price$/.test(path)) {
      var n = Number(String(value).replace(/[^0-9]/g, ''));
      card[parts[0]][parts[1]] = isNaN(n) ? 0 : n;
      return;
    }
    var v = String(value).slice(0, 200);
    if (parts.length === 1) card[parts[0]] = v;
    else card[parts[0]][parts[1]] = v;
  }

  function refreshRow(card, row) {
    if (!row) return;
    var name = row.querySelector('.row__name');
    var menu = row.querySelector('.row__menu');
    if (name) name.textContent = card.name;
    if (menu) menu.textContent = card.menu.name + ' · ' + won(card.menu.price);
  }

  function openEditor(from) {
    editor.draft = deepClone(DECK);
    editor.returnTo = (from === 'result') ? 'screen-result' : 'screen-landing';
    editor.openId = null;
    editor.resetArmed = false;
    resetResetBtn();
    renderEditor();
    document.body.classList.add('is-editor');
    showScreen('screen-editor');
  }

  function closeEditor(saved) {
    var to = editor.returnTo;
    document.body.classList.remove('is-editor');
    if (!saved) editor.draft = [];
    if (saved && to === 'screen-result') {
      dealCards();
      $('#pickHint').textContent = '메뉴가 반영됐어요. 카드를 뽑아 확인해 보세요.';
      showScreen('screen-pick');
    } else {
      showScreen(to || 'screen-landing');
    }
  }

  function saveEditor() {
    var cards = editor.draft.map(normalizeCard);
    if (!cards.length) { toast('카드가 하나 이상 있어야 해요'); return; }
    var visible = cards.filter(function (c) { return c.visible !== false; });
    if (!visible.length) { toast('노출 중인 카드가 하나 이상 있어야 해요'); return; }
    if (visible.some(function (c) { return !c.menu.name || c.menu.name === '메뉴 이름'; })) {
      toast('노출 중인 카드의 메뉴 이름을 채워 주세요');
      return;
    }
    applyDeck(cards);
    var ok = persistDeck();
    toast(ok ? '메뉴를 저장했어요' : '이 브라우저에는 저장할 수 없어 이번 화면에만 적용했어요');
    closeEditor(true);
  }

  function resetResetBtn() {
    var btn = $('#editorReset');
    if (!btn) return;
    btn.classList.remove('is-armed');
    btn.textContent = '기본 메뉴(26.11.24 플레이스 기준)로 되돌리기';
  }

  function resetDeck() {
    try { localStorage.removeItem(LS_KEY); } catch (e) { /* 무시 */ }
    applyDeck(deepClone(DEFAULT_DECK));
    editor.draft = deepClone(DEFAULT_DECK);
    editor.openId = null;
    editor.resetArmed = false;
    resetResetBtn();
    renderEditor();
    toast('기본 메뉴로 되돌렸어요');
  }

  function bindEditor() {
    var list = $('#editorList');

    list.addEventListener('click', function (e) {
      var card = cardFromEvent(e);
      var act = e.target.closest('[data-act]');
      var action = act && act.getAttribute('data-act');

      if (action === 'delete') {
        if (!card) return;
        var id = card.id;
        editor.draft = editor.draft.filter(function (c) { return c.id !== id; });
        if (editor.openId === id) editor.openId = null;
        renderEditor();
        toast('카드를 삭제했어요 · 저장하면 반영됩니다');
        return;
      }
      if (action === 'visible') return;

      if (e.target.closest('.row__head') && card) {
        editor.openId = (editor.openId === card.id) ? null : card.id;
        renderEditor();
      }
    });

    list.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var head = e.target.closest('.row__head');
      if (!head) return;
      e.preventDefault();
      var card = cardFromEvent(e);
      if (!card) return;
      editor.openId = (editor.openId === card.id) ? null : card.id;
      renderEditor();
    });

    list.addEventListener('change', function (e) {
      if (!e.target.matches('[data-act="visible"]')) return;
      var card = cardFromEvent(e);
      if (!card) return;
      card.visible = e.target.checked;
      var row = e.target.closest('.row');
      if (row) row.classList.toggle('is-off', !card.visible);
    });

    list.addEventListener('input', function (e) {
      var input = e.target.closest('[data-f]');
      if (!input) return;
      var card = cardFromEvent(e);
      if (!card) return;
      setField(card, input.getAttribute('data-f'), input.value);
      refreshRow(card, input.closest('.row'));
    });

    list.addEventListener('focusout', function (e) {
      var input = e.target.closest('[data-f]');
      if (!input) return;
      var path = input.getAttribute('data-f');
      if (!/price$/.test(path)) return;
      var card = cardFromEvent(e);
      if (!card) return;
      var p = path.split('.');
      var v = card[p[0]][p[1]];
      input.value = (v || v === 0) ? Number(v).toLocaleString('ko-KR') : '';
    });

    $('#openEditorLanding').addEventListener('click', function () { openEditor('landing'); });
    $('#editorClose').addEventListener('click', function () { closeEditor(false); });
    $('#editorSave').addEventListener('click', saveEditor);

    $('#addCardBtn').addEventListener('click', function () {
      var card = normalizeCard({
        id: 'custom-' + Date.now().toString(36),
        name: '새 타로 카드',
        menu: { name: '', price: 0, cat: '류온 메뉴' },
        pairing: { name: '', price: 0 },
        art: artForSeed(editor.draft.length + 2)
      }, editor.draft.length);
      editor.draft.unshift(card);
      editor.openId = card.id;
      renderEditor();
      var row = $('#editorList .row');
      if (row) {
        row.scrollIntoView({ block: 'center' });
        var first = row.querySelector('[data-f="menu.name"]');
        if (first) { try { first.focus({ preventScroll: true }); } catch (err) {} }
      }
    });

    $('#editorReset').addEventListener('click', function () {
      var btn = this;
      if (!editor.resetArmed) {
        editor.resetArmed = true;
        btn.classList.add('is-armed');
        btn.textContent = '한 번 더 누르면 기본 메뉴로 되돌립니다';
        setTimeout(function () {
          if (editor.resetArmed) { editor.resetArmed = false; resetResetBtn(); }
        }, 4000);
        return;
      }
      resetDeck();
    });
  }

  /* ---------- 시작 ---------- */
  function boot() {
    loadStoredDeck();
    renderThemes();
    dealCards();
    bindFan();
    bindEditor();

    $('#startBtn').addEventListener('click', function () {
      dealCards();
      showScreen('screen-pick');
    });

    $('#saveStoryBtn').addEventListener('click', saveStory);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
