/*
 * Optional score, synthesised with WebAudio (no audio files). Off by default;
 * the nav button turns it on. Each layer follows the story:
 *   wind     the desert before the tool
 *   choir    a dissonant cluster that swells at the monolith (a nod to Ligeti)
 *   hum      the low drone of orbit and of the ship
 *   gate     a filtered chord that rises through the Stargate
 *   room     a faint high tone in the white room
 */

export interface Mix {
  wind: number;
  choir: number;
  hum: number;
  gate: number;
  room: number;
  /** 0..1, opens the Stargate filter. */
  sweep: number;
}

export function createSound() {
  const AC: typeof AudioContext | undefined = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  let ctx: AudioContext | null = null;
  let master: GainNode;
  const g = {} as Record<keyof Omit<Mix, "sweep">, GainNode>;
  let gateFilter: BiquadFilterNode;
  let on = false;

  function osc(type: OscillatorType, freq: number, gain: number, to: AudioNode | AudioParam, detune = 0) {
    const o = ctx!.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    o.detune.value = detune;
    const k = ctx!.createGain();
    k.gain.value = gain;
    o.connect(k);
    if (to instanceof AudioParam) k.connect(to);
    else k.connect(to);
    o.start();
    return o;
  }

  function build() {
    ctx = new AC!();
    master = ctx.createGain();
    master.gain.value = 0;
    // a cheap room: feedback delay into a lowpass
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.23;
    const fb = ctx.createGain();
    fb.gain.value = 0.45;
    const damp = ctx.createBiquadFilter();
    damp.type = "lowpass";
    damp.frequency.value = 2200;
    master.connect(ctx.destination);
    master.connect(delay);
    delay.connect(damp).connect(fb).connect(delay);
    damp.connect(wet).connect(ctx.destination);

    for (const k of ["wind", "choir", "hum", "gate", "room"] as const) {
      g[k] = ctx.createGain();
      g[k].gain.value = 0;
      g[k].connect(master);
    }

    // wind: looping noise through a wandering band-pass
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let b = 0;
    for (let i = 0; i < len; i++) {
      b = 0.97 * b + 0.03 * (Math.random() * 2 - 1);
      d[i] = b * 6;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 420;
    band.Q.value = 0.6;
    noise.connect(band).connect(g.wind);
    noise.start();
    const lfo = osc("sine", 0.07, 180, band.frequency);
    void lfo;

    // choir: a semitone cluster with slow beating
    const choirLp = ctx.createBiquadFilter();
    choirLp.type = "lowpass";
    choirLp.frequency.value = 1400;
    choirLp.connect(g.choir);
    [196, 207.65, 220, 233.08, 246.94, 293.66].forEach((f, i) => {
      osc(i % 2 ? "triangle" : "sine", f, 0.07, choirLp, (i - 2.5) * 4);
      osc("sine", f * 2, 0.018, choirLp, (2.5 - i) * 5);
    });

    // hum: ship drone
    osc("sine", 55, 0.32, g.hum);
    osc("sine", 82.41, 0.12, g.hum, 3);
    osc("triangle", 110, 0.05, g.hum, -4);

    // gate: open fifths through a sweeping band-pass
    gateFilter = ctx.createBiquadFilter();
    gateFilter.type = "bandpass";
    gateFilter.Q.value = 3;
    gateFilter.frequency.value = 300;
    gateFilter.connect(g.gate);
    [110, 164.81, 220, 329.63, 440].forEach((f, i) => osc("sawtooth", f, 0.05, gateFilter, i * 3 - 6));

    // room: near-silence, two high sines
    osc("sine", 1318.5, 0.02, g.room);
    osc("sine", 1975.5, 0.012, g.room, 2);
  }

  function setOn(state: boolean) {
    if (!AC) return;
    if (state && !ctx) build();
    if (!ctx) return;
    on = state;
    if (state) void ctx.resume();
    master.gain.setTargetAtTime(state ? 0.5 : 0, ctx.currentTime, 0.4);
    if (!state) setTimeout(() => !on && ctx?.suspend(), 1500);
  }

  function mix(m: Mix) {
    if (!ctx || !on) return;
    const t = ctx.currentTime;
    g.wind.gain.setTargetAtTime(m.wind * 0.5, t, 0.5);
    g.choir.gain.setTargetAtTime(m.choir * 0.9, t, 0.6);
    g.hum.gain.setTargetAtTime(m.hum * 0.8, t, 0.6);
    g.gate.gain.setTargetAtTime(m.gate * 0.7, t, 0.4);
    g.room.gain.setTargetAtTime(m.room, t, 0.8);
    gateFilter.frequency.setTargetAtTime(250 + m.sweep * 3800, t, 0.3);
  }

  return { supported: !!AC, setOn, mix, get on() { return on; } };
}
