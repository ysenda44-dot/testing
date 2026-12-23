/* =========================================================
   KIX LUNAR NEW YEAR 2027 LP
   1. 開催状況バッジ（開催前／開催中／受付終了／イベント終了）
   2. スマホ用「抽選会場MAP」固定ボタンの表示切替
   3. 外部リンクのクリック計測（GA4 / GTM があれば送信）
   JS が動かなくても、ページの内容はすべて表示される
   ========================================================= */
(function () {
  'use strict';

  var root = document.getElementById('lny2027');
  if (!root) return;

  /* ---------- 1. 開催状況バッジ ---------- */
  var EVENT = { start: '2027-02-05', end: '2027-02-14', open: '08:30', close: '18:30' };

  // 日本時間の「日付」と「時刻」を取得。
  // 確認用：URL に ?lny_now=2027-02-06T10:00 を付けると、その日時（JST）として表示する
  function nowJst() {
    var q = new URLSearchParams(location.search).get('lny_now');
    var d = q ? new Date(q + ':00+09:00') : new Date();
    if (isNaN(d.getTime())) d = new Date();
    var p = {};
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
    return { date: p.year + '-' + p.month + '-' + p.day, time: p.hour + ':' + p.minute };
  }

  function daysUntil(from, to) {
    return Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
  }

  function getState(n) {
    if (n.date < EVENT.start) return daysUntil(n.date, EVENT.start) === 1 ? 'eve' : 'before';
    if (n.date > EVENT.end || (n.date === EVENT.end && n.time >= EVENT.close)) return 'ended';
    if (n.time < EVENT.open) return 'today';
    if (n.time >= EVENT.close) return 'closed';
    return 'open';
  }

  var badge = root.querySelector('.lny-status');
  if (badge) {
    var now = nowJst();
    var state = getState(now);
    // 文言は HTML の data-msg-* から取る（言語ごとのページで翻訳できるように）
    var msg = badge.getAttribute('data-msg-' + state) || '';
    msg = msg.replace('{days}', String(daysUntil(now.date, EVENT.start)));
    if (msg) {
      badge.textContent = msg;
      badge.className = 'lny-status is-' + state;
      badge.hidden = false;
    }
    if (state === 'ended') root.classList.add('is-ended');
  }

  /* ---------- 2. スマホ固定ボタン ---------- */
  var fab = root.querySelector('.lny-fab');
  if (fab && 'IntersectionObserver' in window) {
    // KV・会場MAP・フッターのどれかが見えている間は隠す
    var targets = [root.querySelector('.lny-kv'), document.getElementById('lny-map'), root.querySelector('.lny-foot')]
      .filter(Boolean);
    var visible = new Map();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { visible.set(e.target, e.isIntersecting); });
      var anyVisible = Array.from(visible.values()).some(Boolean);
      fab.classList.toggle('is-visible', !anyVisible);
    });
    targets.forEach(function (t) { io.observe(t); });
  }

  /* ---------- 3. クリック計測 ---------- */
  root.addEventListener('click', function (e) {
    var a = e.target.closest('[data-lny-track]');
    if (!a) return;
    var params = { link_id: a.getAttribute('data-lny-track'), link_url: a.href };
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'lny2027_click', params);
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push(Object.assign({ event: 'lny2027_click' }, params));
    }
  });
})();
