"use strict";

const adminDialog = $("admin-dialog");
let jumpPresses = 0;
let adminAuthorized = false;
let pausedBeforeAdmin = false;
let previousFocus = null;

function resetJumpSequence() {
  jumpPresses = 0;
}

function recordAdminJump() {
  if (adminDialog.open || $("story-view").hidden) return;
  if (++jumpPresses !== 30) return;
  resetJumpSequence();
  openAdmin();
}

// Un salto se cuenta al pulsar una vez, aunque el príncipe siga en el aire.
document.addEventListener("pointerdown", event => {
  if (!event.target.closest('[data-input="jump"]')) resetJumpSequence();
}, true);
document.addEventListener("keydown", event => {
  const isJumpButton = event.target.matches('[data-input="jump"]');
  if (event.code === "Enter" && isJumpButton) return;
  if (event.code === "Space" && event.target instanceof HTMLButtonElement && !isJumpButton) {
    resetJumpSequence();
  } else if (keyMap[event.code] !== "jump") resetJumpSequence();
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
  $("admin-kill-guardian").disabled = !fight?.hp || phase === "fall";
  $("admin-heal").disabled = health === 3 || phase === "fall";
  for (const button of adminDialog.querySelectorAll("[data-admin-power]")) {
    const enabled = adminPowers[button.dataset.adminPower];
    button.setAttribute("aria-pressed", String(enabled));
    button.querySelector("span").textContent = enabled ? "Activo" : "Inactivo";
  }
}

$("admin-login").addEventListener("submit", event => {
  event.preventDefault();
  if ($("admin-code").value.trim() !== "65016517") {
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
  adjustCoins(200);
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
const powerLabels = {
  flight: "Vuelo",
  instantGuardians: "Derrota instantánea",
  invulnerable: "Protección contra ataques"
};
for (const button of adminDialog.querySelectorAll("[data-admin-power]")) {
  button.addEventListener("click", () => {
    if (!adminAuthorized) return;
    const power = button.dataset.adminPower;
    const enabled = !adminPowers[power];
    adminPowers[power] = enabled;
    if (power === "flight") {
      prince.vy = 0;
      syncTouchControls();
    }
    if (power === "instantGuardians" && enabled && phase !== "fall") defeatActiveGuardian();
    refreshAdmin();
    adminMessage(powerLabels[power] + (enabled ? " en uso." : " fuera de uso."));
  });
}
$("admin-kill-guardian").addEventListener("click", () => {
  if (!adminAuthorized || phase === "fall" || !defeatActiveGuardian()) return;
  refreshAdmin();
  adminMessage("Guardián derrotado. La salida está abierta.");
});
$("admin-heal").addEventListener("click", () => {
  if (!adminAuthorized || phase === "fall") return;
  health = 3;
  hurtTime = 0;
  updateHealth();
  refreshAdmin();
  adminMessage("Vidas restauradas.");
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
