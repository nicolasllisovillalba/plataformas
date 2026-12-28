"use strict";

const online = (() => {
  const arena = $("battle-canvas");
  const painter = arena.getContext("2d");
  const floor = [
    { x: 23, y: 440, width: 364 }, { x: 573, y: 440, width: 364 },
    { x: 405, y: 378, width: 150 }, { x: 170, y: 319, width: 135 },
    { x: 655, y: 319, width: 135 }, { x: 421, y: 247, width: 118 }
  ];
  const cover = [{ x: 325, y: 397, width: 29, bottom: 440 }, { x: 606, y: 397, width: 29, bottom: 440 }];
  const supports = floor.concat(cover);
  const namespace = "principe-brasas-nicolas-navidad-v2";
  const totalRounds = 5;
  const secondsPerRound = 40;
  const roundBreak = 2.4;
  const maxHealth = 5;
  const allowedCodes = /^[A-Z0-9]{6}$/;
  const localKeys = new Map();
  const battleTouch = [...document.querySelectorAll("[data-battle-input]")];
  const freshInput = () => ({ left: false, right: false, fire: false, heldJump: false, jump: 0 });

  let generation = 0;
  let peer = null;
  let link = null;
  let hosting = false;
  let match = null;
  let ready = [false, false];
  let inputs = [freshInput(), freshInput()];
  let localInput = freshInput();
  let lastTick = 0;
  let lastPacket = 0;
  let lastReceived = 0;
  let guestAppearance = "prince";
  let busy = false;
  let lostConnection = false;
  let quickTimer = null;
  let bot = null;
  let roundReward = null;

  function stopQuickTimer() {
    clearTimeout(quickTimer);
    quickTimer = null;
  }

  function status(message) { $("online-status").textContent = message; }
  function setBusy(value) {
    busy = value;
    for (const id of ["quick-match", "create-room", "room-code"]) $(id).disabled = value;
    $("join-form").querySelector("button").disabled = value;
    $("start-practice").hidden = value;
    $("cancel-online").hidden = !value;
  }
  function resetConnection() {
    stopQuickTimer();
    generation++;
    const oldLink = link;
    const oldPeer = peer;
    link = peer = null;
    match = null;
    hosting = false;
    bot = null;
    roundReward = null;
    lostConnection = false;
    ready = [false, false];
    localInput = freshInput();
    inputs = [freshInput(), freshInput()];
    localKeys.clear();
    $("invite-panel").hidden = true;
    $("battle-view").hidden = true;
    $("online-lobby").hidden = false;
    $("battle-result").hidden = true;
    $("battle-reward").hidden = true;
    $("battle-between-rounds").hidden = true;
    setBusy(false);
    if (oldLink) oldLink.close();
    if (oldPeer) oldPeer.destroy();
  }
  function close() {
    resetConnection();
    status("Conéctate cuando estés listo.");
  }
  function active(token) { return token === generation; }
  function roomError(message) {
    resetConnection();
    status(message);
  }
  function networkMessage(error) {
    if (error?.type === "peer-unavailable") return "La sala no está disponible. Comprueba el código.";
    if (error?.type === "unavailable-id") return "El código ya está ocupado. Crea otra sala.";
    return "No se pudo conectar. Comprueba tu conexión e inténtalo de nuevo.";
  }
  function send(packet) {
    if (link?.open) {
      try { link.send(packet); } catch { /* La desconexión se gestiona por sus eventos. */ }
    }
  }
  function connectionLost(message = "Tu rival se ha desconectado.") {
    if ($("battle-view").hidden) return;
    if (match && match.winner !== null) {
      lostConnection = true;
      $("battle-rematch").disabled = true;
      return;
    }
    lostConnection = true;
    $("battle-result-title").textContent = "Conexión cerrada";
    $("battle-result-text").textContent = message;
    $("battle-rematch").disabled = true;
    $("battle-result").hidden = false;
  }

  function newPeer(id, token) {
    return new Promise((resolve, reject) => {
      if (!window.Peer) {
        reject(new Error("No se cargó el servicio online."));
        return;
      }
      const instance = id ? new window.Peer(id, { debug: 0 }) : new window.Peer({ debug: 0 });
      peer = instance;
      let opened = false;
      let finished = false;
      const timeout = setTimeout(() => fail(new Error("Tiempo de conexión agotado")), 10000);
      function fail(error) {
        if (finished) return;
        finished = true;
        clearTimeout(timeout);
        instance.destroy();
        reject(error);
      }
      instance.on("open", () => {
        if (!active(token)) { fail(new Error("Cancelado")); return; }
        if (finished) return;
        opened = finished = true;
        clearTimeout(timeout);
        resolve(instance);
      });
      instance.on("error", error => {
        if (!opened) { fail(error); return; }
        if (active(token) && instance === peer && link?.open && error.type !== "peer-unavailable") {
          connectionLost("La conexión online se interrumpió.");
        }
      });
      instance.on("close", () => { if (!finished) fail(new Error("Conexión cerrada")); });
      instance.on("disconnected", () => {
        if (!active(token) || instance !== peer || instance.destroyed) return;
        if (instance.open || link?.open) return;
        if (hosting && !match && !quickTimer) roomError("Se perdió la conexión a la sala. Crea otra.");
      });
    });
  }

  function randomCode() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    return Array.from(crypto.getRandomValues(new Uint8Array(6)), n => alphabet[n % alphabet.length]).join("");
  }
  const inviteId = code => namespace + "-sala-" + code;
  function showBattle() {
    stopQuickTimer();
    $("online-lobby").hidden = true;
    $("battle-view").hidden = false;
    $("battle-result").hidden = true;
    $("battle-reward").hidden = true;
    $("battle-between-rounds").hidden = true;
    $("battle-rival-name").textContent = bot ? "Rival de práctica" : "Rival";
    $("battle-rematch").disabled = false;
    $("battle-rematch").textContent = "Revancha";
    localKeys.clear();
    localInput = freshInput();
    lastTick = lastPacket = lastReceived = performance.now();
    lostConnection = false;
    roundReward = null;
    arena.focus({ preventScroll: true });
  }
  function createPlayer(index, skin) {
    return {
      x: index === 0 ? 105 : 855, y: 440, vx: 0, vy: 0,
      face: index === 0 ? 1 : -1, stride: 0, ground: true,
      airJump: true, health: maxHealth, cooldown: 0, grace: 0, skin: validSkin(skin), jumpSeen: 0,
      attack: null, attackSequence: 0
    };
  }
  function newMatch() {
    inputs = [freshInput(), freshInput()];
    ready = [false, false];
    if (bot) bot = practiceRival();
    const duelId = Array.from(crypto.getRandomValues(new Uint8Array(12)), n => n.toString(16).padStart(2, "0")).join("");
    match = {
      duelId, players: [createPlayer(0, saved.skin), createPlayer(1, guestAppearance)], shots: [],
      remaining: secondsPerRound, round: 1, score: [0, 0], intermission: 0, roundResult: null, winner: null
    };
    showBattle();
    send({ type: "welcome", state: match });
  }
  function cleanInput(data) {
    return {
      left: data?.left === true, right: data?.right === true,
      fire: data?.fire === true, heldJump: data?.heldJump === true,
      jump: Number.isSafeInteger(data?.jump) && data.jump >= 0 ? data.jump : 0
    };
  }
  function validState(data) {
    return data && Array.isArray(data.players) && data.players.length === 2 &&
      typeof data.duelId === "string" && /^[a-f0-9]{24}$/.test(data.duelId) &&
      Array.isArray(data.shots) && data.shots.length <= 60 &&
      Number.isFinite(data.remaining) && [null, -1, 0, 1].includes(data.winner) &&
      Number.isInteger(data.round) && data.round >= 1 && data.round <= totalRounds &&
      Number.isFinite(data.intermission) && [null, -1, 0, 1].includes(data.roundResult) &&
      Array.isArray(data.score) && data.score.length === 2 && data.score.every(Number.isFinite) &&
      data.players.every(p => p && Number.isFinite(p.x) && Number.isFinite(p.y) &&
        Number.isFinite(p.health) && Number.isFinite(p.stride) &&
        (!p.attack || (Object.hasOwn(combatMoves, p.attack.id) && Number.isFinite(p.attack.age)))) &&
      data.shots.every(s => s && Number.isFinite(s.x) && Number.isFinite(s.y) && Number.isFinite(s.vx));
  }
  function updateReadiness(index) {
    ready[index] = true;
    if (bot) ready[1] = true;
    if (ready[0] && ready[1]) newMatch();
    else send({ type: "ready", ready });
  }
  function settleBattle() {
    if (!match || match.winner === null || roundReward !== null) return;
    const local = hosting ? 0 : 1;
    const change = match.winner === local ? 10 : match.winner === -1 ? 0 : -7;
    roundReward = recordBattleReward(match.duelId, change);
  }

  function acceptHostConnection(conn, token) {
    if (!active(token)) { conn.close(); return; }
    if (link) {
      conn.on("open", () => {
        conn.send({ type: "busy" });
        setTimeout(() => conn.close(), 250);
      });
      return;
    }
    link = conn;
    let handshake = false;
    const timeout = setTimeout(() => { if (!handshake && conn === link) { link = null; conn.close(); } }, 12000);
    conn.on("data", packet => {
      if (!active(token) || conn !== link || !packet || typeof packet !== "object") return;
      lastReceived = performance.now();
      if (packet.type === "hello" && !handshake && !match) {
        handshake = true;
        clearTimeout(timeout);
        guestAppearance = validSkin(packet.skin);
        newMatch();
      } else if (packet.type === "input" && handshake && match?.winner === null) {
        inputs[1] = cleanInput(packet.input);
      } else if (packet.type === "rematch" && handshake && match?.winner !== null) {
        updateReadiness(1);
      }
    });
    const lost = () => {
      clearTimeout(timeout);
      if (!active(token) || conn !== link) return;
      link = null;
      if (handshake) connectionLost();
      else status("Sala abierta. Esperando a un rival...");
    };
    conn.on("close", lost);
    conn.on("error", lost);
  }
  async function host(id, token) {
    const instance = await newPeer(id, token);
    if (!active(token)) { instance.destroy(); return; }
    hosting = true;
    instance.on("connection", conn => acceptHostConnection(conn, token));
  }
  function connectGuest(id, token) {
    return new Promise(async (resolve, reject) => {
      let instance;
      try { instance = await newPeer(undefined, token); }
      catch (error) { reject(error); return; }
      if (!active(token)) { instance.destroy(); reject(new Error("Cancelado")); return; }
      hosting = false;
      const conn = instance.connect(id, { reliable: true, serialization: "json" });
      link = conn;
      let joined = false;
      let done = false;
      const timeout = setTimeout(() => fail(new Error("El rival no respondió")), 13000);
      function fail(error) {
        if (done) return;
        done = true;
        clearTimeout(timeout);
        if (conn === link) link = null;
        conn.close();
        instance.destroy();
        reject(error);
      }
      instance.on("error", error => { if (!joined) fail(error); });
      conn.on("open", () => {
        if (active(token) && conn === link) send({ type: "hello", skin: saved.skin });
      });
      conn.on("data", packet => {
        if (!active(token) || conn !== link || !packet || typeof packet !== "object") return;
        lastReceived = performance.now();
        if (packet.type === "busy") {
          const error = new Error("Sala ocupada");
          error.type = "busy";
          fail(error);
        } else if (packet.type === "welcome" && validState(packet.state)) {
          match = packet.state;
          ready = [false, false];
          showBattle();
          settleBattle();
          if (!joined) {
            done = joined = true;
            clearTimeout(timeout);
            resolve();
          }
        } else if (joined && packet.type === "state" && validState(packet.state)) {
          match = packet.state;
          settleBattle();
        } else if (joined && packet.type === "ready" && Array.isArray(packet.ready)) {
          ready = packet.ready.map(value => value === true);
        }
      });
      const lost = () => {
        if (!active(token) || conn !== link) return;
        if (!joined) fail(new Error("La sala ha cerrado"));
        else { link = null; connectionLost(); }
      };
      conn.on("close", lost);
      conn.on("error", lost);
    });
  }

  async function createRoom() {
    if (busy) return;
    resetConnection();
    setBusy(true);
    const token = generation;
    const code = randomCode();
    status("Creando sala...");
    try {
      await host(inviteId(code), token);
      if (!active(token)) return;
      $("invite-code").textContent = code;
      $("invite-panel").hidden = false;
      status("Sala abierta. Comparte el código y espera a tu amigo.");
    } catch (error) { if (active(token)) roomError(networkMessage(error)); }
  }
  async function joinRoom(code) {
    if (busy) return;
    if (!allowedCodes.test(code)) { status("Introduce los seis caracteres del código."); return; }
    resetConnection();
    setBusy(true);
    const token = generation;
    status("Conectando con la sala " + code + "...");
    try { await connectGuest(inviteId(code), token); }
    catch (error) {
      if (active(token)) roomError(error.type === "busy" ? "La sala ya tiene dos jugadores." : networkMessage(error));
    }
  }
  function startPractice() {
    resetConnection();
    hosting = true;
    bot = practiceRival();
    const rivals = skinCatalog.filter(skin => skin.id !== saved.skin);
    guestAppearance = rivals[Math.floor(Math.random() * rivals.length)].id;
    newMatch();
    $("announcement").textContent = "Empieza el duelo de práctica contra un rival automático.";
  }
  async function quickMatch() {
    if (busy) return;
    resetConnection();
    setBusy(true);
    const token = generation;
    quickTimer = setTimeout(() => {
      if (!active(token) || match) return;
      startPractice();
    }, 10000);
    for (let slot = 1; slot <= 8 && active(token); slot++) {
      status("Buscando un rival online...");
      const id = namespace + "-rapida-" + slot;
      try {
        await host(id, token);
        if (active(token)) status("Esperando a que otro jugador busque partida rápida...");
        return;
      } catch (error) {
        if (!active(token)) return;
        if (error.type !== "unavailable-id") {
          status("Esperando rival. La partida de práctica comenzará al cumplirse los 10 segundos.");
          return;
        }
      }
      status("Intentando unirme a una partida...");
      try {
        await connectGuest(id, token);
        return;
      } catch (error) {
        if (!active(token)) return;
        if (!["busy", "peer-unavailable"].includes(error.type)) {
          if (peer && !peer.destroyed) peer.destroy();
        }
      }
    }
    if (active(token)) status("No hay salas libres. Preparando el duelo de práctica...");
  }

  function movePlayer(player, input, dt, index) {
    const direction = Number(input.right) - Number(input.left);
    if (direction) player.face = direction;
    player.vx = approach(player.vx, direction * 315, (direction ? 2300 : 2800) * dt);
    const previousX = player.x;
    player.x = clamp(player.x + player.vx * dt, 18, 942);
    for (const wall of cover) {
      if (player.y <= wall.y + .5 || player.y - 44 >= wall.bottom) continue;
      if (previousX <= wall.x - 9 && player.x > wall.x - 9) player.x = wall.x - 9;
      if (previousX >= wall.x + wall.width + 9 && player.x < wall.x + wall.width + 9) player.x = wall.x + wall.width + 9;
    }
    const previousY = player.y;
    if (player.ground && !supports.some(p => Math.abs(p.y - player.y) < .1 && player.x + 7 > p.x && player.x - 7 < p.x + p.width)) player.ground = false;
    if (input.jump > player.jumpSeen) {
      if (player.ground || player.airJump) {
        player.vy = player.ground ? -700 : -625;
        if (!player.ground) player.airJump = false;
        player.ground = false;
      }
      player.jumpSeen = input.jump;
    }
    if (!player.ground) {
      player.vy += (1770 + (!input.heldJump && player.vy < -300 ? 1700 : 0)) * dt;
      player.y += player.vy * dt;
      if (player.vy >= 0) {
        const support = supports.find(p => player.x + 7 > p.x && player.x - 7 < p.x + p.width && previousY <= p.y + .5 && player.y >= p.y);
        if (support) {
          player.y = support.y;
          player.vy = 0;
          player.ground = player.airJump = true;
        }
      }
    } else player.stride += Math.abs(player.vx) * dt * .065;
    player.grace = Math.max(0, player.grace - dt);
    player.cooldown = Math.max(0, player.cooldown - dt);
    if (player.attack) {
      player.attack.age += dt;
      if (player.attack.age >= combatMoves[player.attack.id].duration) player.attack = null;
    }
    if (player.y > 485) {
      const health = player.health - 1;
      const jumpSeen = input.jump;
      Object.assign(player, createPlayer(index, player.skin), { health, grace: .9, jumpSeen });
    }
    if (input.fire && player.cooldown === 0 && player.health > 0) {
      const move = equippedMove(player.skin, player.attackSequence++);
      player.attack = { id: move.id, face: player.face, age: 0, landed: false };
      if (!move.range) {
        match.shots.push({ x: player.x + player.face * 18, y: player.y - 23, vx: player.face * 760, owner: index, life: 1.15 });
      }
      player.cooldown = move.range ? move.cooldown : .36;
    }
  }
  function obstacleAt(x, y) {
    return cover.some(wall => x >= wall.x - 4 && x <= wall.x + wall.width + 4 &&
      y >= wall.y && y <= wall.bottom);
  }
  function activeStrike(player, target) {
    if (!player.attack || target.grace || (target.x - player.x) * player.attack.face < -4) return false;
    const contact = strikePoint(player, player.attack, target.x, target.y - 24);
    return contact && Math.abs(contact.x - target.x) < 14 && contact.y > target.y - 48 && contact.y < target.y &&
      !obstacleAt((player.x + contact.x) / 2, contact.y) && !obstacleAt(contact.x, contact.y);
  }
  function finishRound() {
    const [a, b] = match.players.map(p => p.health);
    match.roundResult = a === b ? -1 : a > b ? 0 : 1;
    if (match.roundResult !== -1) match.score[match.roundResult]++;
    if (match.round < totalRounds) {
      match.intermission = roundBreak;
      match.shots = [];
    } else {
      const [left, right] = match.score;
      match.winner = left === right ? -1 : left > right ? 0 : 1;
      settleBattle();
    }
  }
  function nextRound() {
    match.round++;
    match.roundResult = null;
    match.remaining = secondsPerRound;
    if (bot) {
      bot = practiceRival();
      inputs[1] = freshInput();
    }
    match.players = match.players.map((player, index) => ({
      ...createPlayer(index, player.skin),
      jumpSeen: inputs[index].jump
    }));
  }
  function simulate(dt) {
    if (!match || match.winner !== null || lostConnection) return;
    inputs[0] = localInput;
    if (match.intermission > 0) {
      match.intermission = Math.max(0, match.intermission - dt);
      if (!match.intermission) nextRound();
      return;
    }
    if (bot) inputs[1] = bot(dt, match, supports, cover);
    match.remaining = Math.max(0, match.remaining - dt);
    for (let i = 0; i < 2; i++) movePlayer(match.players[i], inputs[i], dt, i);
    const meleeHits = match.players.map((player, index) => activeStrike(player, match.players[1 - index]));
    for (const [index, hit] of meleeHits.entries()) {
      if (!hit) continue;
      match.players[index].attack.landed = true;
      const target = match.players[1 - index];
      target.health--;
      target.grace = .36;
    }
    match.shots = match.shots.filter(shot => {
      shot.x += shot.vx * dt;
      shot.life -= dt;
      if (shot.life <= 0 || shot.x < 12 || shot.x > 948) return false;
      if (obstacleAt(shot.x, shot.y)) return false;
      const player = match.players[1 - shot.owner];
      if (Math.abs(shot.x - player.x) < 14 && shot.y >= player.y - 48 && shot.y <= player.y) {
        if (player.grace === 0) { player.health--; player.grace = .32; }
        return false;
      }
      return true;
    });
    if (match.players.some(p => p.health <= 0) || match.remaining <= 0) {
      finishRound();
    }
  }

  function refreshInput() {
    for (const action of ["left", "right", "fire"]) localInput[action] = [...localKeys.values()].includes(action);
    localInput.heldJump = [...localKeys.values()].includes("jump");
    for (const button of battleTouch) button.classList.toggle("active", [...localKeys.values()].includes(button.dataset.battleInput));
    if (!hosting && match) send({ type: "input", input: localInput });
  }
  function pressInput(source, action) {
    if (localKeys.has(source)) return;
    localKeys.set(source, action);
    if (action === "jump") localInput.jump++;
    refreshInput();
  }
  function releaseInput(source) {
    localKeys.delete(source);
    refreshInput();
  }
  function clearBattleInput() {
    localKeys.clear();
    refreshInput();
  }
  function inBattle() { return !$("online-view").hidden && !$("battle-view").hidden; }
  window.addEventListener("keydown", event => {
    if (!inBattle() || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.code === "Escape") { event.preventDefault(); close(); return; }
    if (!match || match.winner !== null || lostConnection) return;
    const action = keyMap[event.code];
    if (!action || (event.code === "Space" && event.target instanceof HTMLButtonElement)) return;
    event.preventDefault();
    if (!event.repeat) pressInput(event.code, action);
  });
  window.addEventListener("keyup", event => { if (inBattle()) releaseInput(event.code); });
  window.addEventListener("blur", clearBattleInput);
  for (const button of battleTouch) {
    button.addEventListener("pointerdown", event => {
      if (!inBattle() || !match || match.winner !== null || lostConnection) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      pressInput(event.pointerId, button.dataset.battleInput);
    });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
      button.addEventListener(type, ev => releaseInput(ev.pointerId));
    }
  }
  window.addEventListener("pagehide", close);

  function updateBattleHud() {
    if (!match) return;
    const local = hosting ? 0 : 1;
    const player = match.players[local];
    const rival = match.players[1 - local];
    $("battle-health-you").style.width = 100 * clamp(player.health / maxHealth, 0, 1) + "%";
    $("battle-health-rival").style.width = 100 * clamp(rival.health / maxHealth, 0, 1) + "%";
    $("battle-clock").textContent = asTime(Math.ceil(match.remaining)).replace(/^0/, "");
    $("battle-round").textContent = "Ronda " + match.round + " / " + totalRounds;
    $("battle-score").textContent = match.score[local] + " — " + match.score[1 - local];
    $("battle-between-rounds").hidden = !(match.intermission > 0) || lostConnection;
    if (match.intermission > 0 && !lostConnection) {
      $("battle-round-result").textContent = match.roundResult === -1 ? "Ronda empatada" :
        match.roundResult === local ? "Ronda ganada" : "Ronda perdida";
      $("battle-next-round").textContent = "Ronda " + (match.round + 1) + " en " + Math.ceil(match.intermission) + " s";
    }
    if (match.winner === null) return;
    $("battle-result-title").textContent = match.winner === -1 ? "¡Empate!" : match.winner === local ? "¡Victoria!" : "Derrota";
    $("battle-result-text").textContent = !lostConnection && ready[local] ? "Esperando la revancha del rival." :
      ready[1 - local] ? "Tu rival quiere una revancha." : "Marcador final: " + match.score[local] + " — " + match.score[1 - local];
    const amount = Math.abs(roundReward);
    $("battle-reward").textContent = roundReward === 0 ? "Sin cambio de monedas" :
      (roundReward > 0 ? "+" : "−") + amount + (amount === 1 ? " moneda" : " monedas");
    $("battle-reward").hidden = roundReward === null;
    $("battle-reward").classList.toggle("coin-loss", roundReward < 0);
    $("battle-rematch").disabled = ready[local] || lostConnection;
    $("battle-result").hidden = false;
  }
  function drawArena(now) {
    const gradient = painter.createLinearGradient(0, 0, 0, 520);
    gradient.addColorStop(0, "#1c2f41");
    gradient.addColorStop(1, "#121522");
    painter.fillStyle = gradient;
    painter.fillRect(0, 0, 960, 520);
    if (backdrop.complete && backdrop.naturalWidth) {
      const sourceHeight = backdrop.naturalWidth * 520 / 960;
      painter.imageSmoothingEnabled = false;
      painter.drawImage(backdrop, 0, (backdrop.naturalHeight - sourceHeight) * .44, backdrop.naturalWidth, sourceHeight, 0, 0, 960, 520);
      painter.fillStyle = "#18304874";
      painter.fillRect(0, 0, 960, 520);
    } else {
      for (let y = 16, row = 0; y < 470; y += 42, row++) {
        for (let x = -44 + row % 2 * 44; x < 960; x += 88) {
          painter.fillStyle = row % 3 ? "#304354" : "#374b59";
          painter.fillRect(x, y, 85, 39);
        }
      }
      for (const x of [165, 410, 655]) {
        painter.fillStyle = "#182633";
        painter.fillRect(x, 100, 140, 180);
        painter.fillStyle = "#52738a";
        painter.fillRect(x + 10, 112, 120, 157);
        painter.fillStyle = "#273b50";
        for (const offset of [26, 64, 101]) painter.fillRect(x + offset, 112, 6, 157);
      }
    }
    drawHolidayBackground(painter, now / 1000, motion.matches);
    const lava = painter.createLinearGradient(0, 477, 0, 520);
    lava.addColorStop(0, "#f7a05f");
    lava.addColorStop(1, "#b03545");
    painter.fillStyle = lava;
    painter.fillRect(0, 478, 960, 42);
    painter.fillStyle = "#ffd083";
    painter.fillRect(0, 478, 960, 4);
    for (const block of supports) {
      const height = block.bottom ? block.bottom - block.y : 20;
      painter.fillStyle = "#2c2834";
      painter.fillRect(block.x, block.y, block.width, height);
      painter.fillStyle = "#70656b";
      for (let x = block.x + 1; x < block.x + block.width - 1; x += 22) {
        for (let y = block.y + 3; y < block.y + height - 1; y += 18) painter.fillRect(x, y, Math.min(20, block.x + block.width - x), 15);
      }
      holidayPlatform(painter, block.x, block.y, block.width);
    }
    if (!match) return;
    const local = hosting ? 0 : 1;
    for (const [i, player] of match.players.entries()) {
      if (player.grace && Math.floor(now / 70) % 2) painter.globalAlpha = .5;
      const mode = player.ground ? Math.abs(player.vx) > 25 ? "walk" : "rest" : "air";
      const facing = player.attack?.face ?? player.face;
      renderPlayerSkin(painter, validSkin(player.skin), player.x, player.y, facing, mode, player.stride, 50, player.attack);
      drawWeaponTrail(painter, player.x, player.y, facing, player.attack);
      painter.globalAlpha = 1;
      painter.font = "700 12px Trebuchet MS";
      painter.textAlign = "center";
      painter.fillStyle = i === local ? "#c8ffe2" : "#ffc1c4";
      painter.fillText(i === local ? "TÚ" : "RIVAL", player.x, player.y - 58);
    }
    for (const shot of match.shots) {
      painter.strokeStyle = shot.owner === local ? "#a4f6df" : "#ff999d";
      painter.lineWidth = 3;
      painter.beginPath();
      painter.moveTo(shot.x, shot.y);
      painter.lineTo(shot.x - shot.vx * .021, shot.y);
      painter.stroke();
      painter.fillStyle = "#fff6cf";
      painter.fillRect(shot.x - 3, shot.y - 3, 6, 6);
    }
  }
  setInterval(() => {
    if (!inBattle() || !match) return;
    const now = performance.now();
    const elapsed = Math.min(.13, (now - lastTick) / 1000);
    lastTick = now;
    if (!bot && !lostConnection && now - lastReceived > 18000) { connectionLost("Se perdió la respuesta del rival."); return; }
    if (hosting && !lostConnection) {
      const count = Math.max(1, Math.ceil(elapsed / (1 / 120)));
      for (let i = 0; i < count; i++) simulate(elapsed / count);
    }
    if (link?.open && now - lastPacket >= 45) {
      lastPacket = now;
      if (hosting) send({ type: "state", state: match });
      else send({ type: "input", input: localInput });
    }
  }, 16);
  function render(now) {
    if (inBattle()) {
      drawArena(now);
      updateBattleHud();
    }
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);

  $("create-room").addEventListener("click", createRoom);
  $("quick-match").addEventListener("click", quickMatch);
  $("start-practice").addEventListener("click", () => { if (!busy) startPractice(); });
  $("join-form").addEventListener("submit", event => {
    event.preventDefault();
    joinRoom($("room-code").value.trim().toUpperCase());
  });
  $("cancel-online").addEventListener("click", close);
  $("end-battle").addEventListener("click", close);
  $("copy-invite").addEventListener("click", async () => {
    const code = $("invite-code").textContent;
    try { await navigator.clipboard.writeText(code); status("Código copiado. Envíalo a tu amigo."); }
    catch { status("Comparte este código: " + code); }
  });
  $("battle-rematch").addEventListener("click", () => {
    if (!match || match.winner === null || lostConnection) return;
    if (hosting) updateReadiness(0);
    else { ready[1] = true; send({ type: "rematch" }); }
    updateBattleHud();
  });
  return { close };
})();
