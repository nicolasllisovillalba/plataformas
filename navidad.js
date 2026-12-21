"use strict";

function holidayTriangle(painter, points, color) {
  painter.fillStyle = color;
  painter.beginPath();
  painter.moveTo(...points[0]);
  for (const point of points.slice(1)) painter.lineTo(...point);
  painter.closePath();
  painter.fill();
}

function holidayStar(painter, x, y, radius) {
  const points = [];
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    const length = i % 2 ? radius * .43 : radius;
    points.push([x + Math.cos(angle) * length, y + Math.sin(angle) * length]);
  }
  holidayTriangle(painter, points, "#ffe8a2");
}

function holidayTree(painter, x, bottom, size) {
  painter.save();
  painter.translate(x, bottom);
  painter.scale(size, size);
  painter.fillStyle = "#564137";
  painter.fillRect(-6, -12, 12, 14);
  for (let level = 0; level < 3; level++) {
    const y = -29 - level * 23;
    const width = 38 - level * 10;
    holidayTriangle(painter, [[-width, y + 20], [0, y - 28], [width, y + 20]], level % 2 ? "#294d4d" : "#25413d");
    holidayTriangle(painter, [[-width, y + 20], [0, y - 28], [-width + 9, y + 15], [-3, y + 9]], "#b6d5ca");
  }
  for (const [px, py, color] of [[-12,-42,"#df676b"],[16,-20,"#ffcc7b"],[-5,-18,"#8ac7e3"],[10,-62,"#e4b575"],[-2,-72,"#d4c19b"]]) {
    painter.fillStyle = color;
    painter.fillRect(px, py, 5, 5);
  }
  holidayStar(painter, 0, -104, 8);
  painter.restore();
}

function drawHolidayBackground(painter, elapsed, reduced = false) {
  painter.save();
  const t = reduced ? 0 : elapsed;
  const palette = ["#ffda82", "#f47779", "#9ae8c9", "#8bc9ff"];
  painter.strokeStyle = "#3e5b4b";
  painter.lineWidth = 6;
  painter.beginPath();
  painter.moveTo(0, 29);
  for (let x = 0; x <= 960; x += 8) painter.lineTo(x, 29 + Math.abs(Math.sin(x * Math.PI / 180)) * 20);
  painter.stroke();
  for (let i = 0; i < 34; i++) {
    const x = 17 + i * 28;
    const y = 31 + Math.abs(Math.sin(x * Math.PI / 180)) * 20;
    painter.fillStyle = palette[i % palette.length];
    painter.globalAlpha = .76 + .24 * Math.sin(t * 2 + i * .6);
    painter.shadowBlur = 7;
    painter.shadowColor = palette[i % palette.length];
    painter.fillRect(x - 2, y + 1, 5, 7);
  }
  painter.shadowBlur = 0;
  painter.globalAlpha = .82;
  holidayTree(painter, 114, 458, 1.05);
  holidayTree(painter, 862, 458, .85);
  for (const x of [271, 478, 685]) {
    painter.strokeStyle = "#385a4b";
    painter.lineWidth = 9;
    painter.beginPath();
    painter.arc(x, 117, 18, 0, Math.PI * 2);
    painter.stroke();
    holidayTriangle(painter, [[x,99],[x-11,93],[x-10,104],[x,100],[x+10,104],[x+11,93]], "#c45359");
    painter.fillStyle = "#f5ca7a";
    for (let i = 0; i < 3; i++) painter.fillRect(x - 12 + i * 12, 128 - (i % 2) * 3, 3, 3);
  }
  for (let i = 0; i < 44; i++) {
    const x = (i * 197.43 + Math.sin(i + t * .45) * 22 + 960) % 960;
    const y = (i * 83.3 + t * (7 + i % 11)) % 460;
    painter.globalAlpha = .26 + (i % 5) * .1;
    painter.fillStyle = "#e7f6f6";
    const size = i % 4 === 0 ? 2.8 : 1.5;
    painter.fillRect(x, y, size, size);
  }
  painter.restore();
}

function holidayPlatform(painter, x, y, width) {
  painter.save();
  painter.fillStyle = "#b8d5d9";
  painter.fillRect(x + 2, y, Math.max(0, width - 4), 3);
  painter.fillStyle = "#e6f4f4";
  painter.fillRect(x + 3, y, Math.max(0, width - 6), 1.6);
  for (let offset = 12; offset < width - 4; offset += 28) {
    holidayTriangle(painter, [[x+offset,y+3],[x+offset+6,y+3],[x+offset+4,y+11]], "#afd2dd");
  }
  painter.restore();
}
