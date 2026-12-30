// Only start videos in view. Browsers can show an extracted still without fetching the MP4.
const categoriesFilm = [16, 8, 2, 19, 6, 5, 4, 11, 13, 12, 9, 7, 23, 3];
const heroFilm = [17, 16, 4, 2];
const reduceMedia = matchMedia("(prefers-reduced-motion: reduce)");
let motionOff = reduceMedia.matches || S.motionOff === true;
const videoObserver = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!target.isConnected) continue;
      target.inView = isIntersecting;
      playback(target);
    }
  },
  { threshold: 0.03 },
);
function playback(video) {
  if (
    !video.isConnected ||
    !video.inView ||
    motionOff ||
    document.hidden ||
    dialog.open
  ) {
    video.pause();
    return;
  }
  // play() on an ended video would implicitly rewind it.
  if (video.ended) {
    if (video.closest("#hero") && banners.length > 1) {
      showSlide((slide + 1) % banners.length);
    }
    return;
  }
  if (!video.src) video.src = video.dataset.file;
  video
    .play()
    .then(() => video.classList.add("running"))
    .catch((e) => {
      if (e.name === "NotAllowedError") {
        motionOff = true;
        syncVideos();
      }
    });
}
function film(id) {
  return `<video class="footage v${id}" data-file="assets/video/${id}.mp4" poster="assets/video/${id}.jpg" muted playsinline preload="none" disablepictureinpicture aria-hidden="true"></video>`;
}
function watchVideos(existing = []) {
  videoObserver.disconnect();
  $$("video.footage").forEach((v, index) => {
    const old = existing[index];
    if (old && old.dataset.file === v.dataset.file) {
      v.replaceWith(old);
      v = old;
    }
    v.muted = true;
    v.onended = () => {
      if (!v.isConnected) return;
      playback(v);
      updateFilmControls();
    };
    videoObserver.observe(v);
  });
  syncVideos();
}
function replayFinished() {
  if (motionOff || document.hidden) return;
  for (const v of $$("video.footage")) {
    if (v.ended && v.inView && !v.closest("#hero")) {
      v.currentTime = 0;
      playback(v);
    }
  }
  updateFilmControls();
}
function syncVideos() {
  paused = motionOff;
  $$("video.footage").forEach(playback);
  updateFilmControls();
}
function updateFilmControls() {
  for (const button of $$('[data-act="pause"], [data-act="replay"]')) {
    const clips = button.parentElement.querySelectorAll("video.footage");
    const done =
      !motionOff && clips.length && Array.from(clips).every((v) => v.ended);
    const label = done
      ? "Replay video"
      : motionOff
        ? "Play background videos"
        : "Pause background videos";
    if (button.title === label) continue;
    button.dataset.act = done ? "replay" : "pause";
    button.title = label;
    button.setAttribute("aria-label", label);
    button.innerHTML = I(
      done ? "RotateCw" : motionOff ? "Play" : "Pause",
      button.closest(".pager") ? 15 : 17,
    );
  }
}
function toggleFilms() {
  motionOff = !motionOff;
  S.motionOff = motionOff;
  save();
  if (!motionOff) replayFinished();
  syncVideos();
}
function addFilms(existing = []) {
  if (route === "admin") {
    videoObserver.disconnect();
    return;
  }
  const page = $("main .page");
  const h = page?.querySelector(":scope > .heading, :scope > .crumb");
  if (h && !page.querySelector(".feature,.collectionHero")) {
    const map = {
      shop: 18,
      prices: 25,
      upload: 27,
      availability: 18,
      categories: 3,
      orders: 17,
      reminders: 16,
      track: 25,
      account: 9,
      rx: 27,
      profile: 11,
      addresses: 9,
      checkout: 25,
      cart: 18,
      order: 17,
      faq: 27,
      wish: 16,
    };
    const id =
      route === "product"
        ? categoriesFilm[product(+param)?.cat]
        : route === "brand"
          ? categoriesFilm[all().find((p) => p.brand === param)?.cat]
          : map[route];
    h.classList.add("filmHeading");
    h.insertAdjacentHTML("afterbegin", film(id ?? 18));
  }
  for (const el of $$("main .feature > img, main .split > img.cover")) {
    const id =
      {
        services: 2,
        rates: 25,
        returns: 18,
        terms: 25,
        about: 27,
        team: 27,
        contact: 18,
        policy: 17,
        login: 27,
        privacy: 16,
      }[route] ?? (el.src.endsWith("u14.jpg") ? 27 : 18);
    el.outerHTML = `<div class="filmFrame">${film(id)}</div>`;
  }
  const hosts = $$(
    "main .collectionHero, main .filmFrame,main .filmHeading,main .promos,main .registryHero",
  );
  for (const host of hosts) {
    if (host.classList.contains("promos")) host.classList.add("filmTiles");
    host.insertAdjacentHTML(
      "beforeend",
      B("pause", I("Pause"), "filmControl", "Pause background videos"),
    );
  }
  watchVideos(existing);
}
reduceMedia.addEventListener("change", () => {
  motionOff = reduceMedia.matches || S.motionOff === true;
  syncVideos();
});
document.addEventListener("visibilitychange", syncVideos);
new MutationObserver(syncVideos).observe(dialog, {
  attributes: true,
  attributeFilter: ["open"],
});
