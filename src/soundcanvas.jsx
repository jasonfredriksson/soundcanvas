import { useState, useRef, useEffect, useCallback } from "react";
import * as Tone from "tone";
import { TIMBRES, BRUSHES, SCALES, BASE_NOTE, OCTAVE_RANGE } from "./constants.js";
import { midiToFreq, quantizeToScale } from "./utils.js";
import { Stroke } from "./Stroke.js";
import { STROKE_RENDERERS, drawStrokeClean } from "./strokeRenderers.js";
import { initializeAudio } from "./audioManager.js";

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
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.font = "11px monospace";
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
      canvas.width = rect.width; canvas.height = rect.height;
    };
    resize();
    window.addEventListener("resize", resize);
    animFrameRef.current = requestAnimationFrame(render);
    return () => { window.removeEventListener("resize", resize); cancelAnimationFrame(animFrameRef.current); };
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

  const pill = (active, color = "rgba(255,255,255,0.15)") => ({
    background: active ? color : "rgba(255,255,255,0.04)",
    border: active ? `1px solid ${color}` : "1px solid rgba(255,255,255,0.08)",
    color: active ? "#fff" : "rgba(255,255,255,0.5)",
    padding: "5px 10px", borderRadius: 6, fontSize: 11, cursor: "pointer",
    transition: "all 0.15s", letterSpacing: 0.3, fontFamily: "inherit", whiteSpace: "nowrap",
  });

  return (
    <div style={{ width: "100%", height: "100vh", background: "#08080d", display: "flex", flexDirection: "column", fontFamily: "'JetBrains Mono','Fira Code',monospace", overflow: "hidden", userSelect: "none" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 20px", borderBottom: "1px solid rgba(255,255,255,0.05)", background: "rgba(8,8,13,0.95)", zIndex: 10, flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ fontSize: 17, fontWeight: 700, background: "linear-gradient(135deg,#ff6b9d,#c084fc,#67e8f9)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>SOUND CANVAS</div>
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.25)", letterSpacing: 1.5 }}>DRAW · LISTEN · CREATE</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <button onClick={undoLast} disabled={strokeCount === 0} style={{ ...pill(false), opacity: strokeCount === 0 ? 0.4 : 1 }}>UNDO</button>
          <button onClick={clearCanvas} style={pill(false)}>CLEAR</button>
        </div>
      </div>

      {/* Canvas */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <canvas ref={canvasRef} onMouseDown={handleDown} onMouseMove={handleMove} onMouseUp={handleUp} onMouseLeave={handleLeave} onTouchStart={handleDown} onTouchMove={handleMove} onTouchEnd={handleUp} style={{ width: "100%", height: "100%", cursor: eraserActive ? "none" : "crosshair", touchAction: "none" }} />

        {showHelp && strokeCount === 0 && (
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none", gap: 14 }}>
            <div style={{ fontSize: 40, fontWeight: 800, background: "linear-gradient(135deg,#ff6b9d,#c084fc,#67e8f9,#34d399)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", textAlign: "center", lineHeight: 1.1 }}>Paint Your Song</div>
            <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 12, textAlign: "center", lineHeight: 2, maxWidth: 380 }}>
              Draw on the canvas to create music<br />
              <span style={{ color: "rgba(255,255,255,0.45)" }}>↑ Higher = higher pitch · ← Time → · Thicker = louder</span><br />
              <span style={{ color: "rgba(255,255,255,0.45)" }}>Pick a timbre (color) and brush (effect) to shape your sound</span><br /><br />
              Press <span style={{ color: "#c084fc" }}>▶ PLAY</span> to hear your drawing loop
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px", borderTop: "1px solid rgba(255,255,255,0.05)", background: "rgba(8,8,13,0.95)", flexShrink: 0, flexWrap: "wrap", rowGap: 8 }}>
        {/* Play */}
        <button onClick={togglePlay} style={{ width: 40, height: 40, borderRadius: "50%", border: isPlaying ? "2px solid #ff6b9d" : "2px solid rgba(255,255,255,0.15)", background: isPlaying ? "radial-gradient(circle,rgba(255,107,157,0.25),transparent)" : "rgba(255,255,255,0.03)", color: isPlaying ? "#ff6b9d" : "rgba(255,255,255,0.7)", fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", flexShrink: 0 }}>
          {isPlaying ? "◼" : "▶"}
        </button>

        <div style={{ width: 1, height: 26, background: "rgba(255,255,255,0.06)" }} />

        {/* Timbres */}
        <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
          {TIMBRES.map((t, i) => (
            <button key={t.name} onClick={() => { setSelectedTimbre(i); setEraserActive(false); eraserPosRef.current = null; }} title={t.name} style={{ width: 26, height: 26, borderRadius: "50%", border: selectedTimbre === i && !eraserActive ? `2px solid ${t.color}` : "2px solid rgba(255,255,255,0.08)", background: selectedTimbre === i && !eraserActive ? `radial-gradient(circle,${t.color},${t.color}88)` : `radial-gradient(circle,${t.color}33,transparent)`, cursor: "pointer", boxShadow: selectedTimbre === i && !eraserActive ? `0 0 10px ${t.glow}` : "none", transition: "all 0.15s" }} />
          ))}
          <button onClick={() => { setEraserActive(!eraserActive); if (eraserActive) eraserPosRef.current = null; }} title="Eraser" style={{ width: 26, height: 26, borderRadius: "50%", border: eraserActive ? "2px solid #ff4444" : "2px solid rgba(255,255,255,0.08)", background: eraserActive ? "radial-gradient(circle,rgba(255,68,68,0.35),rgba(255,68,68,0.08))" : "rgba(255,255,255,0.04)", cursor: "pointer", boxShadow: eraserActive ? "0 0 10px rgba(255,68,68,0.4)" : "none", transition: "all 0.15s", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: eraserActive ? "#ff6666" : "rgba(255,255,255,0.4)" }}>✕</button>
        </div>
        <div style={{ fontSize: 9, color: eraserActive ? "#ff6666" : "rgba(255,255,255,0.3)", letterSpacing: 1, minWidth: 48 }}>{eraserActive ? "ERASER" : TIMBRES[selectedTimbre].name.toUpperCase()}</div>

        <div style={{ width: 1, height: 26, background: "rgba(255,255,255,0.06)" }} />

        {/* Brushes */}
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.3)", letterSpacing: 1, marginRight: 4 }}>FX</div>
          {BRUSHES.map((b, i) => (
            <button key={b.name} onClick={() => setSelectedBrush(i)} title={`${b.name}: ${b.desc}`} style={{ ...pill(selectedBrush === i && !eraserActive), padding: "4px 8px", fontSize: 10 }}>
              <span style={{ marginRight: 4, opacity: 0.6 }}>{b.icon}</span>{b.name}
            </button>
          ))}
        </div>

        <div style={{ width: 1, height: 26, background: "rgba(255,255,255,0.06)" }} />

        {/* Volume / Eraser radius */}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.3)", letterSpacing: 1 }}>{eraserActive ? "RAD" : "VOL"}</div>
          <input type="range" min={eraserActive ? "10" : "1"} max={eraserActive ? "60" : "12"} value={eraserActive ? eraserRadius : thickness} onChange={(e) => eraserActive ? setEraserRadius(Number(e.target.value)) : setThickness(Number(e.target.value))} style={{ width: 64, accentColor: eraserActive ? "#ff4444" : TIMBRES[selectedTimbre].color, cursor: "pointer" }} />
          {!eraserActive && (
            <div style={{ display: "flex", gap: 2, alignItems: "center" }}>
              {[...Array(5)].map((_, i) => (
                <div key={i} style={{ width: 3 + i, height: 3 + i * 2, borderRadius: 1, background: i < Math.ceil(thickness / 2.4) ? TIMBRES[selectedTimbre].color : "rgba(255,255,255,0.1)", transition: "background 0.15s" }} />
              ))}
            </div>
          )}
        </div>

        <div style={{ width: 1, height: 26, background: "rgba(255,255,255,0.06)" }} />

        {/* Scale */}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.3)", letterSpacing: 1 }}>SCALE</div>
          <select value={scale} onChange={(e) => setScale(e.target.value)} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.75)", padding: "4px 6px", borderRadius: 4, fontSize: 10, cursor: "pointer", fontFamily: "inherit" }}>
            {Object.keys(SCALES).map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div style={{ width: 1, height: 26, background: "rgba(255,255,255,0.06)" }} />

        {/* Loop */}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.3)", letterSpacing: 1 }}>LOOP</div>
          <input type="range" min="2" max="12" value={tempo} onChange={(e) => setTempo(Number(e.target.value))} style={{ width: 50, accentColor: "#67e8f9", cursor: "pointer" }} />
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.35)" }}>{tempo}s</div>
        </div>
      </div>
    </div>
  );
}