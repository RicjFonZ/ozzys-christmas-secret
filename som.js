/* Original waltz. iOS plays a local recording of the same score. */
const soundtrack = (() => {
  let context, output, bed, timer, tick = 0, when = 0, quiet = false, duck = false;
  let enabled = true, onPlayback = () => {};
  const nav = window.navigator || {};
  const ios = /iPhone|iPad|iPod|EdgiOS/i.test(nav.userAgent || '') ||
    (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  let useTrack = (ios || !AudioEngine) && !!window.Audio;
  let track, gasp, audible = false, starting = false, started = false, generation = 0;
  let away = false;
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
    if (useTrack || !enabled || !context || context.state !== 'running' || document.hidden || away) return;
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
    if (track) {
      try { track.volume = quiet ? .72 : 1; } catch {}
      try { track.playbackRate = quiet ? .285 / .345 : 1; } catch {}
    }
    if (!context) return;
    const now = context.currentTime;
    output.gain.setTargetAtTime(enabled ? .67 : 0, now, .045);
    bed.gain.setTargetAtTime(duck ? .002 : (quiet ? .41 : .57), now, duck ? .053 : .27);
  }
  // A preference for music is not proof that the browser has started playback.
  function playing() {
    if (!enabled || document.hidden || away) return false;
    if (!useTrack) return context?.state === 'running';
    return duck ? started : audible && !track?.paused;
  }
  function sync() {
    if (!useTrack && playing()) {
      if (!timer) timer = setInterval(schedule, 115);
      schedule();
    } else {
      clearInterval(timer);
      timer = null;
    }
    onPlayback(playing());
  }
  function session(type) {
    try { if (ios && nav.audioSession) nav.audioSession.type = type; } catch {}
  }
  function pauseTrack() {
    generation++;
    starting = audible = false;
    track?.pause();
    gasp?.pause();
  }
  function fallback() {
    if (!useTrack) return;
    useTrack = false;
    pauseTrack();
    track = null;
    sync();
  }
  function playTrack(gesture) {
    if (!track) {
      const el = track = new window.Audio();
      el.loop = true;
      el.preload = 'auto';
      el.onplaying = () => {
        if (el !== track || el.paused || !enabled || document.hidden || away) return;
        starting = false;
        audible = true;
        sync();
      };
      el.onpause = () => {
        if (el !== track || !el.paused) return;
        starting = audible = false;
        sync();
      };
      el.onerror = fallback;
      el.src = 'natal.mp3';
      mix();
    }
    if (!track || (starting && !gesture) || (audible && !track.paused)) return;
    const request = ++generation;
    starting = true;
    // Keep play() on the click stack. Waiting for resume() or metadata can
    // consume the only user activation provided by the iOS browser.
    const result = track.play();
    result?.then(() => {
      if (request === generation) track?.onplaying();
    }, error => {
      if (request !== generation || !enabled || document.hidden || away) return;
      starting = audible = false;
      // When returning to the tab, iOS can require a new tap.
      if (!gesture || error?.name === 'AbortError') sync();
      else fallback();
    });
  }
  function play(gesture = true) {
    if (!enabled || document.hidden || away || (!gesture && ios && !started)) return;
    started = true;
    session('playback');
    // The score is deliberately paused for the punchline, even after a tab switch.
    if (useTrack && duck) return sync();
    if (useTrack) {
      try { playTrack(gesture); } catch { fallback(); }
    }
    try {
      if (!context || context.state === 'closed') {
        if (!AudioEngine) return;
        context = new AudioEngine();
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
      if ((gesture || tick || track) && context.state !== 'running') context.resume().then(sync, sync);
      sync();
    } catch { sync(); }
  }
  function setEnabled(value) {
    enabled = value;
    try { localStorage.setItem('ozzy-audio', enabled ? 'on' : 'off'); } catch {}
    mix();
    if (enabled) {
      play();
      if (duck) effect('gasp');
    } else {
      pauseTrack();
      session('auto');
      sync();
    }
  }
  function gaspClip() {
    if (!gasp) {
      const clip = new window.Audio();
      clip.preload = 'auto';
      clip.src = 'espanto.mp3';
      gasp = clip;
    }
    return gasp;
  }
  function scene(name) {
    const previousDuck = duck;
    duck = name === 'espanto';
    quiet = ['carta','bilhete','spa','roupao'].includes(name);
    mix();
    if (!useTrack) return;
    if (duck) {
      // iOS may ignore volume changes. Stop the music without rewinding it.
      pauseTrack();
      sync();
    } else if (previousDuck) {
      gasp?.pause();
      play();
    }
    if (enabled && name === 'segredo') {
      try { gaspClip(); } catch {}
    }
  }
  function synthGasp() {
    if (context?.state !== 'running') return;
    const t = context.currentTime + .015;
    note(362,t,.315,.16,output,.012,99);
    note(372,t,.335,.106,output,.015,95);
  }
  function playGasp() {
    if (!useTrack) return synthGasp();
    const request = generation;
    try {
      const clip = gaspClip();
      if (clip.currentTime) clip.currentTime = 0;
      // Stay inside the tap. A suspended AudioContext must not block this cue.
      clip.play()?.catch(() => {
        if (request === generation && duck && enabled && !away && !document.hidden) synthGasp();
      });
    } catch { synthGasp(); }
  }
  function effect(kind, step = 0) {
    if (!enabled || document.hidden || away) return;
    if (kind === 'gasp') return playGasp();
    if (!context) return;
    const t = context.currentTime + .015;
    if (kind === 'rush') {
      [0,.083,.192,.25,.334,.423,.542,.606,.675,.76,.852,.938,1.08,1.14].forEach((dt, i) => {
        note(196 + (i % 3) * 23, t + dt, .096, .095, output, .003, 74);
        note(880, t + dt + .015, .048, .014, output, .002, 315);
      });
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
  function visibility() {
    if (document.hidden || away) {
      pauseTrack();
      sync();
      if (context?.state === 'running') {
        context.suspend().then(() => { if (!document.hidden && !away) play(false); }, sync);
      }
      session('auto');
    } else if (enabled && started) play(false);
  }
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener?.('pagehide',()=>{away=true;visibility();});
  window.addEventListener?.('pageshow',()=>{if (away) {away=false;visibility();}});
  return {play, setEnabled, effect, scene,
    start(listener) { onPlayback = listener; sync(); play(false); }
  };
})();
