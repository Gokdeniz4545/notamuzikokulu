// ============================================================
// signup-popup.js — giriş yapmamış ziyaretçiye üyelik daveti
// Çerez tercihi yapıldıktan sonra açılır; kapatılırsa 7 gün çıkmaz.
// Önizleme: sayfaya ?popup=1 ekle.
// İhtiyaç: window.NMAuth, window.openAuthModal
// ============================================================
(function () {
  'use strict';

  const KEY = 'nm:signup-popup';        // en son kapatılma zamanı
  const CONSENT = 'nm:cookie-consent:v1';
  const WAIT_MS = 5000;
  const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;
  const forced = new URLSearchParams(location.search).get('popup') === '1';

  const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const snooze = () => { try { localStorage.setItem(KEY, String(Date.now())); } catch { /* gizli mod */ } };

  async function show() {
    if (!window.NMAuth || !window.openAuthModal) return;
    if (await window.NMAuth.getSession().catch(() => null)) return;
    // başka bir pencere/menü açıksa araya girme
    if (document.querySelector('.auth-modal:not([hidden]), .mobile-menu:not([hidden])')) return;

    const art = document.querySelector('.home-hero-art img');
    const dlg = document.createElement('dialog');
    dlg.className = 'signup-pop';
    dlg.setAttribute('aria-labelledby', 'signupPopTitle');
    dlg.innerHTML = `
      <button type="button" class="signup-pop-close" data-close aria-label="Kapat">×</button>
      <div class="signup-pop-head">
        <p class="signup-pop-eyebrow">Nota Müzik Market</p>
        <h2 id="signupPopTitle">Aramıza katıl</h2>
      </div>
      <div class="signup-pop-body">
        <ul>
          <li>Siparişlerini kolayca takip et</li>
          <li>Beğendiklerini favorilerine ekle</li>
          <li>Adresini kaydet, hızlıca öde</li>
        </ul>
        <button type="button" class="signup-pop-btn" data-auth="register" autofocus>Ücretsiz Üye Ol</button>
        <button type="button" class="signup-pop-link" data-auth="login">Zaten üyeyim, giriş yap</button>
      </div>`;
    if (art) {
      const img = art.cloneNode();
      img.removeAttribute('fetchpriority');
      img.sizes = '130px';
      dlg.querySelector('.signup-pop-head').appendChild(img);
    }

    dlg.addEventListener('click', (e) => {
      const auth = e.target.closest('[data-auth]');
      // dlg'ye doğrudan tıklama = arka plan
      if (auth || e.target === dlg || e.target.closest('[data-close]')) dlg.close();
      if (auth) window.openAuthModal(auth.dataset.auth);
    });
    dlg.addEventListener('close', () => { snooze(); dlg.remove(); });

    document.body.appendChild(dlg);
    dlg.showModal();
  }

  function schedule() { setTimeout(show, forced ? 300 : WAIT_MS); }

  if (!forced) {
    if (Date.now() - Number(get(KEY) || 0) < SNOOZE_MS) return;
    if (!get(CONSENT)) {
      document.addEventListener('nm:consent', schedule, { once: true });
      return;
    }
  }
  schedule();
})();
