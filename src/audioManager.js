import * as Tone from "tone";
import { TIMBRES, BRUSHES } from "./constants.js";

export async function initializeAudio() {
  await Tone.start();

  const chains = {};

  chains.clean = new Tone.Reverb({ decay: 0.8, wet: 0.1 }).toDestination();

  const echoDelay = new Tone.PingPongDelay({ delayTime: "8n", feedback: 0.35, wet: 0.45 }).toDestination();
  chains.echo = new Tone.Reverb({ decay: 1.2, wet: 0.15 }).connect(echoDelay);

  const bigReverb = new Tone.Reverb({ decay: 5, wet: 0.7 }).toDestination();
  const reverbChorus = new Tone.Chorus({ frequency: 0.5, delayTime: 3.5, depth: 0.6, wet: 0.3 }).connect(bigReverb);
  reverbChorus.start();
  chains.reverb = reverbChorus;

  const wobbleChorus = new Tone.Chorus({ frequency: 4, delayTime: 2.5, depth: 0.8, wet: 0.6 }).toDestination();
  wobbleChorus.start();
  chains.wobble = new Tone.Vibrato({ frequency: 5, depth: 0.3, wet: 0.5 }).connect(wobbleChorus);

  const gritCrusher = new Tone.BitCrusher({ bits: 5 }).toDestination();
  chains.grit = new Tone.Distortion({ distortion: 0.4, wet: 0.5 }).connect(gritCrusher);

  const synths = {};
  for (const timbre of TIMBRES) {
    synths[timbre.wave] = {};
    for (const brush of BRUSHES) {
      const chain = chains[brush.effect];
      if (timbre.wave === "fmbell") {
        synths[timbre.wave][brush.effect] = new Tone.FMSynth({
          harmonicity: 8, modulationIndex: 2,
          envelope: { attack: 0.01, decay: 0.5, sustain: 0, release: 0.4 },
          modulation: { type: "square" }, volume: -6,
        }).connect(chain);
      } else {
        synths[timbre.wave][brush.effect] = new Tone.Synth({
          oscillator: { type: timbre.wave },
          envelope: { attack: 0.02, decay: 0.3, sustain: 0.08, release: 0.3 },
          volume: -6,
        }).connect(chain);
      }
    }
  }

  return { synths, effectChains: chains };
}
