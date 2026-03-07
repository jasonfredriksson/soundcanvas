export const TIMBRES = [
  { name: "Sine", color: "#ff6b9d", glow: "rgba(255,107,157,0.6)", wave: "sine" },
  { name: "Triangle", color: "#c084fc", glow: "rgba(192,132,252,0.6)", wave: "triangle" },
  { name: "Square", color: "#67e8f9", glow: "rgba(103,232,249,0.6)", wave: "square" },
  { name: "Saw", color: "#fbbf24", glow: "rgba(251,191,36,0.6)", wave: "sawtooth" },
  { name: "FM Bell", color: "#34d399", glow: "rgba(52,211,153,0.6)", wave: "fmbell" },
];

export const BRUSHES = [
  { name: "Clean", icon: "─", desc: "Dry signal", effect: "clean" },
  { name: "Echo", icon: "╌", desc: "Ping-pong delay", effect: "echo" },
  { name: "Reverb", icon: "░", desc: "Ambient wash", effect: "reverb" },
  { name: "Wobble", icon: "∿", desc: "Chorus vibrato", effect: "wobble" },
  { name: "Grit", icon: "▓", desc: "Bitcrusher", effect: "grit" },
];

export const SCALES = {
  Pentatonic: [0, 2, 4, 7, 9],
  "Min Penta": [0, 3, 5, 7, 10],
  Blues: [0, 3, 5, 6, 7, 10],
  Major: [0, 2, 4, 5, 7, 9, 11],
  "Nat Minor": [0, 2, 3, 5, 7, 8, 10],
  "Harm Minor": [0, 2, 3, 5, 7, 8, 11],
  Dorian: [0, 2, 3, 5, 7, 9, 10],
  Phrygian: [0, 1, 3, 5, 7, 8, 10],
  Lydian: [0, 2, 4, 6, 7, 9, 11],
  Mixolydian: [0, 2, 4, 5, 7, 9, 10],
  Locrian: [0, 1, 3, 5, 6, 8, 10],
  "Whole Tone": [0, 2, 4, 6, 8, 10],
  Diminished: [0, 2, 3, 5, 6, 8, 9, 11],
  Japanese: [0, 1, 5, 7, 8],
  Arabian: [0, 2, 4, 5, 6, 8, 10],
  Chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
};

export const BASE_NOTE = 48;
export const OCTAVE_RANGE = 3;
