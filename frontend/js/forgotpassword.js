(() => {
  const form = document.getElementById('forgot-password-form');
  const emailInput = document.getElementById('forgotpassword-email');
  const button = document.getElementById('forgotpassword-submitbtn');
  const message = document.getElementById('forgot-password-message');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim();

    if (!email || !emailInput.checkValidity()) {
      emailInput.reportValidity();
      return;
    }

    button.disabled = true;
    button.textContent = 'Sending...';
    message.textContent = '';
    message.className = 'recovery-message';

    try {
      const response = await axios.post(
        `${window.APP_CONFIG.apiBaseUrl}/auth/forgot-password`,
        { email }
      );

      message.textContent = response.data.message ||
        'If an active account exists with that email address, a reset link will be sent shortly.';
      message.classList.add('recovery-success');
      emailInput.value = '';
    } catch (error) {
      message.textContent =
        error.response?.data?.message ||
        'We could not process your request right now. Please try again later.';
      message.classList.add('recovery-error');
    } finally {
      button.disabled = false;
      button.textContent = 'Send Reset Link';
    }
  });
})();