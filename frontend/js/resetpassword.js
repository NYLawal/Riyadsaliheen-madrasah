(() => {
  const form = document.getElementById('reset-password-form');
  const passwordInput = document.getElementById('password-reset');
  const repeatInput = document.getElementById('passwordreset-repeat');
  const button = document.getElementById('resetpassword-btn');
  const message = document.getElementById('reset-password-message');

  const token = new URLSearchParams(window.location.search).get('token');

  if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
    button.disabled = true;
    message.textContent =
      'This reset link is missing or invalid. Return to the login page and request a new link.';
    message.classList.add('recovery-error');
    return;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const password = passwordInput.value;
    const confirmation = repeatInput.value;

    if (password.length < 10) {
      message.textContent = 'Your password must contain at least 10 characters.';
      message.className = 'recovery-message recovery-error';
      return;
    }

    if (password !== confirmation) {
      message.textContent = 'The passwords do not match.';
      message.className = 'recovery-message recovery-error';
      return;
    }

    button.disabled = true;
    button.textContent = 'Updating...';
    message.textContent = '';
    message.className = 'recovery-message';

    try {
      const response = await axios.post(
        `${window.APP_CONFIG.apiBaseUrl}/auth/reset-password`,
        { token, password }
      );

      message.textContent =
        response.data.message || 'Your password has been reset. You can now sign in.';
      message.classList.add('recovery-success');

      passwordInput.value = '';
      repeatInput.value = '';
      form.querySelectorAll('input').forEach((input) => input.disabled = true);

      button.textContent = 'Password Reset';
      button.disabled = true;

    } catch (error) {
      message.textContent =
        error.response?.data?.message ||
        'Unable to reset your password. The link may have expired. Request a new one.';
      message.classList.add('recovery-error');
      button.disabled = false;
      button.textContent = 'Reset Password';
    }
  });
})();