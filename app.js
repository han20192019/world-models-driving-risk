/* One plain script, no modules and no network requests, so the page also works
   when index.html is opened straight from disk. */
(() => {
  'use strict';

  // ---- Edit these to personalise the page -------------------------------------------
  const SITE = {
    // `aff` lists indexes into `affiliations`; `note` adds the * footnote.
    authors: [
      { name: 'Han Qi', url: 'https://openreview.net/profile?id=~Han_Qi1', aff: [1], note: true },
      { name: 'Wenhao Ding', url: 'https://openreview.net/profile?id=~Wenhao_Ding1', aff: [2] },
      { name: 'Shuhong Zheng', url: 'https://openreview.net/profile?id=~Shuhong_Zheng1', aff: [3] },
      { name: 'Chaowei Xiao', url: 'https://openreview.net/profile?id=~Chaowei_Xiao2', aff: [4] },
      { name: 'Xinshuo Weng', url: 'https://openreview.net/profile?id=~Xinshuo_Weng3', aff: [2] },
      { name: 'Boris Ivanovic', url: 'https://openreview.net/profile?id=~Boris_Ivanovic1', aff: [2] },
      { name: 'Marco Pavone', url: 'https://openreview.net/profile?id=~Marco_Pavone1', aff: [2] },
      { name: 'Heng Yang', url: 'https://openreview.net/profile?id=~Heng_Yang4', aff: [1] },
      { name: 'Sushant Veer', url: 'https://openreview.net/profile?id=~Sushant_Veer1', aff: [2] },
    ],
    affiliations: { 1: 'Harvard University', 2: 'NVIDIA', 3: 'University of Toronto', 4: 'Johns Hopkins University' },
    authorNote: 'Work done during an internship at NVIDIA',
    year: 2026,
    venue: null,          // shown in the BibTeX note; "Under review" when null
    paperUrl: null,       // set to a public URL (e.g. arXiv) to show the Paper buttons
    codeUrl: null,
  };

  // ---- Data, transcribed from the paper ----------------------------------------------
  // Table 1: precision, recall, F1, accuracy on 25,967 Nexar validation clips.
  const MODELS = [
    { name: 'GPT-5.5', kind: 'api', p: 27.9, r: 12.7, f1: 17.5, acc: 87.9 },
    { name: 'GPT-6-Astra', kind: 'api', p: 30.9, r: 44.9, f1: 36.6, acc: 84.3 },
    { name: 'Claude-Opus-5.5', kind: 'api', p: 12.7, r: 94.5, f1: 22.4, acc: 33.9 },
    { name: 'Gemini-3.1-Pro-Preview', kind: 'api', p: 17.5, r: 48.5, f1: 25.7, acc: 71.7 },
    { name: 'Grok-4.7', kind: 'api', p: 20.8, r: 25.4, f1: 22.9, acc: 82.7 },
    { name: 'Kimi-K2.5', kind: 'api', p: 20.8, r: 32.4, f1: 25.3, acc: 80.7 },
    { name: 'Cosmos-2B safety head', kind: 'head', p: 36.6, r: 95.4, f1: 52.9, acc: 82.8 },
    { name: 'Vista safety head', kind: 'head', p: 36.5, r: 94.0, f1: 52.6, acc: 82.9 },
    { name: 'V-JEPA2 safety head', kind: 'head', p: 31.3, r: 91.9, f1: 46.7, acc: 78.8 },
    { name: 'Qwen3.5-0.8B', kind: 'vlm', vlm: 'q08', p: 89.9, r: 62.9, f1: 74.0, acc: 95.5 },
    { name: 'Qwen3-2B', kind: 'vlm', vlm: 'q2', p: 54.6, r: 94.2, f1: 69.1, acc: 91.5 },
    { name: 'Qwen3.5-4B', kind: 'vlm', vlm: 'q4', p: 59.1, r: 53.0, f1: 55.9, acc: 91.5 },
    { name: 'Cosmos-2B + Qwen3.5-0.8B', kind: 'fusion', wm: 'cosmos', vlm: 'q08', p: 85.6, r: 77.1, f1: 81.1, acc: 96.4 },
    { name: 'Cosmos-2B + Qwen3-2B', kind: 'fusion', wm: 'cosmos', vlm: 'q2', p: 73.9, r: 86.7, f1: 79.8, acc: 95.6 },
    { name: 'Cosmos-2B + Qwen3.5-4B', kind: 'fusion', wm: 'cosmos', vlm: 'q4', p: 93.7, r: 69.6, f1: 79.9, acc: 96.5 },
    { name: 'Vista + Qwen3.5-0.8B', kind: 'fusion', wm: 'vista', vlm: 'q08', p: 79.2, r: 79.2, f1: 79.2, acc: 95.8 },
    { name: 'Vista + Qwen3-2B', kind: 'fusion', wm: 'vista', vlm: 'q2', p: 76.4, r: 83.5, f1: 79.8, acc: 95.7 },
    { name: 'Vista + Qwen3.5-4B', kind: 'fusion', wm: 'vista', vlm: 'q4', p: 90.7, r: 68.9, f1: 78.3, acc: 96.1 },
    { name: 'V-JEPA2 + Qwen3.5-0.8B', kind: 'fusion', wm: 'vjepa', vlm: 'q08', p: 86.9, r: 74.2, f1: 80.1, acc: 96.3 },
    { name: 'V-JEPA2 + Qwen3-2B', kind: 'fusion', wm: 'vjepa', vlm: 'q2', p: 79.0, r: 82.4, f1: 80.7, acc: 96.0 },
    { name: 'V-JEPA2 + Qwen3.5-4B', kind: 'fusion', wm: 'vjepa', vlm: 'q4', p: 93.6, r: 70.1, f1: 80.2, acc: 96.5 },
  ];
  const LANES = [
    { kind: 'api', name: 'Chat APIs', note: 'zero-shot' },
    { kind: 'head', name: 'World model only', note: 'safety head' },
    { kind: 'vlm', name: 'VLM only', note: 'fine-tuned' },
    { kind: 'fusion', name: 'World model + VLM', note: 'ours' },
  ];
  const METRICS = { f1: 'F1', p: 'Precision', r: 'Recall', acc: 'Accuracy' };
  const WMS = { cosmos: { name: 'Cosmos', color: 'var(--cosmos)' }, vista: { name: 'Vista', color: 'var(--vista)' }, vjepa: { name: 'V-JEPA2', color: 'var(--vjepa)' } };
  const VLMS = { q08: 'Qwen3.5-0.8B', q2: 'Qwen3-2B', q4: 'Qwen3.5-4B' };

  // Table 2: zero-shot F1 with Qwen3-2B. Order: VLM only, Cosmos, Vista, V-JEPA2.
  const TRANSFER = {
    waymo: { name: 'Waymo (balanced subset)', f1: [58.1, 73.2, 56.6, 16.7] },
    dada: { name: 'DADA-2000', f1: [66.1, 67.8, 61.1, 61.2] },
    dota: { name: 'DoTA', f1: [80.6, 81.2, 75.4, 76.9] },
  };
  const FOUR = [
    { name: 'VLM only', color: 'var(--base)' },
    { name: 'Cosmos + VLM', color: 'var(--cosmos)' },
    { name: 'Vista + VLM', color: 'var(--vista)' },
    { name: 'V-JEPA2 + VLM', color: 'var(--vjepa)' },
  ];

  // Tables 7 and 8: [name, baseline errors fixed, new errors].
  const WHERE = {
    interaction: [['Lead vehicle', 525, 111], ['Crossing vehicle', 429, 128], ['None or unclear', 213, 41], ['Cut-in or merge', 154, 36], ['Pedestrian', 151, 47], ['Static obstacle, work zone', 44, 12], ['Cyclist', 17, 4], ['Oncoming or turning vehicle', 9, 2]],
    motion: [['Lane changes, merges', 568, 122], ['Crossing paths', 464, 145], ['Braking, stopping', 295, 62], ['Steady or unknown', 99, 24], ['Accelerating', 75, 17], ['Turning, cornering', 41, 11]],
  };

  // Figure 6, Table 6, Table 3 and Table 5.
  const four = values => values.map((value, i) => ({ name: FOUR[i].name, color: FOUR[i].color, value }));
  const MORE = {
    levels: {
      note: 'Safe, near miss, or collision, with Qwen3-2B. Every score improves; collisions stay the hardest class.',
      groups: [
        { name: 'Accuracy', bars: four([91.26, 94.90, 94.55, 95.57]) },
        { name: 'Macro F1', bars: four([54.04, 61.27, 59.62, 62.80]) },
        { name: 'Near-miss F1', bars: four([66.90, 75.46, 74.35, 77.27]) },
        { name: 'Collision F1', bars: four([0.00, 10.91, 7.27, 13.33]) },
      ],
    },
    actions: {
      note: 'F1 when both models are also told what the ego vehicle is doing. All nine configurations improve, by 1.18 to 4.56 points.',
      groups: [
        { name: 'Lane action given', bars: four([76.54, 79.89, 77.72, 80.08]) },
        { name: 'Longitudinal action given', bars: four([76.57, 79.31, 77.98, 79.59]) },
        { name: 'Lateral action given', bars: four([75.18, 79.74, 76.37, 78.49]) },
      ],
    },
    interface: {
      note: 'Feeding the VLM predicted features works about as well as feeding it decoded video frames, and trains faster.',
      figure: { src: 'assets/figures/interfaces.webp', label: 'See the three interfaces', caption: 'Predictive interfaces compared in the paper: decoded images, latent tokens, and both.' },
      groups: [
        { name: 'Cosmos: F1', bars: [{ name: 'Latent tokens', color: 'var(--ink)', value: 79.80 }, { name: 'Decoded images', color: 'var(--base)', value: 80.58 }] },
        { name: 'Vista: F1', bars: [{ name: 'Latent tokens', color: 'var(--ink)', value: 79.80 }, { name: 'Decoded images', color: 'var(--base)', value: 76.12 }] },
        { name: 'Cosmos: seconds per training step', max: 12, unit: ' s', bars: [{ name: 'Latent tokens', color: 'var(--ink)', value: 7.68 }, { name: 'Decoded images', color: 'var(--base)', value: 10.36 }] },
        { name: 'Vista: seconds per training step', max: 12, unit: ' s', bars: [{ name: 'Latent tokens', color: 'var(--ink)', value: 5.34 }, { name: 'Decoded images', color: 'var(--base)', value: 9.32 }] },
      ],
    },
    challenge: {
      note: 'Nexar collision prediction challenge, mAP on 1,344 test clips after challenge-specific fine-tuning. Single checkpoints scored offline, not leaderboard ranks.',
      groups: [
        { name: 'Full test', max: 1, digits: 3, bars: [{ name: 'VLM only', color: 'var(--base)', value: 0.79459 }, { name: 'Cosmos + VLM', color: 'var(--cosmos)', value: 0.92082 }] },
        { name: 'Private split', max: 1, digits: 3, bars: [{ name: 'VLM only', color: 'var(--base)', value: 0.78541 }, { name: 'Cosmos + VLM', color: 'var(--cosmos)', value: 0.93200 }] },
        { name: 'Public split', max: 1, digits: 3, bars: [{ name: 'VLM only', color: 'var(--base)', value: 0.80503 }, { name: 'Cosmos + VLM', color: 'var(--cosmos)', value: 0.91084 }] },
      ],
    },
  };

  const PIPE = {
    cosmos: { name: 'Cosmos-Predict2.5', kind: 'Generative video model', detail: 'Predicts the continuation in 7 denoising steps', tokens: 24 },
    vista: { name: 'Vista', kind: 'Generative driving model', detail: 'One denoising step through its U-Net', tokens: 8 },
    vjepa: { name: 'V-JEPA2', kind: 'Predicts features, not pixels', detail: 'A latent predictor fills in the future positions', tokens: 24 },
  };

  // Recorded Nexar clips: 0.8 s of history, then 3.2 s of outcome.
  const CLIPS = [
    { slug: 'minor_unsafe_01', name: 'Close crossing', cls: 'minor unsafe', text: 'A white SUV pulls across the ego path and continues ahead without contact.' },
    { slug: 'safe_01', name: 'Highway traffic', cls: 'safe', text: 'Vehicles keep their lanes and clearance through a highway work zone.' },
    { slug: 'very_unsafe_02', name: 'Intersection collision', cls: 'very unsafe', text: 'The ego vehicle collides with a crossing SUV.' },
    { slug: 'safe_03', name: 'Residential street', cls: 'safe', text: 'The ego vehicle passes pedestrians with clear separation.' },
    { slug: 'minor_unsafe_03', name: 'Close merge', cls: 'minor unsafe', text: 'A white van pulls across the ego path and merges ahead without contact.' },
    { slug: 'very_unsafe_01', game: false, name: 'Rear-end collision', cls: 'very unsafe', text: 'The ego vehicle strikes the SUV ahead.' },
    { slug: 'safe_02', name: 'Suburban traffic', cls: 'safe', text: 'Vehicles proceed along the marked lanes with separation.' },
    { slug: 'minor_unsafe_02', name: 'Crossing sedan', cls: 'minor unsafe', text: 'A gray sedan crosses close in front of the ego vehicle without contact.' },
    { slug: 'very_unsafe_03', game: false, name: 'Cross-traffic collision', cls: 'very unsafe', text: 'A crossing SUV strikes the front-right of the ego vehicle.' },
  ];
  const CLASS_LABEL = { safe: 'Safe', 'minor unsafe': 'Near miss', 'very unsafe': 'Collision' };
  const CLASS_PHRASE = { safe: 'safe driving', 'minor unsafe': 'a near miss', 'very unsafe': 'a collision' };
  const FORECASTS = [
    { slug: 'forecast_01', name: 'Merge from the right' },
    { slug: 'forecast_02', name: 'Cut-in at an overpass' },
    { slug: 'forecast_03', name: 'Night crossing' },
    { slug: 'forecast_04', name: 'Turn across our path' },
  ];
  const CUTOFF = 0.8;
  const DURATION = 4;

  // ---- Helpers ------------------------------------------------------------------------
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const el = (tag, props = {}, children = []) => {
    const node = document.createElement(tag);
    Object.entries(props).forEach(([key, value]) => {
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else if (key === 'style') Object.entries(value).forEach(([k, v]) => node.style.setProperty(k, v));
      else if (key === 'data') Object.entries(value).forEach(([k, v]) => { node.dataset[k] = v; });
      else node.setAttribute(key, value);
    });
    children.forEach(child => node.append(child));
    return node;
  };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const media = slug => `assets/media/${slug}`;
  function choose(group, button) {
    $$(`${group} button`).forEach(other => {
      const on = other === button;
      other.classList.toggle('is-on', on);
      other.setAttribute('aria-pressed', String(on));
    });
  }
  // Run `callback` once, the first time `target` scrolls into view.
  function onceVisible(target, callback, threshold = 0.25) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); callback(); }
    }, { threshold });
    observer.observe(target);
  }
  function whileVisible(target, onEnter, onLeave, threshold = 0.3) {
    new IntersectionObserver(entries => (entries[0].isIntersecting ? onEnter() : onLeave()), { threshold }).observe(target);
  }

  // ---- Site config --------------------------------------------------------------------
  $$('[data-paper]').forEach(link => { if (SITE.paperUrl) link.href = SITE.paperUrl; else link.hidden = true; });
  if (SITE.codeUrl) { $('#code-link').hidden = false; $('#code-link').href = SITE.codeUrl; }
  if (SITE.authors.length) {
    const authors = $('#authors');
    authors.hidden = false;
    SITE.authors.forEach((author, index) => {
      const marks = `${(author.aff || []).join(',')}${author.note ? '*' : ''}`;
      const item = el('span', { class: 'author' }, [
        author.url ? el('a', { href: author.url, target: '_blank', rel: 'noopener', text: author.name }) : author.name,
        ...(marks ? [el('sup', { text: marks })] : []),
        index < SITE.authors.length - 1 ? ',' : '',
      ]);
      authors.append(item, ' ');
    });
    const affiliations = $('#affiliations');
    affiliations.hidden = false;
    Object.entries(SITE.affiliations || {}).forEach(([key, name]) => affiliations.append(el('span', {}, [el('sup', { text: key }), name]), ' '));
    if (SITE.authorNote && SITE.authors.some(author => author.note)) affiliations.append(el('span', {}, [el('sup', { text: '*' }), SITE.authorNote]));
  }
  const bibtex = [
    `@article{${(SITE.authors[0] ? SITE.authors[0].name.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '') : 'anonymous')}${SITE.year}worldmodels,`,
    '  title  = {Do World Models Help Vision--Language Models Anticipate Driving Risks?},',
    `  author = {${SITE.authors.length ? SITE.authors.map(author => author.name).join(' and ') : 'Anonymous'}},`,
    `  year   = {${SITE.year}},`,
    `  note   = {${SITE.venue || 'Under review'}}`,
    '}',
  ].join('\n');
  $('#bibtex').textContent = bibtex;
  $('#copy-bibtex').addEventListener('click', async () => {
    const button = $('#copy-bibtex');
    try {
      await navigator.clipboard.writeText(bibtex);
      button.textContent = 'Copied';
    } catch {
      $('#cite').open = true;
      getSelection().selectAllChildren($('#bibtex'));
      button.textContent = 'Selected below';
    }
    setTimeout(() => { button.textContent = 'Copy BibTeX'; }, 2200);
  });

  // ---- Header and hero ----------------------------------------------------------------
  const heroVideo = $('#hero-video');
  const heroTimeline = $('#hero-timeline');
  let heroPaused = reduced.matches;
  let heroVisible = true;
  function syncHero() {
    if (heroPaused || !heroVisible || document.hidden) heroVideo.pause();
    else heroVideo.play().catch(() => { heroPaused = true; labelHeroPause(); });
  }
  function labelHeroPause() {
    $('#hero-pause').textContent = heroPaused ? 'Play video' : 'Pause video';
    $('#hero-pause').setAttribute('aria-pressed', String(heroPaused));
  }
  $('#hero-pause').addEventListener('click', () => { heroPaused = !heroPaused; labelHeroPause(); syncHero(); });
  (function heroTick() {
    const time = heroVideo.currentTime % DURATION;
    const future = time >= CUTOFF;
    heroTimeline.querySelector('.cut-bar').style.setProperty('--p', String(time / DURATION));
    if (heroTimeline.dataset.phase !== (future ? 'future' : 'observed')) {
      heroTimeline.dataset.phase = future ? 'future' : 'observed';
      $('#hero-phase').textContent = future ? 'The models never see this part' : 'The models see this much';
    }
    requestAnimationFrame(heroTick);
  })();
  whileVisible($('#hero'), () => { heroVisible = true; syncHero(); }, () => { heroVisible = false; syncHero(); }, 0.05);
  document.addEventListener('visibilitychange', syncHero);
  labelHeroPause();
  const header = $('#top');
  const onScroll = () => header.classList.toggle('is-solid', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const navLinks = new Map($$('.top-nav a').map(link => [link.hash.slice(1), link]));
  const navObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link, id) => (id === entry.target.id ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current')));
  }), { rootMargin: '-45% 0px -50% 0px' });
  navLinks.forEach((_, id) => navObserver.observe(document.getElementById(id)));
  navObserver.observe($('#hero'));

  // ---- Game ---------------------------------------------------------------------------
  // Clips marked `game: false` appear on the scene wall but not in the guessing game.
  const GAME_CLIPS = CLIPS.filter(clip => clip.game !== false);
  const game = $('#game');
  const gameVideo = $('#game-video');
  const gameState = { index: 0, guesses: GAME_CLIPS.map(() => null), visible: false };
  const isUnsafe = clip => clip.cls !== 'safe';
  const gameDots = GAME_CLIPS.map((clip, index) => {
    const button = el('button', { type: 'button', text: String(index + 1), 'aria-label': `Clip ${index + 1}` });
    button.addEventListener('click', () => { gameState.index = index; showClip(); });
    return button;
  });
  $('#game-dots').append(...gameDots);
  function playGameVideo() { if (gameState.visible) gameVideo.play().catch(() => {}); }
  function showClip() {
    const clip = GAME_CLIPS[gameState.index];
    const guess = gameState.guesses[gameState.index];
    const revealed = guess !== null;
    game.dataset.phase = revealed ? 'reveal' : 'guess';
    gameVideo.poster = `${media(clip.slug)}.jpg`;
    gameVideo.loop = !revealed;
    gameVideo.src = revealed ? `${media(clip.slug)}.mp4` : `${media(clip.slug)}-history.mp4`;
    gameVideo.setAttribute('aria-label', revealed ? `${clip.name}: recorded outcome` : `Clip ${gameState.index + 1}: the first 0.8 seconds`);
    $('#game-tag').textContent = revealed ? 'What happened' : '0.8 s, on repeat';
    $('#game-number').textContent = `Clip ${gameState.index + 1} of ${GAME_CLIPS.length}`;
    const answered = gameState.guesses.filter(value => value !== null).length;
    const right = GAME_CLIPS.filter((item, i) => gameState.guesses[i] !== null && (gameState.guesses[i] === 'unsafe') === isUnsafe(item)).length;
    $('#game-score').textContent = `Score ${right} / ${answered}`;
    $('#game-guess').hidden = revealed;
    $('#game-result').hidden = !revealed;
    if (revealed) {
      const correct = (guess === 'unsafe') === isUnsafe(clip);
      const verdict = $('#game-verdict');
      verdict.textContent = correct ? 'Good call.' : 'Not this time.';
      verdict.className = `verdict ${correct ? 'is-right' : 'is-wrong'}`;
      $('#game-detail').textContent = `You said ${guess}. Recorded as ${CLASS_PHRASE[clip.cls]}: ${clip.text}`;
      const next = gameState.guesses.findIndex(value => value === null);
      $('#game-next').hidden = next === -1;
    }
    gameDots.forEach((dot, index) => {
      const dotGuess = gameState.guesses[index];
      dot.className = '';
      if (index === gameState.index) dot.classList.add('is-current');
      if (dotGuess !== null) dot.classList.add((dotGuess === 'unsafe') === isUnsafe(GAME_CLIPS[index]) ? 'is-right' : 'is-wrong');
      dot.setAttribute('aria-pressed', String(index === gameState.index));
    });
    const final = $('#game-final');
    final.hidden = answered < GAME_CLIPS.length;
    if (answered === GAME_CLIPS.length) {
      final.replaceChildren(el('b', { text: `You called ${right} of ${GAME_CLIPS.length}.` }), ' On 25,967 validation clips, Cosmos + Qwen3-2B gets 95.6% right.');
    }
    playGameVideo();
  }
  $$('[data-guess]').forEach(button => button.addEventListener('click', () => {
    gameState.guesses[gameState.index] = button.dataset.guess;
    showClip();
    $('#game-next').hidden ? $('#game-replay').focus() : $('#game-next').focus();
  }));
  $('#game-next').addEventListener('click', () => {
    const order = GAME_CLIPS.map((_, i) => (gameState.index + 1 + i) % GAME_CLIPS.length);
    const next = order.find(i => gameState.guesses[i] === null);
    if (next !== undefined) { gameState.index = next; showClip(); }
  });
  $('#game-replay').addEventListener('click', () => { gameVideo.currentTime = 0; gameVideo.play().catch(() => {}); });
  (function gameTick() {
    $('#game-fill').parentElement.style.setProperty('--p', String(Math.min(1, gameVideo.currentTime / DURATION)));
    requestAnimationFrame(gameTick);
  })();
  whileVisible(game, () => { gameState.visible = true; if (!reduced.matches) playGameVideo(); }, () => { gameState.visible = false; gameVideo.pause(); });
  showClip();

  // ---- Forecast player: two clips on one clock ------------------------------------------
  const fc = $('#fc');
  const fcReal = $('#fc-real');
  const fcPred = $('#fc-pred');
  const fcSeek = $('#fc-seek');
  const fcToggle = $('#fc-toggle');
  const fcState = { scene: FORECASTS[0], loaded: false, visible: false, wants: !reduced.matches, rate: 0.5, timer: 0, pending: false, frame: 0 };
  function fcIcon(playing) {
    fcToggle.textContent = playing ? '❚❚' : '▶';
    fcToggle.setAttribute('aria-label', playing ? 'Pause' : 'Play');
  }
  function fcRender(time) {
    const clamped = Math.min(DURATION, Math.max(0, time));
    const future = clamped >= CUTOFF - 0.001;
    if (fc.dataset.phase !== (future ? 'future' : 'observed') || !$('#fc-real-label').textContent) {
      fc.dataset.phase = future ? 'future' : 'observed';
      $('#fc-real-label').textContent = future ? 'What happened' : 'Observed';
      $('#fc-pred-label').textContent = future ? 'World-model forecast' : 'Observed';
    }
    fcSeek.value = String(clamped);
    fcSeek.setAttribute('aria-valuetext', `${clamped.toFixed(1)} seconds, ${future ? 'future' : 'observed'}`);
    $('#fc-fill').parentElement.style.setProperty('--p', String(clamped / DURATION));
    $('#fc-time').textContent = future ? `+${(clamped - CUTOFF).toFixed(1)} s` : `−${(CUTOFF - clamped).toFixed(1)} s`;
  }
  function fcTick() {
    const time = fcReal.currentTime;
    if (!fcPred.seeking && Math.abs(fcPred.currentTime - time) > 0.1) fcPred.currentTime = time;
    fcRender(time);
    fcState.frame = fcReal.paused ? 0 : requestAnimationFrame(fcTick);
  }
  function fcLoad() {
    const scene = fcState.scene;
    clearTimeout(fcState.timer);
    fcState.pending = false;
    [fcReal, fcPred].forEach(video => { video.pause(); video.poster = `${media(scene.slug)}.jpg`; });
    if (fcState.loaded) {
      fcReal.src = `${media(scene.slug)}-recorded.mp4`;
      fcPred.src = `${media(scene.slug)}-predicted.mp4`;
      [fcReal, fcPred].forEach(video => { video.defaultPlaybackRate = fcState.rate; video.playbackRate = fcState.rate; });
    }
    $$('#fc-picker button').forEach(button => {
      const on = button.dataset.scene === scene.slug;
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-pressed', String(on));
    });
    fcIcon(false);
    fcRender(0);
  }
  async function fcPlay() {
    if (!fcState.loaded) { fcState.loaded = true; fcLoad(); }
    clearTimeout(fcState.timer);
    fcState.pending = false;
    if (fcReal.ended || fcReal.currentTime >= DURATION - 0.05) { fcReal.currentTime = 0; fcPred.currentTime = 0; }
    [fcReal, fcPred].forEach(video => { video.playbackRate = fcState.rate; });
    try {
      await Promise.all([fcReal.play(), fcPred.play()]);
      fcIcon(true);
      if (!fcState.frame) fcState.frame = requestAnimationFrame(fcTick);
    } catch { /* interrupted by a pause or scene change */ }
  }
  function fcPause() {
    clearTimeout(fcState.timer);
    fcState.pending = false;
    fcReal.pause();
    fcPred.pause();
    fcIcon(false);
  }
  fcReal.addEventListener('ended', () => {
    fcPred.pause();
    fcRender(DURATION);
    if (fcState.wants && fcState.visible) { fcState.pending = true; fcState.timer = setTimeout(fcPlay, 900); } else fcIcon(false);
  });
  fcToggle.addEventListener('click', () => {
    const playing = (!fcReal.paused && !fcReal.ended) || fcState.pending;
    fcState.wants = !playing;
    if (playing) fcPause(); else fcPlay();
  });
  $('#fc-speed').addEventListener('click', () => {
    fcState.rate = fcState.rate === 0.5 ? 1 : 0.5;
    $('#fc-speed').textContent = fcState.rate === 0.5 ? '0.5×' : '1×';
    [fcReal, fcPred].forEach(video => { video.defaultPlaybackRate = fcState.rate; video.playbackRate = fcState.rate; });
  });
  fcSeek.addEventListener('input', () => {
    if (!fcState.loaded) { fcState.loaded = true; fcLoad(); }
    fcState.wants = false;
    fcPause();
    const time = Math.min(Number(fcSeek.value), DURATION - 0.02);
    fcReal.currentTime = time;
    fcPred.currentTime = time;
    fcRender(Number(fcSeek.value));
  });
  // Clicking either screen toggles playback, like any video.
  [fcReal, fcPred].forEach(video => video.addEventListener('click', () => fcToggle.click()));
  $('#fc-picker').append(...FORECASTS.map(scene => {
    const button = el('button', { type: 'button', data: { scene: scene.slug } }, [
      el('img', { src: `${media(scene.slug)}.jpg`, alt: '', width: '768', height: '432', loading: 'lazy' }),
      el('span', { text: scene.name }),
    ]);
    button.addEventListener('click', () => {
      fcState.scene = scene;
      fcState.loaded = true;
      fcState.wants = true;
      fcLoad();
      fcPlay();
      fc.scrollIntoView({ block: 'nearest', behavior: reduced.matches ? 'auto' : 'smooth' });
    });
    return button;
  }));
  whileVisible(fc, () => { fcState.visible = true; if (fcState.wants) fcPlay(); }, () => { fcState.visible = false; fcPause(); }, 0.25);
  fcLoad();

  // ---- Pipeline -----------------------------------------------------------------------
  const pipe = $('#pipe');
  const pipeParts = $$('#pipe-flow > *');
  let pipeRun = 0;
  function setWorldModel(key) {
    const model = PIPE[key];
    pipe.dataset.wm = key;
    $('#wm-name').textContent = model.name;
    $('#wm-kind').textContent = model.kind;
    $('#wm-detail').textContent = model.detail;
    $('#token-count').textContent = `${model.tokens} future tokens`;
    const tokens = $('#tokens');
    tokens.dataset.count = String(model.tokens);
    tokens.replaceChildren(...Array.from({ length: model.tokens }, () => el('i')));
  }
  function runPipeline() {
    const run = ++pipeRun;
    const tokens = $$('#tokens i');
    const out = $('#out-box');
    if (reduced.matches) {
      pipeParts.forEach(part => part.classList.add('is-lit'));
      tokens.forEach(token => token.classList.add('is-lit'));
      out.classList.add('is-unsafe');
      return;
    }
    pipeParts.forEach(part => part.classList.remove('is-lit'));
    tokens.forEach(token => token.classList.remove('is-lit'));
    out.classList.remove('is-unsafe');
    const later = (delay, action) => setTimeout(() => { if (run === pipeRun) action(); }, delay);
    pipeParts.forEach((part, index) => later(index * 260, () => part.classList.add('is-lit')));
    tokens.forEach((token, index) => later(4 * 260 + index * (480 / tokens.length), () => token.classList.add('is-lit')));
    later(pipeParts.length * 260 + 250, () => out.classList.add('is-unsafe'));
  }
  $$('[data-wm]').forEach(button => button.addEventListener('click', () => {
    $$('[data-wm]').forEach(other => { const on = other === button; other.classList.toggle('is-on', on); other.setAttribute('aria-pressed', String(on)); });
    setWorldModel(button.dataset.wm);
    runPipeline();
  }));
  $('#pipe-run').addEventListener('click', runPipeline);
  setWorldModel('cosmos');
  pipeParts.forEach(part => part.classList.add('is-lit'));
  $$('#tokens i').forEach(token => token.classList.add('is-lit'));
  onceVisible(pipe, runPipeline, 0.4);

  // ---- Race: every model on one axis ----------------------------------------------------
  const race = $('#race');
  const raceState = { metric: 'f1', selected: MODELS.find(model => model.name === 'Cosmos-2B + Qwen3.5-0.8B'), seen: false };
  const raceLanes = LANES.map(lane => {
    const track = el('div', { class: 'lane-track' });
    const row = el('div', { class: 'lane' }, [el('div', { class: 'lane-name' }, [lane.name, el('small', { text: lane.note })]), track]);
    const dots = MODELS.filter(model => model.kind === lane.kind).map(model => {
      const dot = el('button', { type: 'button', class: 'dot', data: { kind: model.kind }, 'aria-label': model.name });
      if (model.wm) dot.dataset.wm = model.wm;
      dot.addEventListener('click', () => { raceState.selected = model; describeRace(); });
      return { model, dot };
    });
    track.append(...dots.map(item => item.dot));
    race.append(row);
    return { track, dots };
  });
  function describeRace() {
    const model = raceState.selected;
    raceLanes.forEach(lane => lane.dots.forEach(item => item.dot.classList.toggle('is-on', item.model === model)));
    $('#race-detail').replaceChildren(
      el('span', {}, [el('b', { text: model.name })]),
      ...Object.entries(METRICS).map(([key, label]) => el('span', { class: key === raceState.metric ? 'hit' : '', text: `${label} ${model[key].toFixed(1)}` })),
    );
  }
  function layoutRace() {
    const metric = raceState.metric;
    raceLanes.forEach(lane => {
      const width = lane.track.clientWidth;
      const size = lane.dots[0].dot.offsetWidth || 20;
      const gap = size + 2;
      const placed = [];
      [...lane.dots].sort((a, b) => a.model[metric] - b.model[metric]).forEach(item => {
        const x = item.model[metric] / 100 * width;
        let offset = 0;
        for (let step = 0; step < 12; step++) {
          offset = step === 0 ? 0 : (step % 2 ? -1 : 1) * Math.ceil(step / 2) * gap;
          if (!placed.some(other => Math.hypot(other.x - x, other.offset - offset) < gap)) break;
        }
        placed.push({ x, offset, item });
      });
      const reach = Math.max(...placed.map(point => Math.abs(point.offset)));
      const height = Math.max(52, reach * 2 + size + 22);
      lane.track.style.height = `${height}px`;
      placed.forEach(point => {
        point.item.dot.style.left = raceState.seen ? `${point.item.model[metric]}%` : '0%';
        point.item.dot.style.top = `${height / 2 + point.offset}px`;
      });
    });
  }
  $$('#race-metric button').forEach(button => button.addEventListener('click', () => {
    raceState.metric = button.dataset.metric;
    choose('#race-metric', button);
    layoutRace();
    describeRace();
  }));
  layoutRace();
  describeRace();
  onceVisible($('#race-card'), () => { raceState.seen = true; layoutRace(); });

  // ---- Pairings -----------------------------------------------------------------------
  const pairState = { metric: 'f1', focus: null, seen: false };
  const PAIR_RANGE = { f1: [50, 90], acc: [90, 98] };
  $('#pair-legend').append(...Object.entries(WMS).map(([key, wm]) => {
    const button = el('button', { type: 'button', data: { focus: key }, 'aria-pressed': 'false', style: { '--c': wm.color } }, [el('i'), `${wm.name} + VLM`]);
    button.addEventListener('click', () => {
      pairState.focus = pairState.focus === key ? null : key;
      $$('#pair-legend button').forEach(other => { const on = other.dataset.focus === pairState.focus; other.classList.toggle('is-on', on); other.setAttribute('aria-pressed', String(on)); });
      renderPairs();
    });
    return button;
  }));
  function renderPairs() {
    const metric = pairState.metric;
    const [low, high] = PAIR_RANGE[metric];
    const position = value => `${(value - low) / (high - low) * 100}%`;
    const describe = model => { $('#pair-note').textContent = `${model.name}: F1 ${model.f1.toFixed(1)}, precision ${model.p.toFixed(1)}, recall ${model.r.toFixed(1)}, accuracy ${model.acc.toFixed(1)}.`; };
    const groups = Object.entries(VLMS).map(([vlmKey, vlmName]) => {
      const baseline = MODELS.find(model => model.kind === 'vlm' && model.vlm === vlmKey);
      const lines = MODELS.filter(model => model.kind === 'fusion' && model.vlm === vlmKey).map(model => {
        const dim = pairState.focus && pairState.focus !== model.wm;
        const end = pairState.seen ? model[metric] : baseline[metric];
        const baseDot = el('button', { type: 'button', class: 'pdot pdot-base', 'aria-label': `${baseline.name} alone: ${baseline[metric].toFixed(1)}`, style: { left: position(baseline[metric]) } });
        const fusedDot = el('button', { type: 'button', class: 'pdot', 'aria-label': `${model.name}: ${model[metric].toFixed(1)}`, data: { to: position(model[metric]) }, style: { left: position(end) } });
        baseDot.addEventListener('click', () => describe(baseline));
        fusedDot.addEventListener('click', () => describe(model));
        return el('div', { class: `pline${dim ? ' is-dim' : ''}`, style: { '--c': WMS[model.wm].color } }, [
          el('div', { class: 'pair-track' }, [
            el('i', { class: 'pair-span', data: { to: `${(model[metric] - baseline[metric]) / (high - low) * 100}%` }, style: { left: position(baseline[metric]), width: `${(end - baseline[metric]) / (high - low) * 100}%` } }),
            baseDot, fusedDot,
          ]),
          el('span', { class: 'pair-value', text: model[metric].toFixed(1) }),
          el('span', { class: 'gain', title: model.name, text: `+${(model[metric] - baseline[metric]).toFixed(1)}` }),
        ]);
      });
      return el('div', { class: 'pair' }, [
        el('div', { class: 'pair-name' }, [vlmName, el('small', { text: `alone: ${baseline[metric].toFixed(1)}` })]),
        el('div', { class: 'plines' }, lines),
      ]);
    });
    const ticks = Array.from({ length: 5 }, (_, i) => el('span', { text: String(low + i * (high - low) / 4) }));
    $('#pairs').replaceChildren(...groups, el('div', { class: 'pair-axis' }, [el('div', {}, ticks)]));
    $('#pair-note').textContent = metric === 'f1'
      ? 'Grey dot: the VLM alone. Coloured dot: the same VLM with a world model. Gains of 5.2 to 24.3 F1 points.'
      : 'Grey dot: the VLM alone. Coloured dot: the same VLM with a world model. Gains of 0.3 to 5.0 accuracy points.';
  }
  $$('#pair-metric button').forEach(button => button.addEventListener('click', () => {
    pairState.metric = button.dataset.metric;
    choose('#pair-metric', button);
    renderPairs();
  }));
  renderPairs();
  // First reveal slides each coloured dot out from its baseline.
  onceVisible($('#pair-card'), () => requestAnimationFrame(() => {
    pairState.seen = true;
    $$('#pairs .pdot[data-to]').forEach(dot => { dot.style.left = dot.dataset.to; });
    $$('#pairs .pair-span').forEach(span => { span.style.width = span.dataset.to; });
  }));

  // ---- Bars ---------------------------------------------------------------------------
  function barRows(bars, { max = 100, digits = 1, unit = '' } = {}, seen = true) {
    return el('div', { class: 'bars' }, bars.map(bar => el('div', { class: 'bar' }, [
      el('span', { class: 'bar-name', text: bar.name }),
      el('div', { class: 'bar-track' }, [el('div', { class: 'bar-fill', style: { '--w': seen ? `${bar.value / max * 100}%` : '0%', '--c': bar.color }, data: { w: `${bar.value / max * 100}%` } })]),
      el('span', { class: 'bar-value', text: `${bar.value.toFixed(digits)}${unit}` }),
    ])));
  }
  const growBars = root => requestAnimationFrame(() => requestAnimationFrame(() => root.querySelectorAll('.bar-fill').forEach(fill => fill.style.setProperty('--w', fill.dataset.w))));

  let transferSeen = false;
  function renderTransfer(key) {
    const set = TRANSFER[key];
    const delta = set.f1[1] - set.f1[0];
    $('#transfer-delta').textContent = `+${delta.toFixed(1)}`;
    $('#transfer-caption').textContent = `F1 points for Cosmos + VLM on ${set.name}, zero-shot`;
    const rows = barRows(four(set.f1), {}, false);
    $('#transfer-bars').replaceChildren(...rows.children);
    if (transferSeen) growBars($('#transfer-bars'));
  }
  $$('#transfer-set button').forEach(button => button.addEventListener('click', () => { choose('#transfer-set', button); renderTransfer(button.dataset.set); }));
  renderTransfer('waymo');
  onceVisible($('#transfer-card'), () => { transferSeen = true; growBars($('#transfer-bars')); });

  let moreSeen = false;
  function renderMore(key) {
    const view = MORE[key];
    $('#more-bars').replaceChildren(...view.groups.map(group => el('div', { class: 'bar-group' }, [
      el('h4', { text: group.name }),
      barRows(group.bars, { max: group.max || 100, digits: group.digits || (group.unit ? 2 : 1), unit: group.unit || '' }, false),
    ])));
    $('#more-note').textContent = view.note;
    const figure = $('#more-figure');
    figure.hidden = !view.figure;
    if (view.figure) { figure.textContent = view.figure.label; figure.dataset.figure = view.figure.src; figure.dataset.caption = view.figure.caption; }
    if (moreSeen) growBars($('#more-bars'));
  }
  $$('#more-tabs button').forEach(button => button.addEventListener('click', () => { choose('#more-tabs', button); renderMore(button.dataset.more); }));
  renderMore('levels');
  onceVisible($('#more-card'), () => { moreSeen = true; growBars($('#more-bars')); });

  // ---- Waffle: one square per disagreement ----------------------------------------------
  const waffle = $('#waffle');
  const FIXED = 1542;
  const BROKEN = 381;
  function drawWaffle(progress = 1) {
    const total = FIXED + BROKEN;
    const columns = waffle.clientWidth < 420 ? 48 : 64;
    const rows = Math.ceil(total / columns);
    const ratio = window.devicePixelRatio || 1;
    const cell = waffle.clientWidth / columns;
    waffle.width = Math.round(waffle.clientWidth * ratio);
    waffle.height = Math.round(rows * cell * ratio);
    const context = waffle.getContext('2d');
    context.scale(ratio, ratio);
    const styles = getComputedStyle(document.documentElement);
    const green = styles.getPropertyValue('--green').trim();
    const red = styles.getPropertyValue('--red').trim();
    const limit = Math.round(total * progress);
    for (let i = 0; i < limit; i++) {
      context.fillStyle = i < FIXED ? green : red;
      const pad = Math.max(0.6, cell * 0.12);
      context.fillRect((i % columns) * cell + pad, Math.floor(i / columns) * cell + pad, cell - 2 * pad, cell - 2 * pad);
    }
  }
  let waffleSeen = false;
  drawWaffle(reduced.matches ? 1 : 0);
  onceVisible($('#fix-card'), () => {
    waffleSeen = true;
    if (reduced.matches) { drawWaffle(1); return; }
    const start = performance.now();
    (function step(now) {
      const progress = Math.min(1, (now - start) / 900);
      drawWaffle(progress);
      if (progress < 1) requestAnimationFrame(step);
    })(start);
  });

  // ---- Where prediction helps -----------------------------------------------------------
  let whereSeen = false;
  function renderWhere(key) {
    const rows = WHERE[key];
    const unit = Math.max(Math.max(...rows.map(row => row[1])) / 78, Math.max(...rows.map(row => row[2])) / 19);
    $('#diverge').replaceChildren(...rows.map(([name, fixed, broken]) => {
      const detail = el('span', { class: 'dv-detail', hidden: '', text: `${fixed} fixed, ${broken} new. Fusion is right in ${(fixed / (fixed + broken) * 100).toFixed(1)}% of these disagreements.` });
      const row = el('button', { type: 'button', class: 'dv', 'aria-expanded': 'false' }, [
        el('span', { class: 'dv-name', text: name }),
        el('span', { class: 'dv-track' }, [
          el('i', { class: 'dv-break', data: { w: `${broken / unit}%` }, style: { '--b': whereSeen ? `${broken / unit}%` : '0%' } }),
          el('i', { class: 'dv-fix', data: { w: `${fixed / unit}%` }, style: { '--f': whereSeen ? `${fixed / unit}%` : '0%' } }),
        ]),
        el('span', { class: 'dv-net', text: `+${fixed - broken}` }),
        detail,
      ]);
      row.addEventListener('click', () => {
        detail.hidden = !detail.hidden;
        row.setAttribute('aria-expanded', String(!detail.hidden));
      });
      return row;
    }));
  }
  const growWhere = () => requestAnimationFrame(() => requestAnimationFrame(() => {
    $$('#diverge .dv-break').forEach(bar => bar.style.setProperty('--b', bar.dataset.w));
    $$('#diverge .dv-fix').forEach(bar => bar.style.setProperty('--f', bar.dataset.w));
  }));
  $$('#where-group button').forEach(button => button.addEventListener('click', () => { choose('#where-group', button); renderWhere(button.dataset.group); }));
  renderWhere('interaction');
  onceVisible($('#where-card'), () => { whereSeen = true; growWhere(); });

  // ---- Scene wall and lightbox ----------------------------------------------------------
  const box = $('#box');
  const boxBody = $('#box-body');
  let boxOpener = null;
  function openBox(content, caption, opener) {
    boxOpener = opener;
    boxBody.replaceChildren(content);
    $('#box-caption').textContent = caption;
    box.showModal();
  }
  $('#box-close').addEventListener('click', () => box.close());
  box.addEventListener('click', event => { if (event.target === box) box.close(); });
  box.addEventListener('close', () => { boxBody.replaceChildren(); if (boxOpener) boxOpener.focus(); });
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-figure]');
    if (!trigger) return;
    openBox(el('img', { src: trigger.dataset.figure, alt: trigger.dataset.caption }), trigger.dataset.caption, trigger);
  });
  const wallClips = [...CLIPS].sort((a, b) => a.slug.localeCompare(b.slug)).sort((a, b) => ['safe', 'minor unsafe', 'very unsafe'].indexOf(a.cls) - ['safe', 'minor unsafe', 'very unsafe'].indexOf(b.cls));
  const tiles = wallClips.map(clip => {
    const video = el('video', { muted: '', loop: '', playsinline: '', preload: 'none', poster: `${media(clip.slug)}.jpg`, 'aria-hidden': 'true' });
    video.muted = true;
    const tile = el('button', { type: 'button', class: 'tile', data: { class: clip.cls }, 'aria-label': `${clip.name}, ${CLASS_LABEL[clip.cls]}. Open video.` }, [
      el('div', { class: 'crop' }, [video]),
      el('span', {}, [clip.name, el('em', { text: CLASS_LABEL[clip.cls] })]),
    ]);
    const start = () => { if (!video.getAttribute('src')) video.src = `${media(clip.slug)}.mp4`; video.play().catch(() => {}); };
    const stop = () => video.pause();
    tile.addEventListener('pointerenter', start);
    tile.addEventListener('pointerleave', stop);
    tile.addEventListener('focus', start);
    tile.addEventListener('blur', stop);
    tile.addEventListener('click', () => {
      stop();
      const player = el('video', { controls: '', autoplay: '', loop: '', playsinline: '', src: `${media(clip.slug)}.mp4`, 'aria-label': clip.name });
      player.muted = true;
      openBox(el('div', { class: 'crop' }, [player]), `${clip.name}. ${CLASS_LABEL[clip.cls]}: ${clip.text}`, tile);
    });
    return tile;
  });
  $('#wall').append(...tiles);
  $$('#wall-filter button').forEach(button => button.addEventListener('click', () => {
    choose('#wall-filter', button);
    tiles.forEach(tile => { tile.hidden = button.dataset.filter !== 'all' && tile.dataset.class !== button.dataset.filter; });
  }));

  // ---- Resize -------------------------------------------------------------------------
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { layoutRace(); drawWaffle(waffleSeen || reduced.matches ? 1 : 0); }, 120);
  });
})();
