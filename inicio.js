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

function renderPlayerSkin(painter, id, x, y, face, mode, stride, height, attack = null) {
  if (drawSkin(painter, id, x, y, face, mode, stride, height, attack)) return;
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
    if (!saved.ownedSkins.includes(skin.id)) {
      if (saved.coins < skin.price) {
        $("shop-status").textContent = "Te faltan " + (skin.price - saved.coins) + " monedas para comprar " + skin.name + ".";
        return;
      }
      saved.coins -= skin.price;
      saved.ownedSkins.push(skin.id);
      $("shop-status").textContent = "¡Has comprado " + skin.name + "!";
    } else {
      $("shop-status").textContent = skin.name + " equipada.";
    }
    saved.skin = skin.id;
    walletChanged();
  });
}

function drawPreview(element, skin, height, elapsed = 0) {
  const painter = element.getContext("2d");
  if (skin === "blue") height *= .87;
  painter.clearRect(0, 0, element.width, element.height);
  painter.fillStyle = "#18212c77";
  painter.beginPath();
  painter.ellipse(element.width / 2, element.height - 20, height * .32, 9, 0, 0, Math.PI * 2);
  painter.fill();
  const stage = element.id === "home-character";
  if (stage) {
    painter.fillStyle = "#8bc8bd42";
    painter.fillRect(66, 247, 138, 2);
  }
  const lift = elapsed ? Math.sin(elapsed * 2.5) * 2 : 0;
  renderPlayerSkin(painter, skin, element.width / 2, element.height - 22 - lift, 1, "rest", 0, height);
}
function refreshSkins() {
  for (const [card, preview] of cardCanvases) {
    const active = card.dataset.skin === saved.skin;
    const skin = skinCatalog.find(item => item.id === card.dataset.skin);
    const owned = saved.ownedSkins.includes(skin.id);
    card.setAttribute("aria-pressed", String(active));
    card.toggleAttribute("data-locked", !owned);
    card.setAttribute("aria-label", owned ? "Equipar skin " + skin.name : "Comprar " + skin.name + " por " + skin.price + " monedas");
    card.querySelector(".skin-selected").textContent = active ? "Equipada ✓" : owned ? "Equipar" : skin.price + " monedas";
    drawPreview(preview, card.dataset.skin, card.dataset.skin === "prince" ? 129 : 158);
  }
  $("home-skin-name").textContent = skinCatalog.find(skin => skin.id === saved.skin).name;
  $("home-weapon").textContent = saved.skin === "winter" ? "Puños y patadas" :
    saved.skin === "blue" ? "Espada · 3 golpes" : equippedMove(saved.skin).name;
  updateWeapon();
  drawPreview($("home-character"), saved.skin, 226);
}
const snowCanvas = $("home-snow");
const snowPainter = snowCanvas.getContext("2d");
let lastMenuFrame = -100;
function renderHome(now) {
  if (!$("home-view").hidden && now - lastMenuFrame >= 1000 / 24) {
    const elapsed = motion.matches ? 0 : now / 1000;
    lastMenuFrame = now;
    snowPainter.clearRect(0, 0, 960, 520);
    snowPainter.fillStyle = "#e7ffff";
    for (let i = 0; i < 52; i++) {
      const x = (97 + i * 113.7 + Math.sin(elapsed * .55 + i) * 29) % 960;
      const y = (i * 47.83 + elapsed * (11 + i % 9)) % 520;
      const size = i % 7 ? 1.6 : 3.4;
      snowPainter.globalAlpha = (x > 430 ? .56 : .24) * (.7 + (i % 5) * .075);
      snowPainter.fillRect(x, y, size, size);
    }
    snowPainter.globalAlpha = 1;
    drawPreview($("home-character"), saved.skin, 226, elapsed);
  }
  requestAnimationFrame(renderHome);
}
requestAnimationFrame(renderHome);
window.addEventListener("skin-ready", refreshSkins);
window.addEventListener("wallet-change", refreshSkins);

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
  $("shop-status").textContent = "";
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
