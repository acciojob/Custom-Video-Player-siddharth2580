/* edit this file */
const player = document.querySelector(".player");
const video = player ? player.querySelector(".viewer") : document.querySelector(".viewer");
const progress = player ? player.querySelector(".progress") : document.querySelector(".progress");
const progressBar = player
  ? player.querySelector(".progress__filled")
  : document.querySelector(".progress__filled");
const toggle = player ? player.querySelector(".toggle") : document.querySelector(".toggle");
const skipButtons = player ? player.querySelectorAll("[data-skip]") : document.querySelectorAll("[data-skip]");
const ranges = player ? player.querySelectorAll(".player__slider") : document.querySelectorAll(".player__slider");

let hasVideoError = false;

function getVideoEl() {
  return video || document.querySelector(".viewer");
}

function getProgressBarEl() {
  return progressBar || document.querySelector(".progress__filled");
}

function isVideoReady() {
  const vid = getVideoEl();
  if (!vid || hasVideoError || vid.error) return false;
  const srcAttr = (vid.getAttribute("src") || "").trim();
  if (!srcAttr) return false;
  if (vid.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) return false;
  return true;
}

function handleVideoError() {
  const vid = getVideoEl();
  const container = player || document.querySelector(".player");
  hasVideoError = true;
  if (vid) {
    try {
      vid.pause();
    } catch (_) {}
  }
  if (toggle) {
    toggle.textContent = "►";
  }
  if (container && !container.querySelector(".player__error")) {
    const errorMsg = document.createElement("div");
    errorMsg.className = "player__error";
    errorMsg.setAttribute("role", "alert");
    errorMsg.textContent = "Error: Unable to load video source.";
    errorMsg.style.cssText =
      "position:absolute;top:12px;left:12px;background:rgba(185,28,28,0.9);color:#fff;padding:8px 12px;font-size:14px;border-radius:4px;z-index:5;";
    container.appendChild(errorMsg);
  }
}

function clearVideoError() {
  hasVideoError = false;
  const container = player || document.querySelector(".player");
  if (container) {
    const existing = container.querySelector(".player__error");
    if (existing) existing.remove();
  }
}

function togglePlay() {
  const vid = getVideoEl();
  if (!vid) return;

  if (!isVideoReady()) {
    handleVideoError();
    return;
  }

  if (vid.paused) {
    const playPromise = vid.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        handleVideoError();
      });
    }
  } else {
    vid.pause();
  }
}

function updateButton() {
  const vid = getVideoEl();
  if (!toggle || !vid) return;
  toggle.textContent = vid.paused ? "►" : "❚ ❚";
}

function skip() {
  const vid = getVideoEl();
  if (!vid || !this.dataset.skip) return;
  const skipSeconds = parseFloat(this.dataset.skip);
  if (Number.isNaN(skipSeconds)) return;

  const current = Number.isFinite(vid.currentTime) ? vid.currentTime : 0;
  const nextTime = current + skipSeconds;
  const maxDuration =
    Number.isFinite(vid.duration) && vid.duration > 0
      ? vid.duration
      : Math.max(0, nextTime);

  vid.currentTime = Math.min(Math.max(nextTime, 0), maxDuration);
  handleProgress();
}

function handleRangeUpdate() {
  const vid = getVideoEl();
  if (!vid || !this.name) return;
  const val = parseFloat(this.value);
  if (Number.isNaN(val)) return;
  vid[this.name] = val;
}

function handleProgress() {
  const vid = getVideoEl();
  const bar = getProgressBarEl();
  if (!bar) return;

  let percent = 0;
  if (
    vid &&
    Number.isFinite(vid.duration) &&
    vid.duration > 0 &&
    Number.isFinite(vid.currentTime)
  ) {
    percent = (vid.currentTime / vid.duration) * 100;
  }

  const clampedPercent = Math.min(Math.max(percent, 0), 100);
  const formatted = `${clampedPercent}%`;
  bar.style.flex = `0 0 ${formatted}`;
  bar.style.flexBasis = formatted;
  bar.style.width = formatted;
}

function scrub(e) {
  const vid = getVideoEl();
  const prog = progress || document.querySelector(".progress");
  if (!vid || !prog) return;
  if (!Number.isFinite(vid.duration) || vid.duration <= 0) return;

  const rect = prog.getBoundingClientRect();
  const offsetX =
    typeof e.offsetX === "number" && e.target === prog
      ? e.offsetX
      : e.clientX - rect.left;
  const width = rect.width || prog.offsetWidth || 1;
  const ratio = Math.min(Math.max(offsetX / width, 0), 1);

  vid.currentTime = ratio * vid.duration;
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