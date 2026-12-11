/* =========================================================
   SIRNA. — Authentication Controller (Login / Register / Reset)
   Connected to Supabase Auth with automatic local fallback
   ========================================================= */

(() => {
  window.SIRNA_UI.mountShell({ navbar: true, chat: false });

  const sb = window.SIRNA_SUPABASE;
  const signInView = document.getElementById('signInView');
  const createAccountView = document.getElementById('createAccountView');
  const resetModal = document.getElementById('resetPasswordModal');

  // If already logged in with Supabase, go straight to account dashboard
  if (sb && sb.isConfigured) {
    sb.getSession().then((session) => {
      if (session && session.user) {
        window.location.href = 'account.html';
      }
    });
  }

  function switchAuthView(fromEl, toEl) {
    fromEl.classList.remove('is-active');
    toEl.querySelectorAll('.text-reveal').forEach((el) => el.classList.remove('is-revealed'));
    toEl.classList.add('is-active');
    if (window.SIRNA_EFFECTS) {
      requestAnimationFrame(() => window.SIRNA_EFFECTS.observeReveals());
    }
  }

  document.getElementById('showCreateAccountBtn').addEventListener('click', () => {
    switchAuthView(signInView, createAccountView);
  });

  document.getElementById('cancelCreateBtn').addEventListener('click', () => {
    switchAuthView(createAccountView, signInView);
  });

  document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.togglePassword);
      if (!target) return;
      const isPassword = target.type === 'password';
      target.type = isPassword ? 'text' : 'password';
      btn.textContent = isPassword ? 'hide' : 'show';
    });
  });

  function setLoading(buttonEl, isLoading) {
    if (isLoading) {
      buttonEl.dataset.originalHtml = buttonEl.innerHTML;
      buttonEl.disabled = true;
      buttonEl.innerHTML = '<img src="icons/arrow loading.svg" alt="loading" class="btn-loading-arrow" />';
    } else {
      buttonEl.innerHTML = buttonEl.dataset.originalHtml || buttonEl.textContent;
      buttonEl.disabled = false;
    }
  }

  // Sign In Form
  const signInForm = document.getElementById('signInForm');
  const signInSubmitBtn = document.getElementById('signInSubmitBtn');
  signInForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    if (!email || !password) {
      window.SIRNA_UI.showToast('please enter your email and password');
      return;
    }

    if (sb && sb.isConfigured) {
      setLoading(signInSubmitBtn, true);
      try {
        const { error } = await sb.signIn(email, password);
        if (error) {
          setLoading(signInSubmitBtn, false);
          window.SIRNA_UI.showToast(error.message.toLowerCase());
          return;
        }
        window.location.href = 'account.html';
      } catch (err) {
        setLoading(signInSubmitBtn, false);
        window.SIRNA_UI.showToast('unable to sign in. please try again.');
      }
      return;
    }

    // Local fallback when Supabase key is not configured yet
    const existing = window.SIRNA_STORE.load().user;
    const derivedName = email.split('@')[0].replace(/[._-]+/g, ' ');
    const parts = derivedName.split(' ').filter(Boolean);
    const firstName = existing.firstName || (parts[0] ? parts[0].charAt(0).toUpperCase() + parts[0].slice(1) : 'member');
    const lastName = existing.lastName || (parts[1] ? parts[1].charAt(0).toUpperCase() + parts[1].slice(1) : '');

    window.SIRNA_UI.runButtonLoading(signInSubmitBtn, () => {
      window.SIRNA_STORE.updateUser({
        isLoggedIn: true,
        firstName,
        lastName,
        email,
        passwordMasked: '*'.repeat(Math.max(8, password.length))
      });
      window.location.href = 'account.html';
    });
  });

  // Create Account Form
  const createForm = document.getElementById('createAccountForm');
  const createSubmitBtn = document.getElementById('createSubmitBtn');
  createForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const firstName = document.getElementById('regFirstName').value.trim();
    const lastName = document.getElementById('regLastName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;

    if (!firstName || !lastName || !email || !password) {
      window.SIRNA_UI.showToast('please fill in all required fields');
      return;
    }

    if (password.length < 6) {
      window.SIRNA_UI.showToast('password must be at least 6 characters');
      return;
    }

    if (sb && sb.isConfigured) {
      setLoading(createSubmitBtn, true);
      try {
        const { data, error } = await sb.signUp(email, password, firstName, lastName);
        if (error) {
          setLoading(createSubmitBtn, false);
          window.SIRNA_UI.showToast(error.message.toLowerCase());
          return;
        }
        if (data && data.session) {
          window.location.href = 'account.html';
        } else {
          setLoading(createSubmitBtn, false);
          window.SIRNA_UI.showToast('account created! check your email to confirm.');
          switchAuthView(createAccountView, signInView);
        }
      } catch (err) {
        setLoading(createSubmitBtn, false);
        window.SIRNA_UI.showToast('unable to create account. please try again.');
      }
      return;
    }

    // Local fallback
    window.SIRNA_UI.runButtonLoading(createSubmitBtn, () => {
      window.SIRNA_STORE.updateUser({
        isLoggedIn: true,
        firstName,
        lastName,
        email,
        passwordMasked: '*'.repeat(Math.max(8, password.length))
      });
      window.location.href = 'account.html';
    });
  });

  // Forgot Password Modal
  const forgotBtn = document.getElementById('forgotPasswordBtn');
  const closeResetBtn = document.getElementById('closeResetModal');
  const resetForm = document.getElementById('resetPasswordForm');
  const resetSubmitBtn = document.getElementById('sendResetLinkBtn');

  forgotBtn.addEventListener('click', () => {
    const currentEmail = document.getElementById('loginEmail').value.trim();
    document.getElementById('resetEmail').value = currentEmail;
    resetModal.classList.add('is-open');
    if (window.SIRNA_EFFECTS) window.SIRNA_EFFECTS.stopScroll();
  });

  function closeReset() {
    resetModal.classList.remove('is-open');
    if (window.SIRNA_EFFECTS) window.SIRNA_EFFECTS.startScroll();
  }

  closeResetBtn.addEventListener('click', closeReset);
  resetModal.addEventListener('click', (e) => {
    if (e.target === resetModal) closeReset();
  });

  resetForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('resetEmail').value.trim();
    if (!email) {
      window.SIRNA_UI.showToast('please enter your email address');
      return;
    }

    if (sb && sb.isConfigured) {
      setLoading(resetSubmitBtn, true);
      try {
        const { error } = await sb.resetPassword(email);
        setLoading(resetSubmitBtn, false);
        if (error) {
          window.SIRNA_UI.showToast(error.message.toLowerCase());
          return;
        }
        closeReset();
        window.SIRNA_UI.showToast('reset link sent!');
      } catch (err) {
        setLoading(resetSubmitBtn, false);
        window.SIRNA_UI.showToast('failed to send reset link.');
      }
      return;
    }

    window.SIRNA_UI.runButtonLoading(resetSubmitBtn, () => {
      closeReset();
      window.SIRNA_UI.showToast('reset link sent!');
    }, 700);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeReset();
  });
})();
