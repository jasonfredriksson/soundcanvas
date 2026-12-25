import { describe, expect, it } from "vitest";
import { midiToFreq, quantizeToScale } from "../../src/utils.js";
import { BASE_NOTE, OCTAVE_RANGE, SCALES } from "../../src/constants.js";

describe("midiToFreq", () => {
  it("maps A4 (MIDI 69) to 440 Hz", () => {
    expect(midiToFreq(69)).toBe(440);
  });

  it("doubles frequency one octave up and halves one octave down", () => {
    expect(midiToFreq(81)).toBe(880);
    expect(midiToFreq(57)).toBe(220);
  });

  it("maps middle C (MIDI 60) to the equal-tempered frequency", () => {
    expect(midiToFreq(60)).toBeCloseTo(261.625565, 5);
  });

  it("maps the canvas base note C3 (MIDI 48) below A4", () => {
    expect(midiToFreq(BASE_NOTE)).toBeCloseTo(130.812782, 5);
  });

  it("is strictly increasing across the playable MIDI range", () => {
    const top = BASE_NOTE + OCTAVE_RANGE * 12;
    for (let midi = BASE_NOTE; midi < top; midi++) {
      expect(midiToFreq(midi + 1)).toBeGreaterThan(midiToFreq(midi));
    }
  });
});

describe("quantizeToScale", () => {
  const pentatonic = SCALES.Pentatonic;
  const chromatic = SCALES.Chromatic;

  it("leaves notes that already belong to the scale unchanged", () => {
    for (const interval of pentatonic) {
      expect(quantizeToScale(60 + interval, pentatonic)).toBe(60 + interval);
    }
  });

  it("snaps out-of-scale notes to the nearest scale degree in the same octave", () => {
    // C# (1) is equally far from C (0) and D (2); the first closest interval wins.
    expect(quantizeToScale(61, pentatonic)).toBe(60);
    // F (5) is closer to E (4) than G (7).
    expect(quantizeToScale(65, pentatonic)).toBe(64);
    // B (11) is closer to A (9) than to the next octave.
    expect(quantizeToScale(71, pentatonic)).toBe(69);
  });

  it("preserves octave when snapping within C4–B4", () => {
    expect(quantizeToScale(66, pentatonic)).toBe(67); // F# -> G
    expect(Math.floor(quantizeToScale(66, pentatonic) / 12)).toBe(5);
  });

  it("quantizes every chromatic pitch class onto the selected scale", () => {
    for (const [name, intervals] of Object.entries(SCALES)) {
      for (let midi = 48; midi < 84; midi++) {
        const quantized = quantizeToScale(midi, intervals);
        const noteInOctave = quantized % 12;
        expect(intervals, `${name} should contain ${noteInOctave}`).toContain(noteInOctave);
        expect(Math.abs(quantized - midi)).toBeLessThanOrEqual(6);
      }
    }
  });

  it("is a no-op for the chromatic scale", () => {
    for (let midi = 48; midi <= 72; midi++) {
      expect(quantizeToScale(midi, chromatic)).toBe(midi);
    }
  });

  it("snaps Japanese-scale accidentals toward the nearest pentatonic-like degrees", () => {
    const japanese = SCALES.Japanese; // 0, 1, 5, 7, 8
    expect(quantizeToScale(60, japanese)).toBe(60);
    expect(quantizeToScale(62, japanese)).toBe(61); // D is closer to C# than F
    expect(quantizeToScale(64, japanese)).toBe(65); // E is closer to F than C#
  });
});
