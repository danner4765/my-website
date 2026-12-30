const audio = document.querySelector<HTMLAudioElement>( 
    "#background-music" 
  ); 
 
  const playlist = [ 
    { 
      title: "PURRPLE CAT — FOG BLANKET", 
      subtitle: "CITY NIGHTS 3 · CC BY 4.0", 
      src: "/music/purrple-cat-city-nights-3-01-fog-blanket.mp3", 
    }, 
    { 
      title: "PURRPLE CAT — DOWNTOWN", 
      subtitle: "CITY NIGHTS 3 · CC BY 4.0", 
      src: "/music/purrple-cat-city-nights-3-02-downtown.mp3", 
    }, 
    { 
      title: "PURRPLE CAT — CORNER STORE", 
      subtitle: "CITY NIGHTS 3 · CC BY 4.0", 
      src: "/music/purrple-cat-city-nights-3-04-corner-store.mp3", 
    }, 
    { 
      title: "PURRPLE CAT — NIGHT LIGHT", 
      subtitle: "SLEEP TIGHT · CC BY 4.0", 
      src: "/music/purrple-cat-sleep-tight-08-night-light.mp3", 
    }, 
    { 
      title: "PURRPLE CAT — STILL OF THE NIGHT", 
      subtitle: "SLEEP TIGHT · CC BY 4.0", 
      src: "/music/purrple-cat-sleep-tight-03-still-of-the-night.mp3", 
    }, 
  ]; 
 
  const TRACK_STORAGE_KEY = "portfolio-music-track"; 
 
  function getInitialTrack() {
    // A new random track on each full load, never the one from last time.
    let last = -1;
    try {
      last = Number(sessionStorage.getItem(TRACK_STORAGE_KEY) ?? -1);
    } catch {
      // Session storage may be unavailable.
    }

    const choices = playlist.map((_, i) => i).filter((i) => i !== last);
    const index = choices[Math.floor(Math.random() * choices.length)];

    try {
      sessionStorage.setItem(TRACK_STORAGE_KEY, String(index));
    } catch {
      // Session storage may be unavailable.
    }

    return index;
  }

  let currentTrack = getInitialTrack(); 
  let hasStarted = false; 
  let manuallyPaused = false; 
 
  function formatTime(seconds: number) { 
    if (!Number.isFinite(seconds) || seconds < 0) return "--:--"; 
 
    const minutes = Math.floor(seconds / 60); 
    const remainingSeconds = Math.floor(seconds % 60); 
 
    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`; 
  } 
 
  function updateProgress() { 
    if (!audio) return; 
 
    const slider = document.querySelector<HTMLInputElement>( 
      "#music-progress" 
    ); 
    const current = document.querySelector<HTMLSpanElement>( 
      "#music-current-time" 
    ); 
    const duration = document.querySelector<HTMLSpanElement>( 
      "#music-duration" 
    ); 
 
    if (!slider || !current || !duration) return; 
 
    const percentage = 
      Number.isFinite(audio.duration) && audio.duration > 0 
        ? (audio.currentTime / audio.duration) * 100 
        : 0; 
 
    slider.value = String(percentage); 
    slider.style.setProperty("--progress", `${percentage}%`); 
 
    current.textContent = formatTime(audio.currentTime); 
    duration.textContent = formatTime(audio.duration); 
  } 
 
  function updatePlayer() { 
    if (!audio) return; 
 
    const player = document.querySelector<HTMLDivElement>( 
      "#music-player" 
    ); 
    const icon = document.querySelector<HTMLSpanElement>( 
      "#music-icon" 
    ); 
 
    if (!player || !icon) return; 

    // Page changes bring in fresh player markup, so fill in the track again.
    updateTrackInformation();
 
    const playing = !audio.paused; 
 
    icon.innerHTML = playing ? "<svg viewBox='0 0 16 16' width='1em' height='1em' aria-hidden='true' style='display:inline-block;vertical-align:-0.12em'><path d='M3.5 2.5H6.5V13.5H3.5ZM9.5 2.5H12.5V13.5H9.5Z' fill='currentColor'/></svg>" : "<svg viewBox='0 0 16 16' width='1em' height='1em' aria-hidden='true' style='display:inline-block;vertical-align:-0.12em'><path d='M4 2.5L13.5 8L4 13.5Z' fill='currentColor'/></svg>"; 
    player.classList.toggle("is-playing", playing); 
 
    updateProgress(); 
  } 
 
  function updateTrackInformation() { 
    const track = playlist[currentTrack]; 
 
    const title = document.querySelector<HTMLSpanElement>( 
      "#music-title" 
    ); 
    const subtitle = document.querySelector<HTMLSpanElement>( 
      "#music-subtitle" 
    ); 
 
    if (title) title.textContent = track.title; 
    if (subtitle) subtitle.textContent = track.subtitle; 
  } 
 
  function toggleMinimize() { 
    const player = document.querySelector<HTMLDivElement>( 
      "#music-player" 
    ); 
    const button = document.querySelector<HTMLButtonElement>( 
      "#music-minimize" 
    ); 
    const icon = document.querySelector<HTMLSpanElement>( 
      "#minimize-icon" 
    ); 
 
    if (!player || !button || !icon) return; 
 
    const minimized = player.classList.toggle("is-minimized"); 
 
    icon.textContent = minimized ? "♪" : "−"; 
    button.setAttribute( 
      "aria-label", 
      minimized ? "Expand music player" : "Minimize music player" 
    ); 
    button.title = minimized ? "Expand player" : "Minimize player"; 
  } 
 
  async function loadTrack(index: number, autoplay = true) { 
    if (!audio) return; 
 
    currentTrack = (index + playlist.length) % playlist.length; 
 
    try { 
      sessionStorage.setItem( 
        TRACK_STORAGE_KEY, 
        String(currentTrack) 
      ); 
    } catch { 
      // Session storage may be unavailable. 
    } 
 
    const track = playlist[currentTrack]; 
 
    audio.src = track.src; 
    audio.load(); 
 
    updateTrackInformation(); 
    updateProgress(); 
 
    if (autoplay) { 
      manuallyPaused = false; 
 
      try { 
        await audio.play(); 
        hasStarted = true; 
      } catch { 
        updatePlayer(); 
      } 
    } 
 
    updatePlayer(); 
  } 
 
  async function startMusic() { 
    if (!audio || !audio.paused) return; 
 
    try { 
      await audio.play(); 
      hasStarted = true; 
    } catch { 
      // Browser playback restrictions. 
    } 
 
    updatePlayer(); 
  } 
 
  function nextTrack() { 
    loadTrack(currentTrack + 1); 
  } 
 
  function previousTrack() { 
    if (audio && audio.currentTime > 3) { 
      audio.currentTime = 0; 
      updateProgress(); 
    } else { 
      loadTrack(currentTrack - 1); 
    } 
  } 
 
  // Initial track. 
  if (audio) { 
    audio.src = playlist[currentTrack].src; 
    updateTrackInformation(); 
  } 
 
  // First visitor interaction starts music. 
  document.addEventListener( 
    "pointerdown", 
    (event) => { 
      // The player buttons handle themselves; starting here too would pause again.
      if ((event.target as HTMLElement).closest("#music-player")) return;
      if (!hasStarted && !manuallyPaused) startMusic(); 
    }, 
    { once: false } 
  ); 
 
  document.addEventListener( 
    "keydown", 
    (event) => { 
      // The player buttons handle themselves; starting here too would pause again.
      if ((event.target as HTMLElement).closest("#music-player")) return;
      if (!hasStarted && !manuallyPaused) startMusic(); 
    }, 
    { once: false } 
  ); 
 
  // Player controls. 
  document.addEventListener("click", async (event) => { 
    const target = event.target as HTMLElement; 
 
    if (target.closest("#music-minimize")) { 
      toggleMinimize(); 
      return; 
    } 
 
    if (target.closest("#music-toggle")) { 
      if (!audio) return; 
 
      if (audio.paused) { 
        manuallyPaused = false; 
        await startMusic(); 
      } else { 
        manuallyPaused = true; 
        audio.pause(); 
      } 
 
      updatePlayer(); 
    } 
 
    if (target.closest("#next-track")) { 
      nextTrack(); 
    } 
 
    if (target.closest("#previous-track")) { 
      previousTrack(); 
    } 
  }); 
 
  // Seeking. 
  document.addEventListener("input", (event) => { 
    const target = event.target as HTMLElement; 
 
    if ( 
      target.id !== "music-progress" || 
      !audio || 
      !Number.isFinite(audio.duration) 
    ) return; 
 
    const slider = target as HTMLInputElement; 
 
    audio.currentTime = 
      (Number(slider.value) / 100) * audio.duration; 
 
    updateProgress(); 
  }); 
 
  audio?.addEventListener("play", updatePlayer); 
  audio?.addEventListener("pause", updatePlayer); 
  audio?.addEventListener("timeupdate", updateProgress); 
  audio?.addEventListener("loadedmetadata", updateProgress); 
  audio?.addEventListener("durationchange", updateProgress); 
 
  document.addEventListener("astro:page-load", updatePlayer); 
 
  updatePlayer();

// Keep the player minimized when changing pages.
const MINIMIZED_KEY = "portfolio-music-minimized";

document.addEventListener("click", (event) => {
  if (!(event.target as HTMLElement).closest("#music-minimize")) return;
  const player = document.querySelector("#music-player");
  sessionStorage.setItem(MINIMIZED_KEY, String(player?.classList.contains("is-minimized")));
});

function restoreMinimized() {
  const player = document.querySelector("#music-player");
  if (sessionStorage.getItem(MINIMIZED_KEY) === "true" && !player?.classList.contains("is-minimized")) {
    toggleMinimize();
  }
}

document.addEventListener("astro:after-swap", restoreMinimized);
restoreMinimized();

// Loop button, and automatically play the next track when one ends.
let looping = false;

function setLooping(on: boolean) {
  looping = on;
  if (audio) audio.loop = on;

  const button = document.querySelector<HTMLButtonElement>("#loop-track");
  if (!button) return;
  button.classList.toggle("is-on", on);
  button.setAttribute("aria-pressed", String(on));
  button.title = on ? "Looping this song" : "Loop this song";
}

function addLoopButton() {
  const controls = document.querySelector(".music-controls");

  if (controls && !controls.querySelector("#loop-track")) {
    const button = document.createElement("button");
    button.type = "button";
    button.id = "loop-track";
    button.className = "track-button loop-button";
    button.setAttribute("aria-label", "Loop this song");
    button.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 2l4 4-4 4"/><path d="M3 11V10a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>';
    controls.append(button);
  }

  setLooping(looping);
}

document.addEventListener("click", (event) => {
  if ((event.target as HTMLElement).closest("#loop-track")) setLooping(!looping);
});

// "ended" doesn't fire while looping, so this only runs when loop is off.
audio?.addEventListener("ended", () => nextTrack());

// Skipping to a different song switches loop off.
audio?.addEventListener("loadstart", () => setLooping(false));

document.addEventListener("astro:after-swap", addLoopButton);
addLoopButton();

// Volume button with a pop-up slider (hidden on phones by the CSS).
const VOLUME_KEY = "portfolio-music-volume";
let volumePercent = 100;

try {
  const saved = Number(localStorage.getItem(VOLUME_KEY + "-percent") ?? 100);
  if (saved >= 0 && saved <= 100) volumePercent = saved;
} catch {
  // Storage may be unavailable.
}

// Ears aren't linear, so square the level: the change is much easier to hear.
// iPhones and iPads ignore audio.volume, so there the sound goes through Web Audio.
const volumeLocked = (() => {
  const test = document.createElement("audio");
  test.volume = 0.5;
  return test.volume !== 0.5;
})();

let audioContext: AudioContext | null = null;
let gainNode: GainNode | null = null;

function applyVolume() {
  const level = (volumePercent / 100) ** 2;
  if (gainNode) gainNode.gain.value = level;
  document.querySelectorAll("audio").forEach((player) => {
    if (!volumeLocked) player.volume = level;
    player.muted = volumePercent === 0;
  });
}

// Must run from a tap. Only set up if the visitor actually changes the volume.
function unlockVolume(event: Event) {
  if (!volumeLocked || !audio) return;
  const usingVolume = (event.target as HTMLElement).closest(".volume-control");
  if (!audioContext && !usingVolume && volumePercent === 100) return;

  if (!audioContext) {
    // Keeps sound on even when the iPhone's silent switch is set.
    const session = (navigator as any).audioSession;
    if (session) session.type = "playback";

    audioContext = new AudioContext();
    gainNode = audioContext.createGain();
    audioContext.createMediaElementSource(audio).connect(gainNode).connect(audioContext.destination);
    applyVolume();
  }

  if (audioContext.state !== "running") audioContext.resume();
}

document.addEventListener("click", unlockVolume, true);

function volumeIcon() {
  const waves =
    volumePercent === 0
      ? '<path d="M15 9l6 6M21 9l-6 6"/>'
      : '<path d="M15 9a4.5 4.5 0 0 1 0 6"/><path d="M18 5.5a9 9 0 0 1 0 13"' + (volumePercent > 50 ? "" : ' opacity="0.25"') + "/>";
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4L6 8.5H3v7h3l5 4.5z"/>' + waves + "</svg>";
}

function showVolume() {
  const button = document.querySelector("#volume-button");
  const slider = document.querySelector<HTMLInputElement>("#volume-slider");
  const label = document.querySelector("#volume-value");
  if (button) button.innerHTML = volumeIcon();
  if (slider) {
    slider.value = String(volumePercent);
    slider.style.setProperty("--level", volumePercent + "%");
  }
  if (label) label.textContent = volumePercent + "%";
}

function closeVolume() {
  document.querySelector(".volume-control")?.classList.remove("is-open");
  document.querySelector("#volume-button")?.setAttribute("aria-expanded", "false");
}

function addVolumeControl() {
  const controls = document.querySelector(".music-controls");

  if (controls && !controls.querySelector(".volume-control")) {
    const box = document.createElement("div");
    box.className = "volume-control";
    box.innerHTML =
      '<button type="button" id="volume-button" class="track-button" aria-label="Volume" aria-expanded="false"></button>' +
      '<div class="volume-popup"><input type="range" id="volume-slider" min="0" max="100" aria-label="Volume level" /><span id="volume-value"></span></div>';
    controls.prepend(box);
  }

  applyVolume();
  showVolume();
}

document.addEventListener("click", (event) => {
  const target = event.target as HTMLElement;

  if (target.closest("#volume-button")) {
    const open = document.querySelector(".volume-control")?.classList.toggle("is-open");
    document.querySelector("#volume-button")?.setAttribute("aria-expanded", String(open));
  } else if (!target.closest(".volume-control")) {
    closeVolume();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeVolume();
});

document.addEventListener("input", (event) => {
  const target = event.target as HTMLInputElement;
  if (target.id !== "volume-slider") return;

  volumePercent = Number(target.value);
  applyVolume();
  showVolume();
  try {
    localStorage.setItem(VOLUME_KEY + "-percent", String(volumePercent));
  } catch {
    // Storage may be unavailable.
  }
});

audio?.addEventListener("play", applyVolume);
document.addEventListener("astro:after-swap", addVolumeControl);
addVolumeControl();
