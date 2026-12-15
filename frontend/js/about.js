
const aboutusButton = document.getElementById("aboutus-button");

if (aboutusButton) {
    aboutusButton.addEventListener("click", (e) => {
        e.preventDefault();
        window.location.href = `${window.APP_CONFIG.siteUrl}/frontend/programmes.html`;
    });
}

const donateButton = document.getElementById("support-button");

if (donateButton) {
    donateButton.addEventListener("click", (e) => {
        e.preventDefault();
        window.location.href = `${window.APP_CONFIG.siteUrl}/frontend/donate.html`;
    });
}
