/**
 * A synthesized meditative "Om" (no recording, so nothing to license): a quiet drone on 136.1 Hz, the pitch
 * traditionally associated with Om, and over it a slow chant whose vowel moves from A through U into a hummed M.
 */
export const OM_CYCLE = 14; // seconds from the start of one chant to the next
const PITCH = 136.1;

export function buildOm(ctx: BaseAudioContext, destination: AudioNode) {
  const master = ctx.createGain();
  master.connect(destination);

  // a soft hall echo, made from decaying noise
  const impulse = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = impulse.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; }
  const hall = ctx.createConvolver(), wet = ctx.createGain();
  hall.buffer = impulse;
  wet.gain.value = 0.35;
  hall.connect(wet).connect(master);

  const tone = (type: OscillatorType, frequency: number, level: number, to: AudioNode) => {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type; osc.frequency.value = frequency; gain.gain.value = level;
    osc.connect(gain).connect(to);
    osc.start();
    return osc;
  };

  // the drone that never stops
  tone("sine", PITCH / 2, 0.05, master);
  tone("sine", PITCH, 0.035, master);
  tone("sine", PITCH * 1.5, 0.015, master);

  // the voice: a few slightly detuned singers with a slow vibrato, shaped by three "mouth" resonances
  const throat = ctx.createGain(), mouth = ctx.createGain(), chest = ctx.createBiquadFilter();
  const vibrato = ctx.createOscillator(), depth = ctx.createGain();
  vibrato.frequency.value = 4.6; depth.gain.value = 1.1; vibrato.connect(depth); vibrato.start();
  for (const detune of [-7, 0, 6]) { const o = tone("sawtooth", PITCH, 0.09, throat); o.detune.value = detune; depth.connect(o.frequency); }
  const formants = [1, 0.55, 0.12].map((level) => {
    const filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    filter.type = "bandpass"; filter.Q.value = 7; gain.gain.value = level;
    throat.connect(filter).connect(gain).connect(mouth);
    return filter;
  });
  chest.type = "lowpass"; chest.frequency.value = 320;
  const chestLevel = ctx.createGain(); chestLevel.gain.value = 0.28;
  throat.connect(chest).connect(chestLevel).connect(mouth);
  mouth.gain.value = 0;
  mouth.connect(master);
  mouth.connect(hall);

  return {
    master,
    /** Schedule one chant starting at `at` (context time): about 11 seconds, then a breath. */
    chant(at: number) {
      const shape = (t: number, f1: number, f2: number, f3: number) => [f1, f2, f3].forEach((f, i) => formants[i].frequency.linearRampToValueAtTime(f, t));
      [730, 1090, 2440].forEach((f, i) => formants[i].frequency.setValueAtTime(f, at));
      shape(at + 3, 700, 1050, 2440); // A
      shape(at + 5.5, 360, 750, 2300); // U
      shape(at + 8, 250, 600, 2100); // M
      mouth.gain.setValueAtTime(0, at);
      mouth.gain.linearRampToValueAtTime(4.5, at + 1.8);
      mouth.gain.linearRampToValueAtTime(4, at + 6.5);
      mouth.gain.linearRampToValueAtTime(3, at + 9);
      mouth.gain.linearRampToValueAtTime(0, at + 11.5);
    },
  };
}
