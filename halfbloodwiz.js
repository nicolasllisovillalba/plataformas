"use strict";

function wizShape(painter, points, fill) {
  painter.beginPath();
  painter.moveTo(...points[0]);
  for (const point of points.slice(1)) painter.lineTo(...point);
  painter.closePath();
  painter.fillStyle = fill;
  painter.fill();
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
