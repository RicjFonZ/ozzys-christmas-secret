/* A short original waltz, played locally. No media or external requests. */
const soundtrack = (() => {
  let context, output, bed, timer, tick = 0, when = 0, quiet = false, duck = false;
  let enabled = true, onPlayback = () => {};
  try { enabled = localStorage.getItem('ozzy-audio') !== 'off'; } catch {}
  const chords = [
    [50,57,62,66],[47,54,59,62],[43,50,59,62],[45,52,57,61],
    [50,57,62,66],[47,54,59,62],[43,50,59,64],[45,52,61,64],
    [43,50,59,62],[42,49,57,62],[40,47,55,59],[45,52,57,61],
    [47,54,59,62],[43,50,59,62],[45,52,57,61],[50,57,62,66]
  ];
  const tune = [
    [74,0,0,0,76,78],[73,0,71,0,0,0],[69,0,71,0,74,0],[73,0,0,0,69,0],
    [66,0,69,0,74,0],[78,0,0,0,76,0],[74,0,71,0,67,0],[69,0,0,0,0,0],
    [71,0,74,0,79,0],[78,0,0,0,74,0],[76,0,74,0,71,0],[73,0,0,0,69,0],
    [71,0,73,0,78,0],[74,0,0,71,69,0],[64,0,69,0,73,0],[74,0,0,0,0,0]
  ];
  const freq = pitch => 440 * 2 ** ((pitch - 69) / 12);
  function note(hz, t, length, volume, target = output, attack = .009, endHz = 0) {
    if (!context || !enabled || context.state !== 'running') return;
    const oscillator = context.createOscillator(), envelope = context.createGain();
    oscillator.frequency.setValueAtTime(hz, t);
    if (endHz) oscillator.frequency.exponentialRampToValueAtTime(endHz, t + length);
    envelope.gain.setValueAtTime(.0001, t);
    envelope.gain.exponentialRampToValueAtTime(volume, t + attack);
    envelope.gain.exponentialRampToValueAtTime(.0001, t + length);
    oscillator.connect(envelope).connect(target);
    oscillator.start(t);
    oscillator.stop(t + length + .04);
    oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
  }
  function bell(pitch, t, vol, duration, target) {
    const hz = freq(pitch);
    note(hz, t, duration, vol, target);
    note(hz * 2.004, t, duration * .62, vol * .22, target);
    note(hz * 3.015, t, duration * .28, vol * .065, target);
  }
  function schedule() {
    if (!enabled || !context || context.state !== 'running' || document.hidden) return;
    if (when < context.currentTime) when = context.currentTime + .025;
    while (when < context.currentTime + .28) {
      const beat = tick % 6, bar = Math.floor(tick / 6) % chords.length;
      const chord = chords[bar], melody = tune[bar][beat];
      if (!beat) {
        note(freq(chord[0]), when, 3.15, .108, bed, .15);
        for (const n of chord.slice(1)) note(freq(n), when, 3.6, .033, bed, .36);
      }
      if ([0,2,4,5].includes(beat)) bell(chord[[0,0,2,0,3,1][beat]] + (beat ? 0 : 12), when, .045, 1.65, bed);
      if (melody) bell(melody, when, .068, 2.1, bed);
      tick++;
      when += quiet ? .345 : .285;
    }
  }
  function mix() {
    if (!context) return;
    const now = context.currentTime;
    output.gain.setTargetAtTime(enabled ? .67 : 0, now, .045);
    bed.gain.setTargetAtTime(duck ? .002 : (quiet ? .41 : .57), now, duck ? .053 : .27);
  }
  // A preference for music is not proof that the browser has started playback.
  function playing() {
    return enabled && !document.hidden && context?.state === 'running';
  }
  function sync() {
    if (playing()) {
      if (!timer) timer = setInterval(schedule, 115);
      schedule();
    } else {
      clearInterval(timer);
      timer = null;
    }
    onPlayback(playing());
  }
  function play(gesture = true) {
    if (!enabled || document.hidden) return;
    try {
      if (!context || context.state === 'closed') {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        context = new Audio();
        when = 0;
        output = context.createGain();
        bed = context.createGain();
        output.connect(context.destination);
        bed.connect(output);
        context.onstatechange = sync;
        mix();
      }
      // Some mobile browsers leave resume() pending until a trusted gesture.
      // Always allow the next tap to resume synchronously in its event handler.
      if (gesture && context.state !== 'running') context.resume().then(sync, sync);
      sync();
    } catch { sync(); }
  }
  function setEnabled(value) {
    enabled = value;
    try { localStorage.setItem('ozzy-audio', enabled ? 'on' : 'off'); } catch {}
    mix();
    if (enabled) play();
    else sync();
  }
  function effect(kind, step = 0) {
    if (!context || !enabled) return;
    const t = context.currentTime + .015;
    if (kind === 'rush') {
      [0,.083,.192,.25,.334,.423,.542,.606,.675,.76,.852,.938,1.08,1.14].forEach((dt, i) => {
        note(196 + (i % 3) * 23, t + dt, .096, .095, output, .003, 74);
        note(880, t + dt + .015, .048, .014, output, .002, 315);
      });
    } else if (kind === 'gasp') {
      note(362,t,.315,.16,output,.012,99);
      note(372,t,.335,.106,output,.015,95);
    } else if (kind === 'tap') {
      note(493,t,.112,.072,output,.009,330);
    } else if (kind === 'no') {
      note(285,t,.144,.082,output,.008,157);
      note(365,t+.1,.098,.053,output,.008,226);
    } else {
      const line = ({gift:[62,66,69,74,78,81,86],yes:[74,78,81],hint:[76,81],letter:[69,74,76,78],heart:[81,86]})[kind] || [74];
      line.forEach((pitch, i) => bell(pitch + step * 2, t + i * .103, .091, 1.45, output));
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      sync();
      if (context?.state === 'running') {
        context.suspend().then(() => { if (!document.hidden) play(); }, sync);
      }
    } else if (enabled) play();
  });
  return {play, setEnabled, effect,
    start(listener) { onPlayback = listener; sync(); play(false); },
    scene(name) { duck = name === 'espanto'; quiet = ['carta','bilhete','spa','roupao'].includes(name); mix(); }
  };
})();
