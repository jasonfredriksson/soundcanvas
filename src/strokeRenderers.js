function traceSmoothPath(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const mx = (prev.x + curr.x) / 2;
    const my = (prev.y + curr.y) / 2;
    ctx.quadraticCurveTo(prev.x, prev.y, mx, my);
  }
}

export function drawStrokeClean(ctx, stroke) {
  if (stroke.points.length < 2) return;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.shadowColor = stroke.glow;
  ctx.shadowBlur = 10 + stroke.thickness * 2;
  ctx.strokeStyle = stroke.color;
  ctx.lineWidth = stroke.thickness;
  ctx.globalAlpha = stroke.opacity * 0.7;
  traceSmoothPath(ctx, stroke.points);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.globalAlpha = stroke.opacity;
  ctx.lineWidth = Math.max(1, stroke.thickness * 0.4);
  ctx.strokeStyle = "#fff";
  traceSmoothPath(ctx, stroke.points);
  ctx.stroke();
  ctx.restore();
}

export function drawStrokeEcho(ctx, stroke) {
  if (stroke.points.length < 2) return;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let e = 3; e >= 0; e--) {
    const offset = e * 6;
    const alpha = stroke.opacity * (0.15 + (1 - e / 3) * 0.55);
    ctx.globalAlpha = alpha;
    ctx.shadowColor = stroke.glow;
    ctx.shadowBlur = e === 0 ? 12 : 4;
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.thickness * (e === 0 ? 1 : 0.6);
    ctx.setLineDash(e === 0 ? [] : [stroke.thickness * 2, stroke.thickness]);
    ctx.beginPath();
    ctx.moveTo(stroke.points[0].x - offset, stroke.points[0].y);
    for (let i = 1; i < stroke.points.length; i++) {
      const prev = stroke.points[i - 1];
      const curr = stroke.points[i];
      const mx = (prev.x + curr.x) / 2 - offset;
      const my = (prev.y + curr.y) / 2;
      ctx.quadraticCurveTo(prev.x - offset, prev.y, mx, my);
    }
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

export function drawStrokeReverb(ctx, stroke) {
  if (stroke.points.length < 2) return;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let pass = 3; pass >= 0; pass--) {
    const spread = pass * (stroke.thickness * 0.8);
    ctx.globalAlpha = stroke.opacity * (pass === 0 ? 0.8 : 0.08);
    ctx.shadowColor = stroke.glow;
    ctx.shadowBlur = pass === 0 ? 10 : 30 + pass * 8;
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.thickness + spread;
    traceSmoothPath(ctx, stroke.points);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
  ctx.globalAlpha = stroke.opacity * 0.9;
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = Math.max(1, stroke.thickness * 0.3);
  traceSmoothPath(ctx, stroke.points);
  ctx.stroke();
  ctx.restore();
}

export function drawStrokeWobble(ctx, stroke) {
  if (stroke.points.length < 2) return;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.shadowColor = stroke.glow;
  ctx.shadowBlur = 12;
  ctx.strokeStyle = stroke.color;
  ctx.lineWidth = stroke.thickness;
  ctx.globalAlpha = stroke.opacity * 0.7;
  const time = Date.now() * 0.003;
  ctx.beginPath();
  ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
  for (let i = 1; i < stroke.points.length; i++) {
    const prev = stroke.points[i - 1];
    const curr = stroke.points[i];
    const dx = curr.x - prev.x;
    const dy = curr.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const wobble = Math.sin(i * 0.4 + time) * stroke.thickness * 0.8;
    const tx = curr.x + nx * wobble;
    const ty = curr.y + ny * wobble;
    const mx = (prev.x + tx) / 2;
    const my = (prev.y + ty) / 2;
    ctx.quadraticCurveTo(prev.x, prev.y, mx, my);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.globalAlpha = stroke.opacity * 0.5;
  ctx.lineWidth = Math.max(1, stroke.thickness * 0.3);
  ctx.strokeStyle = "#fff";
  ctx.beginPath();
  ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
  for (let i = 1; i < stroke.points.length; i++) {
    const prev = stroke.points[i - 1];
    const curr = stroke.points[i];
    const dx = curr.x - prev.x;
    const dy = curr.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const wobble = Math.sin(i * 0.4 + time) * stroke.thickness * 0.8;
    ctx.lineTo(curr.x + nx * wobble, curr.y + ny * wobble);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawStrokeGrit(ctx, stroke) {
  if (stroke.points.length < 2) return;
  ctx.save();
  ctx.lineCap = "butt";
  ctx.lineJoin = "bevel";
  ctx.shadowColor = stroke.glow;
  ctx.shadowBlur = 6;
  ctx.globalAlpha = stroke.opacity * 0.8;
  ctx.strokeStyle = stroke.color;
  ctx.lineWidth = stroke.thickness;
  ctx.beginPath();
  ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
  for (let i = 1; i < stroke.points.length; i++) {
    const curr = stroke.points[i];
    ctx.lineTo(Math.round(curr.x / 3) * 3, Math.round(curr.y / 3) * 3);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
  for (let i = 0; i < stroke.points.length; i += 2) {
    const pt = stroke.points[i];
    const scatter = stroke.thickness * 1.5;
    for (let j = 0; j < 2; j++) {
      ctx.fillStyle = stroke.color;
      ctx.globalAlpha = stroke.opacity * (0.2 + Math.random() * 0.3);
      ctx.fillRect(
        pt.x + (Math.random() - 0.5) * scatter,
        pt.y + (Math.random() - 0.5) * scatter,
        1 + Math.random() * 2,
        1 + Math.random() * 2
      );
    }
  }
  ctx.restore();
}

export const STROKE_RENDERERS = {
  clean: drawStrokeClean,
  echo: drawStrokeEcho,
  reverb: drawStrokeReverb,
  wobble: drawStrokeWobble,
  grit: drawStrokeGrit,
};
