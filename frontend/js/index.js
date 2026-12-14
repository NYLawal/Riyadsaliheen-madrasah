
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
const anthemPageStartTime = 65;
const anthemReplayTime = 14;

anthemAudio.loop = false;
anthemAudio.volume = 0.15;

// Show or hide lyrics
anthemButton.addEventListener("click", (e) => {
  e.preventDefault();
  anthem.classList.toggle("displayed");
});

// Hide lyrics without stopping the audio
hideAnthem.addEventListener("click", (e) => {
  e.preventDefault();
  anthem.classList.remove("displayed");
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

// Automatically restart when the anthem ends
anthemAudio.addEventListener("ended", () => {
  startAnthem(anthemReplayTime);
});

// Initial page-load playback: start at 1:05
window.addEventListener("load", () => {
  startAnthem(anthemPageStartTime);
});

// Programme button
const programmeButton = document.getElementById("hero-button");

programmeButton.addEventListener("click", (e) => {
  e.preventDefault();
  window.location.href = `${window.APP_CONFIG.siteUrl}/frontend/programmes.html`;
});
