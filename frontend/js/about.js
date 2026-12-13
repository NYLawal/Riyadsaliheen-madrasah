
aboutusButton = document.getElementById("aboutus-button");
aboutusButton.addEventListener("click", (e) =>{
    e.preventDefault();
    window.location.href = `${window.APP_CONFIG.siteUrl}/frontend/programmes.html`      
})
donateButton = document.getElementById("support-button");
donateButton.addEventListener("click", (e) =>{
    e.preventDefault();
    window.location.href = `${window.APP_CONFIG.siteUrl}/frontend/donate.html`           
})