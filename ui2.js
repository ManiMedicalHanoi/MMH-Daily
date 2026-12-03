// MMH Daily Podcast — GIAO DIỆN v2 (03/12/2026, người dùng: "phần trên rối, cải thiện triệt để giao diện điện thoại, máy tính đẹp và dễ thao tác hơn").
// ① Đầu trang chỉ còn tên app + 1 nút menu (⋯): ngôn ngữ giao diện, cài app, hướng dẫn, thông báo, Tổng hợp ngay (Admin).
//    Các nút cũ (#lang, #inst-btn, #help-btn, #upd-btn) vẫn nằm trong trang (ẩn) — menu bấm hộ để giữ nguyên chức năng.
// ② Trang Nghe: thẻ chào + "tập mới" gom vào khối .ls-side — điện thoại nằm trên cùng (gọn), máy tính ≥ 1180px thành cột phải dính khi cuộn.
(function () {
  const D = window.DAILY; if (!D) return;
  const L = (vi, en) => (D.S.lang === 'en' ? en : vi), esc = D.esc;
  const $ = s => document.querySelector(s);
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IC = {
    more: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.9" fill="currentColor"/><circle cx="12" cy="12" r="1.9" fill="currentColor"/><circle cx="19" cy="12" r="1.9" fill="currentColor"/></svg>',
    lang: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
    inst: svg('<path d="M12 3v11m0 0-4-4m4 4 4-4M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2"/>'),
    help: svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .8c0 1.7-2.5 2.2-2.5 4"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/>'),
    bell: svg('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>'),
    bolt: svg('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
    me: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  };

  /* ── ① menu công cụ ── */
  function mount() {
    const r = $('.mast-r'); if (!r || $('#more-btn')) return;
    r.insertAdjacentHTML('beforeend', `<button class="more-btn" id="more-btn" type="button" aria-haspopup="menu" aria-expanded="false">${IC.more}</button>`);
    const b = $('#more-btn');
    b.onclick = e => { e.stopPropagation(); $('#more-pop') ? close() : open(); };
    label();
  }
  function label() { const b = $('#more-btn'); if (b) { b.setAttribute('aria-label', L('Menu', 'Menu')); b.title = L('Ngôn ngữ, cài app, hướng dẫn…', 'Language, install, help…'); } }
  function open() {
    close();
    const ins = $('#inst-btn'), canInst = ins && !ins.hidden, admin = document.documentElement.classList.contains('is-admin');
    const item = (k, ic, t, d) => `<button type="button" role="menuitem" data-mi="${k}">${ic}<span><b>${esc(t)}</b>${d ? `<small>${esc(d)}</small>` : ''}</span></button>`;
    const el = document.createElement('div'); el.id = 'more-pop'; el.className = 'more-pop'; el.setAttribute('role', 'menu');
    el.innerHTML = `<div class="mp-lang"><span>${IC.lang}${L('Ngôn ngữ giao diện', 'App language')}</span><div class="mp-seg" role="group">
        <button type="button" data-ml="vi" class="${D.S.lang === 'vi' ? 'on' : ''}">Tiếng Việt</button><button type="button" data-ml="en" class="${D.S.lang === 'en' ? 'on' : ''}">English</button></div></div>`
      + item('me', IC.me, L('Hồ sơ & cài đặt', 'Profile & settings'), L('Nhân vật, mục tiêu, thông báo', 'Character, goal, notifications'))
      + (canInst ? item('inst', IC.inst, L('Cài app lên máy này', 'Install the app'), L('Mở nhanh từ màn hình chính', 'Open from your home screen')) : '')
      + item('help', IC.help, L('Hướng dẫn sử dụng', 'User guide'), '')
      + (admin ? item('upd', IC.bolt, L('Tổng hợp ngay', 'Make an edition now'), L('Chỉ Admin', 'Admin only')) : '');
    document.body.appendChild(el);
    const b = $('#more-btn'), rc = b.getBoundingClientRect();
    el.style.top = Math.round(rc.bottom + 8) + 'px';
    el.style.right = Math.max(10, Math.round(window.innerWidth - rc.right)) + 'px';
    b.setAttribute('aria-expanded', 'true');
    el.addEventListener('click', e => {
      const l = e.target.closest('[data-ml]');
      if (l) { if (l.dataset.ml !== D.S.lang) $('#lang')?.click(); close(); return; }
      const m = e.target.closest('[data-mi]'); if (!m) return;
      close();
      if (m.dataset.mi === 'me') location.hash = '#/me';
      if (m.dataset.mi === 'inst') $('#inst-btn')?.click();
      if (m.dataset.mi === 'help') $('#help-btn')?.click();
      if (m.dataset.mi === 'upd') $('#upd-btn')?.click();
    });
    el.querySelector('button')?.focus({ preventScroll: true });
  }
  function close() { $('#more-pop')?.remove(); $('#more-btn')?.setAttribute('aria-expanded', 'false'); }
  document.addEventListener('click', e => { if ($('#more-pop') && !e.target.closest('#more-pop')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  window.addEventListener('hashchange', close);
  window.addEventListener('resize', close);
  document.addEventListener('mmh-lang', label);

  /* ── ② trang Nghe: khối "hôm nay" (thẻ chào + tập mới) ── */
  const SIDE = '.dy-hello,.ac-promo,.gr-promo';
  function side() {
    const ls = document.querySelector('#view > .ls'); if (!ls) return;
    let sd = ls.querySelector(':scope > .ls-side');
    const loose = [...ls.querySelectorAll(':scope > ' + SIDE.split(',').join(',:scope > '))];
    if (!loose.length && sd) return;
    if (!sd) { sd = document.createElement('aside'); sd.className = 'ls-side'; sd.setAttribute('aria-label', L('Hôm nay', 'Today')); ls.prepend(sd); }
    loose.forEach(x => sd.appendChild(x));
    const h = sd.querySelector('.dy-hello'); if (h && sd.firstElementChild !== h) sd.prepend(h);
    let nw = sd.querySelector('.ls-new');
    const pr = [...sd.querySelectorAll(':scope > .ac-promo,:scope > .gr-promo,:scope > .ls-new > a')];
    if (pr.length) {
      if (!nw) { nw = document.createElement('div'); nw.className = 'ls-new'; sd.appendChild(nw); }
      if (!nw.querySelector('.ls-new-h')) nw.insertAdjacentHTML('afterbegin', `<p class="ls-new-h">${L('Tập mới', 'New episodes')}</p>`);
      pr.forEach(a => a.parentElement !== nw && nw.appendChild(a));
    }
  }
  new MutationObserver(() => { if (document.querySelector('#view > .ls')) side(); }).observe(document.getElementById('view'), { childList: true, subtree: true });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  window.UI2 = { open, close, side };
})();
