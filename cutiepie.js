const backgroundMusic = document.querySelector("#background-music");
const musicToggle = document.querySelector(".music-toggle");
const musicLabel = document.querySelector(".music-label");

function updateMusicControl(isPlaying) {
  musicToggle.setAttribute("aria-pressed", String(isPlaying));
  musicToggle.setAttribute(
    "aria-label",
    isPlaying ? "Pause background music" : "Play background music"
  );
  musicLabel.textContent = isPlaying ? "Pause music" : "Play music";
}

async function playBackgroundMusic() {
  try {
    await backgroundMusic.play();
    updateMusicControl(true);
  } catch (error) {
    updateMusicControl(false);
    if (error.name !== "NotAllowedError") {
      console.error("Background music could not be played.", error);
    }
  }
}

playBackgroundMusic();

musicToggle.addEventListener("click", async () => {
  if (backgroundMusic.paused) {
    await playBackgroundMusic();
  } else {
    backgroundMusic.pause();
    updateMusicControl(false);
  }
});
