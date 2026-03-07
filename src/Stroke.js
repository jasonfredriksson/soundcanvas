export class Stroke {
  constructor(color, glow, wave, thickness, brushEffect) {
    this.points = [];
    this.color = color;
    this.glow = glow;
    this.wave = wave;
    this.thickness = thickness;
    this.brushEffect = brushEffect;
    this.id = Math.random().toString(36).slice(2);
    this.opacity = 1;
    this.playhead = -1;
  }
  addPoint(x, y) {
    this.points.push({ x, y });
  }
}
