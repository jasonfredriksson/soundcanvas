import { describe, expect, it } from "vitest";
import {
  BASE_NOTE,
  BRUSHES,
  OCTAVE_RANGE,
  SCALES,
  TIMBRES,
} from "../../src/constants.js";

describe("TIMBRES", () => {
  it("defines five unique named waveforms with colors and glow", () => {
    expect(TIMBRES).toHaveLength(5);
    const names = TIMBRES.map((t) => t.name);
    const waves = TIMBRES.map((t) => t.wave);
    expect(new Set(names).size).toBe(5);
    expect(new Set(waves).size).toBe(5);
    expect(names).toEqual(["Sine", "Triangle", "Square", "Saw", "FM Bell"]);
    expect(waves).toEqual(["sine", "triangle", "square", "sawtooth", "fmbell"]);
  });

  it("gives every timbre a hex color and rgba glow", () => {
    for (const timbre of TIMBRES) {
      expect(timbre.color).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(timbre.glow).toMatch(/^rgba\(/);
    }
  });
});

describe("BRUSHES", () => {
  it("defines five unique effect brushes", () => {
    expect(BRUSHES).toHaveLength(5);
    expect(BRUSHES.map((b) => b.effect)).toEqual([
      "clean",
      "echo",
      "reverb",
      "wobble",
      "grit",
    ]);
    expect(new Set(BRUSHES.map((b) => b.name)).size).toBe(5);
  });

  it("includes a label, icon, and description for every brush", () => {
    for (const brush of BRUSHES) {
      expect(brush.name.length).toBeGreaterThan(0);
      expect(brush.icon.length).toBeGreaterThan(0);
      expect(brush.desc.length).toBeGreaterThan(0);
    }
  });
});

describe("SCALES", () => {
  it("exposes sixteen named scales", () => {
    expect(Object.keys(SCALES)).toHaveLength(16);
  });

  it("starts every scale on the tonic and keeps intervals in 0–11", () => {
    for (const [name, intervals] of Object.entries(SCALES)) {
      expect(intervals[0], `${name} should start at 0`).toBe(0);
      expect(intervals.length).toBeGreaterThan(0);
      for (const interval of intervals) {
        expect(interval).toBeGreaterThanOrEqual(0);
        expect(interval).toBeLessThanOrEqual(11);
      }
      const sorted = [...intervals].sort((a, b) => a - b);
      expect(intervals).toEqual(sorted);
      expect(new Set(intervals).size).toBe(intervals.length);
    }
  });

  it("includes the default pentatonic and full chromatic collections", () => {
    expect(SCALES.Pentatonic).toEqual([0, 2, 4, 7, 9]);
    expect(SCALES.Chromatic).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(SCALES.Major).toEqual([0, 2, 4, 5, 7, 9, 11]);
  });
});

describe("pitch range", () => {
  it("starts at C3 and spans three octaves", () => {
    expect(BASE_NOTE).toBe(48);
    expect(OCTAVE_RANGE).toBe(3);
  });
});
