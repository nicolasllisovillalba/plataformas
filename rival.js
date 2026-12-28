"use strict";

function practiceRival() {
  const input = { left: false, right: false, fire: false, heldJump: false, jump: 0 };
  const jitter = (min, max) => min + Math.random() * (max - min);
  let time = 0;
  let nextDecision = jitter(.32, .72);
  let jumpUntil = 0;
  let nextJump = 0;
  let nextBurst = 0;
  let fireUntil = 0;
  let dodgeUntil = 0;
  let direction = 0;
  const space = jitter(120, 195);

  function think(state, platforms, walls) {
    const [target, self] = state.players;
    const dx = target.x - self.x;
    const dy = target.y - self.y;
    const heading = Math.sign(dx) || self.face;
    const distance = Math.abs(dx);
    const move = equippedMove(self.skin);
    const closeRange = move.range ? move.range * .76 : space;
    const oppositeSide = (self.x < 400 && target.x > 565) || (self.x > 565 && target.x < 400);
    const seenShot = state.shots.some(shot => {
      if (shot.owner !== 0 || !shot.vx) return false;
      const impact = (self.x - shot.x) / shot.vx;
      return impact > .07 && impact < .27 && shot.y > self.y - 47 && shot.y < self.y;
    });

    if (time >= dodgeUntil) {
      if (distance > closeRange * 1.24 || (oppositeSide && !seenShot)) direction = heading;
      else if (distance < closeRange * .53 && !move.range && Math.random() < .66) direction = -heading;
      else if (self.face !== heading) direction = heading;
      else direction = Math.random() < .71 ? 0 : heading;
    }

    if ((self.x < 52 && direction < 0) || (self.x > 907 && direction > 0)) direction = heading;
    const wallAhead = walls.some(wall => {
      const edge = direction > 0 ? wall.x : wall.x + wall.width;
      return self.y > wall.y + 3 && self.y - 48 < wall.bottom &&
        (edge - self.x) * direction > 0 && Math.abs(edge - self.x) < 70;
    });
    const ahead = self.x + direction * 57;
    const platformAhead = platforms.some(p => ahead > p.x + 2 && ahead < p.x + p.width - 2 && Math.abs(p.y - self.y) < 38);
    const jumpAcross = direction && (wallAhead || !platformAhead);
    const gapBelow = self.x > 375 && self.x < 585;
    const dodge = seenShot && Math.random() < .74;
    const attackHigh = dy < -48 && distance < (move.range ? 200 : 325) && Math.random() < .76;
    const doubleJump = !self.ground && self.airJump && self.vy > -370 && (
      (gapBelow && (self.y > 360 || oppositeSide)) || (attackHigh && self.vy > -170));
    if (dodge) {
      dodgeUntil = time + jitter(.18, .38);
      if (self.x > 68 && self.x < 892 && self.ground && !jumpAcross && Math.random() < .38) direction = -heading;
    }
    if (time >= nextJump && ((self.ground && (jumpAcross || dodge || attackHigh)) || doubleJump)) {
      input.jump++;
      jumpUntil = time + jitter(.16, .29);
      nextJump = time + jitter(.24, .38);
    }

    const canAim = Math.abs(dy) < (move.range ? 55 : 48) &&
      distance < (move.range ? move.range + 5 : 560) && (self.face === heading || direction === heading);
    if (time >= nextBurst && canAim && Math.random() < .84) {
      fireUntil = time + (move.range ? jitter(.12, .29) : jitter(.25, .71));
      nextBurst = fireUntil + jitter(.14, .45);
    }
  }

  return (dt, state, platforms, walls) => {
    time += dt;
    if (time >= nextDecision) {
      think(state, platforms, walls);
      nextDecision = time + jitter(.13, .29);
    }
    input.left = direction < 0;
    input.right = direction > 0;
    input.heldJump = time < jumpUntil;
    input.fire = time < fireUntil;
    return input;
  };
}
