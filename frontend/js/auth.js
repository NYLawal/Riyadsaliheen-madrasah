(() => {
  const apiBaseUrl = window.APP_CONFIG.apiBaseUrl;

  const loginButton = document.getElementById("login-btn");
  const identifierInput = document.getElementById("user");
  const loginPasswordInput = document.getElementById("pass");

  const signupButton = document.getElementById("signup-btn");

  function showMessage(icon, title, text) {
    return Swal.fire({
      icon,
      title,
      text,
      confirmButtonColor: "#176b45"
    });
  }

  function setLoading(button, loading, originalText) {
    button.disabled = loading;
    button.value = loading ? "Please wait..." : originalText;
  }

  function setupPasswordToggle(inputId, iconId) {
    const input = document.getElementById(inputId);
    const icon = document.getElementById(iconId);

    if (!input || !icon) return;

    icon.addEventListener("click", () => {
      const showPassword = input.type === "password";

      input.type = showPassword ? "text" : "password";
      icon.classList.toggle("fa-eye", !showPassword);
      icon.classList.toggle("fa-eye-slash", showPassword);
    });
  }

  setupPasswordToggle("pass", "pl-icon");
  setupPasswordToggle("passwd", "p-icon");
  setupPasswordToggle("passwd-repeat", "pr-icon");

  loginButton.addEventListener("click", async (event) => {
    event.preventDefault();

    const identifier = identifierInput.value.trim();
    const password = loginPasswordInput.value;

    if (!identifier || !password) {
      showMessage(
        "warning",
        "Incomplete Details",
        "Please enter your email address or username and password."
      );
      return;
    }

    setLoading(loginButton, true, "Log In");

    try {
      const loginResponse = await axios.post(
        `${apiBaseUrl}/auth/login`,
        { identifier, password }
      );

      const token = loginResponse.data?.data?.token;

      if (!token) {
        throw new Error("The server did not return an authentication token.");
      }

      const profileResponse = await axios.get(
        `${apiBaseUrl}/auth/me`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const profile = profileResponse.data?.data;

      if (!profile || !Array.isArray(profile.assignments)) {
        throw new Error("The server returned an incomplete user profile.");
      }

      sessionStorage.setItem("riyad_access_token", token);
      sessionStorage.setItem("riyad_user", JSON.stringify(profile));

      identifierInput.value = "";
      loginPasswordInput.value = "";

      showMessage(
        "success",
        "Login Successful",
        "Your account has been verified. Your dashboard is being prepared."
      ).then(() => {
        window.location.href = "./portal.html";
      });

    } catch (error) {
      sessionStorage.removeItem("riyad_access_token");
      sessionStorage.removeItem("riyad_user");

      const message =
        error.response?.data?.message ||
        error.message ||
        "Unable to connect to the server. Please try again.";

      showMessage("error", "Login Failed", message);

    } finally {
      setLoading(loginButton, false, "Log In");
    }
  });

  const signupTab = document.getElementById("tab-2");
  const emailInput = document.getElementById("email");
  const usernameInput = document.getElementById("username");
  const signupPasswordInput = document.getElementById("passwd");
  const repeatPasswordInput = document.getElementById("passwd-repeat");

  const invitationToken = new URLSearchParams(window.location.search).get("invitation");
  let parentInvitationValid = false;

  if (invitationToken && signupButton) {
    if (signupTab) signupTab.checked = true;
    signupButton.disabled = true;

    axios.post(`${apiBaseUrl}/auth/validate-invitation`, {
      token: invitationToken
    }).then((response) => {
      const result = response.data?.data;

      if (!result?.valid || result.purpose !== "parent") {
        throw new Error("This parent invitation is invalid, expired, or unavailable. Please contact the school.");
      }

      parentInvitationValid = true;
      signupButton.disabled = false;
    }).catch((error) => {
      parentInvitationValid = false;
      signupButton.disabled = true;
      showMessage(
        "error",
        "Invitation Unavailable",
        error.response?.data?.message ||
        error.message ||
        "This invitation could not be verified. Please contact the school."
      );
    });
  }

  if (signupButton) {
    signupButton.addEventListener("click", async (event) => {
      event.preventDefault();

      if (!invitationToken) {
        showMessage(
          "info",
          "Registration by Invitation",
          "Parent registration requires an invitation link from the school."
        );
        return;
      }

      if (!parentInvitationValid) {
        showMessage(
          "warning",
          "Invitation Not Verified",
          "Please wait for the invitation to be verified or contact the school."
        );
        return;
      }

      const email = emailInput?.value.trim().toLowerCase() || "";
      const username = usernameInput?.value.trim().toLowerCase() || "";
      const password = signupPasswordInput?.value || "";
      const repeatPassword = repeatPasswordInput?.value || "";

      if (email && emailInput && !emailInput.checkValidity()) {
        emailInput.reportValidity();
        return;
      }

      if (!email && !username) {
        showMessage("warning", "Login Details Required", "Enter an email address or choose a username.");
        return;
      }

      if (password.length < 10) {
        showMessage("warning", "Password Too Short", "Your password must contain at least 10 characters.");
        return;
      }

      if (password !== repeatPassword) {
        showMessage("warning", "Passwords Do Not Match", "Please make sure both password fields match.");
        return;
      }

      setLoading(signupButton, true, "Sign Up");

      try {
        await axios.post(`${apiBaseUrl}/auth/claim-invitation`, {
          token: invitationToken,
          email: email || undefined,
          username: username || undefined,
          password
        });

        const loginIdentifier = email || username;

        emailInput.value = "";
        usernameInput.value = "";
        signupPasswordInput.value = "";
        repeatPasswordInput.value = "";

        if (identifierInput) identifierInput.value = loginIdentifier;
        if (signupTab) signupTab.checked = false;

        await showMessage(
          "success",
          "Account Created",
          "Your parent portal account has been created. You can now sign in using your email address or username."
        );
      } catch (error) {
        showMessage(
          "error",
          "Registration Failed",
          error.response?.data?.message ||
          error.message ||
          "Unable to complete registration. Please contact the school."
        );
      } finally {
        setLoading(signupButton, false, "Sign Up");
        if (!parentInvitationValid) signupButton.disabled = true;
      }
    });
  }
})();
