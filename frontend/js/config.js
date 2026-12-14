// Application configuration
window.APP_CONFIG = {
    isLocalhost:
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1",

    get apiBaseUrl() {
        return this.isLocalhost
            ? "http://localhost:5000/api/v1"
            : "https://riyad-madrasah-redesign-api.onrender.com/api/v1";
    },

    get siteUrl() {
        return this.isLocalhost
            ? "http://127.0.0.1:5500"
            : window.location.origin;
    }
};