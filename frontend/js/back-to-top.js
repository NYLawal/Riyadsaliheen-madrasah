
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
