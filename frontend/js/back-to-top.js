// Back to Top button
const backToTopButton = document.createElement("button");

backToTopButton.id = "back-to-top";
backToTopButton.type = "button";
backToTopButton.setAttribute("aria-label", "Back to top");
backToTopButton.title = "Back to Top";
backToTopButton.innerHTML = "↑";

document.body.appendChild(backToTopButton);

// Show button after scrolling down
window.addEventListener("scroll", () => {
  backToTopButton.classList.toggle("show", window.scrollY > 350);
});

// Smoothly return to the top
backToTopButton.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});

// WhatsApp Chat button
const whatsappButton = document.createElement("a");

whatsappButton.id = "whatsapp-chat";
whatsappButton.href = "https://wa.me/2347079621952";
whatsappButton.target = "_blank";
whatsappButton.rel = "noopener noreferrer";
whatsappButton.setAttribute("aria-label", "Chat with us on WhatsApp");
whatsappButton.title = "Chat with us on WhatsApp";

whatsappButton.innerHTML = `
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <path fill="currentColor" d="M16 .5C7.45.5.5 7.45.5 16c0 2.73.72 5.4 2.08 7.75L.5 31.5l7.93-2.08A15.43 15.43 0 0 0 16 31.5c8.55 0 15.5-6.95 15.5-15.5S24.55.5 16 .5zm0 28.3a12.8 12.8 0 0 1-6.52-1.78l-.47-.28-4.84 1.27 1.29-4.72-.31-.49A12.8 12.8 0 1 1 16 28.8zm7.02-9.59c-.38-.19-2.23-1.1-2.58-1.23-.35-.13-.6-.19-.85.19-.25.38-.97 1.23-1.19 1.48-.22.25-.44.28-.82.09-.38-.19-1.61-.59-3.07-1.89-1.13-1.01-1.9-2.26-2.12-2.64-.22-.38-.02-.59.17-.78.17-.17.38-.44.57-.66.19-.22.25-.38.38-.63.13-.25.06-.47-.03-.66-.09-.19-.85-2.05-1.16-2.81-.3-.73-.61-.63-.85-.64l-.72-.01c-.25 0-.66.09-1 .47-.35.38-1.32 1.29-1.32 3.15s1.35 3.65 1.54 3.9c.19.25 2.65 4.05 6.42 5.68.9.39 1.6.62 2.15.79.9.29 1.72.25 2.37.15.72-.11 2.23-.91 2.54-1.79.31-.88.31-1.64.22-1.79-.09-.16-.34-.25-.72-.44z"/>
  </svg>
`;

document.body.appendChild(whatsappButton);