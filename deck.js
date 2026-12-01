/* ============================================================
   류온 티 타로 · 카드 덱
   메뉴·가격은 네이버 지도 '류온 행궁동점' 플레이스 메뉴 탭
   (최근 업데이트 26.11.24) 에 등록된 내용만 사용했습니다.
   카드 일러스트는 외부 자원 없이 SVG로 직접 그렸습니다.
   ============================================================ */

const RYUON_MENU_SOURCE = '네이버 플레이스 등록 메뉴 · 2026.11.24 업데이트 기준';

/* ---------- 카드 뒷면 ---------- */
const CARD_BACK_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 450" width="300" height="450" aria-hidden="true">
  <rect width="300" height="450" fill="#2A4033"/>
  <rect x="9.5" y="9.5" width="281" height="431" fill="none" stroke="#C9A45F" stroke-opacity=".55" stroke-width="1"/>
  <rect x="17.5" y="17.5" width="265" height="415" fill="none" stroke="#C9A45F" stroke-opacity=".22" stroke-width=".7"/>
  <g stroke="#C9A45F" stroke-opacity=".55" stroke-width=".9" fill="none">
    <path d="M28 58V28h30"/><path d="M272 58V28h-30"/>
    <path d="M28 392v30h30"/><path d="M272 392v30h-30"/>
  </g>
  <circle cx="150" cy="205" r="86" fill="none" stroke="#C9A45F" stroke-opacity=".22" stroke-width=".7"/>
  <circle cx="150" cy="205" r="74" fill="none" stroke="#C9A45F" stroke-opacity=".45" stroke-width=".8"/>
  <path d="M150 154a48 48 0 1 0 34 82 40 40 0 0 1-34-82z" fill="#C9A45F" fill-opacity=".72"/>
  <g stroke="#C9A45F" stroke-opacity=".5" stroke-width=".8">
    <path d="M150 131v-13"/><path d="M150 292v-13"/>
    <path d="M76 205h-13"/><path d="M224 205h-13"/>
    <path d="M98 153l-9-9"/><path d="M202 153l9-9"/>
    <path d="M98 257l-9 9"/><path d="M202 257l9 9"/>
  </g>
  <path d="M150 336c-17-11-27-23-27-35 0-12 12-20 27-20s27 8 27 20c0 12-10 24-27 35z" fill="none" stroke="#C9A45F" stroke-opacity=".55" stroke-width=".9"/>
  <path d="M150 288v42" stroke="#C9A45F" stroke-opacity=".3" stroke-width=".8"/>
  <g fill="#C9A45F" fill-opacity=".7">
    <circle cx="150" cy="368" r="1.7"/><circle cx="139" cy="368" r="1"/><circle cx="161" cy="368" r="1"/>
  </g>
</svg>`;

/* ---------- 카드 앞면 공통 장면 ---------- */

/** 잎 하나: (x,y)를 잎자루로 위로 뻗는 모양 */
function leaf(x, y, rot, s, fill, op) {
  return '<path d="M0 0C-9-10-9-25 0-33 9-25 9-10 0 0Z" transform="translate(' +
    x + ' ' + y + ') rotate(' + rot + ') scale(' + s + ')" fill="' + fill + '" fill-opacity="' + op + '"/>';
}

/** 꽃 한 송이 (다섯 잎) */
function flower(x, y, s, petal, op) {
  var p = '';
  for (var i = 0; i < 5; i++) {
    p += '<ellipse cx="0" cy="-17" rx="10" ry="17" transform="rotate(' + (i * 72) + ')"/>';
  }
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
    '<g fill="' + petal + '" fill-opacity="' + op + '" stroke="#B0894A" stroke-opacity=".45" stroke-width=".7">' + p + '</g>' +
    '<circle r="4" fill="#B0894A" fill-opacity=".75"/></g>';
}

/** 카드 공통 틀: 이중 테두리 · 금빛 궤도 · 아치 · 가장자리 잎 */
function scene(bg, tint, motif) {
  var ticks = '';
  for (var i = 0; i < 24; i++) {
    var a = (i * Math.PI) / 12;
    var r1 = 106;
    var r2 = (i % 2 === 0) ? 114 : 110;
    ticks += '<path d="M' + (150 + Math.cos(a) * r1).toFixed(1) + ' ' + (196 + Math.sin(a) * r1).toFixed(1) +
      'L' + (150 + Math.cos(a) * r2).toFixed(1) + ' ' + (196 + Math.sin(a) * r2).toFixed(1) + '"/>';
  }

  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 450" width="300" height="450" aria-hidden="true">' +
    '<rect width="300" height="450" fill="' + bg + '"/>' +
    '<circle cx="150" cy="196" r="104" fill="' + tint + '" fill-opacity=".07"/>' +
    '<g stroke="#B0894A" stroke-opacity=".28" stroke-width=".8">' + ticks + '</g>' +
    '<circle cx="150" cy="196" r="96" fill="none" stroke="#B0894A" stroke-opacity=".16" stroke-width=".7"/>' +

    // 아치 (카드의 창)
    '<path d="M70 344V214a80 80 0 0 1 160 0v130" fill="#FDF9F0" fill-opacity=".34" stroke="#B0894A" stroke-opacity=".42" stroke-width=".9"/>' +
    '<path d="M77 344V216a73 73 0 0 1 146 0v128" fill="none" stroke="#B0894A" stroke-opacity=".15" stroke-width=".7"/>' +

    // 가장자리 잎
    '<g fill="none" stroke="#3A5641" stroke-opacity=".38" stroke-width=".9">' +
      '<path d="M58 344c-11-16-14-31-9-46"/><path d="M242 344c11-16 14-31 9-46"/>' +
    '</g>' +
    leaf(49, 312, -30, .5, '#3A5641', .38) +
    leaf(54, 330, -22, .4, '#3A5641', .3) +
    leaf(45, 296, -38, .34, '#3A5641', .26) +
    leaf(251, 312, 30, .5, '#3A5641', .38) +
    leaf(246, 330, 22, .4, '#3A5641', .3) +
    leaf(255, 296, 38, .34, '#3A5641', .26) +

    motif +

    // 지면
    '<path d="M42 352h216" stroke="#B0894A" stroke-opacity=".36" stroke-width=".8"/>' +
    '<path d="M150 360l5 7-5 7-5-7z" fill="none" stroke="#B0894A" stroke-opacity=".45" stroke-width=".8"/>' +

    // 액자
    '<rect x="9.5" y="9.5" width="281" height="431" fill="none" stroke="#B0894A" stroke-opacity=".5" stroke-width="1"/>' +
    '<rect x="16.5" y="16.5" width="267" height="417" fill="none" stroke="#B0894A" stroke-opacity=".2" stroke-width=".7"/>' +
    '<g stroke="#B0894A" stroke-opacity=".45" stroke-width=".8" fill="none">' +
      '<path d="M24 50V24h26"/><path d="M276 50V24h-26"/>' +
      '<path d="M24 400v26h26"/><path d="M276 400v26h-26"/>' +
    '</g>' +
    '<g fill="#B0894A" fill-opacity=".35">' +
      '<circle cx="138" cy="394" r="1.2"/><circle cx="150" cy="394" r="1.8"/><circle cx="162" cy="394" r="1.2"/>' +
    '</g>' +
  '</svg>';
}

/* ============================================================
   덱 (10장)
   ============================================================ */
const DECK = [
  /* 1 ---------------------------------------------------- */
  {
    id: 'dawn-moss', num: 'I', name: '새벽의 이끼', en: 'DAWN MOSS',
    mood: '시작 · 정돈',
    symbol: '이끼 위로 해가 오르는 시간',
    summary: '느리게 시작한 일이 오래 갈 힘을 얻는 날',
    art: scene('#F7F0E1', '#B0894A', `
      <circle cx="150" cy="208" r="48" fill="#B0894A" fill-opacity=".13"/>
      <circle cx="150" cy="208" r="48" fill="none" stroke="#B0894A" stroke-opacity=".32" stroke-width=".8"/>
      <g stroke="#B0894A" stroke-opacity=".32" stroke-width=".7">
        <path d="M150 152v-8"/><path d="M150 264v8"/>
        <path d="M94 208h-8"/><path d="M206 208h8"/>
        <path d="M111 169l-6-6"/><path d="M189 169l6-6"/>
        <path d="M111 247l-6 6"/><path d="M189 247l6 6"/>
      </g>
      <path d="M138 240c-5-9 5-13 0-22" fill="none" stroke="#28402F" stroke-opacity=".3" stroke-width="1"/>
      <path d="M150 236c-5-10 5-14 0-24" fill="none" stroke="#28402F" stroke-opacity=".26" stroke-width="1"/>
      <path d="M162 240c-5-9 5-13 0-22" fill="none" stroke="#28402F" stroke-opacity=".3" stroke-width="1"/>
      <ellipse cx="150" cy="332" rx="46" ry="4.5" fill="#28402F" fill-opacity=".1"/>
      <path d="M108 250h84" stroke="#28402F" stroke-opacity=".6" stroke-width="1.2"/>
      <path d="M111 250h78l-9 42a30 30 0 0 1-60 0z" fill="#28402F" fill-opacity=".88"/>
      <path d="M189 256c14 3 13 18-2 20" fill="none" stroke="#28402F" stroke-opacity=".65" stroke-width="1.7"/>
      <path d="M99 298c15 8 87 8 102 0" fill="#28402F" fill-opacity=".1" stroke="#28402F" stroke-opacity=".5" stroke-width="1.1"/>
      <path d="M126 266c8 5 40 5 48 0" fill="none" stroke="#FDF9F0" stroke-opacity=".28" stroke-width=".9"/>
      <g fill="#3A5641" fill-opacity=".42">
        <ellipse cx="76" cy="340" rx="16" ry="5"/><ellipse cx="224" cy="342" rx="13" ry="4.2"/>
        <ellipse cx="100" cy="346" rx="8" ry="3"/><ellipse cx="202" cy="348" rx="7" ry="2.6"/>
      </g>`),
    menu: { name: '류온 세레모니얼 말차 라떼', price: 9800, cat: '말차 · 대표' },
    menuWhy: '신선한 이끼를 닮은 선명한 초록과 감칠맛이 오래 남는 최고급 등급의 말차입니다. 첫 모금에서 향이 천천히 열리는 차라, 오늘의 느린 시작과 가장 닮았습니다.',
    pairing: { name: '말차 카라멜 롤케이크', price: 8900, why: '같은 말차 결로 이어지는 조합. 쌉싸름함 위에 카라멜의 부드러운 단맛이 얹혀 시작의 긴장을 풀어 줍니다.' },
    reading: {
      overall: '서두르지 않아도 되는 시작의 기운입니다. 아직 아무 일도 없는 것처럼 보여도, 땅속에서 뿌리가 내리는 시간이 있습니다. 오늘 하기 가장 싫은 일 하나를 딱 10분만 붙들어 보세요. 그 10분이 하루 전체의 온도를 바꿉니다.',
      work: '재물은 크게 한 번보다 작게 여러 번 오는 쪽입니다. 새로 벌이는 일보다 이미 굴러가는 일을 한 번 더 다듬을 때 두 번째 손님이 생깁니다. 단가 인상이나 메뉴 정리 이야기를 꺼내기 좋은 날입니다.',
      love: '인연은 조용히 가까워지는 흐름. 먼저 다가가기보다 상대가 보낸 신호에 한 번 더 답해 주는 쪽이 잘 맞습니다. 오래된 인연에게 안부 한 줄이 생각보다 큰 몫을 합니다.'
    },
    word: '오늘의 한 잔은, 서두르지 않겠다는 다짐.',
    themes: {
      all: '아직 드러나지 않은 것이 자라고 있는 날. 조급함만 내려놓으면 됩니다.',
      love: '천천히 익어 가는 인연입니다. 오늘의 침묵을 서운함으로 읽지 마세요.',
      work: '첫 수익보다 첫 구조를 만드는 날. 작은 반복이 다음 달의 매출이 됩니다.',
      rest: '아무것도 하지 않은 10분을 스스로에게 허락해 주세요.'
    }
  },

  /* 2 ---------------------------------------------------- */
  {
    id: 'first-water', num: 'II', name: '푸른 첫물', en: 'FIRST WATER',
    mood: '회복 · 산뜻함',
    symbol: '첫물차에 콩고물이 내려앉은 컵',
    summary: '무거운 마음을 가볍게 털어내는 날',
    art: scene('#F6EFE0', '#3A5641', `
      <circle cx="150" cy="220" r="56" fill="#3A5641" fill-opacity=".09"/>
      <circle cx="150" cy="220" r="56" fill="none" stroke="#3A5641" stroke-opacity=".2" stroke-width=".7"/>
      ${leaf(150, 262, 0, 1.9, '#3A5641', .4)}
      <path d="M150 214v48" stroke="#FDF9F0" stroke-opacity=".55" stroke-width=".8"/>
      <g stroke="#FDF9F0" stroke-opacity=".45" stroke-width=".8" fill="none">
        <path d="M150 232c-8-6-14-8-21-8"/><path d="M150 232c8-6 14-8 21-8"/>
        <path d="M150 246c-9-6-15-8-22-7"/><path d="M150 246c9-6 15-8 22-7"/>
      </g>
      <g fill="#B0894A" fill-opacity=".42">
        <circle cx="106" cy="196" r="2.2"/><circle cx="196" cy="184" r="1.8"/>
        <circle cx="200" cy="236" r="1.5"/><circle cx="102" cy="244" r="1.4"/>
        <circle cx="118" cy="166" r="1.2"/>
      </g>
      <ellipse cx="150" cy="330" rx="42" ry="4" fill="#28402F" fill-opacity=".1"/>
      <path d="M114 286h72" stroke="#28402F" stroke-opacity=".55" stroke-width="1.1"/>
      <path d="M117 286h66l-8 34a26 26 0 0 1-50 0z" fill="#28402F" fill-opacity=".86"/>
      <path d="M183 291c13 3 12 16-2 18" fill="none" stroke="#28402F" stroke-opacity=".6" stroke-width="1.6"/>
      <path d="M108 320c14 7 70 7 84 0" fill="#28402F" fill-opacity=".09" stroke="#28402F" stroke-opacity=".42" stroke-width="1"/>
      <path d="M126 300c8 4 40 4 48 0" fill="none" stroke="#FDF9F0" stroke-opacity=".25" stroke-width=".9"/>`),
    menu: { name: '류온 말차 라떼', price: 7400, cat: '말차' },
    menuWhy: '첫물차를 곱게 갈아 만든 농밀한 말차에 콩고물의 고소함과 가볍고 산뜻한 감칠맛이 도는 잔입니다. 무거워진 마음을 씻어 내기 좋은, 가장 담백한 선택.',
    pairing: { name: '미타라시 당고', price: 3500, why: '간장 베이스 미타라시 소스의 짭조름함이 말차의 떫은맛을 정리해 줍니다. 한 알씩 집어 먹기 좋아 마음을 가볍게 만드는 조합.' },
    reading: {
      overall: '쌓여 있던 것이 조금씩 빠져나가는 날입니다. 굳이 밝은 척하지 않아도, 한 가지를 정리하고 나면 마음의 무게가 눈에 띄게 달라집니다. 책상 한 칸, 가방 한 칸부터.',
      work: '미뤄 둔 정산이나 답장을 처리하기 좋은 날. 큰 결정보다 잔손질이 운을 열어 줍니다. 지출을 한 번 훑어보면 새는 돈이 눈에 보입니다.',
      love: '오해가 있었다면 오늘은 굳이 길게 설명하지 않아도 됩니다. 짧은 사과 한마디, 가벼운 안부가 긴 설명보다 잘 통합니다.'
    },
    word: '가볍게 만드는 일이 곧 회복입니다.',
    themes: {
      all: '어제의 무게를 오늘까지 들고 갈 필요는 없습니다.',
      love: '관계에서 남은 감정을 한 번 비워 내면 다시 편해집니다.',
      work: '정리한 만큼 다음 일이 가볍게 들어옵니다.',
      rest: '마음이 무거울 땐 결정을 미루고 몸을 먼저 쉬게 하세요.'
    }
  },

  /* 3 ---------------------------------------------------- */
  {
    id: 'twin-blossom', num: 'III', name: '쌍둥이 꽃', en: 'TWIN BLOSSOM',
    mood: '인연 · 설렘',
    symbol: '자스민 두 송이가 서로를 향해 피는 시간',
    summary: '꽃향이 사람을 데려오는 날',
    art: scene('#F8F1E3', '#B0894A', `
      <circle cx="150" cy="204" r="58" fill="#B0894A" fill-opacity=".07"/>
      ${flower(112, 182, 1, '#FDF9F0', .95)}
      ${flower(190, 208, .82, '#FDF9F0', .95)}
      <path d="M112 198c2 24 12 40 32 50" fill="none" stroke="#3A5641" stroke-opacity=".5" stroke-width="1"/>
      <path d="M190 224c-4 20-16 31-32 38" fill="none" stroke="#3A5641" stroke-opacity=".5" stroke-width="1"/>
      ${leaf(122, 240, -46, .38, '#3A5641', .4)}
      ${leaf(178, 252, 40, .34, '#3A5641', .34)}
      ${leaf(100, 214, -70, .3, '#3A5641', .3)}
      <g fill="#B0894A" fill-opacity=".4">
        <circle cx="86" cy="166" r="1.6"/><circle cx="216" cy="188" r="1.3"/>
        <circle cx="104" cy="252" r="1.2"/><circle cx="204" cy="168" r="1.1"/>
      </g>
      <path d="M136 268c6-8 22-8 28 0" fill="none" stroke="#3A5641" stroke-opacity=".25" stroke-width="1"/>
      <path d="M118 290h64" stroke="#28402F" stroke-opacity=".6" stroke-width="1"/>
      <path d="M120 290h60l-7 20a25 25 0 0 1-46 0z" fill="#28402F" fill-opacity=".86"/>
      <path d="M180 295c11 2 11 12 0 14" fill="none" stroke="#28402F" stroke-opacity=".6" stroke-width="1.5"/>
      <path d="M116 318c12 7 56 7 68 0" fill="none" stroke="#28402F" stroke-opacity=".45" stroke-width="1.2"/>
      <path d="M136 300c-5-7 5-11 0-18" fill="none" stroke="#28402F" stroke-opacity=".3" stroke-width="1"/>
      <path d="M158 300c-5-8 5-12 0-20" fill="none" stroke="#28402F" stroke-opacity=".25" stroke-width="1"/>`),
    menu: { name: '말차 자스민 밀크티', price: 7000, cat: '말차 · 대표' },
    menuWhy: '24시간 숙성한 자스민 우롱 우유에 세레모니얼 말차를 더한 티 라떼. 꽃향이 먼저 오고 말차의 감칠맛이 뒤따라, 사람과 사람 사이의 온도를 닮은 차입니다.',
    pairing: { name: '생딸기우유케이크', price: 11900, why: '제철 금실딸기를 듬뿍 넣은 케이크. 자스민 향과 딸기의 산뜻함이 겹치면 꽃밭에 앉은 듯한 조합이 됩니다. 둘이 나눠 먹기 좋은 크기.' },
    reading: {
      overall: '사람의 기운이 크게 도는 날입니다. 오늘 만나는 얼굴, 오늘 도착한 연락 중에 오래 남을 것이 하나쯤 섞여 있습니다. 우연히 앉은 자리에서 건넨 인사 하나를 가볍게 넘기지 마세요.',
      work: '소개와 연결로 일이 풀립니다. 혼자 고민하던 것을 누군가에게 말로 꺼내면 답이 의외로 빨리 옵니다. 협업 제안을 받았다면 미루지 말고 오늘 답장하세요.',
      love: '설렘이 움직이는 날. 마음에 있는 사람에게 먼저 말을 걸어도 좋습니다. 다만 고백보다 대화가 먼저입니다. 오늘은 한 겹만 가까워지면 충분합니다.'
    },
    word: '향기는 기다리지 않고 먼저 건네는 쪽이 됩니다.',
    themes: {
      all: '오늘의 인연은 우연의 얼굴을 하고 찾아옵니다.',
      love: '먼저 건넨 한마디가 관계의 방향을 바꿉니다. 가벼운 대화부터.',
      work: '사람을 통해 들어오는 일이 있습니다. 연결을 아끼지 마세요.',
      rest: '좋아하는 사람과의 시간이 오늘의 가장 좋은 휴식입니다.'
    }
  },

  /* 4 ---------------------------------------------------- */
  {
    id: 'cloud-jar', num: 'IV', name: '구름의 항아리', en: 'JAR OF CLOUDS',
    mood: '보상 · 즐거움',
    symbol: '사탕수수 크림이 구름처럼 앉은 잔',
    summary: '애쓴 만큼 달콤함을 허락받는 날',
    art: scene('#F8F1E1', '#B0894A', `
      <circle cx="150" cy="196" r="56" fill="#B0894A" fill-opacity=".07"/>
      <g fill="#FDF9F0" stroke="#B0894A" stroke-opacity=".4" stroke-width=".7">
        <circle cx="124" cy="162" r="19"/><circle cx="152" cy="150" r="24"/>
        <circle cx="178" cy="164" r="17"/><circle cx="150" cy="172" r="21"/>
      </g>
      <path d="M104 190h92" stroke="#B0894A" stroke-opacity=".35" stroke-width=".8"/>
      <ellipse cx="150" cy="332" rx="44" ry="4" fill="#28402F" fill-opacity=".1"/>
      <path d="M112 196h76l-10 96a28 28 0 0 1-56 0z" fill="#28402F" fill-opacity=".14" stroke="#28402F" stroke-opacity=".5" stroke-width="1"/>
      <path d="M120 200h60l-8 88a22 22 0 0 1-44 0z" fill="#28402F" fill-opacity=".82"/>
      <path d="M126 212c9-9 16 5 26-2 9-6 16 4 22-2" fill="none" stroke="#FDF9F0" stroke-opacity=".55" stroke-width="1.3"/>
      <path d="M124 236c10 6 20-6 30 0 10 6 18-4 26 2" fill="none" stroke="#FDF9F0" stroke-opacity=".3" stroke-width="1"/>
      <path d="M124 262c10 6 20-6 30 0 8 5 16-3 22 1" fill="none" stroke="#FDF9F0" stroke-opacity=".22" stroke-width="1"/>
      <path d="M188 232c14 4 10 20-4 20" fill="none" stroke="#28402F" stroke-opacity=".5" stroke-width="1.5"/>
      <g fill="#B0894A" fill-opacity=".45">
        <circle cx="94" cy="250" r="1.8"/><circle cx="212" cy="222" r="1.4"/>
        <circle cx="206" cy="300" r="1.2"/><circle cx="86" cy="296" r="1.3"/>
        <circle cx="98" cy="326" r="1"/>
      </g>
      <path d="M120 322c14 6 46 6 60 0" fill="none" stroke="#B0894A" stroke-opacity=".35" stroke-width=".9"/>`),
    menu: { name: '말차크림라떼', price: 7800, cat: '말차 · 시그니처' },
    menuWhy: '최고급 우지산 말차 라떼 위에 사탕수수크림을 얹은 류온의 시그니처. 애쓴 하루 끝에 스스로에게 건네기 좋은, 가장 부드러운 한 잔입니다.',
    pairing: { name: '군고구마브륄레', price: 6500, why: '달짝지근한 꿀고구마에 커드 크림을 얹어 브륄레화한 가을 한정 디저트. 크림의 달콤함이 겹쳐도 고구마의 고소함이 받쳐 주어 끝까지 물리지 않습니다.' },
    reading: {
      overall: '노력이 보상으로 바뀌는 흐름입니다. 다만 보상은 저절로 오지 않고, 스스로에게 허락해야 들어옵니다. 오늘은 참았던 것을 하나 정도는 그냥 해도 되는 날입니다.',
      work: '성과가 눈에 보이는 자리입니다. 매출이든 칭찬이든 확인되는 것이 하나 있습니다. 그걸 다음 일로 바로 넘기지 말고, 오늘은 인정하고 넘어가세요.',
      love: '함께 있으면 편안한 사람에게 마음이 갑니다. 화려한 이벤트보다 같이 먹고 웃는 시간이 관계를 깊게 합니다. 오늘은 그 사람과 나눌 디저트 하나를 골라 보세요.'
    },
    word: '잘한 일에는 디저트를 붙여 주세요.',
    themes: {
      all: '애쓴 만큼 받아도 되는 날입니다. 죄책감은 사양하세요.',
      love: '좋아하는 사람과 먹는 달콤한 것 하나가 관계를 데웁니다.',
      work: '확인된 성과에 스스로 값을 매겨 보세요. 다음 협상의 기준이 됩니다.',
      rest: '쉬는 것도 생산입니다. 오늘은 달콤한 쪽을 고르세요.'
    }
  },

  /* 5 ---------------------------------------------------- */
  {
    id: 'glass-garden', num: 'V', name: '유리 정원', en: 'GLASS GARDEN',
    mood: '전환 · 돌파',
    symbol: '유자 조각이 떠 있는 투명한 잔',
    summary: '막혀 있던 것이 한 번에 뚫리는 날',
    art: scene('#F6EFE0', '#B0894A', `
      <circle cx="150" cy="166" r="40" fill="#B0894A" fill-opacity=".1"/>
      <circle cx="150" cy="166" r="30" fill="#B0894A" fill-opacity=".12" stroke="#B0894A" stroke-opacity=".45" stroke-width=".8"/>
      <g stroke="#B0894A" stroke-opacity=".5" stroke-width=".8">
        <path d="M150 138v56"/><path d="M122 166h56"/>
        <path d="M130 146l40 40"/><path d="M170 146l-40 40"/>
      </g>
      <circle cx="150" cy="166" r="9" fill="#FDF9F0" fill-opacity=".7"/>
      <path d="M120 200h60l-7 108a24 24 0 0 1-46 0z" fill="#3A5641" fill-opacity=".1" stroke="#28402F" stroke-opacity=".5" stroke-width="1"/>
      <path d="M124 236h52l-6 70a20 20 0 0 1-40 0z" fill="#3A5641" fill-opacity=".45"/>
      <path d="M182 206l24-34" stroke="#28402F" stroke-opacity=".6" stroke-width="2.2"/>
      <g fill="#FDF9F0" fill-opacity=".9">
        <circle cx="132" cy="252" r="4"/><circle cx="150" cy="272" r="3"/>
        <circle cx="166" cy="246" r="3.4"/><circle cx="140" cy="292" r="2.6"/>
        <circle cx="158" cy="300" r="2.2"/><circle cx="128" cy="282" r="2"/>
        <circle cx="170" cy="284" r="1.6"/>
      </g>
      <path d="M116 322c14 6 54 6 68 0" fill="none" stroke="#28402F" stroke-opacity=".35" stroke-width="1.1"/>
      <g fill="#B0894A" fill-opacity=".4">
        <circle cx="98" cy="212" r="1.6"/><circle cx="208" cy="196" r="1.3"/>
        <circle cx="92" cy="300" r="1.2"/><circle cx="214" cy="288" r="1.1"/>
      </g>`),
    menu: { name: '말차 유자 토닉', price: 7000, cat: '말차' },
    menuWhy: '진한 우지 말차의 쌉사름에 상큼한 유자청을 더해 목넘김이 부드러운 토닉. 막힌 것을 시원하게 통과시키는 오늘의 기운과 결이 같습니다.',
    pairing: { name: '말차 티라미수', price: 8000, why: '디카페인에 적신 촉촉한 시트 위 프리미엄 말차 마스코포네. 토닉의 청량함 뒤에 진한 말차가 남아 균형을 잡아 줍니다.' },
    reading: {
      overall: '정체되어 있던 흐름이 한 번에 트이는 날입니다. 오래 막혀 있던 문제는 생각보다 단순한 이유였을 수 있습니다. 오늘은 하나를 골라 끝까지 밀어붙이면 그게 뚫립니다.',
      work: '계약, 견적, 연락처럼 답이 오지 않던 일에 회신이 옵니다. 결제나 정산이 걸려 있었다면 오늘 다시 확인해 보세요. 미뤄 둔 청구서를 보내기 좋은 날입니다.',
      love: '답답했던 감정을 시원하게 말해도 좋은 날. 다만 사실만 말하고 감정은 한 걸음 뒤에 두세요. 말한 뒤의 공기가 오히려 가벼워집니다.'
    },
    word: '막힌 곳은 대개 한 곳뿐입니다. 거기를 여세요.',
    themes: {
      all: '오늘은 정체를 끊는 날. 하나만 골라 끝까지.',
      love: '말하지 못했던 것을 오늘 꺼내면 관계가 한 단계 앞으로 갑니다.',
      work: '답이 없는 연락은 다시 보내세요. 오늘은 답이 옵니다.',
      rest: '머리를 식히는 짧은 산책이 막힘을 풀어 줍니다.'
    }
  },

  /* 6 ---------------------------------------------------- */
  {
    id: 'autumn-letter', num: 'VI', name: '가을의 편지', en: 'AUTUMN LETTER',
    mood: '소식 · 도착',
    symbol: '햇살이 접혀 있는 편지 한 장',
    summary: '오래 기다린 답이 도착하는 날',
    art: scene('#F8F0E0', '#B0894A', `
      <path d="M96 250a54 54 0 0 1 108 0" fill="#B0894A" fill-opacity=".12"/>
      <path d="M96 250a54 54 0 0 1 108 0" fill="none" stroke="#B0894A" stroke-opacity=".4" stroke-width=".8"/>
      <path d="M112 250a38 38 0 0 1 76 0" fill="none" stroke="#B0894A" stroke-opacity=".22" stroke-width=".7"/>
      <g stroke="#B0894A" stroke-opacity=".35" stroke-width=".7">
        <path d="M150 186v-10"/><path d="M116 200l-7-7"/><path d="M184 200l7-7"/>
        <path d="M104 232h-9"/><path d="M196 232h9"/>
      </g>
      <rect x="94" y="256" width="112" height="68" rx="1.5" fill="#FDF9F0" stroke="#B0894A" stroke-opacity=".55" stroke-width="1"/>
      <path d="M94 258l56 36 56-36" fill="none" stroke="#B0894A" stroke-opacity=".55" stroke-width=".9"/>
      <path d="M94 324l42-34" stroke="#B0894A" stroke-opacity=".26" stroke-width=".8"/>
      <path d="M206 324l-42-34" stroke="#B0894A" stroke-opacity=".26" stroke-width=".8"/>
      <path d="M150 296c-9-6-15-13-15-21 0-8 7-13 15-13s15 5 15 13c0 8-6 15-15 21z" fill="#3A5641" fill-opacity=".4"/>
      ${leaf(104, 232, -40, .34, '#B0894A', .35)}
      ${leaf(198, 216, 32, .3, '#B0894A', .3)}
      ${leaf(212, 244, 50, .26, '#B0894A', .25)}
      <g stroke="#3A5641" stroke-opacity=".22" stroke-width=".8" fill="none">
        <path d="M80 292c-9-4-13-11-13-18"/><path d="M80 292c9-4 13-11 13-18"/>
      </g>
      <g fill="#B0894A" fill-opacity=".4">
        <circle cx="86" cy="252" r="1.4"/><circle cx="216" cy="270" r="1.2"/>
        <circle cx="76" cy="330" r="1"/>
      </g>`),
    menu: { name: '제주 가을 손따기 백차', price: 10000, cat: '잎차' },
    menuWhy: '청아한 들꽃과 햇살 내음이 풍부하게 담긴 백차. 꿀과 쌀, 햇살 같은 향이 높게 올라오는 차라 답을 기다리는 마음을 가만히 앉혀 줍니다.',
    pairing: { name: '마틸다 케이크', price: 8500, why: '담백한 백차에는 과하게 달지 않은 케이크가 잘 맞습니다. 차의 향을 가리지 않으면서 입안을 부드럽게 정리해 줍니다.' },
    reading: {
      overall: '기다리던 소식이 도착하는 날입니다. 메일, 문자, 오래 미뤄 둔 서류 중에 하나가 오늘 움직입니다. 확인하지 않은 것을 오늘 한 번은 열어 보세요.',
      work: '외상값, 정산, 심사 결과처럼 미수(未收)의 영역이 풀리는 흐름. 금액이 작더라도 받을 것을 오늘 챙기면 다음 달이 편해집니다.',
      love: '연락이 끊겼던 사람에게서 소식이 올 수 있습니다. 먼저 재촉하지 말고 도착한 말에 담백하게 답하세요. 기다린 시간만큼 관계가 여물었습니다.'
    },
    word: '기다림은 이미 절반쯤 도착한 것입니다.',
    themes: {
      all: '오늘 도착하는 것 중 하나가 오래 기다린 답입니다.',
      love: '답장이 늦은 사람을 재촉하지 마세요. 오늘 안에 옵니다.',
      work: '받을 돈, 회신, 결과를 오늘 한 번 확인해 보세요.',
      rest: '기다리는 동안의 초조함을 차 한 잔으로 내려놓으세요.'
    }
  },

  /* 7 ---------------------------------------------------- */
  {
    id: 'first-leaf', num: 'VII', name: '첫잎의 약속', en: 'FIRST LEAF',
    mood: '건강 · 되살아남',
    symbol: '흙을 뚫고 올라온 봄의 첫잎',
    summary: '몸과 마음이 다시 초록을 되찾는 날',
    art: scene('#F7F1E2', '#3A5641', `
      <circle cx="150" cy="244" r="64" fill="#3A5641" fill-opacity=".06"/>
      <path d="M88 176a28 28 0 1 0 19 45 24 24 0 0 1-19-45z" fill="#B0894A" fill-opacity=".16"/>
      <path d="M96 320c18-11 36-15 54-15s36 4 54 15" fill="#3A5641" fill-opacity=".1"/>
      <path d="M96 320c18-11 36-15 54-15s36 4 54 15" fill="none" stroke="#B0894A" stroke-opacity=".4" stroke-width=".9"/>
      <path d="M150 320c0-44 0-76 0-100" stroke="#28402F" stroke-opacity=".6" stroke-width="1.7" fill="none"/>
      ${leaf(150, 258, -32, 1.35, '#3A5641', .5)}
      ${leaf(150, 288, 28, 1.15, '#3A5641', .42)}
      ${leaf(150, 226, -4, .8, '#3A5641', .32)}
      <path d="M150 314c-15 5-27 3-35-3" fill="none" stroke="#3A5641" stroke-opacity=".3" stroke-width="1"/>
      <path d="M150 318c15 5 27 3 35-3" fill="none" stroke="#3A5641" stroke-opacity=".3" stroke-width="1"/>
      <g fill="#28402F" fill-opacity=".26">
        <circle cx="108" cy="330" r="2"/><circle cx="122" cy="336" r="1.4"/>
        <circle cx="184" cy="332" r="1.8"/><circle cx="198" cy="338" r="1.2"/>
        <circle cx="92" cy="336" r="1.1"/>
      </g>`),
    menu: { name: '이른 봄 첫잎 쑥차', price: 8000, cat: '잎차' },
    menuWhy: '고소한 밀크초콜릿의 풍미와 참깨향, 쑥떡 같은 고소함이 있는 프리미엄 등급의 보성 쑥차. 몸이 축 처지는 날 가장 먼저 손이 가는 차입니다.',
    pairing: { name: '말차 카라멜 롤케이크', price: 8900, why: '쑥의 풀향과 말차의 쌉싸름함이 같은 계열이라 부딪히지 않습니다. 카라멜의 단맛이 쑥의 고소함을 한 번 더 끌어올립니다.' },
    reading: {
      overall: '기운이 다시 올라오는 날입니다. 며칠 무거웠다면 오늘은 몸이 먼저 반응합니다. 햇빛을 10분만 받아도 하루의 결이 달라집니다.',
      work: '작지만 분명한 성장이 보입니다. 새로 배운 것이 실제 매출이나 손님 반응으로 이어지기 시작합니다. 이 감각을 기록해 두세요.',
      love: '관계가 서서히 회복되는 흐름. 오래 다퉜다면 먼저 밥을 먹자고 하는 쪽이 잘 풀립니다. 거창한 화해보다 함께 있는 시간이 약이 됩니다.'
    },
    word: '몸이 먼저 초록이 되는 날, 마음이 따라옵니다.',
    themes: {
      all: '회복의 기운. 오늘은 몸을 챙기는 쪽으로 하루를 쓰세요.',
      love: '서툰 화해도 괜찮습니다. 먼저 밥 한 끼를 청해 보세요.',
      work: '작은 성장이 확인됩니다. 기록해 두면 다음 달의 무기가 됩니다.',
      rest: '햇빛과 짧은 산책. 오늘의 휴식은 밖에 있습니다.'
    }
  },

  /* 8 ---------------------------------------------------- */
  {
    id: 'quiet-roast', num: 'VIII', name: '고요한 볶음', en: 'QUIET ROAST',
    mood: '정리 · 마무리',
    symbol: '볶은 잎에서 피어오르는 느린 연기',
    summary: '쓸데없는 것을 내려놓으면 길이 보이는 날',
    art: scene('#F5EEDE', '#B0894A', `
      <circle cx="150" cy="238" r="62" fill="#3A5641" fill-opacity=".05"/>
      <path d="M108 340c0-30 0-52 0-70" stroke="#28402F" stroke-opacity=".5" stroke-width="1.2" fill="none"/>
      <path d="M150 344c0-38 0-62 0-84" stroke="#28402F" stroke-opacity=".55" stroke-width="1.2" fill="none"/>
      <path d="M192 340c0-26 0-46 0-62" stroke="#28402F" stroke-opacity=".5" stroke-width="1.2" fill="none"/>
      ${leaf(108, 272, -28, .8, '#28402F', .5)}
      ${leaf(108, 272, 28, .8, '#28402F', .34)}
      ${leaf(150, 262, -22, .92, '#28402F', .55)}
      ${leaf(150, 262, 22, .92, '#28402F', .36)}
      ${leaf(192, 280, -26, .7, '#28402F', .46)}
      ${leaf(192, 280, 26, .7, '#28402F', .3)}
      <g fill="none" stroke="#B0894A" stroke-opacity=".4" stroke-width="1">
        <path d="M128 240c-7-10 7-15 0-24 7-9-3-13 0-20"/>
        <path d="M150 228c-7-11 7-16 0-26 7-9-3-13 0-20"/>
        <path d="M172 240c-7-10 7-15 0-24 7-9-3-13 0-20"/>
      </g>
      <g fill="#B0894A" fill-opacity=".5">
        <circle cx="118" cy="336" r="2"/><circle cx="136" cy="342" r="1.4"/>
        <circle cx="178" cy="338" r="1.8"/><circle cx="196" cy="330" r="1.2"/>
        <circle cx="102" cy="328" r="1.1"/>
      </g>
      <path d="M104 348c14 6 78 6 92 0" fill="none" stroke="#B0894A" stroke-opacity=".3" stroke-width=".9"/>`),
    menu: { name: '보성 호지차', price: 6200, cat: '잎차' },
    menuWhy: '보성 차나무 줄기를 강하게 볶아 만든 들기름 같은 고소한 향의 호지차. 오늘처럼 복잡한 것을 내려놓고 싶은 날, 가장 조용한 한 잔입니다.',
    pairing: { name: '미타라시 당고', price: 3500, why: '짭조름한 간장 소스의 당고는 고소한 호지차와 가장 오래된 궁합. 단맛을 얹지 않아 차의 향이 끝까지 남습니다.' },
    reading: {
      overall: '내려놓는 것이 곧 정리인 날입니다. 하지 않아도 되는 일에 왜 그렇게 힘을 쓰고 있었는지 문득 보입니다. 오늘 하나를 그만두면 다음 주가 가벼워집니다.',
      work: '비용과 일정을 정리하기 좋은 날. 안 쓰는 구독, 재고, 미뤄 둔 서류를 오늘 한 번에 쳐내세요. 버린 만큼 여유가 생기고 그 여유가 곧 돈입니다.',
      love: '관계에서 맞추지 않아도 되는 것들이 있습니다. 상대의 기분을 다 떠안지 않아도 된다는 걸 기억하세요. 솔직한 거리 두기가 오히려 오래 갑니다.'
    },
    word: '빼면 남는 것이 보입니다.',
    themes: {
      all: '오늘은 비우는 날. 하나를 그만두면 길이 보입니다.',
      love: '상대의 감정을 다 책임지지 마세요. 그게 관계를 오래 갑니다.',
      work: '비용과 일정을 정리하세요. 줄인 만큼 남습니다.',
      rest: '아무것도 안 하는 오후를 일정에서 지우세요.'
    }
  },

  /* 9 ---------------------------------------------------- */
  {
    id: 'night-cream', num: 'IX', name: '밤의 크림', en: 'NIGHT CREAM',
    mood: '안식 · 다정함',
    symbol: '달빛 아래 사탕수수 크림이 앉은 잔',
    summary: '하루 끝에 스스로에게 다정해지는 날',
    art: scene('#F5EEDB', '#B0894A', `
      <path d="M170 148a38 38 0 1 0 26 66 32 32 0 0 1-26-66z" fill="#B0894A" fill-opacity=".2"/>
      <path d="M170 148a38 38 0 1 0 26 66 32 32 0 0 1-26-66z" fill="none" stroke="#B0894A" stroke-opacity=".4" stroke-width=".8"/>
      <g fill="#B0894A" fill-opacity=".5">
        <circle cx="100" cy="160" r="1.8"/><circle cx="122" cy="140" r="1.2"/>
        <circle cx="86" cy="198" r="1.4"/><circle cx="214" cy="150" r="1.3"/>
        <circle cx="206" cy="196" r="1"/>
      </g>
      <g stroke="#B0894A" stroke-opacity=".35" stroke-width=".7">
        <path d="M112 186l5 5M117 186l-5 5"/>
        <path d="M196 226l5 5M201 226l-5 5"/>
      </g>
      <path d="M118 262h64" stroke="#28402F" stroke-opacity=".7" stroke-width="1"/>
      <path d="M120 262h60l-7 42a25 25 0 0 1-46 0z" fill="#28402F" fill-opacity=".85"/>
      <path d="M116 258h68" stroke="#28402F" stroke-opacity=".55" stroke-width="1.2"/>
      <path d="M126 252c9-11 20 5 32-4 9-7 16 3 24-3" fill="none" stroke="#FDF9F0" stroke-opacity=".6" stroke-width="1.4"/>
      <path d="M128 276c10 6 20-6 30 0 8 4 14-2 18 0" fill="none" stroke="#FDF9F0" stroke-opacity=".28" stroke-width="1"/>
      <path d="M182 272c12 3 10 18-3 19" fill="none" stroke="#28402F" stroke-opacity=".5" stroke-width="1.4"/>
      <path d="M112 320c14 7 62 7 76 0" fill="none" stroke="#28402F" stroke-opacity=".4" stroke-width="1.2"/>
      <path d="M84 336c10-5 22-8 32-8" fill="none" stroke="#B0894A" stroke-opacity=".3" stroke-width=".8"/>`),
    menu: { name: '호지차크림라떼', price: 7000, cat: '차 음료' },
    menuWhy: '류온에서 블렌딩한 최고급 볶은 호지차에 사탕수수 밀크 크림을 얹은 잔. 하루의 끝에 마시면 향이 천천히 몸을 눕혀 줍니다.',
    pairing: { name: '말차 티라미수', price: 8000, why: '호지차의 볶은 향과 말차 티라미수의 쌉싸름한 크림이 밤의 온도를 만듭니다. 커피 대신 차로 마무리하는 늦은 시간의 조합.' },
    reading: {
      overall: '속도를 늦추라는 신호가 오는 날입니다. 오늘은 남은 일을 다 끝내지 않아도 됩니다. 잠들기 전 10분, 아무것도 하지 않고 누워 있는 시간이 내일의 집중력을 만듭니다.',
      work: '큰 결정은 내일로 미루세요. 오늘의 판단은 피로가 섞여 있습니다. 대신 내일 아침에 볼 수 있게 메모만 남겨 두세요.',
      love: '말보다 함께 있는 시간이 필요한 날. 설명하려 하지 말고 그냥 옆에 있어 주세요. 다정함은 문장이 아니라 온도입니다.'
    },
    word: '오늘은 잘 자는 것까지가 일입니다.',
    themes: {
      all: '오늘의 운은 휴식 쪽에 있습니다. 일찍 접으세요.',
      love: '설명보다 곁에 있어 주는 것이 지금 필요한 다정함입니다.',
      work: '중요한 결정은 내일 아침으로. 오늘은 메모만.',
      rest: '잠들기 전 10분의 아무것도 안 하기가 약입니다.'
    }
  },

  /* 10 --------------------------------------------------- */
  {
    id: 'frost-garden', num: 'X', name: '서리 내린 정원', en: 'FROST GARDEN',
    mood: '맑은 판단 · 나눔',
    symbol: '눈처럼 쌓인 얼음 아래 숨은 꽃',
    summary: '식은 머리로 보면 답이 보이는 날',
    art: scene('#F6F1E4', '#B0894A', `
      <circle cx="150" cy="234" r="64" fill="#B0894A" fill-opacity=".05"/>
      <g fill="#FDF9F0" stroke="#B0894A" stroke-opacity=".3" stroke-width=".7">
        <circle cx="150" cy="230" r="32"/><circle cx="118" cy="242" r="21"/>
        <circle cx="182" cy="242" r="21"/><circle cx="150" cy="250" r="26"/>
      </g>
      ${flower(150, 206, .72, '#FDF9F0', .95)}
      <path d="M96 268h108l-13 52a44 44 0 0 1-82 0z" fill="#28402F" fill-opacity=".82"/>
      <path d="M92 268h116" stroke="#28402F" stroke-opacity=".8" stroke-width="1.3"/>
      <path d="M104 288c14 7 32 11 46 11s32-4 46-11" fill="none" stroke="#FDF9F0" stroke-opacity=".28" stroke-width="1"/>
      <path d="M198 240l26-30" stroke="#28402F" stroke-opacity=".4" stroke-width="2"/>
      <g stroke="#B0894A" stroke-opacity=".3" stroke-width=".7">
        <path d="M104 150l6 6M110 150l-6 6"/>
        <path d="M196 168l6 6M202 168l-6 6"/>
        <path d="M84 214l6 6M90 214l-6 6"/>
      </g>
      <g fill="#B0894A" fill-opacity=".4">
        <circle cx="122" cy="132" r="1.6"/><circle cx="214" cy="212" r="1.3"/>
        <circle cx="86" cy="176" r="1.1"/><circle cx="188" cy="124" r="1.2"/>
      </g>
      <path d="M112 332c14 6 62 6 76 0" fill="none" stroke="#28402F" stroke-opacity=".3" stroke-width="1"/>`),
    menu: { name: '말차 자스민 빙수', price: 19000, cat: '프로즌 · 대표' },
    menuWhy: '깊은 말차의 향미에 자스민 잎을 인퓨징해 풍부하고 다채로운 향이 나는 대표 빙수. 뜨거운 머리를 식히고 다시 판단하고 싶은 날, 둘이 나눠 먹기 좋은 한 그릇입니다.',
    pairing: { name: '생딸기우유케이크', price: 11900, why: '차가운 말차 뒤에 딸기의 산뜻한 단맛이 오면 입안이 다시 맑아집니다. 나눠 먹는 자리에 가장 잘 어울리는 조합.' },
    reading: {
      overall: '감정이 앞서는 순간이 오는 날입니다. 한 박자만 늦게 반응하면 판단이 정확해집니다. 결정이 급하면 물 한 잔, 차 한 모금 뒤로 미루세요.',
      work: '숫자를 대조하기 좋은 날. 견적, 정산, 재고 수치에서 틀린 곳이 하나 보입니다. 큰 지출은 하루만 미루면 더 나은 조건이 보입니다.',
      love: '서운한 마음이 올라오면 바로 말하지 말고 하루 묵혀 보세요. 내일 보면 사소한 일이었음을 알게 됩니다. 오늘은 함께 나눠 먹는 것으로 충분합니다.'
    },
    word: '한 박자 늦춘 반응이 가장 정확합니다.',
    themes: {
      all: '머리를 식히면 답이 보입니다. 결정은 한 박자 뒤에.',
      love: '서운함은 하루 묵히면 작아집니다. 오늘은 말하지 마세요.',
      work: '숫자를 다시 대조하세요. 틀린 곳이 하나 있습니다.',
      rest: '차가운 것으로 머리를 식히고, 둘이 나눠 먹는 시간을 가지세요.'
    }
  }
];

const THEMES = [
  { key: 'all',  label: '전체운',   hint: '오늘 하루의 흐름' },
  { key: 'love', label: '연애·인연', hint: '마음과 사람 사이' },
  { key: 'work', label: '일·재물',  hint: '가게와 돈의 흐름' },
  { key: 'rest', label: '마음 휴식', hint: '쉬어 가는 자리' }
];

/* ============================================================
   사장님 메뉴 편집용 기반 데이터
   ============================================================ */

/** 기본값(위 DECK)의 사본 — '기본 메뉴로 되돌리기'에 사용 */
const DEFAULT_DECK = JSON.parse(JSON.stringify(DECK));

/** 새로 추가한 카드에 붙는 일러스트 4종 */
const ART_VARIANTS = [
  function () {
    return scene('#F7F0E1', '#B0894A',
      '<circle cx="150" cy="202" r="46" fill="#B0894A" fill-opacity=".12"/>' +
      '<circle cx="150" cy="202" r="46" fill="none" stroke="#B0894A" stroke-opacity=".3" stroke-width=".8"/>' +
      leaf(150, 218, 0, .95, '#28402F', .5) +
      '<path d="M118 258h64" stroke="#28402F" stroke-opacity=".6" stroke-width="1.1"/>' +
      '<path d="M121 258h58l-8 30a24 24 0 0 1-42 0z" fill="#28402F" fill-opacity=".86"/>' +
      '<path d="M179 263c13 3 12 15-2 17" fill="none" stroke="#28402F" stroke-opacity=".6" stroke-width="1.6"/>' +
      '<ellipse cx="150" cy="332" rx="40" ry="4" fill="#28402F" fill-opacity=".1"/>' +
      '<path d="M138 248c-5-8 5-12 0-20" fill="none" stroke="#28402F" stroke-opacity=".3" stroke-width="1"/>' +
      '<path d="M156 248c-5-9 5-13 0-22" fill="none" stroke="#28402F" stroke-opacity=".26" stroke-width="1"/>' +
      '<g fill="#3A5641" fill-opacity=".4"><circle cx="98" cy="342" r="2"/><circle cx="204" cy="344" r="1.8"/></g>');
  },
  function () {
    return scene('#F6EFE0', '#3A5641',
      flower(150, 186, 1.05, '#FDF9F0', .95) +
      '<path d="M150 204v46" stroke="#3A5641" stroke-opacity=".45" stroke-width="1"/>' +
      leaf(140, 240, -40, .45, '#3A5641', .4) +
      leaf(160, 248, 40, .4, '#3A5641', .34) +
      '<path d="M114 272h72" stroke="#28402F" stroke-opacity=".55" stroke-width="1.1"/>' +
      '<path d="M117 272h66l-8 34a26 26 0 0 1-50 0z" fill="#28402F" fill-opacity=".86"/>' +
      '<path d="M183 277c13 3 12 16-2 18" fill="none" stroke="#28402F" stroke-opacity=".6" stroke-width="1.6"/>' +
      '<ellipse cx="150" cy="330" rx="42" ry="4" fill="#28402F" fill-opacity=".1"/>' +
      '<g fill="#B0894A" fill-opacity=".4"><circle cx="104" cy="170" r="1.8"/><circle cx="198" cy="158" r="1.4"/></g>');
  },
  function () {
    return scene('#F6EFE0', '#B0894A',
      '<circle cx="150" cy="168" r="30" fill="#B0894A" fill-opacity=".12" stroke="#B0894A" stroke-opacity=".4" stroke-width=".8"/>' +
      '<g stroke="#B0894A" stroke-opacity=".45" stroke-width=".8"><path d="M150 138v60"/><path d="M120 168h60"/></g>' +
      '<path d="M120 206h60l-7 104a24 24 0 0 1-46 0z" fill="#3A5641" fill-opacity=".12" stroke="#28402F" stroke-opacity=".5" stroke-width="1"/>' +
      '<path d="M124 240h52l-6 68a20 20 0 0 1-40 0z" fill="#3A5641" fill-opacity=".45"/>' +
      '<path d="M182 212l22-30" stroke="#28402F" stroke-opacity=".55" stroke-width="2"/>' +
      '<g fill="#FDF9F0" fill-opacity=".85"><circle cx="134" cy="256" r="4"/><circle cx="152" cy="276" r="3"/><circle cx="166" cy="250" r="3.2"/></g>' +
      '<ellipse cx="150" cy="328" rx="38" ry="4" fill="#28402F" fill-opacity=".1"/>');
  },
  function () {
    return scene('#F5EEDB', '#B0894A',
      '<path d="M170 150a34 34 0 1 0 24 60 29 29 0 0 1-24-60z" fill="#B0894A" fill-opacity=".2"/>' +
      '<g fill="#B0894A" fill-opacity=".45"><circle cx="106" cy="164" r="1.8"/><circle cx="204" cy="176" r="1.3"/><circle cx="118" cy="140" r="1.2"/></g>' +
      '<path d="M118 272h64" stroke="#28402F" stroke-opacity=".6" stroke-width="1.1"/>' +
      '<path d="M121 272h58l-8 34a25 25 0 0 1-42 0z" fill="#28402F" fill-opacity=".86"/>' +
      '<path d="M179 277c13 3 12 15-2 17" fill="none" stroke="#28402F" stroke-opacity=".6" stroke-width="1.6"/>' +
      '<path d="M126 264c9-10 20 5 30-3 8-6 14 3 20-2" fill="none" stroke="#FDF9F0" stroke-opacity=".55" stroke-width="1.3"/>' +
      '<ellipse cx="150" cy="330" rx="40" ry="4" fill="#28402F" fill-opacity=".1"/>');
  }
];

function artForSeed(i) {
  return ART_VARIANTS[Math.abs(Number(i) || 0) % ART_VARIANTS.length]();
}
