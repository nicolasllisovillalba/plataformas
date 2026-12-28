"use strict";

function wizShape(painter, points, fill, edge) {
  painter.beginPath();
  painter.moveTo(...points[0]);
  for (const point of points.slice(1)) painter.lineTo(...point);
  painter.closePath();
  painter.fillStyle = fill;
  painter.fill();
  if (edge) {
    painter.lineWidth = 1.15;
    painter.lineJoin = "round";
    painter.strokeStyle = edge;
    painter.stroke();
  }
}

function wizLine(painter, points, color, width = 1) {
  painter.beginPath();
  painter.moveTo(...points[0]);
  for (const point of points.slice(1)) painter.lineTo(...point);
  painter.lineWidth = width;
  painter.lineCap = "round";
  painter.lineJoin = "round";
  painter.strokeStyle = color;
  painter.stroke();
}

const swordGuard = [8, -24, -1.05];
const swordStances = {
  cut: { ready: [1, -32, -2.02], strike: [22, -24, .33], finish: [25, -20, .43] },
  backhand: { ready: [4, -37, .96], strike: [22, -26, -.56], finish: [14, -32, -1.16] },
  thrust: { ready: [-4, -25, -.15], strike: [34, -26, -.05], finish: [29, -26, -.14] }
};

function swordPose(attack, style) {
  const stance = swordStances[style];
  if (!stance) return swordGuard;
  const { age } = attack;
  const { windup, duration } = combatMoves[attack.id];
  const strikeEnd = windup + .068;
  const followThrough = strikeEnd + .034;
  const blend = (from, to, elapsed) => {
    const t = Math.min(1, Math.max(0, elapsed));
    const eased = t * t * (3 - 2 * t);
    return from.map((value, i) => value + (to[i] - value) * eased);
  };
  if (age < windup) return blend(swordGuard, stance.ready, age / windup);
  if (age < strikeEnd) return blend(stance.ready, stance.strike, (age - windup) / .068);
  if (age < followThrough) return blend(stance.strike, stance.finish, (age - strikeEnd) / .034);
  return blend(stance.finish, swordGuard, (age - followThrough) / (duration - followThrough));
}

function wizBoot(painter, hipX, footX, lift, front) {
  const kneeX = hipX * .34 + footX * .66 + (front ? 2 : -1);
  const footY = -4 - lift;
  const outline = "#101521";
  wizLine(painter, [[hipX, -17], [kneeX, -10 - lift * .6], [footX, footY]], outline, front ? 9.5 : 8);
  wizLine(painter, [[hipX, -17], [kneeX, -10 - lift * .6], [footX, footY]], front ? "#363c4d" : "#222738", front ? 7 : 6);
  wizLine(painter, [[hipX + 2, -15], [kneeX + 2, -10 - lift * .6], [footX + 2, footY - 1]], front ? "#555e75" : "#3e455d", 1.1);
  wizShape(painter, [[footX - 4.3, footY - 1.5], [footX + 2, footY - 1.5], [footX + 5.3, footY + 1.1],
    [footX + 5.5, footY + 4], [footX - 5, footY + 4]], front ? "#262f46" : "#192133", outline);
  wizLine(painter, [[footX - 4, footY + 3.2], [footX + 4.4, footY + 3.2]], front ? "#a3b4ca" : "#728299", 1.1);
}

function wizBlade(painter, handX, handY, angle, charged) {
  painter.save();
  painter.translate(handX, handY);
  painter.rotate(angle);
  const steel = painter.createLinearGradient(0, -4, 0, 4);
  steel.addColorStop(0, "#f7fbff");
  steel.addColorStop(.43, "#a9c7e4");
  steel.addColorStop(.47, "#c2e8ff");
  steel.addColorStop(1, "#61799d");
  if (charged) {
    painter.shadowBlur = 7;
    painter.shadowColor = "#8cd9ff";
  }
  wizShape(painter, [[5,-3.6],[29,-3.1],[39,-1],[41,0],[32,3.8],[5,4]], steel, "#24324e");
  painter.shadowBlur = 0;
  wizLine(painter, [[8,-2.4],[29,-2.1],[38,-.55]], "#f4feff", .95);
  wizLine(painter, [[10,.4],[33,.34]], "#567f9f", .9);
  wizLine(painter, [[10,.5],[17,.45]], "#83f1ff", 1);
  wizShape(painter, [[2,-7],[6,-5],[6,5],[2,7],[1,4],[1,-4]], "#dbb668", "#65492d");
  wizLine(painter, [[-7,0],[2,0]], "#60404a", 3);
  wizLine(painter, [[-5,-.4],[-3,1],[-1,-.4],[1,.85]], "#ddac79", .8);
  wizShape(painter, [[-8,-2.3],[-5,0],[-8,2.25],[-10,0]], "#efd083", "#684e33");
  painter.restore();
}

function wizMask(painter, texture) {
  wizShape(painter, [[-14,-36],[-14,-43],[-10,-48],[-4,-51],[6,-50],[12,-46],[15,-41],
    [13,-34],[8,-30],[-7,-31]], "#122345", "#0a1328");
  wizShape(painter, [[-12,-36],[-12,-43],[-8,-47],[-3,-49],[5,-48],[10,-46],[13,-41],
    [11,-37],[7,-35],[-5,-33]], "#315dbe");
  wizShape(painter, [[-10,-38],[-7,-45],[-1,-47],[7,-45],[10,-42],[10,-36],[6,-31],[-5,-34]], "#102449");
  wizLine(painter, [[-11,-40],[-8,-46],[-3,-48],[5,-47],[9,-45]], "#85b8f5", 1.05);
  const mask = [[-3,-43],[2,-45],[9,-43],[12,-40],[11,-35],[7,-32],[2,-32],[-2,-36]];
  wizShape(painter, mask, "#e1e9ee", "#222e49");
  // Mantiene la máscara de la imagen original como detalle de la capucha.
  if (texture) {
    painter.save();
    painter.clip();
    painter.imageSmoothingEnabled = true;
    painter.drawImage(texture, 184, 0, 124, 109, -3, -43, 15, 13);
    painter.restore();
  }
  wizShape(painter, [[2,-43],[8,-43],[11,-40],[10,-38],[9,-40],[3,-41]], "#eff6fc");
  wizLine(painter, [[3,-40.3],[5,-40.1],[5.8,-39.8]], "#303747", .9);
  wizLine(painter, [[8,-39.8],[10,-39.4]], "#303747", .85);
  wizLine(painter, [[7,-37],[8.2,-36.8],[7.3,-36.5]], "#8b9ab2", .86);
  wizLine(painter, [[5.6,-34.7],[8.2,-34.5]], "#899bb1", .75);
}

function drawHalfbloodwiz(painter, texture, x, y, facing, mode, stride, height, attack) {
  const walking = mode === "walk" || mode === "run";
  const air = mode === "air";
  const step = walking ? Math.sin(stride) : 0;
  const move = attack && combatMoves[attack.id];
  const style = move?.swordStyle;
  const [poseX, poseY, poseAngle] = swordPose(attack, style);
  const handX = style ? poseX : poseX + step * 1.4;
  const handY = style ? poseY : poseY - (air ? 3 : Math.abs(step));
  const angle = style ? poseAngle : poseAngle + step * .09 + (air ? .14 : 0);
  const loaded = style && attack.age >= move.windup && attack.age < move.windup + .10;
  const lean = style ? Math.min(1, Math.max(0, (handX - 10) / 19)) : 0;
  const scale = height / 50;
  painter.save();
  painter.translate(x, y - Math.abs(step) * (mode === "run" ? 2.6 : 1.3) * scale);
  painter.scale(facing * scale, scale);
  wizBoot(painter, -5, air ? -9 : -7 - step * 6, air ? 4 : Math.max(0, -step * 3), false);
  wizBoot(painter, 3, (air ? 8 : 7 + step * 6) + lean * 5, air ? 3 : Math.max(0, step * 3), true);
  painter.translate(lean * (style === "thrust" ? 3 : 1.6), 0);

  const jacket = painter.createLinearGradient(-11, -34, 11, -15);
  jacket.addColorStop(0, "#6398ee");
  jacket.addColorStop(.39, "#3d66c7");
  jacket.addColorStop(1, "#1c3581");
  wizShape(painter, [[-11,-34],[-3,-36],[9,-34],[13,-28],[11,-22],[10,-15],[-9,-14],[-13,-22],[-14,-29]], jacket, "#111b37");
  wizShape(painter, [[-10,-19],[-5,-21],[5,-21],[9,-18],[8,-16],[-8,-16]], "#284991");
  wizLine(painter, [[-10,-16],[9,-16]], "#87ace3", .9);
  wizLine(painter, [[-4,-31],[-3.4,-24]], "#bad5f7", 1.05);
  wizLine(painter, [[1,-31],[.6,-24]], "#e0f0ff", 1.05);
  wizLine(painter, [[-9,-30],[-11,-26],[-8,-23]], "#91bcfa", 1.05);
  wizMask(painter, texture);

  const elbowX = 7 + (handX - 10) * .52;
  const elbowY = Math.max(-28, handY + 5);
  wizLine(painter, [[-7,-28],[-2,-23],[handX - 3, handY + 2]], "#142345", 6.2);
  wizLine(painter, [[-7,-28],[-2,-23],[handX - 3, handY + 2]], "#3757a6", 4.1);
  wizLine(painter, [[8,-29],[elbowX,elbowY],[handX,handY]], "#122345", 7);
  wizLine(painter, [[8,-29],[elbowX,elbowY],[handX,handY]], "#4c77d8", 5);
  wizLine(painter, [[9,-30],[elbowX + 1,elbowY - 1]], "#83aafa", 1.3);
  wizBlade(painter, handX, handY, angle, loaded && height <= 75);
  wizShape(painter, [[handX-3,handY-2],[handX+1,handY-2.8],[handX+3,handY-.5],
    [handX+1.5,handY+2.6],[handX-2.2,handY+2.3]], "#d5ab93", "#513c4b");
  painter.restore();
}

// La estela señala el momento y el alcance del golpe en la arena.
function drawHalfbloodwizTrail(painter, move, age) {
  const progress = (age - move.windup) / .185;
  if (progress < 0 || progress > 1) return;
  painter.globalAlpha *= Math.sin(progress * Math.PI) ** .65;
  if (move.swordStyle === "thrust") {
    const end = 47 + move.range * .55 * Math.min(progress * 2.5, 1);
    wizShape(painter, [[18,-32],[end,-27],[19,-23],[31,-27]], "#86d9ffd4");
    wizLine(painter, [[21,-27],[end,-27]], "#efffff", 1.7);
    wizLine(painter, [[29,-20],[end - 15,-23]], "#8bd5ff9c", 1);
  } else {
    const low = move.swordStyle === "backhand";
    const radius = move.range * .69;
    const open = low ? -.73 + progress * .66 : -1.01 + progress * .86;
    const close = low ? .69 - progress * .52 : .81 - progress * .24;
    painter.beginPath();
    painter.ellipse(17, -29, radius, low ? 24 : 34, low ? -.16 : .11, open, Math.max(open + .08, close));
    painter.lineWidth = 6 + (1 - progress) * 2;
    painter.strokeStyle = "#6ed0ff8c";
    painter.stroke();
    painter.lineWidth = 2.2;
    painter.strokeStyle = "#e7faff";
    painter.stroke();
    for (let i = 0; i < 4; i++) {
      const sparkX = 35 + i * 12 + progress * 18;
      const sparkY = -34 + i % 2 * 11 + (low ? -1 : 1) * progress * i * 2;
      wizLine(painter, [[sparkX, sparkY], [sparkX + 4, sparkY - 2]], i % 2 ? "#c5eaff" : "#ffc98f", 1.15);
    }
  }
}
