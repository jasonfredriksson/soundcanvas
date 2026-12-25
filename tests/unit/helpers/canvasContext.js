export function createMockCanvasContext() {
  const calls = [];
  const record = (name) => (...args) => {
    calls.push({ name, args });
  };

  const ctx = {
    calls,
    save: record("save"),
    restore: record("restore"),
    beginPath: record("beginPath"),
    moveTo: record("moveTo"),
    lineTo: record("lineTo"),
    quadraticCurveTo: record("quadraticCurveTo"),
    stroke: record("stroke"),
    fillRect: record("fillRect"),
    setLineDash: record("setLineDash"),
    lineCap: "butt",
    lineJoin: "miter",
    shadowColor: "",
    shadowBlur: 0,
    strokeStyle: "",
    fillStyle: "",
    lineWidth: 1,
    globalAlpha: 1,
  };

  return ctx;
}

export function makeStroke(overrides = {}) {
  return {
    points: [
      { x: 10, y: 20 },
      { x: 30, y: 40 },
      { x: 50, y: 25 },
    ],
    color: "#ff6b9d",
    glow: "rgba(255,107,157,0.6)",
    thickness: 5,
    opacity: 1,
    ...overrides,
  };
}
