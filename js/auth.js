/* =========================================================
   SIRNA. — Authentication Controller (Login / Register / Reset)
   Strict account verification via Supabase Auth (and strict local fallback)
   ========================================================= */

(() => {
  window.SIRNA_UI.mountShell({ navbar: true, chat: false });

  const sb = window.SIRNA_SUPABASE;
  const useSupabase = Boolean(sb && sb.isConfigured && sb.client);

  const signInView = document.getElementById('signInView');
  const createAccountView = document.getElementById('createAccountView');
  const resetModal = document.getElementById('resetPasswordModal');
  const recoveryModal = document.getElementById('recoveryPasswordModal');

  const signInErrorEl = document.getElementById('signInError');
  const registerErrorEl = document.getElementById('registerError');
  const resetErrorEl = document.getElementById('resetError');
  const recoveryErrorEl = document.getElementById('recoveryError');

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function showFormError(el, message, invalidInput) {
    if (el) {
      el.textContent = message;
      el.classList.add('is-visible');
    }
    if (invalidInput) {
      const box = invalidInput.closest('.field-box');
      if (box) box.classList.add('is-invalid');
      invalidInput.focus();
    }
  }

  function clearFormError(el, formEl) {
    if (el) {
      el.textContent = '';
      el.classList.remove('is-visible');
    }
    if (formEl) {
      formEl.querySelectorAll('.field-box.is-invalid').forEach((b) => b.classList.remove('is-invalid'));
    }
  }

  function normalizeSupabaseError(errMessage) {
    const lower = (errMessage || '').toLowerCase();
    if (lower.includes('invalid login credentials')) {
      return 'account not found or incorrect password. please create an account first.';
    }
    if (lower.includes('email not confirmed')) {
      return 'please confirm your email address before signing in.';
    }
    if (lower.includes('user already registered') || lower.includes('already been registered')) {
      return 'this email is already registered. please sign in.';
    }
    if (lower.includes('rate limit') || lower.includes('too many requests')) {
      return 'too many attempts. please wait a moment and try again.';
    }
    if (lower.includes('weak password') || lower.includes('at least 6')) {
      return 'password must be at least 6 characters.';
    }
    return lower || 'something went wrong. please try again.';
  }

  // Handle existing Supabase session OR password recovery redirect link
  if (useSupabase) {
    const isRecoveryUrl =
      window.location.hash.includes('type=recovery') ||
      new URLSearchParams(window.location.search).get('type') === 'recovery';

    sb.client.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY' && recoveryModal) {
        recoveryModal.classList.add('is-open');
        if (window.SIRNA_EFFECTS) window.SIRNA_EFFECTS.stopScroll();
      }
    });

    if (!isRecoveryUrl) {
      sb.getSession().then((session) => {
        if (session && session.user) {
          window.location.href = 'account.html';
        }
      });
    }
  }

  function switchAuthView(fromEl, toEl) {
    clearFormError(signInErrorEl, signInForm);
    clearFormError(registerErrorEl, createForm);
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

  // Clear inline errors automatically as user edits inputs
  const signInForm = document.getElementById('signInForm');
  const createForm = document.getElementById('createAccountForm');
  const resetForm = document.getElementById('resetPasswordForm');
  const recoveryForm = document.getElementById('recoveryPasswordForm');

  signInForm.addEventListener('input', () => clearFormError(signInErrorEl, signInForm));
  createForm.addEventListener('input', () => clearFormError(registerErrorEl, createForm));
  resetForm.addEventListener('input', () => clearFormError(resetErrorEl, resetForm));
  if (recoveryForm) {
    recoveryForm.addEventListener('input', () => clearFormError(recoveryErrorEl, recoveryForm));
  }

  // ================= SIGN IN =================
  const signInSubmitBtn = document.getElementById('signInSubmitBtn');
  signInForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearFormError(signInErrorEl, signInForm);

    const emailInput = document.getElementById('loginEmail');
    const passwordInput = document.getElementById('loginPassword');
    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    if (!email || !emailRegex.test(email)) {
      showFormError(signInErrorEl, 'please enter a valid email address.', emailInput);
      return;
    }
    if (!password) {
      showFormError(signInErrorEl, 'please enter your password.', passwordInput);
      return;
    }

    if (useSupabase) {
      setLoading(signInSubmitBtn, true);
      try {
        const { data, error } = await sb.signIn(email, password);
        if (error || !data || !data.session) {
          setLoading(signInSubmitBtn, false);
          const msg = normalizeSupabaseError(error ? error.message : 'invalid login credentials');
          showFormError(signInErrorEl, msg, passwordInput);
          window.SIRNA_UI.showToast(msg);
          return;
        }
        window.location.href = 'account.html';
      } catch (err) {
        setLoading(signInSubmitBtn, false);
        showFormError(signInErrorEl, 'unable to connect to auth server. please try again.');
      }
      return;
    }

    // Strict local fallback — rejects unregistered accounts or wrong passwords
    window.SIRNA_UI.runButtonLoading(signInSubmitBtn, () => {
      const result = window.SIRNA_STORE.authenticateLocalAccount(email, password);
      if (result.error) {
        showFormError(signInErrorEl, result.error, passwordInput);
        window.SIRNA_UI.showToast(result.error);
        return;
      }
      window.location.href = 'account.html';
    });
  });

  // ================= CREATE ACCOUNT (REGISTER) =================
  const createSubmitBtn = document.getElementById('createSubmitBtn');
  createForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearFormError(registerErrorEl, createForm);

    const firstInput = document.getElementById('regFirstName');
    const lastInput = document.getElementById('regLastName');
    const emailInput = document.getElementById('regEmail');
    const passwordInput = document.getElementById('regPassword');

    const firstName = firstInput.value.trim();
    const lastName = lastInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    if (!firstName) {
      showFormError(registerErrorEl, 'please enter your first name.', firstInput);
      return;
    }
    if (!lastName) {
      showFormError(registerErrorEl, 'please enter your last name.', lastInput);
      return;
    }
    if (!email || !emailRegex.test(email)) {
      showFormError(registerErrorEl, 'please enter a valid email address.', emailInput);
      return;
    }
    if (password.length < 6) {
      showFormError(registerErrorEl, 'password must be at least 6 characters.', passwordInput);
      return;
    }

    if (useSupabase) {
      setLoading(createSubmitBtn, true);
      try {
        const { data, error } = await sb.signUp(email, password, firstName, lastName);
        if (error) {
          setLoading(createSubmitBtn, false);
          const msg = normalizeSupabaseError(error.message);
          showFormError(registerErrorEl, msg, emailInput);
          window.SIRNA_UI.showToast(msg);
          return;
        }

        // Supabase returns empty identities array when email is already registered with Confirm Email enabled
        if (data && data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          setLoading(createSubmitBtn, false);
          const msg = 'this email is already registered. please sign in.';
          showFormError(registerErrorEl, msg, emailInput);
          window.SIRNA_UI.showToast(msg);
          return;
        }

        if (data && data.session) {
          window.location.href = 'account.html';
        } else {
          setLoading(createSubmitBtn, false);
          window.SIRNA_UI.showToast('account created! check your email to confirm.');
          document.getElementById('loginEmail').value = email;
          switchAuthView(createAccountView, signInView);
        }
      } catch (err) {
        setLoading(createSubmitBtn, false);
        showFormError(registerErrorEl, 'unable to create account. please try again.');
      }
      return;
    }

    // Strict local fallback — rejects duplicate email
    window.SIRNA_UI.runButtonLoading(createSubmitBtn, () => {
      const result = window.SIRNA_STORE.registerLocalAccount({ firstName, lastName, email, password });
      if (result.error) {
        showFormError(registerErrorEl, result.error, emailInput);
        window.SIRNA_UI.showToast(result.error);
        return;
      }
      window.location.href = 'account.html';
    });
  });

  // ================= FORGOT PASSWORD MODAL =================
  const forgotBtn = document.getElementById('forgotPasswordBtn');
  const closeResetBtn = document.getElementById('closeResetModal');
  const resetSubmitBtn = document.getElementById('sendResetLinkBtn');

  forgotBtn.addEventListener('click', () => {
    clearFormError(resetErrorEl, resetForm);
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
    clearFormError(resetErrorEl, resetForm);
    const emailInput = document.getElementById('resetEmail');
    const email = emailInput.value.trim().toLowerCase();

    if (!email || !emailRegex.test(email)) {
      showFormError(resetErrorEl, 'please enter a valid email address.', emailInput);
      return;
    }

    if (useSupabase) {
      setLoading(resetSubmitBtn, true);
      try {
        const { error } = await sb.resetPassword(email);
        setLoading(resetSubmitBtn, false);
        if (error) {
          const msg = normalizeSupabaseError(error.message);
          showFormError(resetErrorEl, msg, emailInput);
          return;
        }
        closeReset();
        window.SIRNA_UI.showToast('reset link sent!');
      } catch (err) {
        setLoading(resetSubmitBtn, false);
        showFormError(resetErrorEl, 'failed to send reset link.');
      }
      return;
    }

    window.SIRNA_UI.runButtonLoading(resetSubmitBtn, () => {
      if (!window.SIRNA_STORE.hasLocalAccount(email)) {
        showFormError(resetErrorEl, 'no account found with this email.', emailInput);
        return;
      }
      closeReset();
      window.SIRNA_UI.showToast('reset link sent!');
    }, 650);
  });

  // ================= PASSWORD RECOVERY COMPLETION MODAL =================
  const closeRecoveryBtn = document.getElementById('closeRecoveryModal');
  const saveRecoveryBtn = document.getElementById('saveRecoveryBtn');

  function closeRecovery() {
    if (!recoveryModal) return;
    recoveryModal.classList.remove('is-open');
    if (window.SIRNA_EFFECTS) window.SIRNA_EFFECTS.startScroll();
  }

  if (closeRecoveryBtn) closeRecoveryBtn.addEventListener('click', closeRecovery);
  if (recoveryModal) {
    recoveryModal.addEventListener('click', (e) => {
      if (e.target === recoveryModal) closeRecovery();
    });
  }

  if (recoveryForm && saveRecoveryBtn) {
    recoveryForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearFormError(recoveryErrorEl, recoveryForm);
      const p1Input = document.getElementById('recoveryNewPassword');
      const p2Input = document.getElementById('recoveryConfirmPassword');
      const p1 = p1Input.value;
      const p2 = p2Input.value;

      if (p1.length < 6) {
        showFormError(recoveryErrorEl, 'password must be at least 6 characters.', p1Input);
        return;
      }
      if (p1 !== p2) {
        showFormError(recoveryErrorEl, 'passwords do not match.', p2Input);
        return;
      }

      if (useSupabase) {
        setLoading(saveRecoveryBtn, true);
        try {
          const { error } = await sb.updatePassword(p1);
          setLoading(saveRecoveryBtn, false);
          if (error) {
            showFormError(recoveryErrorEl, normalizeSupabaseError(error.message));
            return;
          }
          closeRecovery();
          window.SIRNA_UI.showToast('password updated! signing you in...');
          setTimeout(() => {
            window.location.href = 'account.html';
          }, 800);
        } catch (err) {
          setLoading(saveRecoveryBtn, false);
          showFormError(recoveryErrorEl, 'failed to update password.');
        }
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeReset();
      closeRecovery();
    }
  });
})();
