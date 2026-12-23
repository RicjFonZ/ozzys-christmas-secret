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
  const scores = {segredo:'segredo',bilhete:'carta',spa:'spa',memoria:'memoria',roupao:'fim'};
  const sounds = new Map();
  let score, accent;
  let away = false;
  // Each opening of the invitation starts with music enabled. The mute button
  // still silences this visit, including when returning from another tab.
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
        note(freq(chord[0]), when, 3.15, .105, bed, .014);
        note(freq(chord[0])*2.002, when, 1.75, .036, bed, .008);
        for (const [i,n] of chord.slice(1).entries()) {
          note(freq(n), when+.023*i, 3.6, .034, bed, .027);
          note(freq(n)*2.003, when+.023*i, 1.46, .009, bed, .008);
        }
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
    bed.gain.setTargetAtTime(duck || score ? 0 : (quiet ? .41 : .57), now, duck ? .032 : .14);
  }
  // A preference for music is not proof that the browser has started playback.
  function playing() {
    if (!enabled || document.hidden || away) return false;
    if (score) return started && !score.paused && !score.ended;
    if (!useTrack) return context?.state === 'running';
    return duck ? started : audible && !track?.paused;
  }
  function sync() {
    if (!useTrack && !score && playing()) {
      if (!timer) timer = setInterval(schedule, 115);
      schedule();
    } else {
      clearInterval(timer);
      timer = null;
    }
    onPlayback(!!playing(), enabled);
  }
  function session(type) {
    try { if (ios && nav.audioSession) nav.audioSession.type = type; } catch {}
  }
  function pauseTrack() {
    generation++;
    starting = audible = false;
    track?.pause();
    gasp?.pause();
    score?.pause();
    accent?.pause();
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
      el.src = 'natal.mp3?v=8';
      mix();
    }
    if (!track || (starting && (!gesture || starting === 'gesture')) || (audible && !track.paused)) return;
    const request = ++generation;
    starting = gesture ? 'gesture' : 'auto';
    // Keep play() on the click stack. Waiting for resume() or metadata can
    // consume the only user activation provided by the iOS browser.
    const result = track.play();
    result?.then(() => {
      if (request === generation) track?.onplaying();
    }, error => {
      if (request !== generation || !enabled || document.hidden || away) return;
      starting = audible = false;
      // When returning to the tab, iOS can require a new tap.
      if (!gesture || error?.name === 'AbortError' || error?.name === 'NotAllowedError') sync();
      else fallback();
    });
  }
  function play(gesture = true) {
    if (!enabled || document.hidden || away) return;
    started = true;
    session('playback');
    if (score) {
      // The background clip and the next scene's effects use different engines.
      if (context && context.state !== 'running' && context.state !== 'closed') {
        try { context.resume().then(sync, sync); } catch {}
      }
      playScore();
      return sync();
    }
    // The score is deliberately paused for the punchline, even after a tab switch.
    if (useTrack && duck) return sync();
    if (useTrack) {
      try { playTrack(gesture); } catch { fallback(); }
      if (useTrack && !gesture && !context) return;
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
      if (context.state !== 'running') context.resume().then(sync, sync);
      sync();
    } catch { sync(); }
  }
  function interact() {
    // Retry an autoplay refusal on the touch itself, including when the first
    // tap is on Ozzy. Avoid replaying an already audible track on the click.
    if (!enabled || (playing() && (!AudioEngine || context?.state === 'running' || duck))) return;
    play();
  }
  function setEnabled(value) {
    enabled = value;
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
  function sound(name) {
    if (!window.Audio || !name) return null;
    if (!sounds.has(name)) {
      const el = new window.Audio();
      el.preload = 'auto';
      const version = {carta:9, fim:9, corrida:10}[name];
      el.loop = name === 'segredo';
      if (Object.values(scores).includes(name)) {
        el.onplaying = el.onpause = () => { if (score === el) sync(); };
        el.onended = () => finishScore(el);
      }
      el.src = 'sons/' + name + '.mp3' + (version ? '?v=' + version : '');
      sounds.set(name,el);
    }
    return sounds.get(name);
  }
  // Return to the waltz without repeating one-off sounds like opening the letter.
  function finishScore(el) {
    if (el !== score) return;
    score = null;
    mix();
    if (started && enabled && !away && !document.hidden) play(false);
    else sync();
  }
  function playScore() {
    const el = score;
    if (el.ended) return finishScore(el);
    if (!el.paused) return;
    const failed = error => {
      if (el !== score || error?.name === 'AbortError' || document.hidden || away || !enabled) return;
      if (error?.name === 'NotAllowedError') return sync();
      finishScore(el);
    };
    try { el.play()?.catch(failed); } catch (error) { failed(error); }
  }
  // Start each clip within the gesture that triggers it, including on iOS.
  function cue(name) {
    if (!enabled || document.hidden || away || !name) return;
    try {
      accent?.pause();
      const clip = accent = sound(name);
      if (!clip) return;
      if (clip.currentTime || clip.ended) clip.currentTime = 0;
      clip.play()?.catch(()=>{});
    } catch {}
  }
  function scene(name) {
    const previousDuck = duck;
    const previousScore = score;
    accent?.pause();
    accent = null;
    duck = name === 'espanto';
    quiet = ['carta','bilhete','spa','roupao'].includes(name);
    try { score = sound(scores[name]); } catch { score = null; }
    if (previousScore !== score) {
      previousScore?.pause();
      if (score) {
        if (useTrack) { generation++; starting = audible = false; track?.pause(); }
        try { score.currentTime = 0; } catch {}
        if (enabled && started && !document.hidden && !away) playScore();
      }
    }
    mix();
    if (useTrack && enabled && name === 'segredo') {
      try { gaspClip(); } catch {}
    }
    if (score || !useTrack) {
      sync();
      return;
    }
    if (duck) {
      // iOS may ignore volume changes. Stop the music without rewinding it.
      pauseTrack();
      sync();
    } else if (previousDuck || previousScore) {
      gasp?.pause();
      play();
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
  function effect(kind) {
    if (!enabled || document.hidden || away) return;
    if (kind === 'gasp') return playGasp();
    if (!context) return;
    const t = context.currentTime + .015;
    if (kind === 'no') {
      note(285,t,.144,.082,output,.008,157);
      note(365,t+.1,.098,.053,output,.008,226);
    } else if (kind === 'hint') {
      [76,81].forEach((pitch, i) => bell(pitch, t + i * .103, .091, 1.45, output));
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
  return {play, interact, setEnabled, effect, scene, cue,
    prepare(...names) {
      if (enabled) for (const name of names) { try { sound(name); } catch {} }
    },
    start(listener) { onPlayback = listener; sync(); play(false); }
  };
})();
