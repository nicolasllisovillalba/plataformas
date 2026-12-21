"use strict";

const originalFrames = new Map();
for (const [name, mode, stride] of [
  ["rest", "rest", 0], ["air", "air", 0], ["walk-a", "walk", Math.PI / 2], ["walk-b", "walk", -Math.PI / 2]
]) {
  const frame = document.createElement("canvas");
  frame.width = frame.height = 64;
  ctx.clearRect(0, 0, 64, 64);
  sprite(32, 54, 1, mode, stride, false, 0, false, "prince");
  frame.getContext("2d").drawImage(canvas, 0, 0, 64, 64, 0, 0, 64, 64);
  originalFrames.set(name, frame);
}
ctx.clearRect(0, 0, 64, 64);

function renderPlayerSkin(painter, id, x, y, face, mode, stride, height) {
  if (drawSkin(painter, id, x, y, face, mode, stride, height)) return;
  const frame = mode === "rest" || mode === "air" ? mode : Math.sin(stride) >= 0 ? "walk-a" : "walk-b";
  const ratio = height / 48;
  painter.save();
  painter.translate(x, y);
  painter.scale(face * ratio, ratio);
  painter.imageSmoothingEnabled = false;
  painter.drawImage(originalFrames.get(frame), -32, -54);
  painter.restore();
}

const cardCanvases = new Map();
for (const skin of skinCatalog) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "skin-card";
  card.dataset.skin = skin.id;
  card.setAttribute("aria-label", "Equipar skin " + skin.name);
  const art = document.createElement("div");
  art.className = "skin-art";
  const preview = document.createElement("canvas");
  preview.width = 200;
  preview.height = 200;
  preview.setAttribute("aria-hidden", "true");
  art.append(preview);
  const caption = document.createElement("div");
  caption.className = "skin-caption";
  const info = document.createElement("div");
  const name = document.createElement("strong");
  name.textContent = skin.name;
  const detail = document.createElement("small");
  detail.textContent = skin.detail;
  info.append(name, detail);
  const selected = document.createElement("span");
  selected.className = "skin-selected";
  caption.append(info, selected);
  card.append(art, caption);
  $("skin-grid").append(card);
  cardCanvases.set(card, preview);
  card.addEventListener("click", () => {
    saved.skin = skin.id;
    keepProgress();
    refreshSkins();
  });
}

function drawPreview(element, skin, height) {
  const painter = element.getContext("2d");
  painter.clearRect(0, 0, element.width, element.height);
  painter.fillStyle = "#18212c77";
  painter.beginPath();
  painter.ellipse(element.width / 2, element.height - 20, height * .32, 9, 0, 0, Math.PI * 2);
  painter.fill();
  renderPlayerSkin(painter, skin, element.width / 2, element.height - 22, 1, "rest", 0, height);
}
function refreshSkins() {
  for (const [card, preview] of cardCanvases) {
    const active = card.dataset.skin === saved.skin;
    card.setAttribute("aria-pressed", String(active));
    card.querySelector(".skin-selected").textContent = active ? "Equipada ✓" : "Equipar";
    drawPreview(preview, card.dataset.skin, card.dataset.skin === "prince" ? 129 : 158);
  }
  $("home-skin-name").textContent = skinCatalog.find(skin => skin.id === saved.skin).name;
  drawPreview($("home-character"), saved.skin, 226);
}
window.addEventListener("skin-ready", refreshSkins);

function openView(view) {
  for (const name of ["home", "story", "online"]) $(name + "-view").hidden = name !== view;
  $("back-home").hidden = view === "home";
  updateWallet();
}

function home() {
  if (!$("online-view").hidden) online.close();
  if (!$("story-view").hidden) {
    paused = false;
    clearInput();
    loadRoom(Math.min(saved.cleared, rooms.length - 1));
    setPhase("menu");
    overlay("menu", false);
    updateHud();
    keepProgress();
  }
  openView("home");
  refreshSkins();
}

$("back-home").addEventListener("click", home);
$("start-story").addEventListener("click", () => {
  openView("story");
  if (phase === "menu") $("primary").click();
});
$("open-online").addEventListener("click", () => {
  online.close();
  openView("online");
});
refreshSkins();
updateWallet();
