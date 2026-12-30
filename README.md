
<img width="1915" height="947" alt="Captura de pantalla 2026-03-07 113923" src="https://github.com/user-attachments/assets/a20f5a9a-b21c-440a-9580-525412842012" />

# 🎨 Sound Canvas

An interactive musical painting application where your drawings become music. Paint with sound, create visual melodies, and watch your artwork come alive with audio.

![Sound Canvas](https://img.shields.io/badge/React-18.2.0-blue) ![Tone.js](https://img.shields.io/badge/Tone.js-14.7.77-orange) ![Vite](https://img.shields.io/badge/Vite-5.0.8-purple) [![CI](https://github.com/jasonfredriksson/soundcanvas/actions/workflows/ci.yml/badge.svg)](https://github.com/jasonfredriksson/soundcanvas/actions/workflows/ci.yml)

## ✨ Features

- **Draw to Create Music** - Every stroke you paint generates musical notes
- **5 Unique Timbres** - Sine, Triangle, Square, Sawtooth, and FM Bell waveforms
- **5 Audio Effects** - Clean, Echo, Reverb, Wobble, and Grit brushes
- **16 Musical Scales** - From Pentatonic to Chromatic, Japanese to Arabian
- **Live Playback** - Watch and hear your creation loop in real-time
- **Eraser Tool** - Remove strokes you don't like
- **Adjustable Parameters** - Control volume, loop tempo, and eraser radius
- **Touch Support** - Works on desktop and mobile devices

## 🎵 How It Works

- **Vertical Position** = Pitch (higher on canvas = higher notes)
- **Horizontal Position** = Time (left to right progression)
- **Stroke Thickness** = Volume/Velocity
- **Color** = Waveform/Timbre
- **Effect** = Audio processing (reverb, delay, etc.)

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/jasonfredriksson/soundcanvas.git

# Navigate to project directory
cd soundcanvas

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

## 🎮 Usage

1. **Select a Timbre** - Click one of the colored circles to choose your sound wave
2. **Choose an Effect** - Pick a brush type (Clean, Echo, Reverb, Wobble, or Grit)
3. **Draw on Canvas** - Click and drag to create musical strokes
4. **Adjust Settings** - Use the volume slider and scale selector
5. **Press Play** - Hit the ▶ button to hear your creation loop
6. **Experiment** - Try different combinations and create unique soundscapes!

### Controls

- **UNDO** - Remove the last stroke
- **CLEAR** - Erase entire canvas
- **VOL Slider** - Adjust stroke thickness/volume
- **SCALE Dropdown** - Change musical scale
- **LOOP Slider** - Adjust playback tempo (2-12 seconds)
- **Eraser (✕)** - Toggle eraser mode to remove specific strokes

## 📁 Project Structure

```
soundcanvas/
├── src/
│   ├── main.jsx              # App entry point
│   ├── SoundCanvas.jsx       # Main React component
│   ├── constants.js          # Timbres, brushes, scales config
│   ├── utils.js              # Helper functions (MIDI conversion)
│   ├── Stroke.js             # Stroke class definition
│   ├── strokeRenderers.js    # Canvas rendering functions
│   └── audioManager.js       # Tone.js audio initialization
├── tests/unit/               # Vitest unit tests
├── e2e/                      # Playwright POM smoke suite
├── index.html                # HTML template
├── vite.config.js            # Vite configuration
├── playwright.config.ts      # Playwright + self-healing config
└── package.json              # Dependencies and scripts
```

## 🛠️ Built With

- **[React](https://react.dev/)** - UI framework
- **[Tone.js](https://tonejs.github.io/)** - Web Audio framework for synthesis and effects
- **[Vite](https://vitejs.dev/)** - Fast build tool and dev server
- **Canvas API** - For drawing and visual effects

## 🎨 Timbres (Waveforms)

| Timbre | Color | Waveform | Character |
|--------|-------|----------|-----------|
| Sine | Pink | Sine wave | Pure, smooth tone |
| Triangle | Purple | Triangle wave | Soft, mellow |
| Square | Cyan | Square wave | Bright, hollow |
| Saw | Yellow | Sawtooth wave | Bright, buzzy |
| FM Bell | Green | FM synthesis | Metallic, bell-like |

## 🎛️ Effects

| Effect | Description |
|--------|-------------|
| Clean | Minimal processing with subtle reverb |
| Echo | Ping-pong delay with feedback |
| Reverb | Large ambient space with chorus |
| Wobble | Chorus and vibrato modulation |
| Grit | Bitcrusher and distortion |

## 🧪 Testing

Unit tests cover the pure music and canvas helpers (`midiToFreq`, `quantizeToScale`, `Stroke`, constants, and stroke renderers). End-to-end smoke tests use Playwright with a TypeScript page-object model and [`playwright-self-healing`](https://www.npmjs.com/package/playwright-self-healing).

```bash
npm run test:unit   # Vitest unit tests
npx playwright install chromium
npm run test:e2e    # Playwright Chromium smoke suite
```

CI runs on Node 22: install, production build, unit tests, then the Playwright Chromium suite.

## 📜 Scripts

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
npm run test:unit  # Run Vitest unit tests
npm run test:e2e   # Run Playwright E2E smoke tests
```

## 🤝 Contributing

Contributions are welcome! Feel free to:

- Report bugs
- Suggest new features
- Submit pull requests
- Improve documentation

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- Inspired by the intersection of visual art and music
- Built with modern web audio capabilities
- Designed for creative expression and experimentation

## 📧 Contact

Jason Fredriksson - [@jasonfredriksson](https://github.com/jasonfredriksson)

Project Link: [https://github.com/jasonfredriksson/soundcanvas](https://github.com/jasonfredriksson/soundcanvas)

---

**Made with ❤️ and 🎵**

## Social metadata

The page publishes a meta description, Open Graph tags, and a visually hidden h1 so link previews and assistive technology have a page name.
