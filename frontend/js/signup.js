const baseUrl = window.APP_CONFIG.apiBaseUrl;
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("passwd");
const passwordRepeatInput = document.getElementById("passwd-repeat");
const togglePasswordLogin = document.getElementById("pl-icon");
const togglePassword = document.getElementById("p-icon");
const toggleRepeatPassword = document.getElementById("pr-icon");
const emailLogin = document.getElementById("user");
const passwdLogin = document.getElementById("pass");


const signUp = (userData) => {
    axios
        .post(`${baseUrl}/user/signup`, userData)
        .then(function (response) {
            console.log(response)
            signup.disabled = false;
            signup.textContent = "Sign Up";

            Swal.fire({
                toast: true,
                icon: "success",
                title: "Signup successful, login to view your portal",
                animation: false,
                position: "center",
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true,
                didOpen: (toast) => {
                    toast.addEventListener("mouseenter", Swal.stopTimer);
                    toast.addEventListener("mouseleave", Swal.resumeTimer);
                },
            });
            emailInput.value = "";
            passwordInput.value = "";
            passwordRepeatInput.value = "";
        })
        .catch(function (error) {
            signup.disabled = false;
            signup.textContent = "Sign Up";

            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }

            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};

const signup = document.getElementById("signup-btn");
signup.addEventListener("click", (e) => {
    e.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const passwordRepeat = passwordRepeatInput.value;

    if (!email || !password || !passwordRepeat) {
        Swal.fire({
            icon: "warning",
            title: "Incomplete Details",
            text: "Please fill in all the fields."
        });
        return;
    }

    if (password !== passwordRepeat) {
        Swal.fire({
            title: "Password Error",
            text: "Passwords do not match!",
            icon: "error",
        });
        return;
    }

    signup.disabled = true;
    signup.textContent = "Please wait...";

    signUp({ email, password, passwordRepeat });
});

function Redirect() {
    const token = localStorage.getItem('access_token')
    axios
        .get(`${baseUrl}/user/authorise`, {
            headers: {
                'Authorization': 'Bearer ' + token
            }
        })
        .then(function (response) {
            emailLogin.value = "";
            passwdLogin.value = "";
            console.log(response);
            let userRole = response.data.role;
            let otherRole = response.data.other_role;

            if (otherRole != 'nil') {
                Swal.fire({
                    title: `You are also a ${otherRole}.\nContinue as ${otherRole} instead?`,
                    showDenyButton: true,
                    showCancelButton: true,
                    confirmButtonText: `Yes, ${otherRole}`,
                    denyButtonText: `No, ${userRole}`
                }).then((result) => {
                    if (result.isConfirmed) {
                        if (otherRole == 'superadmin' || otherRole == 'admin') {
                            window.location.href = `${window.APP_CONFIG.siteUrl}/frontend/adminPortal.html`
                        }
                        if (otherRole == 'parent') {

                            window.location.href = `${window.APP_CONFIG.siteUrl}/frontend/parentPortal.html`
                        }
                        else if (otherRole == 'bursar') {
                            window.location.href = `${window.APP_CONFIG.siteUrl}/frontend/bursarPortal.html`
                        }
                        else if (otherRole == 'teacher') {
                            window.location.href = `${window.APP_CONFIG.siteUrl}/frontend/teacherPortal.html`
                        }
                        else if (otherRole == 'student') {
                            window.location.href = `${window.APP_CONFIG.siteUrl}/frontend/studentPortal.html`
                        }

                    } else if (result.isDenied) {
                        if (userRole == 'superadmin' || userRole == 'admin') {
                            window.location.href = `${window.APP_CONFIG.siteUrl}/frontend/adminPortal.html`
                        }
                        if (userRole == 'parent') {

                            window.location.href = `${window.APP_CONFIG.siteUrl}/frontend/parentPortal.html`
                        }
                        else if (userRole == 'bursar') {
                            window.location.href = `${window.APP_CONFIG.siteUrl}/frontend/bursarPortal.html`
                        }
                        else if (userRole == 'teacher') {
                            window.location.href = `${window.APP_CONFIG.siteUrl}/frontend/teacherPortal.html`
                        }
                        else if (userRole == 'student') {
                            window.location.href = `${window.APP_CONFIG.siteUrl}/frontend/studentPortal.html`
                        }
                    }
                });
            }

            else if (userRole == 'superadmin' || userRole == 'admin') {
                window.location.href = `${window.APP_CONFIG.siteUrl}/frontend/adminPortal.html`
            }
            else if (userRole == 'bursar') {
                window.location.href = `${window.APP_CONFIG.siteUrl}/frontend/bursarPortal.html`
            }
            else if (userRole == 'teacher') {
                window.location.href = `${window.APP_CONFIG.siteUrl}/frontend/teacherPortal.html`
            }
            else if (userRole == 'student') {
                window.location.href = `${window.APP_CONFIG.siteUrl}/frontend/studentPortal.html`
            }
            else if (userRole == 'parent') {
                window.location.href = `${window.APP_CONFIG.siteUrl}/frontend/parentPortal.html`
            }
            else {
                window.location.href = `${window.APP_CONFIG.siteUrl}/index.html`
            }

        })
        .catch(err => {
            console.log(err);

            login.disabled = false;
            login.value = "Log In";

            const errorMsg = err.response
                ? err.response.data.message
                : "Unable to connect to the server. Please try again.";

            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
}

const logIn = (userData) => {
    let errorMsg;
    axios
        .post(`${baseUrl}/user/login`, userData)
        .then(function (response) {
            console.log(response)
            let token = response.data.access_token;
            localStorage.setItem("access_token", token);
            setTimeout(function () {
                Redirect();
            }, 1000);
        })
        .catch(function (error) {
            login.disabled = false;
            login.value = "Log In";

            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};

const login = document.getElementById("login-btn");
login.addEventListener("click", (e) => {
    e.preventDefault();

    const email = emailLogin.value.trim();
    const password = passwdLogin.value;

    if (!email || !password) {
        Swal.fire({
            icon: "warning",
            title: "Incomplete Details",
            text: "Please enter your email and password."
        });
        return;
    }

    login.disabled = true;
    login.value = "Please wait...";

    logIn({ email, password });
});


togglePassword.addEventListener("click", function () {
    console.log("clicked")
    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        togglePassword.classList.remove("fa-eye");
        togglePassword.classList.add("fa-eye-slash");
    } else {
        passwordInput.type = "password";
        togglePassword.classList.remove("fa-eye-slash");
        togglePassword.classList.add("fa-eye");
    }
});
togglePasswordLogin.addEventListener("click", function () {
    if (passwdLogin.type === "password") {
        passwdLogin.type = "text";
        togglePasswordLogin.classList.remove("fa-eye");
        togglePasswordLogin.classList.add("fa-eye-slash");
    } else {
        passwdLogin.type = "password";
        togglePasswordLogin.classList.remove("fa-eye-slash");
        togglePasswordLogin.classList.add("fa-eye");
    }
});
toggleRepeatPassword.addEventListener("click", function () {
    if (passwordRepeatInput.type === "password") {
        passwordRepeatInput.type = "text";
        toggleRepeatPassword.classList.remove("fa-eye");
        toggleRepeatPassword.classList.add("fa-eye-slash");
    } else {
        passwordRepeatInput.type = "password";
        toggleRepeatPassword.classList.remove("fa-eye-slash");
        toggleRepeatPassword.classList.add("fa-eye");
    }
});

