/* edit this file */
const player = document.querySelector(".player");
const video = player ? player.querySelector(".viewer") : null;
const progress = player ? player.querySelector(".progress") : null;
const progressBar = player ? player.querySelector(".progress__filled") : null;
const toggle = player ? player.querySelector(".toggle") : null;
const skipButtons = player ? player.querySelectorAll("[data-skip]") : [];
const ranges = player ? player.querySelectorAll(".player__slider") : [];

let hasVideoError = false;

function isVideoReady() {
  if (!video || hasVideoError || video.error) return false;
  const srcAttr = (video.getAttribute("src") || "").trim();
  if (!srcAttr) return false;
  if (video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) return false;
  return true;
}

function handleVideoError() {
  hasVideoError = true;
  if (video) {
    try {
      video.pause();
    } catch (_) {}
  }
  if (toggle) {
    toggle.textContent = "►";
  }
  if (player && !player.querySelector(".player__error")) {
    const errorMsg = document.createElement("div");
    errorMsg.className = "player__error";
    errorMsg.setAttribute("role", "alert");
    errorMsg.textContent = "Error: Unable to load video source.";
    errorMsg.style.cssText =
      "position:absolute;top:12px;left:12px;background:rgba(185,28,28,0.9);color:#fff;padding:8px 12px;font-size:14px;border-radius:4px;z-index:5;";
    player.appendChild(errorMsg);
  }
}

function clearVideoError() {
  hasVideoError = false;
  if (player) {
    const existing = player.querySelector(".player__error");
    if (existing) existing.remove();
  }
}

function togglePlay() {
  if (!video) return;

  if (!isVideoReady()) {
    handleVideoError();
    return;
  }

  if (video.paused) {
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        handleVideoError();
      });
    }
  } else {
    video.pause();
  }
}

function updateButton() {
  if (!toggle || !video) return;
  toggle.textContent = video.paused ? "►" : "❚ ❚";
}

function skip() {
  if (!video || !this.dataset.skip) return;
  const skipSeconds = parseFloat(this.dataset.skip);
  if (Number.isNaN(skipSeconds)) return;

  const current = Number.isFinite(video.currentTime) ? video.currentTime : 0;
  const nextTime = current + skipSeconds;
  const maxDuration =
    Number.isFinite(video.duration) && video.duration > 0
      ? video.duration
      : Math.max(0, nextTime);

  video.currentTime = Math.min(Math.max(nextTime, 0), maxDuration);
  handleProgress();
}

function handleRangeUpdate() {
  if (!video || !this.name) return;
  const val = parseFloat(this.value);
  if (Number.isNaN(val)) return;
  video[this.name] = val;
}

function handleProgress() {
  if (!progressBar) return;

  let percent = 0;
  if (
    video &&
    Number.isFinite(video.duration) &&
    video.duration > 0 &&
    Number.isFinite(video.currentTime)
  ) {
    percent = (video.currentTime / video.duration) * 100;
  }

  const clampedPercent = Math.min(Math.max(percent, 0), 100);
  const formatted = `${clampedPercent}%`;
  progressBar.style.flex = `0 0 ${formatted}`;
  progressBar.style.flexBasis = formatted;
  progressBar.style.width = formatted;
}

function scrub(e) {
  if (!video || !progress) return;
  if (!Number.isFinite(video.duration) || video.duration <= 0) return;

  const rect = progress.getBoundingClientRect();
  const offsetX =
    typeof e.offsetX === "number" && e.target === progress
      ? e.offsetX
      : e.clientX - rect.left;
  const width = rect.width || progress.offsetWidth || 1;
  const ratio = Math.min(Math.max(offsetX / width, 0), 1);

  video.currentTime = ratio * video.duration;
  handleProgress();
}

if (video) {
  video.addEventListener("click", togglePlay);
  video.addEventListener("play", updateButton);
  video.addEventListener("pause", updateButton);
  video.addEventListener("timeupdate", handleProgress);
  video.addEventListener("loadedmetadata", () => {
    clearVideoError();
    handleProgress();
  });
  video.addEventListener("canplay", clearVideoError);
  video.addEventListener("error", handleVideoError);

  if (video.error) {
    handleVideoError();
  }
}

if (toggle) {
  toggle.addEventListener("click", togglePlay);
}

skipButtons.forEach((button) => button.addEventListener("click", skip));

let mousedown = false;
ranges.forEach((range) => {
  range.addEventListener("change", handleRangeUpdate);
  range.addEventListener("mousemove", handleRangeUpdate);
  range.addEventListener("input", handleRangeUpdate);
});

if (progress) {
  progress.addEventListener("click", scrub);
  progress.addEventListener("mousemove", (e) => mousedown && scrub(e));
  progress.addEventListener("mousedown", () => {
    mousedown = true;
  });
  document.addEventListener("mouseup", () => {
    mousedown = false;
  });
}

updateButton();
handleProgress();