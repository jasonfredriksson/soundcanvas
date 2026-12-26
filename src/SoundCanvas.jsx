import { useState, useRef, useEffect, useCallback } from "react";
import * as Tone from "tone";
import { TIMBRES, BRUSHES, SCALES, BASE_NOTE, OCTAVE_RANGE } from "./constants.js";
import { midiToFreq, quantizeToScale } from "./utils.js";
import { Stroke } from "./Stroke.js";
import { STROKE_RENDERERS, drawStrokeClean } from "./strokeRenderers.js";
import { initializeAudio } from "./audioManager.js";
import "./SoundCanvas.css";

// ==========================================================
export default function SoundCanvas() {
  const canvasRef = useRef(null);
  const strokesRef = useRef([]);
  const currentStrokeRef = useRef(null);
  const isDrawingRef = useRef(false);
  const animFrameRef = useRef(null);
  const isPlayingRef = useRef(false);
  const playStartRef = useRef(0);
  const toneStartedRef = useRef(false);
  const synthsRef = useRef({});
  const effectChainsRef = useRef({});

  const [selectedTimbre, setSelectedTimbre] = useState(0);
  const [selectedBrush, setSelectedBrush] = useState(0);
  const [thickness, setThickness] = useState(5);
  const [scale, setScale] = useState("Pentatonic");
  const [isPlaying, setIsPlaying] = useState(false);
  const [strokeCount, setStrokeCount] = useState(0);
  const [tempo, setTempo] = useState(4);
  const [showHelp, setShowHelp] = useState(true);
  const [eraserActive, setEraserActive] = useState(false);
  const [eraserRadius, setEraserRadius] = useState(20);
  const eraserPosRef = useRef(null);

  const initAudio = useCallback(async () => {
    if (toneStartedRef.current) return;
    toneStartedRef.current = true;
    const { synths, effectChains } = await initializeAudio();
    synthsRef.current = synths;
    effectChainsRef.current = effectChains;
  }, []);

  // ---- Note playing ----
  const yToMidi = useCallback(
    (y, h) => {
      const ratio = 1 - y / h;
      return quantizeToScale(BASE_NOTE + Math.floor(ratio * OCTAVE_RANGE * 12), SCALES[scale]);
    },
    [scale]
  );

  const playNote = useCallback(
    (point, canvasHeight, wave, brushEffect, strokeThickness) => {
      const synth = synthsRef.current?.[wave]?.[brushEffect];
      if (!synth) return;
      const freq = midiToFreq(yToMidi(point.y, canvasHeight));
      const velocity = Math.min(1, Math.max(0.05, strokeThickness / 12));
      try { synth.triggerAttackRelease(freq, "16n", undefined, velocity); } catch (e) {}
    },
    [yToMidi]
  );

  // ---- Render ----
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = "#08080d";
    ctx.fillRect(0, 0, w, h);

    // Pitch grid
    const scaleIntervals = SCALES[scale];
    const totalSemitones = OCTAVE_RANGE * 12;
    for (let oct = 0; oct < OCTAVE_RANGE; oct++) {
      for (const interval of scaleIntervals) {
        const semi = oct * 12 + interval;
        const y = h - (semi / totalSemitones) * h;
        ctx.strokeStyle = `rgba(255,255,255,${interval === 0 ? 0.07 : 0.02})`;
        ctx.lineWidth = interval === 0 ? 1 : 0.5;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
    }
    for (let oct = 0; oct < OCTAVE_RANGE; oct++) {
      const y = h - ((oct * 12) / totalSemitones) * h;
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.font = "11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      ctx.fillText(`C${3 + oct}`, 8, y - 4);
    }

    // Playhead
    if (isPlayingRef.current) {
      const progress = ((Tone.now() - playStartRef.current) % tempo) / tempo;
      const px = progress * w;
      const grad = ctx.createLinearGradient(px - 1, 0, px + 1, h);
      grad.addColorStop(0, "rgba(255,255,255,0)");
      grad.addColorStop(0.3, "rgba(255,255,255,0.4)");
      grad.addColorStop(0.5, "rgba(255,255,255,0.7)");
      grad.addColorStop(0.7, "rgba(255,255,255,0.4)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.strokeStyle = grad; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, h); ctx.stroke();

      for (const stroke of strokesRef.current) {
        for (let i = 0; i < stroke.points.length; i++) {
          const ptProg = stroke.points[i].x / w;
          if (Math.abs(ptProg - progress) < 0.008 && stroke.playhead !== i) {
            stroke.playhead = i;
            playNote(stroke.points[i], h, stroke.wave, stroke.brushEffect, stroke.thickness);
          }
        }
      }
    }

    // Strokes
    for (const stroke of strokesRef.current) {
      (STROKE_RENDERERS[stroke.brushEffect] || drawStrokeClean)(ctx, stroke);
    }
    if (currentStrokeRef.current?.points.length > 1) {
      const s = currentStrokeRef.current;
      (STROKE_RENDERERS[s.brushEffect] || drawStrokeClean)(ctx, s);
    }

    // Eraser cursor
    if (eraserPosRef.current) {
      const ep = eraserPosRef.current;
      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(ep.x, ep.y, eraserRadius, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(255,100,100,0.6)"; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ep.x - 5, ep.y - 5); ctx.lineTo(ep.x + 5, ep.y + 5);
      ctx.moveTo(ep.x + 5, ep.y - 5); ctx.lineTo(ep.x - 5, ep.y + 5);
      ctx.stroke(); ctx.restore();
    }

    animFrameRef.current = requestAnimationFrame(render);
  }, [scale, tempo, playNote, eraserRadius]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      const nextW = Math.max(1, Math.round(rect.width));
      const nextH = Math.max(1, Math.round(rect.height));
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas.parentElement);
    window.addEventListener("resize", resize);
    animFrameRef.current = requestAnimationFrame(render);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [render]);

  // ---- Input ----
  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: ((cx - rect.left) / rect.width) * canvas.width, y: ((cy - rect.top) / rect.height) * canvas.height };
  };

  const eraseAt = (pos) => {
    const before = strokesRef.current.length;
    strokesRef.current = strokesRef.current.filter(
      (s) => !s.points.some((pt) => Math.hypot(pt.x - pos.x, pt.y - pos.y) < eraserRadius)
    );
    if (strokesRef.current.length !== before) setStrokeCount(strokesRef.current.length);
  };

  const handleDown = async (e) => {
    e.preventDefault(); await initAudio(); setShowHelp(false);
    isDrawingRef.current = true;
    const pos = getPos(e);
    if (eraserActive) { eraserPosRef.current = pos; eraseAt(pos); return; }
    const t = TIMBRES[selectedTimbre];
    const b = BRUSHES[selectedBrush];
    const stroke = new Stroke(t.color, t.glow, t.wave, thickness, b.effect);
    stroke.addPoint(pos.x, pos.y);
    currentStrokeRef.current = stroke;
    playNote(pos, canvasRef.current.height, t.wave, b.effect, thickness);
  };

  const handleMove = (e) => {
    e.preventDefault();
    const pos = getPos(e);
    if (eraserActive) { eraserPosRef.current = pos; if (isDrawingRef.current) eraseAt(pos); return; }
    eraserPosRef.current = null;
    if (!isDrawingRef.current || !currentStrokeRef.current) return;
    const last = currentStrokeRef.current.points[currentStrokeRef.current.points.length - 1];
    const dist = Math.hypot(pos.x - last.x, pos.y - last.y);
    if (dist > 3) {
      currentStrokeRef.current.addPoint(pos.x, pos.y);
      if (dist > 8) {
        const t = TIMBRES[selectedTimbre]; const b = BRUSHES[selectedBrush];
        playNote(pos, canvasRef.current.height, t.wave, b.effect, thickness);
      }
    }
  };

  const handleUp = () => {
    if (eraserActive) { isDrawingRef.current = false; return; }
    if (currentStrokeRef.current?.points.length > 1) {
      strokesRef.current.push(currentStrokeRef.current);
      setStrokeCount(strokesRef.current.length);
    }
    currentStrokeRef.current = null; isDrawingRef.current = false;
  };

  const handleLeave = () => { eraserPosRef.current = null; handleUp(); };

  const togglePlay = async () => {
    await initAudio();
    if (isPlayingRef.current) {
      isPlayingRef.current = false; setIsPlaying(false);
    } else {
      isPlayingRef.current = true; playStartRef.current = Tone.now(); setIsPlaying(true);
    }
    for (const s of strokesRef.current) s.playhead = -1;
  };

  const clearCanvas = () => {
    strokesRef.current = []; currentStrokeRef.current = null;
    isPlayingRef.current = false; setIsPlaying(false); setStrokeCount(0);
  };

  const undoLast = () => { strokesRef.current.pop(); setStrokeCount(strokesRef.current.length); };

  const timbreActive = (i) => selectedTimbre === i && !eraserActive;

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <div className="brand-title">SOUND CANVAS</div>
          <div className="brand-tagline">DRAW · LISTEN · CREATE</div>
        </div>
        <div className="header-actions">
          <button type="button" className="pill" onClick={undoLast} disabled={strokeCount === 0}>UNDO</button>
          <button type="button" className="pill" onClick={clearCanvas}>CLEAR</button>
        </div>
      </header>

      <div className="canvas-stage">
        <canvas
          ref={canvasRef}
          onMouseDown={handleDown}
          onMouseMove={handleMove}
          onMouseUp={handleUp}
          onMouseLeave={handleLeave}
          onTouchStart={handleDown}
          onTouchMove={handleMove}
          onTouchEnd={handleUp}
          style={{ cursor: eraserActive ? "none" : "crosshair" }}
          aria-label="Sound canvas. Draw to create musical strokes."
        />

        {showHelp && strokeCount === 0 && (
          <div className="help-overlay">
            <div className="help-title">Paint Your Song</div>
            <p className="help-copy">
              Draw on the canvas to create music
              <br />
              ↑ Higher = higher pitch · ← Time → · Thicker = louder
              <br />
              Pick a timbre (color) and brush (effect) to shape your sound
              <br />
              <br />
              Press <strong>▶ PLAY</strong> to hear your drawing loop
            </p>
          </div>
        )}
      </div>

      <div className="toolbar">
        <div className="toolbar-group toolbar-transport">
          <button
            type="button"
            className={`play-btn${isPlaying ? " is-playing" : ""}`}
            onClick={togglePlay}
            aria-pressed={isPlaying}
            title={isPlaying ? "Stop" : "Play"}
          >
            {isPlaying ? "◼" : "▶"}
          </button>

          <div className="toolbar-divider" aria-hidden="true" />

          <div className="toolbar-group toolbar-timbres">
            {TIMBRES.map((t, i) => (
              <button
                key={t.name}
                type="button"
                className={`swatch${timbreActive(i) ? " is-active" : ""}`}
                onClick={() => { setSelectedTimbre(i); setEraserActive(false); eraserPosRef.current = null; }}
                title={t.name}
                aria-label={t.name}
                aria-pressed={timbreActive(i)}
                style={{
                  borderColor: timbreActive(i) ? t.color : undefined,
                  background: timbreActive(i)
                    ? `radial-gradient(circle, ${t.color}, ${t.color}88)`
                    : `radial-gradient(circle, ${t.color}55, transparent)`,
                  ["--swatch-glow"]: t.glow,
                }}
              />
            ))}
            <button
              type="button"
              className={`eraser-btn${eraserActive ? " is-active" : ""}`}
              onClick={() => { setEraserActive(!eraserActive); if (eraserActive) eraserPosRef.current = null; }}
              title="Eraser"
              aria-label="Eraser"
              aria-pressed={eraserActive}
            >
              ✕
            </button>
            <div className={`timbre-name${eraserActive ? " is-eraser" : ""}`}>
              {eraserActive ? "ERASER" : TIMBRES[selectedTimbre].name.toUpperCase()}
            </div>
          </div>
        </div>

        <div className="toolbar-divider" aria-hidden="true" />

        <div className="toolbar-group toolbar-fx">
          <div className="control-label">FX</div>
          {BRUSHES.map((b, i) => (
            <button
              key={b.name}
              type="button"
              className={`pill brush-btn${selectedBrush === i && !eraserActive ? " is-active" : ""}`}
              onClick={() => setSelectedBrush(i)}
              title={`${b.name}: ${b.desc}`}
              aria-pressed={selectedBrush === i && !eraserActive}
            >
              <span className="brush-icon">{b.icon}</span>{b.name}
            </button>
          ))}
        </div>

        <div className="toolbar-divider" aria-hidden="true" />

        <div className="toolbar-settings">
          <div className="toolbar-group">
            <div className={`control-label${eraserActive ? " is-eraser" : ""}`}>{eraserActive ? "RAD" : "VOL"}</div>
            <input
              className="slider"
              type="range"
              min={eraserActive ? "10" : "1"}
              max={eraserActive ? "60" : "12"}
              value={eraserActive ? eraserRadius : thickness}
              onChange={(e) => eraserActive ? setEraserRadius(Number(e.target.value)) : setThickness(Number(e.target.value))}
              aria-label={eraserActive ? "Eraser radius" : "Stroke volume"}
              style={{ ["--slider-accent"]: eraserActive ? "#ff4444" : TIMBRES[selectedTimbre].color }}
            />
            {!eraserActive && (
              <div className="volume-meter" aria-hidden="true" style={{ ["--meter-color"]: TIMBRES[selectedTimbre].color }}>
                {[...Array(5)].map((_, i) => (
                  <span
                    key={i}
                    className={i < Math.ceil(thickness / 2.4) ? "is-on" : ""}
                    style={{ ["--i"]: i }}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="toolbar-divider" aria-hidden="true" />

          <div className="toolbar-group">
            <label className="control-label" htmlFor="scale-select">SCALE</label>
            <select
              id="scale-select"
              className="scale-select"
              value={scale}
              onChange={(e) => setScale(e.target.value)}
            >
              {Object.keys(SCALES).map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="toolbar-divider" aria-hidden="true" />

          <div className="toolbar-group toolbar-params">
            <div className="control-label">LOOP</div>
            <input
              className="slider slider-loop"
              type="range"
              min="2"
              max="12"
              value={tempo}
              onChange={(e) => setTempo(Number(e.target.value))}
              aria-label="Loop duration"
            />
            <div className="loop-readout">{tempo}s</div>
          </div>
        </div>
      </div>
    </div>
  );
}