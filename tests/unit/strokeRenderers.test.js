import { describe, expect, it } from "vitest";
import { BRUSHES } from "../../src/constants.js";
import {
  STROKE_RENDERERS,
  drawStrokeClean,
  drawStrokeEcho,
  drawStrokeGrit,
  drawStrokeReverb,
  drawStrokeWobble,
} from "../../src/strokeRenderers.js";
import { createMockCanvasContext, makeStroke } from "./helpers/canvasContext.js";

const renderers = [
  ["clean", drawStrokeClean],
  ["echo", drawStrokeEcho],
  ["reverb", drawStrokeReverb],
  ["wobble", drawStrokeWobble],
  ["grit", drawStrokeGrit],
];

describe("STROKE_RENDERERS", () => {
  it("maps every brush effect to a renderer", () => {
    expect(Object.keys(STROKE_RENDERERS).sort()).toEqual(
      BRUSHES.map((b) => b.effect).sort()
    );
    for (const brush of BRUSHES) {
      expect(STROKE_RENDERERS[brush.effect]).toBeTypeOf("function");
    }
  });
});

describe.each(renderers)("%s renderer", (_name, draw) => {
  it("does not draw when the stroke has fewer than two points", () => {
    const ctx = createMockCanvasContext();
    draw(ctx, makeStroke({ points: [{ x: 1, y: 2 }] }));
    expect(ctx.calls).toEqual([]);
  });

  it("saves and restores canvas state around a multi-point stroke", () => {
    const ctx = createMockCanvasContext();
    draw(ctx, makeStroke());
    const names = ctx.calls.map((c) => c.name);
    expect(names[0]).toBe("save");
    expect(names.at(-1)).toBe("restore");
    expect(names).toContain("stroke");
  });
});

describe("drawStrokeClean", () => {
  it("paints a glow pass and a white highlight", () => {
    const tracking = createMockCanvasContext();
    const strokeStyles = [];
    let currentStyle = "";
    Object.defineProperty(tracking, "strokeStyle", {
      get: () => currentStyle,
      set: (value) => {
        currentStyle = value;
        strokeStyles.push(value);
      },
    });
    drawStrokeClean(tracking, makeStroke());
    expect(strokeStyles).toContain("#ff6b9d");
    expect(strokeStyles).toContain("#fff");
  });
});

describe("drawStrokeEcho", () => {
  it("draws four echo passes", () => {
    const ctx = createMockCanvasContext();
    drawStrokeEcho(ctx, makeStroke());
    expect(ctx.calls.filter((c) => c.name === "stroke")).toHaveLength(4);
  });
});

describe("drawStrokeGrit", () => {
  it("scatters fillRect particles along the stroke", () => {
    const ctx = createMockCanvasContext();
    drawStrokeGrit(ctx, makeStroke());
    expect(ctx.calls.some((c) => c.name === "fillRect")).toBe(true);
    expect(ctx.calls.some((c) => c.name === "lineTo")).toBe(true);
  });
});
