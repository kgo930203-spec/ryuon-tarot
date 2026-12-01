/* ============================================================
   2027 정미년 신년운세 — 토스페이먼츠 결제 연동 (설정 + SDK 어댑터)

   ▣ 지금은 데모 모드입니다.
     아래 window.SAJU_PAYMENT_CONFIG 의 두 값(tossClientKey, confirmEndpoint)만
     채우고 mode 를 'live' 로 바꾸면 토스페이먼츠 결제창이 실제로 열립니다.

   ▣ 설정
     mode            'demo' : 테스트 결제 (지금 동작, 실제 청구 없음)
                     'live' : 토스페이먼츠 결제창 호출
     tossClientKey   토스페이먼츠 개발자센터 > API 키 > API 개별 연동 키(결제창)
                     테스트 키 test_ck_… / 실결제 키 live_ck_…
     confirmEndpoint 결제 승인 API 주소(POST).
                     { paymentKey, orderId, amount } 를 받아 토스페이먼츠 승인 API
                     (POST https://api.tosspayments.com/v1/payments/confirm)를 호출하고
                     { ok: true } 를 돌려주는 서버가 필요합니다.
                     시크릿 키는 절대 이 파일(프론트엔드)에 넣지 마세요.
     successUrl      비워 두면 현재 페이지에 ?payment=success 로 돌아옵니다.
     failUrl         비워 두면 현재 페이지에 ?payment=fail 로 돌아옵니다.

   ▣ 결제 흐름 (mode === 'live')
     1) requestPayment() → 토스페이먼츠 결제창
     2) 인증 성공 → successUrl 로 이동 (paymentKey·orderId·amount 쿼리)
     3) readRedirect() 로 결과 확인 → 금액 대조 → confirmPayment() 로 서버 승인
     4) 승인 성공 → 리포트 잠금 해제
   ============================================================ */
(function () {
  'use strict';

  /* ---------- 설정 객체 (여기만 채우면 됩니다) ---------- */
  var CONFIG = window.SAJU_PAYMENT_CONFIG = {
    mode: 'demo',          // 'demo' | 'live'
    tossClientKey: '',     // 예: 'live_ck_xxxxxxxxxxxxxxxxxxxx'
    confirmEndpoint: '',   // 예: 'https://api.ryuon.co.kr/payments/confirm'
    successUrl: '',
    failUrl: ''
  };

  var SDK_URL = 'https://js.tosspayments.com/v2/standard';
  var CUSTOMER_KEY = 'saju2027.customer.v1';
  var sdkPromise = null;

  /* ---------- 상태 ---------- */

  function isLive() {
    return CONFIG.mode === 'live' && String(CONFIG.tossClientKey || '') !== '';
  }

  /* ---------- SDK 로더 (live 모드에서만 내려받습니다) ---------- */

  function loadSdk() {
    if (window.TossPayments) { return Promise.resolve(window.TossPayments); }
    if (sdkPromise) { return sdkPromise; }
    sdkPromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = SDK_URL;
      s.async = true;
      s.onload = function () {
        if (window.TossPayments) { resolve(window.TossPayments); }
        else { sdkPromise = null; reject(new Error('결제 모듈을 초기화하지 못했습니다.')); }
      };
      s.onerror = function () {
        sdkPromise = null;
        reject(new Error('결제 모듈을 불러오지 못했습니다. 네트워크를 확인해 주세요.'));
      };
      document.head.appendChild(s);
    });
    return sdkPromise;
  }

  /* ---------- 값 생성 ---------- */

  function uuid() {
    if (window.crypto && window.crypto.randomUUID) { return window.crypto.randomUUID(); }
    return 'xxxxxxxxxxxx4xxxyxxxxxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0;
      var v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  // 주문번호: 영문·숫자·-·_ 6~64자
  function newOrderId() {
    return 'saju2027-' + uuid().replace(/-/g, '').slice(0, 20);
  }

  // 구매자 식별키: 회원 기능이 없으므로 기기마다 한 번 만든 UUID를 씁니다(22자 이상).
  function customerKey() {
    try {
      var v = window.localStorage.getItem(CUSTOMER_KEY);
      if (!v) {
        v = 'anon-' + uuid();
        window.localStorage.setItem(CUSTOMER_KEY, v);
      }
      return v;
    } catch (e) {
      return 'anon-' + uuid();
    }
  }

  /* ---------- 결제 요청 ---------- */

  // 토스페이먼츠 v2 통합결제창은 카드·토스페이·카카오페이를 한 창에서 고릅니다.
  var TOSS_METHOD = {
    toss: 'CARD',
    kakao: 'CARD',
    card: 'CARD'
  };

  function pageUrl() {
    return window.location.origin + window.location.pathname;
  }

  /**
   * 결제를 요청합니다.
   * demo: 곧바로 resolve({ demo: true, ... }) — 앱이 테스트 결제로 처리합니다.
   * live: 토스페이먼츠 결제창을 엽니다. 인증이 끝나면 successUrl/failUrl 로 이동하므로
   *       이 Promise 는 정상 흐름에서는 이어지지 않습니다.
   */
  function requestPayment(opts) {
    var amount = opts.amount;
    var method = opts.method || 'card';

    if (!isLive()) {
      return Promise.resolve({
        demo: true,
        orderId: newOrderId(),
        amount: amount,
        method: method
      });
    }

    return loadSdk().then(function (TossPayments) {
      var toss = TossPayments(CONFIG.tossClientKey);
      var payment = toss.payment({ customerKey: customerKey() });
      return payment.requestPayment({
        method: TOSS_METHOD[method] || 'CARD',
        amount: { currency: 'KRW', value: amount },
        orderId: newOrderId(),
        orderName: opts.orderName,
        successUrl: CONFIG.successUrl || (pageUrl() + '?payment=success'),
        failUrl: CONFIG.failUrl || (pageUrl() + '?payment=fail'),
        customerName: opts.customerName || undefined,
        customerEmail: opts.customerEmail || undefined
      });
    });
  }

  /* ---------- 리다이렉트 결과 ---------- */

  function readRedirect() {
    var q;
    try { q = new URLSearchParams(window.location.search); } catch (e) { return null; }
    var status = q.get('payment');
    if (status !== 'success' && status !== 'fail') { return null; }
    return {
      status: status,
      paymentKey: q.get('paymentKey') || '',
      orderId: q.get('orderId') || '',
      amount: q.get('amount') === null ? null : Number(q.get('amount')),
      code: q.get('code') || '',
      message: q.get('message') || ''
    };
  }

  function clearRedirect() {
    try {
      window.history.replaceState(null, '', window.location.origin + window.location.pathname + window.location.hash);
    } catch (e) { /* 무시 */ }
  }

  /* ---------- 결제 승인 (서버) ---------- */

  function confirmPayment(params) {
    if (!CONFIG.confirmEndpoint) {
      return Promise.reject(new Error('결제 승인 서버가 설정되지 않았습니다.'));
    }
    return fetch(CONFIG.confirmEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        paymentKey: params.paymentKey,
        orderId: params.orderId,
        amount: params.amount
      })
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (body) {
        if (!res.ok || body.ok === false) {
          throw new Error(body.message || ('결제 승인에 실패했습니다. (' + res.status + ')'));
        }
        return body;
      });
    });
  }

  /* ---------- 공개 ---------- */

  window.SajuPayment = {
    config: CONFIG,
    isLive: isLive,
    requestPayment: requestPayment,
    readRedirect: readRedirect,
    clearRedirect: clearRedirect,
    confirmPayment: confirmPayment,
    newOrderId: newOrderId
  };
})();
