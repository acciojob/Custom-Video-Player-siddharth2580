/* edit this file */
const player = document.querySelector(".player");
const video = player.querySelector(".viewer");
const progress = player.querySelector(".progress");
const progressBar = player.querySelector(".progress__filled");
const toggle = player.querySelector(".toggle");
const skipButtons = player.querySelectorAll("[data-skip]");
const ranges = player.querySelectorAll(".player__slider");

function togglePlay() {
  if (!video) return;
  if (video.paused) {
    video.play().catch(() => {});
  } else {
    video.pause();
  }
}

function updateButton() {
  if (!toggle || !video) return;
  const icon = video.paused ? "►" : "❚ ❚";
  toggle.textContent = icon;
}

function skip() {
  if (!video || !this.dataset.skip) return;
  const skipSeconds = parseFloat(this.dataset.skip);
  if (Number.isNaN(skipSeconds)) return;
  const targetTime = video.currentTime + skipSeconds;
  const duration = Number.isFinite(video.duration) ? video.duration : targetTime;
  video.currentTime = Math.min(Math.max(targetTime, 0), duration);
}

function handleRangeUpdate() {
  if (!video || !this.name) return;
  video[this.name] = parseFloat(this.value);
}

function handleProgress() {
  if (!video || !progressBar) return;
  const percent = video.duration ? (video.currentTime / video.duration) * 100 : 0;
  progressBar.style.flexBasis = `${percent}%`;
  progressBar.style.width = `${percent}%`;
}

function scrub(e) {
  if (!video || !progress || !video.duration) return;
  const scrubTime = (e.offsetX / progress.offsetWidth) * video.duration;
  video.currentTime = Math.min(Math.max(scrubTime, 0), video.duration);
}

function handleVideoError() {
  if (!player || player.querySelector(".player__error")) return;
  const errorMsg = document.createElement("div");
  errorMsg.className = "player__error";
  errorMsg.textContent = "Unable to load video.";
  errorMsg.style.cssText =
    "position:absolute;top:12px;left:12px;background:rgba(0,0,0,0.75);color:#fff;padding:6px 10px;font-size:14px;border-radius:4px;z-index:2;";
  player.appendChild(errorMsg);
}

if (video) {
  video.addEventListener("click", togglePlay);
  video.addEventListener("play", updateButton);
  video.addEventListener("pause", updateButton);
  video.addEventListener("timeupdate", handleProgress);
  video.addEventListener("loadedmetadata", handleProgress);
  video.addEventListener("error", handleVideoError);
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