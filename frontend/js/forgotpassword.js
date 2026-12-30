(() => {
  function initialiseRecoveryForms() {
    // ==========================================
    // 1. NORMAL FORGOT PASSWORD
    // ==========================================
    const forgotForm = document.getElementById("forgot-password-form");

    if (forgotForm) {
      const emailInput = document.getElementById("forgotpassword-email");
      const button = document.getElementById("forgotpassword-submitbtn");
      const message = document.getElementById("forgot-password-message");

      forgotForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = emailInput.value.trim();

        if (!email || !emailInput.checkValidity()) {
          emailInput.reportValidity();
          return;
        }

        button.disabled = true;
        button.textContent = "Sending...";
        message.textContent = "";
        message.className = "recovery-message";

        try {
          const response = await axios.post(
            `${window.APP_CONFIG.apiBaseUrl}/auth/forgot-password`,
            { email },
          );

          message.textContent =
            response.data.message ||
            "If an active account exists with that email address, a reset link will be sent shortly.";

          message.classList.add("recovery-success");
          emailInput.value = "";
        } catch (error) {
          message.textContent =
            error.response?.data?.message ||
            "We could not process your request right now. Please try again later.";

          message.classList.add("recovery-error");
        } finally {
          button.disabled = false;
          button.textContent = "Send Reset Link";
        }
      });
    }

    // ==========================================
    // 2. ADD EMAIL TO EXISTING ACCOUNT
    // ==========================================
    const addEmailForm = document.getElementById("riyad-add-email-form");

    if (!addEmailForm) return;

    const usernameInput = document.getElementById("riyad-recovery-username");
    const emailInput = document.getElementById("riyad-recovery-email");
    const submitBtn = document.getElementById("riyad-recovery-submit");
    const message = document.getElementById("riyad-recovery-message");

    const showMessage = (text) => {
      message.textContent = text;
      message.style.color = "#b42318";
      message.style.display = "block";
    };

    // Requires a domain extension, e.g. example.com.
    const emailPattern =
      /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+[A-Z]{2,}$/i;

    addEmailForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      message.textContent = "";
      message.style.display = "none";

      const username = usernameInput.value.trim();
      const email = emailInput.value.trim();

      // Validate username.
      if (!username) {
        showMessage("Please enter your existing Riyad account username.");
        usernameInput.focus();
        return;
      }

      // Validate email.
      if (
        !email ||
        email.length > 254 ||
        !emailPattern.test(email) ||
        !emailInput.checkValidity()
      ) {
        showMessage(
          "Please enter a valid email address, including a domain extension, e.g. name@example.com.",
        );
        emailInput.focus();
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Please wait...";

      const apiBase =
        (window.APP_CONFIG && window.APP_CONFIG.apiBaseUrl) ||
        window.API_BASE_URL ||
        "http://localhost:5000/api/v1";

      try {
        const response = await fetch(`${apiBase}/auth/add-email`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ username, email }),
        });

        if (response.status === 429) {
          showMessage(
            "Too many attempts. Please wait a while before trying again.",
          );
          return;
        }

        if (!response.ok) {
          showMessage(
            "We couldn’t process your request. Please check your username and make sure it is the username associated with your existing Riyad account. If you believe it is correct but still cannot proceed, please contact Central Administration for assistance.",
          );
          return;
        }

        await Swal.fire({
          icon: "success",
          title: "Request Received",
          html: `
    <div style="line-height: 1.5; text-align: center;">
      If your username belongs to an eligible Riyad account,
      a verification link will be sent to your email.

      <p style="margin-top: 12px;">
        If you don't receive it, check your spam folder, and the username and email address
        you entered.
      </p>

      <p style="margin-top: 12px;">
       <b> Still need help? Contact Central Administration.</b>
      </p>
    </div>
  `,
          confirmButtonText: "OK",
          confirmButtonColor: "#237a45",
          allowOutsideClick: false,
        });

        addEmailForm.reset();
      } catch (error) {
        showMessage(
          "We couldn’t connect to the server. Please check your internet connection and try again.",
        );
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Add Email";
      }
    });
  }

  // ==========================================
  // 3. INITIALISE FORMS AFTER PAGE LOAD
  // ==========================================
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialiseRecoveryForms);
  } else {
    initialiseRecoveryForms();
  }
})();
