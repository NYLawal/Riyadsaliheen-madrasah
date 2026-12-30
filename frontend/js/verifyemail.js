(() => {
  "use strict";

  const message = document.getElementById("verification-message");
  const loginLink = document.getElementById("verification-login-link");
  const token = new URLSearchParams(window.location.search).get("token");

  async function verify() {
    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
      message.textContent =
        "This verification link is invalid or incomplete. Sign in and request a new link.";
      loginLink.hidden = false;
      return;
    }

    try {
      const response = await axios.post(
        `${window.APP_CONFIG.apiBaseUrl}/auth/verify-email`,
        { token }
      );

      message.textContent = response.data?.message ||
        "Your email address has been verified successfully.";
      loginLink.hidden = false;
    } catch (error) {
      message.textContent = error.response?.data?.message ||
        "This link is invalid, expired, or already used. Sign in and request a new link.";
      loginLink.hidden = false;
    } finally {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }

  verify();
})();
