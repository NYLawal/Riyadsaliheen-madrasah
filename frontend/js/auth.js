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

  if (signupButton) {
    signupButton.addEventListener("click", (event) => {
      event.preventDefault();

      showMessage(
        "info",
        "Registration Not Yet Available",
        "The new registration and account approval process is being developed."
      );
    });
  }
})();
