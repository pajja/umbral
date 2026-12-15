const hero = document.querySelector(".hero");
const about = document.querySelector(".about");
const filmEvents = document.querySelector(".film-events");
const logo = document.querySelector(".logo");
const cursor = document.querySelector("#reveal-cursor");
const canvas = document.querySelector(".stars");
const context = canvas.getContext("2d");
const main = document.querySelector("main");
const pages = [...document.querySelectorAll("main section")];
const mailingButton = document.querySelector(".mailing");
let stars = [];
let pointer = { x: -1000, y: -1000 };
let starFieldHeight = 0;
const mobileBreakpoint = matchMedia("(max-width: 500px)");
let previousScrollY = scrollY;
let starScrollVelocity = 0;
const scrollStarSpeed = 0.1;
const scrollInertia = 0.85;
const scrollScatter = 1.5;
const pageFadeDistance = 0.25;
const filmScrollStart = 2;
const filmEventsRevealAt = 2;
const eventGallery = document.querySelector(".event-gallery");
const eventGalleryToggle = document.querySelector(".event-gallery-toggle");
const eventGalleryLabel = eventGalleryToggle.querySelector("span");
const archiveGalleryTitle = eventGalleryLabel.textContent.trim();
const eventGalleryContent = document.querySelector(".event-gallery-content");
const firstGalleryHeading = eventGalleryContent.querySelector(
  ".grouped-gallery h2",
);
const eventCursor = document.querySelector("#event-cursor");
const photoViewer = document.querySelector(".photo-viewer");
const photoViewerFrame = photoViewer.querySelector(".photo-viewer-frame");
const photoViewerImage = photoViewer.querySelector(".photo-viewer-image");
const photoViewerClose = photoViewer.querySelector(".photo-viewer-close");
const photoGroups = {
  "tilla-party": [
    "aIMG_5506-200kb.jpeg",
    "caimage00100-200kb.jpeg",
    "bimage00022 2-200kb.jpeg",
    "caimage00102-200kb.jpeg",
    "caimage00112-200kb.jpeg",
    "cimage00052-200kb.jpeg",
    "bimage00006 2-200kb.jpeg",
    "aIMG_5512-200kb.jpeg",
    "baimage00049 1-200kb.jpeg",
    "bimage00051 1-200kb.jpeg",
    "bcimage00043 1-200kb.jpeg",
    "bbimage00024 1-200kb.jpeg",
    "bcIMG_5476-200kb.jpeg",
    "bimage00166-200kb.jpeg",
    "bimage00143-200kb.jpeg",
    "aIMG_5504-200kb.jpeg",
    "aimage00012 1-200kb.jpeg",
    "bimage00164-200kb.jpeg",
    "cimage00019-200kb.jpeg",
    "bimage00141-200kb.jpeg",
    "cimage00086-200kb.jpeg",
    "cimage00021-200kb.jpeg",
    "caimage00098-200kb.jpeg",
    "aIMG_5509-200kb.jpeg",
    "baimage00007 1-200kb.jpeg",
    "aimage00022 1-200kb.jpeg",
    "cIMG_5532-200kb.jpeg",
    "bbimage00008 2-200kb.jpeg",
    "bb-200kb.jpeg",
    "aimage00162-200kb.jpeg",
  ],
  tae: [
    "cbimage00128-200kb.jpeg",
    "bimagesm-200kb.jpeg",
    "faimage00036 1-200kb.jpeg",
    "gIMG_5508-200kb.jpeg",
    "gIMG_5486-200kb.jpeg",
    "cimage00087-200kb.jpeg",
    "aimage00162-200kb.jpeg",
    "bimage00155-200kb.jpeg",
    "bbimage00026 1-200kb.jpeg",
    "faimage00034 1-200kb.jpeg",
    "cIMG_5532-200kb (1).jpeg",
    "cbimage00136-200kb.jpeg",
    "cimage00037-200kb.jpeg",
    "dimage00002 1-200kb.jpeg",
    "cIMG_5561-200kb.jpeg",
    "cimage00029-200kb.jpeg",
    "bcIMG_5481-200kb.jpeg",
    "faimage00035 1-200kb.jpeg",
    "fuy-200kb.jpeg",
    "cbimage00116-200kb.jpeg",
    "baimage00048 1-200kb.jpeg",
    "fimage00040 1-200kb.jpeg",
    "dimage00009 1-200kb.jpeg",
    "fimage00042 1-200kb.jpeg",
  ],
  eric: [
    "eimage00007-200kb.jpeg",
    "eaimage00016 1-200kb.jpeg",
    "eimage00004-200kb.jpeg",
    "eimage00005-200kb.jpeg",
    "eimage00010-200kb.jpeg",
    "eaimage00017 1-200kb.jpeg",
  ],
};

function buildPhotoGrid(groupName, grid) {
  photoGroups[groupName].forEach((fileName, index) => {
    const figure = document.createElement("figure");
    const button = document.createElement("button");
    const image = document.createElement("img");
    const alt = `${groupName} event photo ${index + 1}`;
    button.type = "button";
    button.setAttribute("aria-label", `Expand ${alt}`);
    image.src = `assets/${groupName}/${encodeURI(fileName)}`;
    image.alt = alt;
    image.loading = "lazy";
    button.append(image);
    figure.append(button);
    grid.append(figure);
  });
}

function sizePhotoViewerImage() {
  if (!photoViewerImage.naturalWidth) return;

  const maxWidth = Math.min(innerWidth * 0.96, 1400);
  const maxHeight = Math.min(innerHeight * 0.88, 1000);
  const scale = Math.min(
    maxWidth / photoViewerImage.naturalWidth,
    maxHeight / photoViewerImage.naturalHeight,
  );
  photoViewerFrame.style.width = `${photoViewerImage.naturalWidth * scale}px`;
  photoViewerFrame.style.height = `${photoViewerImage.naturalHeight * scale}px`;
}

function getFooterHeight() {
  return mobileBreakpoint.matches ? 0.4 : 0.15;
}

function getPageScrollPosition(index) {
  return index === pages.length - 1
    ? main.offsetHeight / innerHeight - getFooterHeight()
    : index;
}

function loadMailingForm() {
  if (mailingButton.dataset.loaded) return;

  const script = document.createElement("script");
  script.src = "https://cdn.sendfox.com/js/embed.js";
  script.dataset.form = "mnq6qq";
  script.dataset.api = "https://sendfox.com";
  script.async = true;
  script.addEventListener("load", () => mailingButton.click(), { once: true });
  mailingButton.after(script);
  mailingButton.dataset.loaded = "true";
}

mailingButton.addEventListener("click", loadMailingForm);

buildPhotoGrid("tilla-party", document.querySelector("#tilla-party-grid"));
buildPhotoGrid("tae", document.querySelector("#tae-grid"));
buildPhotoGrid("eric", document.querySelector("#eric-grid"));

document.querySelector(".event-gallery").addEventListener("click", (event) => {
  const button = event.target.closest(".photo-grid button");
  if (!button) return;

  const image = button.querySelector("img");
  photoViewerImage.src = image.src;
  photoViewerImage.alt = image.alt;
  photoViewer.showModal();
  sizePhotoViewerImage();
});

photoViewerImage.addEventListener("load", sizePhotoViewerImage);
photoViewerClose.addEventListener("click", () => photoViewer.close());
photoViewer.addEventListener("click", (event) => {
  if (event.target === photoViewer) photoViewer.close();
});

function updateArchiveGalleryTitle() {
  const sectionHeaderActive =
    eventGallery.classList.contains("is-expanded") &&
    firstGalleryHeading.getBoundingClientRect().top <= 0;
  eventGalleryLabel.textContent = sectionHeaderActive
    ? ""
    : archiveGalleryTitle;
  if (sectionHeaderActive) {
    eventGalleryToggle.setAttribute("aria-label", "Hide event gallery");
  } else {
    eventGalleryToggle.removeAttribute("aria-label");
  }
}

eventGalleryToggle.addEventListener("click", () => {
  const isExpanded = eventGallery.classList.toggle("is-expanded");
  eventGalleryToggle.setAttribute("aria-expanded", String(isExpanded));
  eventGalleryContent.setAttribute("aria-hidden", String(!isExpanded));
  eventCursor.textContent = isExpanded ? "hide" : "expand";
  updateArchiveGalleryTitle();
  updatePages();
});

eventGalleryToggle.addEventListener("mouseenter", () => {
  if (!mobileBreakpoint.matches) eventCursor.style.display = "block";
});
eventGalleryToggle.addEventListener("mouseleave", () => {
  eventCursor.style.display = "none";
});
eventGalleryToggle.addEventListener("mousemove", (event) => {
  eventCursor.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
});

document.addEventListener(
  "submit",
  (event) => {
    const form = event.target;
    if (
      !(form instanceof HTMLFormElement) ||
      !form.closest(".sendfox-embed-card")
    )
      return;

    const observer = new MutationObserver(() => {
      if (!form.isConnected) {
        observer.disconnect();
        location.assign("thank-you.html");
      } else if (form.querySelector(".sendfox-embed-error")) {
        observer.disconnect();
      }
    });
    observer.observe(form.parentElement, { childList: true, subtree: true });
  },
  true,
);

function moveStarsWithScroll() {
  const scrollDelta = scrollY - previousScrollY;

  if (scrollDelta) {
    starScrollVelocity -= scrollDelta * scrollStarSpeed;

    const scatterStrength =
      Math.abs(scrollDelta) * scrollStarSpeed * scrollScatter;
    for (const star of stars) {
      const direction = Math.random() * Math.PI * 2;
      star.driftX += Math.cos(direction) * scatterStrength;
      star.driftY += Math.sin(direction) * scatterStrength;
    }
  }

  previousScrollY = scrollY;
}

function updatePages() {
  const progress = scrollY / innerHeight;

  pages.forEach((page, index) => {
    if (
      page.classList.contains("community-contact") ||
      page.classList.contains("event-gallery")
    ) {
      return;
    }

    const pagePosition = getPageScrollPosition(index);
    const entranceDistance = Math.max(
      0,
      pagePosition - progress - pageFadeDistance,
    );
    const exitDistance = page.classList.contains("film")
      ? 0
      : Math.max(0, progress - pagePosition - pageFadeDistance);
    const opacity = Math.max(
      0,
      1 - Math.max(entranceDistance, exitDistance) * 4,
    );
    page.style.opacity = opacity;
    page.classList.toggle("is-visible", opacity > 0.5);
  });

  filmEvents?.classList.toggle("is-visible", progress >= filmEventsRevealAt);

  const footerHeight = getFooterHeight();
  const footerScrollStart =
    getPageScrollPosition(pages.length - 1) - footerHeight;
  const footerProgress = Math.min(
    1,
    Math.max(0, (progress - footerScrollStart) / footerHeight),
  );
  const filmOffset = footerProgress * footerHeight * innerHeight;
  document.querySelector(".film").style.transform =
    `translateY(-${filmOffset}px)`;
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.hash);
    const page = target?.closest("section");
    if (!page) return;

    event.preventDefault();
    scrollTo({
      top: getPageScrollPosition(pages.indexOf(page)) * innerHeight,
      behavior: "smooth",
    });
  });
});

function resize() {
  const scale = Math.min(devicePixelRatio, 2);
  starFieldHeight = Math.min(main.offsetHeight, innerHeight * 4.3);
  canvas.style.height = `${starFieldHeight}px`;
  canvas.width = innerWidth * scale;
  canvas.height = starFieldHeight * scale;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  stars = Array.from({ length: Math.max(1000, innerWidth / 3) }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * starFieldHeight,
    size: Math.random() * 1.7 + 0.3,
    color: ["#37452F", "#496F73", "#3C3D37", "#6F695C"][
      Math.floor(Math.random() * 4)
    ],
    driftX: 0,
    driftY: 0,
  }));
}

function draw() {
  context.clearRect(0, 0, innerWidth, starFieldHeight);
  for (const star of stars) {
    star.x = (((star.x + star.driftX) % innerWidth) + innerWidth) % innerWidth;
    star.y =
      (((star.y + starScrollVelocity + star.driftY) % starFieldHeight) +
        starFieldHeight) %
      starFieldHeight;
    star.driftX *= scrollInertia;
    star.driftY *= scrollInertia;
    const dx = pointer.x - star.x,
      dy = pointer.y - star.y;
    const distance = Math.hypot(dx, dy);
    const pull = distance < 700 ? (700 - distance) / 60 : 0;
    context.fillStyle = star.color;
    context.beginPath();
    context.arc(
      star.x + (dx / distance || 0) * pull,
      star.y + (dy / distance || 0) * pull,
      star.size,
      0,
      Math.PI * 2,
    );
    context.fill();
  }
  starScrollVelocity *= scrollInertia;
  requestAnimationFrame(draw);
}

// logo.addEventListener("click", () => hero.classList.toggle("revealed"));
/*
logo.addEventListener("mouseenter", () => (cursor.style.display = "block"));
logo.addEventListener("mouseleave", () => (cursor.style.display = "none"));
logo.addEventListener("mousemove", (event) => {
  cursor.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
});
*/
hero.addEventListener("pointermove", (event) => {
  if (!mobileBreakpoint.matches) {
    pointer = {
      x: event.clientX,
      y: event.clientY - hero.getBoundingClientRect().top,
    };
  }
});
about.addEventListener("pointermove", (event) => {
  if (!mobileBreakpoint.matches) {
    pointer = {
      x: event.clientX,
      y: event.clientY - about.getBoundingClientRect().top + hero.offsetHeight,
    };
  }
});
mobileBreakpoint.addEventListener("change", () => {
  if (mobileBreakpoint.matches) {
    pointer = { x: -1000, y: -1000 };
  }
});

const filmVideos = [...document.querySelectorAll(".film-video")];
const filmCrossfadeSeconds = 4;
let activeFilmVideo = filmVideos[0];
let filmCrossfadeInProgress = false;

function playActiveFilm() {
  for (const video of filmVideos) {
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
  }

  activeFilmVideo.play().catch(() => {});
}

async function crossfadeFilmLoop() {
  if (filmCrossfadeInProgress) return;

  filmCrossfadeInProgress = true;
  const nextFilmVideo = filmVideos.find((video) => video !== activeFilmVideo);
  const previousFilmVideo = activeFilmVideo;

  nextFilmVideo.currentTime = 0;

  try {
    await nextFilmVideo.play();
    nextFilmVideo.classList.add("is-active");
    previousFilmVideo.classList.remove("is-active");
    activeFilmVideo = nextFilmVideo;

    previousFilmVideo.addEventListener(
      "ended",
      () => {
        previousFilmVideo.pause();
        filmCrossfadeInProgress = false;
      },
      { once: true },
    );
  } catch {
    filmCrossfadeInProgress = false;
  }
}

for (const video of filmVideos) {
  video.addEventListener("loadeddata", playActiveFilm, { once: true });
  video.addEventListener("canplay", playActiveFilm, { once: true });
  video.addEventListener("timeupdate", () => {
    if (
      video === activeFilmVideo &&
      video.duration &&
      video.duration - video.currentTime <= filmCrossfadeSeconds
    ) {
      crossfadeFilmLoop();
    }
  });
}

playActiveFilm();
addEventListener("visibilitychange", () => {
  if (!document.hidden && activeFilmVideo.paused) playActiveFilm();
});
addEventListener("pointerdown", playActiveFilm, { once: true, passive: true });
addEventListener("keydown", playActiveFilm, { once: true });

addEventListener("resize", resize);
addEventListener("resize", sizePhotoViewerImage);
addEventListener(
  "scroll",
  () => {
    moveStarsWithScroll();
    updatePages();
    updateArchiveGalleryTitle();
  },
  { passive: true },
);
resize();
updatePages();
draw();
