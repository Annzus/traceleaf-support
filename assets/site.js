"use strict";

const language = document.querySelector(".language");
const menu = document.querySelector(".menu-key");
const options = document.querySelector(".options");
const nav = document.querySelector(".primary");
const mobile = matchMedia("(max-width:760px)");
const expanded = key => key.getAttribute("aria-expanded") === "true";

function setMenu(key, next) {
  key.setAttribute("aria-expanded", String(next));
  if (key === language) options.hidden = !next;
  else nav.classList.toggle("open", next);
}

function collapse(focus = false) {
  for (const key of [language, menu]) {
    if (!expanded(key)) continue;
    setMenu(key, false);
    if (focus) key.focus();
  }
}

for (const key of [language, menu]) key.addEventListener("click", () => {
  const next = !expanded(key);
  collapse();
  setMenu(key, next);
  if (key === menu && next) nav.querySelector("a").focus();
});

options.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    if (location.hash === "#practice" || location.hash === "#pro") link.hash = location.hash;
  });
});
document.addEventListener("click", event => {
  if (!event.target.closest(".choose, .menu-key")) collapse();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") collapse(true);
});
document.addEventListener("focusin", event => {
  if (!event.target.closest(".choose, .menu-key, .primary")) collapse();
});
mobile.addEventListener("change", () => collapse());

document.querySelectorAll("[data-open]").forEach(trigger => {
  const dialog = document.getElementById(trigger.dataset.open);
  if (!dialog || !dialog.showModal) return;
  const video = dialog.querySelector("video");
  trigger.addEventListener("click", event => {
    event.preventDefault();
    dialog.showModal();
    if (video) video.play().catch(() => {});
  });
  dialog.querySelector(".exit").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (video) {
      video.pause();
      video.currentTime = 0;
    }
    trigger.focus({ preventScroll: true });
  });
});

const range = document.querySelector(".reveal");
if (range) {
  const shell = range.closest("figure");
  const update = () => {
    shell.classList.toggle("moved", range.value !== "50");
    range.parentElement.style.setProperty("--split", range.value + "%");
    range.setAttribute("aria-valuetext", range.value + "%");
  };
  range.addEventListener("input", update);
  update();
}

const gallery = document.querySelector(".gallery");
if (gallery) {
  const pile = gallery.querySelector(".spread");
  const pictures = Array.from(pile.querySelectorAll("img"));
  const current = gallery.querySelector(".current");
  let index = 0;
  const change = delta => {
    const n = pictures.length;
    index = (index + n + delta) % n;
    pictures.forEach((image,i) => {
      const d = (i - index + n) % n;
      image.dataset.pos = d === 0 ? "center" : d === 1 ? "right" : d === n-1 ? "left" : "away";
      image.setAttribute("aria-hidden", String(d !== 0));
    });
    current.textContent = (index + 1) + " / " + n;
    current.setAttribute("aria-label", pictures[index].dataset.title + " · " + current.textContent);
  };
  gallery.querySelector(".previous").addEventListener("click", () => change(-1));
  gallery.querySelector(".next").addEventListener("click", () => change(1));
  gallery.addEventListener("keydown", event => {
    if (!["ArrowLeft","ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    change(event.key === "ArrowLeft" ? -1 : 1);
  });
  let first;
  pile.addEventListener("pointerdown", event => {
    if (!event.isPrimary) return;
    first = { x:event.clientX, y:event.clientY };
    pile.setPointerCapture(event.pointerId);
  });
  pile.addEventListener("pointercancel", () => { first = null; });
  pile.addEventListener("pointerup", event => {
    if (!first || !event.isPrimary) return;
    const dx = event.clientX - first.x, dy = event.clientY - first.y;
    first = null;
    if (Math.abs(dx) > 36 && Math.abs(dx) > 1.2 * Math.abs(dy)) change(dx < 0 ? 1 : -1);
  });
  change(0);
}
