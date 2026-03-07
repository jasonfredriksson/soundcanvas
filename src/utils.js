export function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function quantizeToScale(midiNote, scaleIntervals) {
  const octave = Math.floor(midiNote / 12);
  const noteInOctave = midiNote % 12;
  let closest = scaleIntervals[0];
  let minDist = 99;
  for (const interval of scaleIntervals) {
    const dist = Math.abs(noteInOctave - interval);
    if (dist < minDist) {
      minDist = dist;
      closest = interval;
    }
  }
  return octave * 12 + closest;
}
