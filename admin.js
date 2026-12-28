"use strict";

const adminDialog = $("admin-dialog");
let weaponChanges = 0;
let lastWeaponChange = 0;
let adminAuthorized = false;
let pausedBeforeAdmin = false;
let previousFocus = null;

function resetWeaponSequence() {
  weaponChanges = 0;
  lastWeaponChange = 0;
}

function recordWeaponChange() {
  if (adminDialog.open) return;
  const now = performance.now();
  if (now - lastWeaponChange > 4500) weaponChanges = 0;
  lastWeaponChange = now;
  if (++weaponChanges !== 30) return;
  resetWeaponSequence();
  openAdmin();
}

// Los cambios de arma deben ser consecutivos. Un clic en otro control o una
// tecla distinta de Q reinicia la secuencia.
document.addEventListener("pointerdown", event => {
  if (!event.target.closest("#weapon, #touch-weapon")) resetWeaponSequence();
}, true);
document.addEventListener("keydown", event => {
  if (event.code !== "KeyQ" && !["Space", "Enter"].includes(event.code)) resetWeaponSequence();
}, true);

function openAdmin() {
  previousFocus = document.activeElement;
  pausedBeforeAdmin = paused;
  paused = true;
  clearInput();
  adminAuthorized = false;
  $("admin-login").hidden = false;
  $("admin-tools").hidden = true;
  $("admin-code").value = "";
  $("admin-status").textContent = "";
  adminDialog.showModal();
  $("admin-code").focus();
}

function adminMessage(message) { $("admin-status").textContent = message; }
function refreshAdmin() {
  updateWallet();
  $("admin-balance").value = Math.min(saved.coins, 999999999);
  $("admin-unlock-skins").disabled = skinCatalog.every(skin => saved.ownedSkins.includes(skin.id));
  $("admin-unlock-rooms").disabled = saved.allRoomsUnlocked;
}

$("admin-login").addEventListener("submit", event => {
  event.preventDefault();
  if ($("admin-code").value.trim() !== "67123ABC89B") {
    adminMessage("Código incorrecto.");
    $("admin-code").select();
    return;
  }
  adminAuthorized = true;
  $("admin-code").value = "";
  $("admin-login").hidden = true;
  $("admin-tools").hidden = false;
  refreshAdmin();
  adminMessage("Acceso concedido.");
  $("admin-balance").focus();
});

$("admin-balance-form").addEventListener("submit", event => {
  event.preventDefault();
  if (!adminAuthorized) return;
  const value = Number($("admin-balance").value);
  if (!Number.isSafeInteger(value) || value < 0 || value > 999999999) {
    adminMessage("Introduce un saldo válido.");
    return;
  }
  saved.coins = value;
  walletChanged();
  refreshAdmin();
  adminMessage("Saldo actualizado.");
});
$("admin-add-coins").addEventListener("click", () => {
  if (!adminAuthorized) return;
  creditCoins(200);
  refreshAdmin();
  adminMessage("Se añadieron 200 monedas.");
});
$("admin-unlock-skins").addEventListener("click", () => {
  if (!adminAuthorized) return;
  saved.ownedSkins = skinCatalog.map(skin => skin.id);
  walletChanged();
  refreshAdmin();
  adminMessage("Todas las skins están desbloqueadas.");
});
$("admin-unlock-rooms").addEventListener("click", () => {
  if (!adminAuthorized) return;
  saved.allRoomsUnlocked = true;
  keepProgress();
  updateHud();
  refreshAdmin();
  adminMessage("Ya puedes acceder a cualquier habitación.");
});
$("admin-close").addEventListener("click", () => adminDialog.close());
adminDialog.addEventListener("close", () => {
  adminAuthorized = false;
  $("admin-tools").hidden = true;
  $("admin-code").value = "";
  paused = pausedBeforeAdmin;
  clearInput();
  if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
  else canvas.focus({ preventScroll: true });
});
