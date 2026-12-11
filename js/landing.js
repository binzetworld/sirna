/* =========================================================
   SIRNA. — Landing Page Controller
   Hover on sirna. zooms logo + draws architectural guide lines + outline
   Click sets slide-in flag for homepage navbar and enters home.html
   ========================================================= */

(() => {
  const page = document.getElementById('landingPage');
  const trigger = document.getElementById('landingLogoTrigger');
  if (!page || !trigger) return;

  let navigated = false;

  trigger.addEventListener('click', (e) => {
    e.preventDefault();
    if (navigated) return;
    navigated = true;
    try {
      sessionStorage.setItem('sirna_from_landing', '1');
    } catch (err) {
      // Ignore storage errors
    }
    trigger.classList.add('is-hovered');
    page.classList.add('is-leaving');
    setTimeout(() => {
      window.location.href = 'home.html';
    }, 340);
  });

  trigger.addEventListener('touchstart', () => {
    trigger.classList.add('is-hovered');
  }, { passive: true });
})();
