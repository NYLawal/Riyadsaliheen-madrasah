
const anthemButton = document.getElementById("anthem-btn-show");
const anthem = document.getElementById("anthem-container");
const hideAnthem = document.getElementById("anthem-btn-hide");
const playAnthemButton = document.getElementById("anthem-btn-play");
const anthemAudioContainer = document.getElementById("audio-container");
const anthemAudio = document.getElementById("anthem-play");

const navbarPlay = document.getElementById("navbar-anthem-play");
const navbarPause = document.getElementById("navbar-anthem-pause");
const navbarReplay = document.getElementById("navbar-anthem-replay");

// Playback starting points
const anthemPageStartTime = 199;
const anthemReplayTime = 14;

anthemAudio.loop = false;
anthemAudio.volume = 0.15;

// Show or hide lyrics
anthemButton.addEventListener("click", (e) => {
  e.preventDefault();
  anthem.classList.toggle("displayed");
});


// Hide lyrics and return to the School Anthem section
hideAnthem.addEventListener("click", (e) => {
  e.preventDefault();
  anthem.classList.remove("displayed");

  document.getElementById("school-anthem").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
});

// Update audio display
function updateAnthemDisplay() {
  anthemAudioContainer.classList.add("displayed");
  playAnthemButton.style.display = "none";
}

// Start playback from a specified time
function startAnthem(startTime = anthemReplayTime) {
  if (anthemAudio.readyState >= 1) {
    anthemAudio.currentTime = startTime;

    anthemAudio.play().then(() => {
      updateAnthemDisplay();
    }).catch(() => {
      anthemAudioContainer.classList.add("displayed");
      playAnthemButton.style.display = "";
    });
  } else {
    anthemAudio.addEventListener("loadedmetadata", () => {
      startAnthem(startTime);
    }, { once: true });
  }
}

// Homepage anthem Play button: start at 0:14
playAnthemButton.addEventListener("click", (e) => {
  e.preventDefault();
  startAnthem(anthemReplayTime);
});

// Navbar Play button: start at 0:14
navbarPlay?.addEventListener("click", () => {
  startAnthem(anthemReplayTime);
});

// Navbar Pause button
navbarPause?.addEventListener("click", () => {
  anthemAudio.pause();
  playAnthemButton.style.display = "";
});

// Navbar Replay: continue from the paused position
navbarReplay?.addEventListener("click", () => {
  anthemAudio.play().then(() => {
    updateAnthemDisplay();
  }).catch(() => {
    playAnthemButton.style.display = "";
  });
});

// Initial page-load playback: start at 1:05
window.addEventListener("load", () => {
  startAnthem(anthemPageStartTime);
});


// Homepage hero button follows the English carousel
const heroCarousel = document.getElementById("heroEnglishCarousel");
const heroButton = document.getElementById("hero-button");
const heroButtonContainer = heroButton?.closest(".hero-button-container");

if (heroCarousel && heroButton && heroButtonContainer) {
  const updateHeroButton = () => {
    const slides = heroCarousel.querySelectorAll(".carousel-item");
    const isAdmissions = slides[1]?.classList.contains("active");

    heroButton.innerHTML = isAdmissions
      ? 'Explore Our Programmes <span aria-hidden="true">→</span>'
      : 'Learn More About Us <span aria-hidden="true">→</span>';
  };

  updateHeroButton();

  heroButton.addEventListener("click", (e) => {
    e.preventDefault();

    const slides = heroCarousel.querySelectorAll(".carousel-item");
    const isAdmissions = slides[1]?.classList.contains("active");

    const destination = isAdmissions
      ? "/frontend/programmes.html"
      : "/frontend/about.html";

    window.location.href = `${window.APP_CONFIG.siteUrl}${destination}`;
  });

  heroCarousel.addEventListener("slid.bs.carousel", updateHeroButton);

  heroCarousel.addEventListener("slide.bs.carousel", () => {
    heroCarousel.classList.add("hero-fading-out");
  });

  heroCarousel.addEventListener("slid.bs.carousel", () => {
    heroCarousel.classList.remove("hero-fading-out");
  });
}

// Animate homepage cards whenever they enter the screen
const animatedCards = document.querySelectorAll(
  ".homepage .programme-card, .homepage .testimonial-card"
);

const cardObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
    } else {
      entry.target.classList.remove("is-visible");
    }
  });
}, {
  threshold: 0.15
});

animatedCards.forEach((card, index) => {
  card.style.transitionDelay = `${(index % 4) * 0.12}s`;
  cardObserver.observe(card);
});