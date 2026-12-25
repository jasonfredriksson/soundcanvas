import { describe, expect, it } from "vitest";
import { Stroke } from "../../src/Stroke.js";

describe("Stroke", () => {
  it("stores timbre, brush, and volume settings from the constructor", () => {
    const stroke = new Stroke("#ff6b9d", "rgba(255,107,157,0.6)", "sine", 5, "clean");

    expect(stroke.color).toBe("#ff6b9d");
    expect(stroke.glow).toBe("rgba(255,107,157,0.6)");
    expect(stroke.wave).toBe("sine");
    expect(stroke.thickness).toBe(5);
    expect(stroke.brushEffect).toBe("clean");
  });

  it("starts with an empty point list, full opacity, and an inactive playhead", () => {
    const stroke = new Stroke("#c084fc", "rgba(192,132,252,0.6)", "triangle", 8, "echo");

    expect(stroke.points).toEqual([]);
    expect(stroke.opacity).toBe(1);
    expect(stroke.playhead).toBe(-1);
  });

  it("assigns a non-empty unique id to each stroke", () => {
    const ids = new Set();
    for (let i = 0; i < 50; i++) {
      const stroke = new Stroke("#fff", "rgba(255,255,255,0.6)", "sine", 4, "clean");
      expect(stroke.id).toEqual(expect.any(String));
      expect(stroke.id.length).toBeGreaterThan(0);
      ids.add(stroke.id);
    }
    expect(ids.size).toBe(50);
  });

  it("appends points in draw order", () => {
    const stroke = new Stroke("#67e8f9", "rgba(103,232,249,0.6)", "square", 3, "reverb");

    stroke.addPoint(10, 20);
    stroke.addPoint(15, 25);
    stroke.addPoint(40, 8);

    expect(stroke.points).toEqual([
      { x: 10, y: 20 },
      { x: 15, y: 25 },
      { x: 40, y: 8 },
    ]);
  });

  it("keeps point arrays independent across instances", () => {
    const a = new Stroke("#fff", "glow", "sine", 2, "clean");
    const b = new Stroke("#fff", "glow", "sine", 2, "clean");

    a.addPoint(1, 2);

    expect(a.points).toHaveLength(1);
    expect(b.points).toHaveLength(0);
  });
});
