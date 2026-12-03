import './roulette.css';
import { currentAccount, toolRequest } from './tools-client.js';
import {
  DEFAULT_PARTICIPANTS_TEXT,
  SPIN_EASING_CSS,
  TRANSLATIONS,
  WHEEL_PALETTE,
  evaluateSpinEasing,
  evaluateSpinVelocity,
  parseParticipants,
  pickWinnerIndex,
  shuffleList,
} from './roulette-logic.js';

const STORAGE = {
  raw: 'scrum-tools:roulette:raw:v1',
  lang: 'scrum-tools:roulette:lang:v1',
  muted: 'scrum-tools:roulette:muted:v1',
  elimination: 'scrum-tools:roulette:elimination:v1',
  done: 'scrum-tools:roulette:done:v1',
  absent: 'scrum-tools:roulette:absent:v1',
  history: 'scrum-tools:roulette:history:v1',
};

function readStorage(key, fallback) {
  try {
    const val = window.localStorage.getItem(key);
    return val === null ? fallback : JSON.parse(val);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private mode issues
  }
}

function svgIcon(pathD, size = 15) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', pathD);
  svg.append(path);
  return svg;
}

const ICONS = {
  soundOn: 'M11 5L6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14',
  soundOff: 'M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6',
  share: 'M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13',
  shuffle: 'M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5',
  reset: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
  play: 'M6 4l14 8-14 8V4z',
};

function createAudioEngine() {
  let ctx = null;
  function ensure() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  return {
    tick(muted, intensity = 0.08) {
      if (muted) return;
      const c = ensure();
      if (!c) return;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(760, c.currentTime);
      osc.frequency.exponentialRampToValueAtTime(140, c.currentTime + 0.045);
      gain.gain.setValueAtTime(Math.min(0.14, Math.max(0.03, intensity)), c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.045);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start();
      osc.stop(c.currentTime + 0.05);
    },
    switchMode(muted) {
      if (muted) return;
      const c = ensure();
      if (!c) return;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, c.currentTime);
      osc.frequency.exponentialRampToValueAtTime(620, c.currentTime + 0.08);
      gain.gain.setValueAtTime(0.05, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start();
      osc.stop(c.currentTime + 0.09);
    },
    win(muted) {
      if (muted) return;
      const c = ensure();
      if (!c) return;
      const notes = [392.0, 523.25, 659.25, 783.99, 1046.5];
      const now = c.currentTime;
      notes.forEach((freq, i) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = i === notes.length - 1 ? 'triangle' : 'sine';
        osc.frequency.value = freq;
        const start = now + i * 0.085;
        const duration = i === notes.length - 1 ? 0.55 : 0.22;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.09, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(start);
        osc.stop(start + duration);
      });
    },
  };
}

export async function mountRoulette(rootElement, initialMode = 'daily') {
  const params = new URLSearchParams(window.location.search);
  const urlMode = params.get('roulette');
  const startMode =
    urlMode === 'retro' || initialMode === 'retro' ? 'retro' : 'daily';

  // Migrate only the history entries whose original ceremony is known.
  let account = await currentAccount(), accountReady = false, saveQueue = Promise.resolve();
  const modeKey=(key,mode)=>key+':'+mode+':'+(account?account.uid:'guest');
  function readMode(key,mode,fallback){return readStorage(modeKey(key,mode),fallback);}
  function writeMode(key,value){writeStorage(modeKey(key,state.mode),value);if(account&&accountReady)queueSave();}
  const legacyHistory=readStorage(STORAGE.history,[]);
  for(const mode of ['daily','retro']){
    const k=STORAGE.history+':'+mode+':guest';
    if(readStorage(k,null)===null)writeStorage(k,Array.isArray(legacyHistory)?legacyHistory.filter(h=>h.mode===mode).slice(0,15):[]);
  }
  const savedRaw = readMode(STORAGE.raw,startMode,account?DEFAULT_PARTICIPANTS_TEXT:readStorage(STORAGE.raw,DEFAULT_PARTICIPANTS_TEXT));
  const state = {
    mode: startMode,
    lang: TRANSLATIONS[readStorage(STORAGE.lang, 'fr')]
      ? readStorage(STORAGE.lang, 'fr')
      : 'fr',
    muted: Boolean(readStorage(STORAGE.muted, false)),
    elimination: Boolean(readMode(STORAGE.elimination,startMode,true)),
    rawText: typeof savedRaw === 'string' ? savedRaw : DEFAULT_PARTICIPANTS_TEXT,
    participants: [],
    doneKeys: new Set(readMode(STORAGE.done,startMode,[])),
    absentKeys: new Set(readMode(STORAGE.absent,startMode,[])),
    history: Array.isArray(readMode(STORAGE.history,startMode,[]))
      ? readMode(STORAGE.history,startMode,[])
      : [],
    rotation: 0,
    isSpinning: false,
    currentWinner: null,
  };

  state.participants = parseParticipants(state.rawText);

  const audio = createAudioEngine();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Build structural DOM once
  rootElement.replaceChildren();
  const wrapper = document.createElement('div');
  wrapper.className = 'roulette-app';
  wrapper.dataset.mode = state.mode;

  // Fireworks overlay canvas (idle when empty)
  const fxCanvas = document.createElement('canvas');
  fxCanvas.className = 'roulette-fx-canvas';
  fxCanvas.setAttribute('aria-hidden', 'true');
  const fxCtx = fxCanvas.getContext('2d');

  // Toast
  const toastEl = document.createElement('div');
  toastEl.className = 'roulette-toast';
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');

  // Header
  const header = document.createElement('header');
  header.className = 'roulette-header';
  const headerInner = document.createElement('div');
  headerInner.className = 'roulette-header-inner';

  const headerLeft = document.createElement('div');
  headerLeft.className = 'roulette-header-left';

  const brand = document.createElement('a');
  brand.className = 'brand';
  brand.href = '/';
  brand.setAttribute('aria-label', 'Scrum Tools accueil');
  brand.append('SCRUM');
  const brandSpan = document.createElement('span');
  brandSpan.textContent = 'TOOLS';
  const brandMark = document.createElement('i');
  brand.append(brandSpan, brandMark);

  const backLink = document.createElement('a');
  backLink.className = 'roulette-crumb rl-hide-sm';
  backLink.href = '/';

  headerLeft.append(brand, backLink);

  const controls = document.createElement('div');
  controls.className = 'roulette-controls';

  const langSelect = document.createElement('select');
  langSelect.className = 'rl-select';
  langSelect.setAttribute('aria-label', 'Langue');
  for (const [code, label] of [
    ['fr', 'FR'],
    ['en', 'EN'],
    ['es', 'ES'],
    ['de', 'DE'],
    ['jp', 'JP'],
    ['cn', 'CN'],
  ]) {
    const opt = document.createElement('option');
    opt.value = code;
    opt.textContent = label;
    langSelect.append(opt);
  }
  langSelect.value = state.lang;

  const soundBtn = document.createElement('button');
  soundBtn.type = 'button';
  soundBtn.className = 'rl-icon-btn';

  const shareBtn = document.createElement('button');
  shareBtn.type = 'button';
  shareBtn.className = 'rl-icon-btn';

  const portalLink = document.createElement('a');
  portalLink.className = 'rl-icon-btn rl-hide-sm';
  portalLink.href = '/?app=1&return='+encodeURIComponent('/?roulette='+state.mode);
  portalLink.style.textDecoration = 'none';

  const copyRosterBtn=document.createElement('button');
  copyRosterBtn.type='button';copyRosterBtn.className='rl-icon-btn';copyRosterBtn.textContent='Copier la liste';copyRosterBtn.title='Copier uniquement les noms affichés, sans adresses email';
  copyRosterBtn.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(state.participants.map(p=>p.label).join('\n'));showToast('Liste copiée, sans adresses email.');}catch{showToast('Copie impossible.');}});
  controls.append(langSelect, soundBtn, shareBtn, copyRosterBtn, portalLink);
  headerInner.append(headerLeft, controls);
  header.append(headerInner);

  // Main container
  const shell = document.createElement('div');
  shell.className = 'roulette-shell';

  // Top title + mode switcher
  const topBar = document.createElement('div');
  topBar.className = 'roulette-top';

  const titleBlock = document.createElement('div');
  titleBlock.className = 'roulette-title-block';

  const eyebrow = document.createElement('p');
  eyebrow.className = 'eyebrow roulette-eyebrow';

  const mainHeading = document.createElement('h1');
  const subtitle = document.createElement('p');
  titleBlock.append(eyebrow, mainHeading, subtitle);

  const modeSwitch = document.createElement('div');
  modeSwitch.className = 'roulette-mode-switch';
  modeSwitch.setAttribute('role', 'group');
  modeSwitch.setAttribute('aria-label', 'Mode de cérémonie');

  const btnDaily = document.createElement('button');
  btnDaily.type = 'button';
  btnDaily.className = 'roulette-mode-btn';
  btnDaily.dataset.modeBtn = 'daily';

  const btnRetro = document.createElement('button');
  btnRetro.type = 'button';
  btnRetro.className = 'roulette-mode-btn';
  btnRetro.dataset.modeBtn = 'retro';

  modeSwitch.append(btnDaily, btnRetro);
  topBar.append(titleBlock, modeSwitch);

  // 2-column workspace
  const workspace = document.createElement('div');
  workspace.className = 'roulette-workspace';

  // Left: Wheel stage
  const stage = document.createElement('section');
  stage.className = 'roulette-stage';
  stage.setAttribute('aria-label', 'Roulette de tirage au sort');

  const stageMeta = document.createElement('div');
  stageMeta.className = 'roulette-stage-meta';
  const stageMetaLeft = document.createElement('span');
  const stageMetaRight = document.createElement('span');
  stageMetaRight.style.fontVariantNumeric = 'tabular-nums';
  stageMeta.append(stageMetaLeft, stageMetaRight);

  const wheelWrap = document.createElement('div');
  wheelWrap.className = 'roulette-wheel-wrap';
  wheelWrap.setAttribute('data-testid', 'roulette-wheel-wrap');

  const pointerSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  pointerSvg.setAttribute('class', 'roulette-pointer');
  pointerSvg.setAttribute('viewBox', '0 0 34 38');
  pointerSvg.setAttribute('aria-hidden', 'true');
  const pointerPoly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
  pointerPoly.setAttribute('points', '17,36 3,3 31,3');
  pointerPoly.setAttribute('stroke', '#090e16');
  pointerPoly.setAttribute('stroke-width', '2.5');
  pointerSvg.append(pointerPoly);

  const wheelCanvas = document.createElement('canvas');
  wheelCanvas.className = 'roulette-wheel-canvas';
  wheelCanvas.setAttribute('data-testid', 'roulette-canvas');
  const wheelCtx = wheelCanvas.getContext('2d');

  const hubBtn = document.createElement('button');
  hubBtn.type = 'button';
  hubBtn.className = 'roulette-hub';
  hubBtn.textContent = 'GO';

  const emptyOverlay = document.createElement('div');
  emptyOverlay.className = 'roulette-empty';
  emptyOverlay.hidden = true;
  const emptyTitle = document.createElement('strong');
  const emptySub = document.createElement('span');
  emptyOverlay.append(emptyTitle, emptySub);

  wheelWrap.append(pointerSvg, wheelCanvas, hubBtn, emptyOverlay);

  const spinActions = document.createElement('div');
  spinActions.className = 'roulette-spin-actions';

  const spinBtn = document.createElement('button');
  spinBtn.type = 'button';
  spinBtn.className = 'roulette-spin-btn';
  spinBtn.setAttribute('data-testid', 'spin-button');

  const shortcutHint = document.createElement('span');
  shortcutHint.className = 'roulette-shortcut';

  spinActions.append(spinBtn, shortcutHint);
  stage.append(stageMeta, wheelWrap, spinActions);

  // Right: Sidebar (Participants + History)
  const sidebar = document.createElement('aside');
  sidebar.className = 'roulette-sidebar';

  // Panel 1: Participants
  const teamPanel = document.createElement('section');
  teamPanel.className = 'roulette-panel';

  const teamHead = document.createElement('div');
  teamHead.className = 'roulette-panel-head';
  const teamTitle = document.createElement('h2');
  const teamCount = document.createElement('span');
  teamCount.className = 'roulette-meta-count';
  teamCount.setAttribute('data-testid', 'active-count');
  teamHead.append(teamTitle, teamCount);

  const textareaLabel = document.createElement('label');
  textareaLabel.className = 'roulette-label';
  textareaLabel.htmlFor = 'roulette-input';

  const textarea = document.createElement('textarea');
  textarea.id = 'roulette-input';
  textarea.className = 'roulette-textarea';
  textarea.value = state.rawText;

  const formActions = document.createElement('div');
  formActions.className = 'roulette-form-actions';

  const applyBtn = document.createElement('button');
  applyBtn.type = 'button';
  applyBtn.className = 'rl-btn rl-btn-primary';

  const shuffleBtn = document.createElement('button');
  shuffleBtn.type = 'button';
  shuffleBtn.className = 'rl-btn';

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.className = 'rl-btn rl-btn-danger';

  formActions.append(applyBtn, shuffleBtn, clearBtn);

  const divider = document.createElement('hr');
  divider.className = 'roulette-divider';

  const toggleRow = document.createElement('div');
  toggleRow.className = 'roulette-toggle-row';

  const elimLabel = document.createElement('label');
  elimLabel.className = 'roulette-checkbox';
  const elimInput = document.createElement('input');
  elimInput.type = 'checkbox';
  elimInput.checked = state.elimination;
  const elimText = document.createElement('span');
  elimLabel.append(elimInput, elimText);

  const resetRoundBtn = document.createElement('button');
  resetRoundBtn.type = 'button';
  resetRoundBtn.className = 'rl-btn';

  toggleRow.append(elimLabel, resetRoundBtn);

  const rosterHint = document.createElement('p');
  rosterHint.className = 'roulette-roster-hint';

  const rosterList = document.createElement('div');
  rosterList.className = 'roulette-roster';
  rosterList.setAttribute('data-testid', 'roster-list');

  teamPanel.append(
    teamHead,
    textareaLabel,
    textarea,
    formActions,
    divider,
    toggleRow,
    rosterHint,
    rosterList
  );

  // Panel 2: History
  const historyPanel = document.createElement('section');
  historyPanel.className = 'roulette-panel';

  const historyHead = document.createElement('div');
  historyHead.className = 'roulette-panel-head';
  const historyTitle = document.createElement('h2');
  const clearHistoryBtn = document.createElement('button');
  clearHistoryBtn.type = 'button';
  clearHistoryBtn.className = 'rl-btn';
  historyHead.append(historyTitle, clearHistoryBtn);

  const historyList = document.createElement('ul');
  historyList.className = 'roulette-history-list';
  historyList.setAttribute('data-testid', 'history-list');

  const historyEmpty = document.createElement('p');
  historyEmpty.className = 'roulette-history-empty';

  historyPanel.append(historyHead, historyList, historyEmpty);
  sidebar.append(teamPanel, historyPanel);

  workspace.append(stage, sidebar);

  // Collapsible Import Guide
  const guide = document.createElement('details');
  guide.className = 'roulette-guide';
  const guideSummary = document.createElement('summary');
  const guideGrid = document.createElement('div');
  guideGrid.className = 'roulette-guide-grid';

  const gGoogle = document.createElement('div');
  gGoogle.className = 'roulette-guide-item';
  const gGoogleH = document.createElement('strong');
  gGoogleH.textContent = 'Google Agenda';
  const gGoogleP = document.createElement('p');
  gGoogle.append(gGoogleH, gGoogleP);

  const gOutlook = document.createElement('div');
  gOutlook.className = 'roulette-guide-item';
  const gOutlookH = document.createElement('strong');
  gOutlookH.textContent = 'Outlook / Teams';
  const gOutlookP = document.createElement('p');
  gOutlook.append(gOutlookH, gOutlookP);

  const gExcel = document.createElement('div');
  gExcel.className = 'roulette-guide-item';
  const gExcelH = document.createElement('strong');
  gExcelH.textContent = 'Excel / Sheets';
  const gExcelP = document.createElement('p');
  gExcel.append(gExcelH, gExcelP);

  guideGrid.append(gGoogle, gOutlook, gExcel);
  guide.append(guideSummary, guideGrid);

  shell.append(topBar, workspace, guide);

  // Winner Modal
  const modalBackdrop = document.createElement('div');
  modalBackdrop.className = 'roulette-modal-backdrop';
  modalBackdrop.hidden = true;
  modalBackdrop.setAttribute('role', 'dialog');
  modalBackdrop.setAttribute('aria-modal', 'true');
  modalBackdrop.setAttribute('aria-labelledby', 'roulette-winner-name');
  modalBackdrop.setAttribute('data-testid', 'winner-modal');

  const modalCard = document.createElement('div');
  modalCard.className = 'roulette-modal';

  const modalKicker = document.createElement('p');
  modalKicker.className = 'roulette-modal-kicker';

  const modalWinner = document.createElement('h2');
  modalWinner.id = 'roulette-winner-name';
  modalWinner.className = 'roulette-modal-winner';
  modalWinner.setAttribute('data-testid', 'winner-name');

  const modalActions = document.createElement('div');
  modalActions.className = 'roulette-modal-actions';

  const modalExcludeBtn = document.createElement('button');
  modalExcludeBtn.type = 'button';
  modalExcludeBtn.className = 'roulette-spin-btn';
  modalExcludeBtn.style.width = '100%';

  const modalSecondaryRow = document.createElement('div');
  modalSecondaryRow.className = 'roulette-modal-secondary-row';

  const modalKeepBtn = document.createElement('button');
  modalKeepBtn.type = 'button';
  modalKeepBtn.className = 'rl-btn';

  const modalSpinAgainBtn = document.createElement('button');
  modalSpinAgainBtn.type = 'button';
  modalSpinAgainBtn.className = 'rl-btn';

  modalSecondaryRow.append(modalKeepBtn, modalSpinAgainBtn);
  modalActions.append(modalExcludeBtn, modalSecondaryRow);
  modalCard.append(modalKicker, modalWinner, modalActions);
  modalBackdrop.append(modalCard);

  wrapper.append(fxCanvas, header, shell, modalBackdrop, toastEl);
  rootElement.append(wrapper);

  // Helper getters
  function t() {
    return TRANSLATIONS[state.lang] || TRANSLATIONS.fr;
  }

  function getActiveParticipants() {
    return state.participants.filter(
      (p) => !state.doneKeys.has(p.key) && !state.absentKeys.has(p.key)
    );
  }

  let toastTimer = null;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('show');
    }, 3000);
  }

  function syncUrlMode() {
    const url = new URL(window.location.href);
    url.searchParams.set('roulette', state.mode);
    window.history.replaceState({}, '', url);
  }

  // Confetti particle system (runs RAF only while confetti pieces are active)
  let particles = [];
  let fxRafId = null;
  let fxWaveTimeouts = [];
  let fxLastFrame = 0;

  function resizeFx() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxCanvas.width = Math.floor(window.innerWidth * dpr);
    fxCanvas.height = Math.floor(window.innerHeight * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function stepFx(now) {
    const dt = fxLastFrame ? Math.min(2, (now - fxLastFrame) / 16.67) : 1;
    fxLastFrame = now;

    const width = window.innerWidth;
    const height = window.innerHeight;
    fxCtx.clearRect(0, 0, width, height);

    const next = [];
    for (const p of particles) {
      p.age += dt;
      p.vx *= Math.pow(0.985, dt);
      p.vy = Math.min(p.vy * Math.pow(0.992, dt) + p.gravity * dt, 7.5);
      p.wobble += p.wobbleSpeed * dt;
      p.x += (p.vx + Math.sin(p.wobble) * p.wobbleAmp) * dt;
      p.y += p.vy * dt;
      p.rotation += p.spin * dt;
      p.tilt += p.tiltSpeed * dt;

      const lifeRatio = p.age / p.maxAge;
      const alpha =
        lifeRatio > 0.72 ? Math.max(0, 1 - (lifeRatio - 0.72) / 0.28) : 1;

      if (alpha > 0.02 && p.y < height + 40 && p.x > -60 && p.x < width + 60) {
        fxCtx.save();
        fxCtx.globalAlpha = alpha;
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rotation);
        const scaleY = Math.cos(p.tilt);
        fxCtx.scale(1, Math.abs(scaleY) < 0.15 ? 0.15 : scaleY);
        fxCtx.fillStyle = p.color;

        if (p.shape === 'circle') {
          fxCtx.beginPath();
          fxCtx.arc(0, 0, p.w * 0.45, 0, Math.PI * 2);
          fxCtx.fill();
        } else {
          fxCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        fxCtx.restore();
        next.push(p);
      }
    }

    particles = next;
    if (particles.length > 0) {
      fxRafId = window.requestAnimationFrame(stepFx);
    } else {
      fxRafId = null;
      fxLastFrame = 0;
      fxCtx.clearRect(0, 0, width, height);
    }
  }

  function spawnConfettiBurst(originX, originY, count, baseAngle, spread, speedMin, speedMax, colors) {
    const shapes = ['rect', 'rect', 'ribbon', 'circle'];
    for (let i = 0; i < count; i += 1) {
      const angle = baseAngle + (Math.random() - 0.5) * spread;
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      const shape = shapes[i % shapes.length];
      const w = shape === 'ribbon' ? 12 + Math.random() * 6 : 7 + Math.random() * 5;
      const h = shape === 'ribbon' ? 4 + Math.random() * 2 : 5 + Math.random() * 4;
      particles.push({
        x: originX + (Math.random() - 0.5) * 24,
        y: originY + (Math.random() - 0.5) * 24,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 0.15 + Math.random() * 0.08,
        w,
        h,
        shape,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.18,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 0.1 + Math.random() * 0.14,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.06 + Math.random() * 0.07,
        wobbleAmp: 0.6 + Math.random() * 1.1,
        age: 0,
        maxAge: 145 + Math.random() * 75,
      });
    }
  }

  function launchCelebration() {
    if (reducedMotion) return;
    fxWaveTimeouts.forEach((id) => window.clearTimeout(id));
    fxWaveTimeouts = [];
    resizeFx();

    const colors =
      state.mode === 'retro'
        ? ['#ff853b', '#f3a5cf', '#ffd166', '#32d9f4', '#a78bfa', '#ffffff']
        : ['#32d9f4', '#ff853b', '#ffd166', '#34d399', '#f472b6', '#ffffff'];

    const w = window.innerWidth;
    const h = window.innerHeight;

    // Wave 1: twin side cannons + central celebratory burst
    spawnConfettiBurst(w * 0.08, h * 0.68, 52, -Math.PI * 0.32, 0.65, 8.5, 16.5, colors);
    spawnConfettiBurst(w * 0.92, h * 0.68, 52, -Math.PI * 0.68, 0.65, 8.5, 16.5, colors);
    spawnConfettiBurst(w * 0.5, h * 0.36, 48, -Math.PI * 0.5, Math.PI * 1.5, 4.5, 11.5, colors);

    // Wave 2: top shower 260ms later for lasting festive fall
    const waveId = window.setTimeout(() => {
      const cw = window.innerWidth;
      spawnConfettiBurst(cw * 0.25, -10, 26, Math.PI * 0.5, 0.9, 2.5, 6.5, colors);
      spawnConfettiBurst(cw * 0.5, -10, 28, Math.PI * 0.5, 1.0, 2.5, 6.5, colors);
      spawnConfettiBurst(cw * 0.75, -10, 26, Math.PI * 0.5, 0.9, 2.5, 6.5, colors);
      if (!fxRafId) {
        fxLastFrame = 0;
        fxRafId = window.requestAnimationFrame(stepFx);
      }
    }, 260);
    fxWaveTimeouts.push(waveId);

    if (!fxRafId) {
      fxLastFrame = 0;
      fxRafId = window.requestAnimationFrame(stepFx);
    }
  }

  // HiDPI Wheel rendering
  function drawWheel() {
    const active = getActiveParticipants();
    const rect = wheelWrap.getBoundingClientRect();
    const cssSize = Math.max(240, Math.round(rect.width || 420));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (wheelCanvas.width !== cssSize * dpr || wheelCanvas.height !== cssSize * dpr) {
      wheelCanvas.width = cssSize * dpr;
      wheelCanvas.height = cssSize * dpr;
    }

    wheelCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    wheelCtx.clearRect(0, 0, cssSize, cssSize);

    const cx = cssSize / 2;
    const cy = cssSize / 2;
    const radius = cssSize / 2 - 12;

    // Outer metallic ring
    wheelCtx.beginPath();
    wheelCtx.arc(cx, cy, radius + 5, 0, Math.PI * 2);
    wheelCtx.fillStyle = '#0c141f';
    wheelCtx.fill();
    wheelCtx.lineWidth = 2;
    wheelCtx.strokeStyle = state.mode === 'retro' ? '#ff853b88' : '#32d9f488';
    wheelCtx.stroke();

    if (active.length === 0) {
      return;
    }

    const sliceAngle = (Math.PI * 2) / active.length;

    active.forEach((person, i) => {
      const startAngle = i * sliceAngle;
      const endAngle = startAngle + sliceAngle;

      wheelCtx.beginPath();
      wheelCtx.moveTo(cx, cy);
      wheelCtx.arc(cx, cy, radius, startAngle, endAngle);
      wheelCtx.closePath();

      const colorIndex = state.mode === 'retro' ? (i + 2) % WHEEL_PALETTE.length : i % WHEEL_PALETTE.length;
      wheelCtx.fillStyle = WHEEL_PALETTE[colorIndex];
      wheelCtx.fill();

      wheelCtx.lineWidth = 2;
      wheelCtx.strokeStyle = '#090e16';
      wheelCtx.stroke();

      // Label
      wheelCtx.save();
      wheelCtx.translate(cx, cy);
      wheelCtx.rotate(startAngle + sliceAngle / 2);
      wheelCtx.textAlign = 'right';
      wheelCtx.textBaseline = 'middle';
      wheelCtx.fillStyle = '#f8fafc';

      let fontSize = 18;
      if (active.length > 8) fontSize = 15;
      if (active.length > 14) fontSize = 12;
      if (cssSize < 320) fontSize = Math.max(11, fontSize - 3);

      wheelCtx.font = `700 ${fontSize}px Inter, system-ui, sans-serif`;
      const maxLabelChars = active.length > 12 ? 12 : 16;
      const text =
        person.label.length > maxLabelChars
          ? `${person.label.slice(0, maxLabelChars - 1)}…`
          : person.label;

      wheelCtx.shadowColor = 'rgba(0,0,0,0.45)';
      wheelCtx.shadowBlur = 4;
      const maxWidth = Math.max(60, radius - 78);
      wheelCtx.fillText(text, radius - 34, 0, maxWidth);
      wheelCtx.restore();
    });

    if (!state.isSpinning) {
      wheelCanvas.style.transform = `rotate(${state.rotation}rad)`;
    }
  }

  // UI render
  function renderUI() {
    const tr = t();
    const active = getActiveParticipants();
    const total = state.participants.length;

    wrapper.dataset.mode = state.mode;
    pointerPoly.setAttribute('fill', state.mode === 'retro' ? '#32d9f4' : '#ff853b');

    backLink.textContent = `← ${tr.backHome}`;
    portalLink.textContent = account?'Mon compte':tr.openPortal;
    portalLink.href=account?'/?app=1':'/?app=1&return='+encodeURIComponent('/?roulette='+state.mode);

    soundBtn.replaceChildren(
      svgIcon(state.muted ? ICONS.soundOff : ICONS.soundOn, 15),
      document.createTextNode(state.muted ? '' : '')
    );
    soundBtn.setAttribute('aria-label', state.muted ? tr.soundOff : tr.soundOn);
    soundBtn.title = state.muted ? tr.soundOff : tr.soundOn;

    shareBtn.replaceChildren(svgIcon(ICONS.share, 15));
    const shareLabel = document.createElement('span');
    shareLabel.className = 'rl-hide-sm';
    shareLabel.textContent = tr.shareBtn;
    shareBtn.append(shareLabel);
    shareBtn.setAttribute('aria-label', tr.shareBtn);

    eyebrow.textContent =
      state.mode === 'retro' ? tr.eyebrowRetro : tr.eyebrowDaily;
    const activeTitle =
      state.mode === 'retro' ? tr.pageTitleRetro : tr.pageTitleDaily;
    mainHeading.textContent = activeTitle;
    document.title = `${activeTitle} | Scrum Tools`;
    subtitle.textContent =
      state.mode === 'retro' ? tr.pageSubRetro : tr.pageSubDaily;

    btnDaily.textContent = tr.modeDaily;
    btnDaily.setAttribute('aria-pressed', String(state.mode === 'daily'));
    btnRetro.textContent = tr.modeRetro;
    btnRetro.setAttribute('aria-pressed', String(state.mode === 'retro'));

    stageMetaLeft.textContent =
      state.mode === 'retro' ? 'UNIVERS / FACILITATION RÉTRO' : 'SPRINT / TOUR DE PAROLE';
    stageMetaRight.textContent = `${active.length} / ${total}`;

    wheelWrap.dataset.activeCount = String(active.length);
    emptyOverlay.hidden = active.length > 0;
    emptyTitle.textContent = tr.emptyWheelTitle;
    emptySub.textContent = tr.emptyWheelSub;

    spinBtn.replaceChildren(
      svgIcon(ICONS.play, 15),
      document.createTextNode(state.isSpinning ? tr.spinningBtn : tr.spinBtn)
    );
    spinBtn.disabled = state.isSpinning || active.length === 0;
    hubBtn.disabled = state.isSpinning || active.length === 0;
    hubBtn.setAttribute('aria-label', tr.spinBtn);
    shortcutHint.textContent = tr.shortcutHint;

    teamTitle.textContent = tr.participantsTitle;
    teamCount.textContent = tr.activeCount(active.length, total);
    textareaLabel.textContent = tr.inputLabel;
    textarea.placeholder = tr.inputPlaceholder;

    applyBtn.textContent = tr.updateBtn;
    shuffleBtn.replaceChildren(
      svgIcon(ICONS.shuffle, 14),
      document.createTextNode(tr.shuffleBtn)
    );
    shuffleBtn.disabled = state.isSpinning || total < 2;
    clearBtn.textContent = tr.clearBtn;

    elimText.textContent = tr.eliminationLabel;
    elimInput.checked = state.elimination;

    resetRoundBtn.replaceChildren(
      svgIcon(ICONS.reset, 13),
      document.createTextNode(tr.resetRoundBtn)
    );
    resetRoundBtn.disabled =
      state.doneKeys.size === 0 && state.absentKeys.size === 0;

    rosterHint.textContent = tr.absentHint;
    rosterList.replaceChildren();
    for (const person of state.participants) {
      const isDone = state.doneKeys.has(person.key);
      const isAbsent = state.absentKeys.has(person.key);
      const status = isDone ? 'done' : isAbsent ? 'absent' : 'active';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'roulette-member-btn';
      btn.dataset.state = status;
      const statusLabel =
        status === 'done'
          ? tr.statusDone
          : status === 'absent'
            ? tr.statusAbsent
            : tr.statusActive;
      btn.setAttribute('aria-label', `${person.label} — ${statusLabel}`);

      const nameSpan = document.createElement('span');
      nameSpan.textContent = person.label;
      btn.append(nameSpan);

      if (status !== 'active') {
        const stateSpan = document.createElement('span');
        stateSpan.className = 'roulette-member-state';
        stateSpan.textContent = `· ${statusLabel}`;
        btn.append(stateSpan);
      }

      btn.addEventListener('click', () => {
        if (state.isSpinning) return;
        if (state.doneKeys.has(person.key)) {
          state.doneKeys.delete(person.key);
          writeMode(STORAGE.done, [...state.doneKeys]);
        } else if (state.absentKeys.has(person.key)) {
          state.absentKeys.delete(person.key);
          writeMode(STORAGE.absent, [...state.absentKeys]);
        } else {
          state.absentKeys.add(person.key);
          writeMode(STORAGE.absent, [...state.absentKeys]);
        }
        renderUI();
      });

      rosterList.append(btn);
    }

    // History
    historyTitle.textContent = tr.historyTitle;
    clearHistoryBtn.textContent = tr.clearHistoryBtn;
    clearHistoryBtn.hidden = state.history.length === 0;
    historyList.replaceChildren();
    historyEmpty.textContent = tr.historyEmpty;
    historyEmpty.hidden = state.history.length > 0;

    state.history.forEach((entry, idx) => {
      const li = document.createElement('li');
      li.className = 'roulette-history-item';

      const name = document.createElement('span');
      name.className = 'roulette-history-name';
      name.textContent = `#${state.history.length - idx} ${entry.name}`;

      const meta = document.createElement('span');
      meta.className = 'roulette-history-meta';
      const modeLabel = entry.mode === 'retro' ? tr.modeRetro : tr.modeDaily;
      const date=typeof entry.time==='string'&&entry.time.includes('T')?new Date(entry.time):null;
      meta.textContent = `${modeLabel} · ${date&&!Number.isNaN(date.getTime())?date.toLocaleString(state.lang==='zh'?'zh-CN':state.lang==='ja'?'ja-JP':state.lang,{dateStyle:'short',timeStyle:'short'}):entry.time}`;

      li.append(name, meta);
      historyList.append(li);
    });

    // Import Guide
    guideSummary.textContent = tr.importTitle;
    gGoogleP.textContent = tr.importGoogle;
    gOutlookP.textContent = tr.importOutlook;
    gExcelP.textContent = tr.importExcel;

    // Modal copy
    modalKicker.textContent =
      state.mode === 'retro' ? tr.modalRetro : tr.modalDaily;
    modalExcludeBtn.textContent = tr.modalExcludeBtn;
    modalKeepBtn.textContent = tr.modalKeepBtn;
    modalSpinAgainBtn.textContent = tr.modalSpinAgainBtn;

    drawWheel();
  }

  function openWinnerModal(winner) {
    state.currentWinner = winner;
    modalWinner.textContent = winner.label;
    modalBackdrop.dataset.winner = winner.label;
    modalBackdrop.hidden = false;
    modalExcludeBtn.hidden = !state.elimination;

    const now = new Date();
    const timeStr = now.toISOString();
    state.history = [
      { name: winner.label, mode: state.mode, time: timeStr },
      ...state.history,
    ].slice(0, 15);
    writeMode(STORAGE.history, state.history);

    renderUI();
    audio.win(state.muted);
    launchCelebration();

    if (state.elimination) {
      modalExcludeBtn.focus();
    } else {
      modalKeepBtn.focus();
    }
  }

  function closeWinnerModal(excludeWinner = false) {
    if (excludeWinner && state.currentWinner) {
      state.doneKeys.add(state.currentWinner.key);
      writeMode(STORAGE.done, [...state.doneKeys]);
    }
    state.currentWinner = null;
    modalBackdrop.hidden = true;
    renderUI();
  }

  let pointerTickTimer = null;

  function triggerPointerTick() {
    pointerSvg.classList.add('tick');
    if (pointerTickTimer) window.clearTimeout(pointerTickTimer);
    pointerTickTimer = window.setTimeout(() => {
      pointerSvg.classList.remove('tick');
      pointerTickTimer = null;
    }, 65);
  }

  function spin() {
    if(!modalBackdrop.hidden)return;
    const active = getActiveParticipants();
    if (state.isSpinning || active.length === 0) return;

    if (active.length === 1) {
      openWinnerModal(active[0]);
      return;
    }

    state.isSpinning = true;
    wheelWrap.dataset.spinning = 'true';
    wheelWrap.dataset.landed = 'false';
    renderUI();

    const startRotation = state.rotation;
    const extraTurns = reducedMotion ? 1 : 6 + Math.random() * 3;
    const randomOffset = Math.random() * Math.PI * 2;
    const totalDelta = extraTurns * Math.PI * 2 + randomOffset;
    const targetRotation = startRotation + totalDelta;
    const duration = reducedMotion ? 500 : 4600;

    // Trigger GPU-composited CSS rotation with progressive acceleration & natural deceleration
    wheelCanvas.classList.remove('is-spinning');
    wheelCanvas.style.transform = `rotate(${startRotation}rad)`;
    void wheelCanvas.offsetWidth;

    wheelCanvas.style.setProperty('--spin-duration', `${duration}ms`);
    wheelCanvas.style.setProperty('--spin-easing', SPIN_EASING_CSS);
    wheelCanvas.classList.add('is-spinning');
    wheelCanvas.style.transform = `rotate(${targetRotation}rad)`;

    const startTime = performance.now();
    const sliceAngle = (Math.PI * 2) / active.length;
    let lastSegment = Math.floor(startRotation / sliceAngle);
    let settled = false;

    function finishSpin() {
      if (settled) return;
      settled = true;
      state.rotation = targetRotation;
      wheelCanvas.classList.remove('is-spinning');
      wheelWrap.dataset.spinning = 'false';
      wheelWrap.dataset.landed = 'true';

      const winnerIdx = pickWinnerIndex(state.rotation, active.length);
      const winner = active[winnerIdx] || active[0];
      window.setTimeout(() => {
        state.isSpinning=false;
        openWinnerModal(winner);
      }, reducedMotion ? 40 : 220);
    }

    function trackTicks(now) {
      if (settled) return;
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = evaluateSpinEasing(progress);
      const currentRotation = startRotation + totalDelta * eased;

      const currentSegment = Math.floor(currentRotation / sliceAngle);
      if (currentSegment !== lastSegment) {
        lastSegment = currentSegment;
        const speed = evaluateSpinVelocity(progress);
        const gain = 0.03 + speed * 0.11;
        audio.tick(state.muted, gain);
        triggerPointerTick();
      }

      if (progress < 1) {
        window.requestAnimationFrame(trackTicks);
      } else {
        finishSpin();
      }
    }

    window.requestAnimationFrame(trackTicks);
  }

  function snapshot(){return {raw:state.rawText,history:state.history,done:[...state.doneKeys],absent:[...state.absentKeys],elimination:state.elimination};}
  function queueSave(){
    const mode=state.mode,user=account,data=snapshot();
    saveQueue=saveQueue.catch(()=>{}).then(()=>toolRequest('/api/roulette/'+mode,{method:'PUT',user,body:data})).catch(()=>showToast('Sauvegarde serveur impossible. Vos données restent sur cet appareil.'));
  }
  function applyMode(data){
    state.rawText=typeof data.raw==='string'?data.raw:DEFAULT_PARTICIPANTS_TEXT;
    state.participants=parseParticipants(state.rawText);state.doneKeys=new Set(data.done||[]);state.absentKeys=new Set(data.absent||[]);
    state.history=Array.isArray(data.history)?data.history:[];state.elimination=data.elimination!==false;state.rotation=0;
    textarea.value=state.rawText;renderUI();
  }
  function localMode(mode){return {raw:readMode(STORAGE.raw,mode,account?DEFAULT_PARTICIPANTS_TEXT:readStorage(STORAGE.raw,DEFAULT_PARTICIPANTS_TEXT)),done:readMode(STORAGE.done,mode,[]),absent:readMode(STORAGE.absent,mode,[]),history:readMode(STORAGE.history,mode,[]),elimination:readMode(STORAGE.elimination,mode,true)};}
  async function loadAccountMode(mode){
    accountReady=false;const user=account;wrapper.inert=true;
    try{await saveQueue;const {data}=await toolRequest('/api/roulette/'+mode,{user});if(state.mode!==mode||account!==user)return;
      if(data){applyMode(data);for(const k of ['raw','done','absent','history','elimination'])writeStorage(modeKey(STORAGE[k],mode),data[k]);}
      accountReady=true;
      if(!data){const guestRaw=readStorage(STORAGE.raw+':'+mode+':guest',readStorage(STORAGE.raw,null));if(guestRaw&&guestRaw!==state.rawText&&window.confirm('Importer votre liste locale dans votre compte ?')){state.rawText=guestRaw;state.participants=parseParticipants(guestRaw);textarea.value=guestRaw;writeMode(STORAGE.raw,guestRaw);renderUI();}}
    }catch{showToast('Synchronisation indisponible. Mode local conservé.');}finally{wrapper.inert=false;}
  }
  async function switchMode(mode){
    if(state.mode===mode||state.isSpinning||!modalBackdrop.hidden)return;
    accountReady=false;state.mode=mode;applyMode(localMode(mode));audio.switchMode(state.muted);syncUrlMode();
    if(account)await loadAccountMode(mode);
  }
  // Event bindings
  btnDaily.addEventListener('click',()=>void switchMode('daily'));
  btnRetro.addEventListener('click',()=>void switchMode('retro'));

  langSelect.addEventListener('change', () => {
    state.lang = langSelect.value;
    writeStorage(STORAGE.lang, state.lang);
    renderUI();
  });

  soundBtn.addEventListener('click', () => {
    state.muted = !state.muted;
    writeStorage(STORAGE.muted, state.muted);
    if (!state.muted) audio.tick(false, 0.08);
    renderUI();
  });

  shareBtn.addEventListener('click', async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: document.title,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share unsupported; fall back to copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      showToast('Copie impossible. Copiez le lien dans la barre d’adresse.');return;
    }
    showToast(t().shareCopied);
  });

  applyBtn.addEventListener('click', () => {
    if (state.isSpinning) return;
    state.rawText = textarea.value;
    state.participants = parseParticipants(state.rawText);
    const validKeys = new Set(state.participants.map((p) => p.key));
    state.doneKeys = new Set([...state.doneKeys].filter((k) => validKeys.has(k)));
    state.absentKeys = new Set([...state.absentKeys].filter((k) => validKeys.has(k)));
    writeMode(STORAGE.raw, state.rawText);
    writeMode(STORAGE.done, [...state.doneKeys]);
    writeMode(STORAGE.absent, [...state.absentKeys]);
    renderUI();
  });

  shuffleBtn.addEventListener('click', () => {
    if (state.isSpinning) return;
    state.participants = shuffleList(state.participants);
    renderUI();
  });

  clearBtn.addEventListener('click', () => {
    if (state.isSpinning) return;
    textarea.value = '';
    state.rawText = '';
    state.participants = [];
    state.doneKeys.clear();
    state.absentKeys.clear();
    writeMode(STORAGE.raw, '');
    writeMode(STORAGE.done, []);
    writeMode(STORAGE.absent, []);
    renderUI();
  });

  elimInput.addEventListener('change', () => {
    state.elimination = elimInput.checked;
    writeMode(STORAGE.elimination, state.elimination);
    renderUI();
  });

  resetRoundBtn.addEventListener('click', () => {
    state.doneKeys.clear();
    state.absentKeys.clear();
    writeMode(STORAGE.done, []);
    writeMode(STORAGE.absent, []);
    renderUI();
  });

  clearHistoryBtn.addEventListener('click', () => {
    state.history = [];
    writeMode(STORAGE.history, []);
    renderUI();
  });

  spinBtn.addEventListener('click', spin);
  hubBtn.addEventListener('click', spin);

  modalExcludeBtn.addEventListener('click', () => closeWinnerModal(true));
  modalKeepBtn.addEventListener('click', () => closeWinnerModal(false));
  modalSpinAgainBtn.addEventListener('click', () => {
    closeWinnerModal(state.elimination);
    window.setTimeout(spin, 60);
  });
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) {
      closeWinnerModal(false);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modalBackdrop.hidden) {
      e.preventDefault();
      closeWinnerModal(false);
      return;
    }
    if (
      e.code === 'Space' &&
      modalBackdrop.hidden &&
      !state.isSpinning &&
      document.activeElement?.tagName !== 'TEXTAREA' &&
      document.activeElement?.tagName !== 'INPUT' &&
      document.activeElement?.tagName !== 'SELECT' &&
      document.activeElement?.tagName !== 'BUTTON'
    ) {
      e.preventDefault();
      spin();
    }
  });

  window.addEventListener('resize', () => {
    drawWheel();
    if (particles.length > 0) resizeFx();
  });

  renderUI();
  if(account)await loadAccountMode(state.mode);
}
