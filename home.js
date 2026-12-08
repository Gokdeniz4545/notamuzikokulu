// ============================================================
// home.js — sade ana sayfa: mobil menü (hamburger, akordeon, oturum)
// Masaüstü oturum alanını header-auth.js yönetir.
// ============================================================
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const btn = $('hamburger'), menu = $('mobileMenu'), backdrop = $('mobileMenuBackdrop');
  const authBox = $('mobileMenuAuth');

  function open() {
    menu.hidden = backdrop.hidden = false;
    requestAnimationFrame(() => {
      menu.classList.add('is-open');
      backdrop.classList.add('is-open');
    });
    btn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function close() {
    menu.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    setTimeout(() => { menu.hidden = backdrop.hidden = true; }, 520);
  }

  btn.addEventListener('click', () => (btn.getAttribute('aria-expanded') === 'true' ? close() : open()));
  $('mobileMenuClose').addEventListener('click', close);
  backdrop.addEventListener('click', close);
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));

  const toggle = $('mmLegalToggle');
  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!isOpen));
    $('mmLegal').classList.toggle('is-open', !isOpen);
  });

  function renderAuth(session) {
    const state = session ? 'in' : 'out';
    authBox.dataset.state = state;
    authBox.querySelectorAll('[data-when]').forEach((el) => { el.hidden = el.dataset.when !== state; });
  }

  authBox.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => {
    close();
    if (window.openAuthModal) window.openAuthModal(b.dataset.tab);
  }));
  authBox.querySelector('[data-logout]').addEventListener('click', async () => {
    close();
    if (window.NMAuth) await window.NMAuth.signOut();
  });

  // header kaydırınca arka plan alsın
  const header = $('siteHeader');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (window.NMAuth) {
    window.NMAuth.getSession().then(renderAuth).catch(() => renderAuth(null));
    window.NMAuth.onAuthStateChange(renderAuth);
  } else {
    renderAuth(null);
  }
})();
