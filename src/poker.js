import './poker.css';
import { currentAccount, toolRequest } from './tools-client.js';
import {
  FIBONACCI_OPTIONS,
  POKER_TRANSLATIONS,
  TSHIRT_OPTIONS,
  buildPokerSummaryMarkdown,
  calculatePokerResults,
  formatPokerCard,
  sanitizeSessionCode,
} from './poker-logic.js';

const STORAGE = {
  lang: 'scrum-tools:poker:lang:v1',
  contrast: 'scrum-tools:poker:contrast:v1',
  sound: 'scrum-tools:poker:sound:v1',
  favorites: 'scrum-tools:poker:favorites:v1',
  profile: 'scrum-tools:poker:profile:v1',
  sessionPrefix: 'scrum-tools:poker:session:v1:',
};

function readStore(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStore(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors
  }
}

// Musical melodies preserved from original FibonacciPoker
const NOTES = {
  c4: 261.63,
  eb4: 311.13,
  f4: 349.23,
  g4: 392.0,
  a4: 440.0,
  bb4: 466.16,
  b4: 493.88,
  c5: 523.25,
  d5: 587.33,
  e5: 659.25,
  gb5: 739.99,
  g5: 783.99,
  a5: 880.0,
  b5: 987.77,
};

const MELODIES = [
  [NOTES.e5, NOTES.e5, NOTES.e5, NOTES.c5, NOTES.e5, NOTES.g5, NOTES.g4],
  [NOTES.g4, NOTES.g4, NOTES.g4, NOTES.eb4, NOTES.bb4, NOTES.g4, NOTES.eb4, NOTES.bb4, NOTES.g4],
  [NOTES.e5, NOTES.b4, NOTES.c5, NOTES.d5, NOTES.c5, NOTES.b4, NOTES.a4, NOTES.a4, NOTES.c5, NOTES.e5, NOTES.d5, NOTES.c5, NOTES.b4],
  [NOTES.b4, NOTES.e5, NOTES.g5, NOTES.gb5, NOTES.e5, NOTES.b5, NOTES.a5, NOTES.gb5],
  [NOTES.d5, NOTES.e5, NOTES.c5, NOTES.c4, NOTES.g4],
  [NOTES.g4, NOTES.bb4, NOTES.g4, NOTES.g4, NOTES.c5, NOTES.g4, NOTES.f4],
];

function createPokerAudio() {
  let ctx = null;
  let melodyIdx = Math.floor(Math.random() * MELODIES.length);
  let noteIdx = 0;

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
    play(type, enabled) {
      if (!enabled) return;
      const c = ensure();
      if (!c) return;
      const now = c.currentTime;

      if (type === 'click') {
        const melody = MELODIES[melodyIdx];
        const freq = melody[noteIdx % melody.length];
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.34);

        noteIdx += 1;
        if (noteIdx >= melody.length) {
          noteIdx = 0;
          melodyIdx = (melodyIdx + 1) % MELODIES.length;
        }
      } else if (type === 'reveal') {
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(780, now + 0.32);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.35);
      } else if (type === 'alarm') {
        [0, 0.2, 0.4].forEach((offset) => {
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(880, now + offset);
          gain.gain.setValueAtTime(0.05, now + offset);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
          osc.connect(gain);
          gain.connect(c.destination);
          osc.start(now + offset);
          osc.stop(now + offset + 0.15);
        });
      }
    },
  };
}

function avatarSvg(type) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '18');
  svg.setAttribute('height', '18');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const paths = {
    smile: [
      'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z',
      'M8 14s1.5 2 4 2 4-2 4-2',
      'M9 9h.01M15 9h.01',
    ],
    heart: [
      'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z',
    ],
    ghost: [
      'M9 10h.01M15 10h.01',
      'M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z',
    ],
    user: [
      'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2',
      'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    ],
  };

  for (const d of paths[type] || paths.user) {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d);
    svg.append(p);
  }
  return svg;
}

export function mountPoker(rootElement) {
  const params = new URLSearchParams(window.location.search);
  const urlSession = sanitizeSessionCode(window.location.pathname.match(/^\/p\/([A-F0-9]{12})$/)?.[1] || params.get('session') || '');
  const savedProfile = readStore(STORAGE.profile, {
    name: '',
    email: '',
    avatar: 'smile',
  });

  const state = {
    step: 'login',
    lang: POKER_TRANSLATIONS[readStore(STORAGE.lang, 'fr')]
      ? readStore(STORAGE.lang, 'fr')
      : 'fr',
    contrast: readStore(STORAGE.contrast, 'normal') === 'high' ? 'high' : 'normal',
    soundEnabled: Boolean(readStore(STORAGE.sound, true)),
    favorites: Array.isArray(readStore(STORAGE.favorites, []))
      ? readStore(STORAGE.favorites, [])
      : [],
    isDemo: false,
    sessionCode: urlSession,
    draftName: savedProfile.name || '',
    draftEmail: savedProfile.email || '',
    draftAvatar: savedProfile.avatar || 'smile',
    loginError: null,
    currentUser: null,
    participants: [],
    votes: [],
    revealed: false,
    mode: 'fibonacci',
    storyTitle: '',
    timerDuration: 30,
    timeLeft: 30,
    timerRunning: false,
    timerEnded: false,
    history: [],
  };

  const audio = createPokerAudio();
  let sessionToken = null, poll = null, pending = false, refreshing = false, revision = -1, round = 0, host = false, account = null;
  let serverTimer=null, timerOffset=0, clock=null;
  const resumeKey=code=>'scrum-tools:poker:resume:'+code;
  function readResume(code){try{return sessionStorage.getItem(resumeKey(code));}catch{return null;}}
  function writeResume(code,value){try{if(value)sessionStorage.setItem(resumeKey(code),value);else sessionStorage.removeItem(resumeKey(code));}catch{}}
  let channel = null;
  currentAccount().then(u=>{account=u; if(u && state.step==='login'){if(!state.draftName)state.draftName=u.displayName||'';render();}});
  let timerInterval = null;
  let botTimeouts = [];
  let toastTimeout = null;

  rootElement.replaceChildren();
  const appEl = document.createElement('div');
  appEl.className = 'poker-app';
  appEl.dataset.contrast = state.contrast;

  const toastEl = document.createElement('div');
  toastEl.className = 'poker-toast';
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');

  const bodyHost = document.createElement('div');
  bodyHost.style.display = 'flex';
  bodyHost.style.flexDirection = 'column';
  bodyHost.style.flex = '1';

  appEl.append(bodyHost, toastEl);
  rootElement.append(appEl);

  function t() {
    return POKER_TRANSLATIONS[state.lang] || POKER_TRANSLATIONS.fr;
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimeout) window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2800);
  }

  function clearBotTimers() {
    botTimeouts.forEach((id) => window.clearTimeout(id));
    botTimeouts = [];
  }

  function stopTimerLoop() {
    if (timerInterval) {
      window.clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function closeChannel() {
    if (channel) {
      channel.close();
      channel = null;
    }
  }

  function applyRemoteSession(room) {
    if(room.revision < revision) return;
    const wasRevealed=state.revealed;
    revision=room.revision; round=room.round; host=room.host;
    state.currentUser=room.currentUser; state.participants=room.participants;
    state.votes=room.votes; state.revealed=room.revealed; state.mode=room.mode;
    state.storyTitle=room.storyTitle; state.history=room.history;
    serverTimer=room.timer;timerOffset=room.serverNow-Date.now();updateClock(false);
    if(!wasRevealed&&state.revealed)audio.play('reveal',state.soundEnabled);
    render();
  }
  async function refresh(){
    if(pending||refreshing||state.step!=='vote'||state.isDemo||!sessionToken)return;
    refreshing=true;const observedToken=sessionToken;
    try{const room=await toolRequest('/api/poker/'+state.sessionCode,{token:sessionToken});
      if(observedToken===sessionToken&&!pending&&state.step==='vote'&&!state.isDemo&&room.revision>revision && document.activeElement?.id!=='poker-story-title') applyRemoteSession(room);
    }catch(e){if(observedToken===sessionToken){if(e.status===401||e.status===404){writeResume(state.sessionCode,null);stopSync();state.step='login';state.loginError='Session expirée. Rejoignez à nouveau.';render();}else showToast('Connexion serveur interrompue. Nouvelle tentative automatique.');}}finally{refreshing=false;}
  }
  function stopSync(){if(poll)clearInterval(poll);if(clock)clearInterval(clock);poll=null;clock=null;sessionToken=null;serverTimer=null;}
  function updateClock(paint=true){if(!serverTimer)return;const timer=serverTimer;const remaining=timer.endsAt?Math.max(0,Math.ceil((timer.endsAt-Date.now()-timerOffset)/1000)):timer.remaining;const changed=state.timerRunning!==!!(timer.endsAt&&remaining>0)||state.timerEnded!==(remaining===0);state.timerDuration=timer.duration;state.timeLeft=remaining;state.timerRunning=!!(timer.endsAt&&remaining>0);state.timerEnded=remaining===0;if(paint){if(changed)render();else{const el=bodyHost.querySelector('[data-testid="poker-timer-display"]');if(el)el.textContent=remaining===0?t().sidebar.timesUp:remaining+'s';}}}
  function startSync(){poll=setInterval(refresh,2000);clock=setInterval(()=>updateClock(),250);}
  async function resume(){if(!urlSession)return;const secret=readResume(urlSession);if(!secret)return;pending=true;try{const room=await toolRequest('/api/poker/'+urlSession,{token:secret});sessionToken=secret;state.sessionCode=urlSession;state.step='vote';applyRemoteSession(room);startSync();}catch(e){if(e.status===401||e.status===404)writeResume(urlSession,null);}finally{pending=false;}}
  async function action(action,value){
    if(pending||!sessionToken){showToast('Une opération est déjà en cours.');return false;}
    pending=true;
    try{const room=await toolRequest('/api/poker/'+state.sessionCode+'/action',{method:'POST',token:sessionToken,body:{action,value,round}});if(action!=='leave')applyRemoteSession(room);return true;}
    catch(e){showToast(e.status===403?'Action réservée à l’animateur.':'Modification non enregistrée. Réessayez.');return false;}
    finally{pending=false;}
  }
  function persistSession(){ /* Demo only; remote changes use explicit actions. */ }
  function scheduleBots() {
    clearBotTimers();
    if (!state.isDemo || state.step !== 'vote' || state.revealed) return;
    const bots = state.participants.filter((p) => p.isBot);
    const unvoted = bots.filter(
      (b) => !state.votes.some((v) => v.userId === b.id)
    );
    const options =
      state.mode === 'fibonacci'
        ? [2, 3, 5, 8, 13]
        : ['S', 'M', 'L', 'XL'];

    unvoted.forEach((bot, idx) => {
      const delay = 650 + idx * 550 + Math.floor(Math.random() * 550);
      const id = window.setTimeout(() => {
        if (!state.isDemo || state.revealed || state.step !== 'vote') return;
        if (state.votes.some((v) => v.userId === bot.id)) return;
        const pick = options[Math.floor(Math.random() * options.length)];
        state.votes = [...state.votes, { userId: bot.id, value: pick }];
        audio.play('click', state.soundEnabled);
        render();
      }, delay);
      botTimeouts.push(id);
    });
  }

  function startTimerLoop() {
    stopTimerLoop();
    state.timerRunning = true;
    state.timerEnded = false;
    timerInterval = window.setInterval(() => {
      if (state.timeLeft <= 1) {
        state.timeLeft = 0;
        state.timerRunning = false;
        state.timerEnded = true;
        stopTimerLoop();
        audio.play('alarm', state.soundEnabled);
        if (state.isDemo && !state.revealed && state.votes.length > 0) {
          state.revealed = true;
        }
        render();
        return;
      }
      state.timeLeft -= 1;
      const timerEl = bodyHost.querySelector('[data-testid="poker-timer-display"]');
      if (timerEl) {
        timerEl.textContent = `${state.timeLeft}s`;
      }
    }, 1000);
    render();
  }

  function joinDemo() {
    if(pending)return;
    stopSync();
    const cleanName = state.draftName.trim() || 'Camille';
    writeStore(STORAGE.profile, {
      name: cleanName,
      email: state.draftEmail.trim(),
      avatar: state.draftAvatar,
    });
    const me = {
      id: `demo-me-${Date.now()}`,
      name: cleanName,
      email: state.draftEmail.trim(),
      avatar: state.draftAvatar,
      isBot: false,
    };
    const bots = [
      { id: 'bot-1', name: 'Alice', avatar: 'user', isBot: true },
      { id: 'bot-2', name: 'Lucas', avatar: 'smile', isBot: true },
      { id: 'bot-3', name: 'Sarah', avatar: 'heart', isBot: true },
    ];
    closeChannel();
    state.isDemo = true;
    state.sessionCode = 'DEMO';
    state.currentUser = me;
    state.participants = [me, ...bots];
    state.votes = [];
    state.revealed = false;
    state.storyTitle = 'SCR-142 — Paiement en un clic pour les clients enregistrés';
    state.history = [];
    state.step = 'vote';
    state.loginError = null;
    render();
    scheduleBots();
  }

  async function joinSession() {
    if(pending)return;
    const cleanName=state.draftName.trim();
    const cleanCode=sanitizeSessionCode(state.sessionCode);
    if(cleanCode&&!/^[A-F0-9]{12}$/.test(cleanCode)){state.loginError='Le code de session doit contenir 12 caractères hexadécimaux.';render();return;}
    if(!cleanName&&!account){state.loginError='Indiquez votre pseudo.';render();return;}
    pending=true;
    try {
      const result=await toolRequest('/api/poker/join',{method:'POST',user:account,body:{code:cleanCode||null,name:cleanName,avatar:state.draftAvatar}});
      stopSync();state.isDemo=false;state.sessionCode=result.room.code;sessionToken=result.token;revision=-1;
      state.step='vote';state.loginError=null;
      window.history.replaceState({},'', '/p/'+state.sessionCode);
      writeResume(state.sessionCode,sessionToken);applyRemoteSession(result.room);startSync();
    }catch(e){state.loginError=e.status===404?'Session inconnue ou expirée.':'Impossible de rejoindre le serveur. Vérifiez la connexion et le code.';render();}
    finally{pending=false;}
  }

  async function leaveSession() {
    if(!state.isDemo){if(!await action('leave'))return;writeResume(state.sessionCode,null);stopSync();}
    clearBotTimers();
    stopTimerLoop();
    closeChannel();
    state.step = 'login';
    state.isDemo = false;
    state.sessionCode='';window.history.replaceState({},'','/?poker=1');
    state.votes = [];
    state.revealed = false;
    state.timerRunning = false;
    state.timeLeft = state.timerDuration;
    state.timerEnded = false;
    render();
  }

  function castVote(val) {
    if (state.revealed || !state.currentUser) return;
    if(!state.isDemo){const old=state.votes.find(v=>v.userId===state.currentUser.id);void action('vote',old?.value===val?null:val);return;}
    audio.play('click', state.soundEnabled);
    const others = state.votes.filter((v) => v.userId !== state.currentUser.id);
    const existing = state.votes.find((v) => v.userId === state.currentUser.id);
    state.votes =
      existing && existing.value === val
        ? others
        : [...others, { userId: state.currentUser.id, value: val }];
    persistSession(true);
    render();
  }

  function resetRound() {
    if(!state.isDemo){void action('reset');return;}
    clearBotTimers();
    stopTimerLoop();
    state.votes = [];
    state.revealed = false;
    state.timerRunning = false;
    state.timeLeft = state.timerDuration;
    state.timerEnded = false;
    persistSession(true);
    render();
    if (state.isDemo) scheduleBots();
  }

  function toggleReveal() {
    if(!state.isDemo){void action('reveal');return;}
    if (!state.revealed) {
      audio.play('reveal', state.soundEnabled);
      clearBotTimers();
    }
    state.revealed = !state.revealed;
    persistSession(true);
    render();
  }

  function changeMode(nextMode) {
    if (state.mode === nextMode) return;
    if(!state.isDemo){void action('mode',nextMode);return;}
    state.mode = nextMode;
    clearBotTimers();
    state.votes = [];
    state.revealed = false;
    persistSession(true);
    render();
    if (state.isDemo) scheduleBots();
  }

  function toggleFavorite() {
    if (state.isDemo || !state.sessionCode) return;
    if (state.favorites.includes(state.sessionCode)) {
      state.favorites = state.favorites.filter((c) => c !== state.sessionCode);
    } else {
      state.favorites = [state.sessionCode, ...state.favorites].slice(0, 8);
    }
    writeStore(STORAGE.favorites, state.favorites);
    render();
  }

  async function shareSession() {
    const shareUrl = new URL(state.isDemo?'/?poker=1':'/p/'+state.sessionCode,window.location.origin);

    const text = shareUrl.toString();
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Scrum Tools — Planning Poker', url: text });
        return;
      } catch {
        // Fall back to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      showToast('Copie impossible. Copiez le lien dans la barre d’adresse.');return;
    }
    showToast(t().header.copied);
  }

  function archiveEstimate(results) {
    if (!results) return;
    if(!state.isDemo){const input=window.prompt('Estimation validée par l’équipe',String(results.rawRecommended));if(input===null)return;void action('archive',state.mode==='fibonacci'?Number(input):input.toUpperCase());return;}
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const story =
      state.storyTitle.trim() || `Tour #${state.history.length + 1}`;
    const estimate =
      results.mode === 'fibonacci'
        ? `${results.recommended} pts`
        : results.recommended;

    state.history = [
      {
        story,
        estimate,
        mode: results.mode,
        votesCount: results.totalVotes,
        time,
      },
      ...state.history,
    ].slice(0, 20);
    persistSession(true);
    showToast(t().board.archivedToast);
    render();
  }

  function buildHeader() {
    const tr = t();
    const header = document.createElement('header');
    header.className = 'poker-header';
    const inner = document.createElement('div');
    inner.className = 'poker-header-inner';

    const left = document.createElement('div');
    left.className = 'poker-header-left';

    const brand = document.createElement('a');
    brand.className = 'brand';
    brand.href = '/';
    brand.setAttribute('aria-label', 'Scrum Tools accueil');
    brand.append('SCRUM');
    const brandSpan = document.createElement('span');
    brandSpan.textContent = 'TOOLS';
    const brandDot = document.createElement('i');
    brand.append(brandSpan, brandDot);
    left.append(brand);

    if (state.step === 'vote') {
      const meta = document.createElement('span');
      meta.className = 'poker-session-meta pk-hide-sm';
      const strong = document.createElement('strong');
      strong.textContent = state.isDemo
        ? tr.header.demoTag
        : `SESSION ${state.sessionCode}`;
      meta.append(strong);
      if (!state.isDemo) {
        meta.append(host?' · Serveur / Animateur':' · Serveur / Participant');
      }
      left.append(meta);
    } else {
      const homeLink = document.createElement('a');
      homeLink.className = 'poker-crumb pk-hide-sm';
      homeLink.href = '/';
      homeLink.textContent = `← ${tr.backHome}`;
      left.append(homeLink);
    }

    const actions = document.createElement('div');
    actions.className = 'poker-header-actions';

    if (state.step === 'vote') {
      const seg = document.createElement('div');
      seg.className = 'pk-segmented';
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', 'Mode d’estimation');

      const fibBtn = document.createElement('button');
      fibBtn.type = 'button';
      fibBtn.textContent = tr.header.modeFib;
      fibBtn.setAttribute('aria-pressed', String(state.mode === 'fibonacci'));
      fibBtn.disabled=!state.isDemo&&!host;
      fibBtn.addEventListener('click', () => changeMode('fibonacci'));

      const tsBtn = document.createElement('button');
      tsBtn.type = 'button';
      tsBtn.textContent = tr.header.modeTshirt;
      tsBtn.setAttribute('aria-pressed', String(state.mode === 'tshirt'));
      tsBtn.disabled=!state.isDemo&&!host;
      tsBtn.addEventListener('click', () => changeMode('tshirt'));

      seg.append(fibBtn, tsBtn);
      actions.append(seg);

      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'pk-btn';
      resetBtn.textContent = tr.header.reset;
      resetBtn.disabled=!state.isDemo&&!host;
      resetBtn.addEventListener('click', resetRound);
      actions.append(resetBtn);

      const revealBtn = document.createElement('button');
      revealBtn.type = 'button';
      revealBtn.className = state.revealed ? 'pk-btn' : 'pk-btn pk-btn-primary';
      revealBtn.textContent = state.revealed && state.isDemo ? tr.header.hide : tr.header.reveal;
      revealBtn.disabled = state.votes.length===0 || (!state.isDemo&&(!host||state.revealed));
      revealBtn.addEventListener('click', toggleReveal);
      actions.append(revealBtn);

      if (!state.isDemo) {
        const shareBtn = document.createElement('button');
        shareBtn.type = 'button';
        shareBtn.className = 'pk-btn pk-hide-sm';
        shareBtn.textContent = tr.header.share;
        shareBtn.addEventListener('click', shareSession);
        actions.append(shareBtn);

        const isFav = state.favorites.includes(state.sessionCode);
        const favBtn = document.createElement('button');
        favBtn.type = 'button';
        favBtn.className = 'pk-btn pk-hide-sm';
        favBtn.textContent = isFav ? '★' : '☆';
        favBtn.setAttribute('aria-label', tr.header.favorite);
        favBtn.setAttribute('aria-pressed', String(isFav));
        favBtn.addEventListener('click', toggleFavorite);
        actions.append(favBtn);
      }
    } else {
      const rouletteLink = document.createElement('a');
      rouletteLink.className = 'pk-btn pk-hide-sm';
      rouletteLink.href = '/?roulette=daily';
      rouletteLink.textContent = tr.openRoulette;
      actions.append(rouletteLink);
    }

    const soundBtn = document.createElement('button');
    soundBtn.type = 'button';
    soundBtn.className = 'pk-btn';
    soundBtn.textContent = state.soundEnabled ? 'SFX' : 'Muet';
    soundBtn.setAttribute(
      'aria-label',
      state.soundEnabled ? tr.header.soundOn : tr.header.soundOff
    );
    soundBtn.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      writeStore(STORAGE.sound, state.soundEnabled);
      if (state.soundEnabled) audio.play('click', true);
      render();
    });

    const contrastBtn = document.createElement('button');
    contrastBtn.type = 'button';
    contrastBtn.className = 'pk-btn pk-hide-sm';
    contrastBtn.textContent =
      state.contrast === 'high' ? 'A+' : 'A';
    contrastBtn.title =
      state.contrast === 'high'
        ? tr.header.contrastHigh
        : tr.header.contrastNormal;
    contrastBtn.setAttribute('aria-label', contrastBtn.title);
    contrastBtn.addEventListener('click', () => {
      state.contrast = state.contrast === 'high' ? 'normal' : 'high';
      appEl.dataset.contrast = state.contrast;
      writeStore(STORAGE.contrast, state.contrast);
      render();
    });

    const langBtn = document.createElement('button');
    langBtn.type = 'button';
    langBtn.className = 'pk-btn';
    langBtn.textContent = state.lang.toUpperCase();
    langBtn.setAttribute('aria-label', 'Changer la langue');
    langBtn.addEventListener('click', () => {
      state.lang = state.lang === 'fr' ? 'en' : 'fr';
      writeStore(STORAGE.lang, state.lang);
      render();
    });

    actions.append(soundBtn, contrastBtn, langBtn);

    if (state.step === 'vote') {
      const leaveBtn = document.createElement('button');
      leaveBtn.type = 'button';
      leaveBtn.className = 'pk-btn pk-btn-danger';
      leaveBtn.textContent = tr.header.leave;
      leaveBtn.addEventListener('click', leaveSession);
      actions.append(leaveBtn);
    }

    inner.append(left, actions);
    header.append(inner);
    return header;
  }

  function renderLoginView() {
    const tr = t();
    const wrap = document.createElement('div');
    wrap.className = 'poker-login-wrap';

    // Left editorial intro
    const copy = document.createElement('div');
    copy.className = 'poker-login-copy';

    const eyebrow = document.createElement('p');
    eyebrow.className = 'eyebrow';
    eyebrow.textContent = tr.eyebrow;

    const h1 = document.createElement('h1');
    h1.textContent = tr.title;

    const sub = document.createElement('p');
    sub.textContent = tr.subtitle;

    const bullets = document.createElement('ul');
    bullets.className = 'poker-login-features';
    const featureItems =
      state.lang === 'en'
        ? [
            ['Fibonacci & T-Shirt: ', 'switch between 1–20 and XS–XXL with coffee break, ? and ∞ cards.'],
            ['Instant consensus: ', 'average, median, nearest value and visual vote distribution.'],
            ['Timer & history: ', 'timebox every round and copy your estimates as Markdown.'],
          ]
        : [
            ['Fibonacci & T-Shirt : ', 'basculez entre 1–20 et XS–XXL avec pause café, ? et ∞.'],
            ['Consensus immédiat : ', 'moyenne, médiane, valeur la plus proche et répartition visuelle des votes.'],
            ['Chronomètre & historique : ', 'cadencez chaque tour et exportez vos estimations en Markdown.'],
          ];
    for (const [lead, rest] of featureItems) {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = lead;
      li.append(strong, rest);
      bullets.append(li);
    }

    copy.append(eyebrow, h1, sub, bullets);

    // Right session join panel
    const panel = document.createElement('section');
    panel.className = 'poker-card-panel';

    const h2 = document.createElement('h2');
    h2.textContent = tr.login.heading;

    const pSub = document.createElement('p');
    pSub.className = 'poker-card-sub';
    pSub.textContent = tr.login.sub;

    const form = document.createElement('form');
    form.className = 'poker-form';

    // Session code field
    const codeField = document.createElement('div');
    codeField.className = 'poker-field';
    const codeLabel = document.createElement('label');
    codeLabel.htmlFor = 'poker-session-code';
    codeLabel.textContent = tr.login.labelSession;
    const codeInput = document.createElement('input');
    codeInput.id = 'poker-session-code';
    codeInput.type = 'text';
    codeInput.className = 'poker-input mono';
    codeInput.placeholder = tr.login.placeholderSession;
    codeInput.value = state.sessionCode;
    codeInput.addEventListener('input', () => {
      state.sessionCode = codeInput.value.toUpperCase();
      state.loginError = null;
    });
    codeField.append(codeLabel, codeInput);

    if (state.favorites.length > 0) {
      const favWrap = document.createElement('div');
      favWrap.className = 'poker-favorites';
      for (const fav of state.favorites) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'poker-fav-chip';
        chip.textContent = `★ ${fav}`;
        chip.addEventListener('click', () => {
          state.sessionCode = fav;
          codeInput.value = fav;
        });
        favWrap.append(chip);
      }
      codeField.append(favWrap);
    }

    // Name field
    const nameField = document.createElement('div');
    nameField.className = 'poker-field';
    const nameLabel = document.createElement('label');
    nameLabel.htmlFor = 'poker-user-name';
    nameLabel.textContent = tr.login.labelName;
    const nameInput = document.createElement('input');
    nameInput.id = 'poker-user-name';
    nameInput.type = 'text';
    nameInput.className = 'poker-input';
    nameInput.placeholder = tr.login.placeholderName;
    nameInput.value = state.draftName;
    nameInput.addEventListener('input', () => {
      state.draftName = nameInput.value;
      state.loginError = null;
    });
    nameField.append(nameLabel, nameInput);

    // Email field
    const emailField = document.createElement('div');
    emailField.className = 'poker-field';
    const emailLabel = document.createElement('label');
    emailLabel.htmlFor = 'poker-user-email';
    emailLabel.textContent = tr.login.labelEmail;
    const emailInput = document.createElement('input');
    emailInput.id = 'poker-user-email';
    emailInput.type = 'email';
    emailInput.className = 'poker-input';
    emailInput.placeholder = tr.login.placeholderEmail;
    emailInput.value = state.draftEmail;
    emailInput.addEventListener('input', () => {
      state.draftEmail = emailInput.value;
    });
    emailField.append(emailLabel, emailInput);

    // Avatar selector
    const avatarField = document.createElement('div');
    avatarField.className = 'poker-field';
    const avatarLabel = document.createElement('label');
    avatarLabel.textContent = tr.login.labelAvatar;
    const avatarGrid = document.createElement('div');
    avatarGrid.className = 'poker-avatars';
    avatarGrid.setAttribute('role', 'group');
    avatarGrid.setAttribute('aria-label', tr.login.labelAvatar);

    for (const av of ['smile', 'user', 'heart', 'ghost']) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'poker-avatar-btn';
      btn.setAttribute('aria-label', `Avatar ${av}`);
      btn.setAttribute('aria-pressed', String(state.draftAvatar === av));
      btn.append(avatarSvg(av));
      btn.addEventListener('click', () => {
        state.draftAvatar = av;
        render();
      });
      avatarGrid.append(btn);
    }
    avatarField.append(avatarLabel, avatarGrid);

    form.append(codeField, nameField, avatarField);
    const accountLink=document.createElement('a');accountLink.className='pk-btn';accountLink.href='/?app=1&return='+encodeURIComponent(/^[A-F0-9]{12}$/.test(state.sessionCode)?'/p/'+state.sessionCode:'/?poker=1');accountLink.textContent=account?'Compte connecté':'Se connecter avec mon compte';if(account){accountLink.removeAttribute('href');accountLink.setAttribute('aria-disabled','true');}form.append(accountLink);
    codeInput.required=false;codeInput.placeholder='Vide = nouvelle session';

    if (state.loginError) {
      const err = document.createElement('p');
      err.className = 'poker-error';
      err.setAttribute('role', 'alert');
      err.textContent = state.loginError;
      form.append(err);
    }

    const joinBtn = document.createElement('button');
    joinBtn.type = 'submit';
    joinBtn.className = 'pk-btn pk-btn-primary';
    joinBtn.style.height = '44px';
    joinBtn.style.fontSize = '14px';
    joinBtn.textContent = 'Créer / rejoindre la session';

    const orDiv = document.createElement('div');
    orDiv.className = 'poker-or';
    orDiv.textContent = tr.login.or;

    const demoBtn = document.createElement('button');
    demoBtn.type = 'button';
    demoBtn.className = 'pk-btn pk-btn-orange';
    demoBtn.style.height = '42px';
    demoBtn.style.fontSize = '13.5px';
    demoBtn.textContent = tr.login.btnDemo;
    demoBtn.addEventListener('click', joinDemo);

    form.append(joinBtn, orDiv, demoBtn);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      joinSession();
    });

    panel.append(h2, pSub, form);
    wrap.append(copy, panel);
    return wrap;
  }

  function renderVoteView() {
    const tr = t();
    const shell = document.createElement('div');
    shell.className = 'poker-shell';

    const workspace = document.createElement('div');
    workspace.className = 'poker-workspace';

    // Left main column
    const mainCol = document.createElement('div');
    mainCol.className = 'poker-main-col';

    // Story topic input
    const storyBox = document.createElement('section');
    storyBox.className = 'poker-story-box';
    const storyTop = document.createElement('div');
    storyTop.className = 'poker-story-top';
    const storyLabel = document.createElement('label');
    storyLabel.htmlFor = 'poker-story-title';
    storyLabel.textContent = tr.board.storyLabel;
    storyTop.append(storyLabel);

    const storyInput = document.createElement('input');
    storyInput.id = 'poker-story-title';
    storyInput.type = 'text';
    storyInput.className = 'poker-input';
    storyInput.placeholder = tr.board.storyPlaceholder;
    storyInput.value = state.storyTitle;
    storyInput.readOnly=!state.isDemo&&!host;
    storyInput.addEventListener('change', () => {
      if(state.isDemo)state.storyTitle=storyInput.value;else void action('story',storyInput.value);
    });
    storyBox.append(storyTop, storyInput);

    // Card deck
    const deckSection = document.createElement('section');
    deckSection.className = 'poker-deck-section';
    const deckHead = document.createElement('div');
    deckHead.className = 'poker-deck-head';
    const deckTitle = document.createElement('h2');
    deckTitle.textContent = tr.board.deckHeading;

    const myVote = state.votes.find((v) => v.userId === state.currentUser?.id);
    const deckStatus = document.createElement('span');
    deckStatus.className = 'poker-deck-status';
    deckStatus.textContent = state.revealed
      ? tr.board.revealedHint
      : myVote
        ? `${tr.board.votedLabel} : ${formatPokerCard(myVote.value)}`
        : tr.board.waitingVote;

    deckHead.append(deckTitle, deckStatus);

    const deckGrid = document.createElement('div');
    deckGrid.className = 'poker-deck-grid';

    const options =
      state.mode === 'fibonacci' ? FIBONACCI_OPTIONS : TSHIRT_OPTIONS;

    for (const opt of options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'poker-card-btn';
      const isActive = myVote?.value === opt;
      btn.setAttribute('aria-pressed', String(isActive));
      btn.disabled = state.revealed;

      const labelText =
        opt === 'coffee'
          ? tr.cards.coffee
          : opt === '?'
            ? tr.cards.question
            : opt === 'infinity'
              ? tr.cards.infinity
              : null;

      btn.setAttribute(
        'aria-label',
        labelText ? `${formatPokerCard(opt)} ${labelText}` : `Voter ${opt}`
      );

      const valSpan = document.createElement('span');
      valSpan.className = 'poker-card-val';
      valSpan.textContent = formatPokerCard(opt);
      btn.append(valSpan);

      if (labelText) {
        const subSpan = document.createElement('span');
        subSpan.className = 'poker-card-sublabel';
        subSpan.textContent = labelText;
        btn.append(subSpan);
      }

      btn.addEventListener('click', () => castVote(opt));
      deckGrid.append(btn);
    }

    deckSection.append(deckHead, deckGrid);
    mainCol.append(storyBox, deckSection);

    // Revealed results card
    const results = state.revealed
      ? calculatePokerResults(state.votes, state.mode)
      : null;

    if (results) {
      const resCard = document.createElement('section');
      resCard.className = 'poker-results-card';
      resCard.setAttribute('data-testid', 'poker-results-card');

      const resHead = document.createElement('div');
      resHead.className = 'poker-panel-head';
      resHead.style.marginBottom = '0';
      const resTitle = document.createElement('h3');
      resTitle.textContent = tr.sidebar.results;

      const archiveBtn = document.createElement('button');
      archiveBtn.type = 'button';
      archiveBtn.className = 'pk-btn pk-btn-primary';
      archiveBtn.textContent = tr.board.archiveBtn;
      archiveBtn.disabled=!state.isDemo&&!host;
      archiveBtn.addEventListener('click', () => archiveEstimate(results));
      resHead.append(resTitle, archiveBtn);

      const metrics = document.createElement('div');
      metrics.className = 'poker-results-metrics';

      if (results.mode === 'fibonacci') {
        const items = [
          [tr.sidebar.average, results.average !== null ? String(results.average) : '—', false],
          [tr.sidebar.median, results.median !== null ? String(results.median) : '—', false],
          [tr.sidebar.nearest, `${results.recommended} pts`, true],
        ];
        for (const [lbl, val, hi] of items) {
          const box = document.createElement('div');
          const dLabel = document.createElement('div');
          dLabel.className = 'poker-metric-label';
          dLabel.textContent = lbl;
          const dVal = document.createElement('div');
          dVal.className = `poker-metric-val${hi ? ' highlight' : ''}`;
          dVal.textContent = val;
          box.append(dLabel, dVal);
          metrics.append(box);
        }
      } else {
        const box = document.createElement('div');
        const dLabel = document.createElement('div');
        dLabel.className = 'poker-metric-label';
        dLabel.textContent = tr.sidebar.majority;
        const dVal = document.createElement('div');
        dVal.className = 'poker-metric-val highlight';
        dVal.textContent = results.recommended;
        box.append(dLabel, dVal);
        metrics.append(box);
      }

      const consensusLine = document.createElement('p');
      consensusLine.className = 'poker-consensus-line';
      consensusLine.dataset.level = results.consensus;
      consensusLine.textContent =
        results.consensus === 'unanimous'
          ? tr.sidebar.consensusUnanimous
          : results.consensus === 'close'
            ? tr.sidebar.consensusClose
            : results.consensus === 'divergent'
              ? tr.sidebar.consensusDivergent
              : tr.sidebar.consensusPending;

      const distList = document.createElement('div');
      distList.className = 'poker-dist-list';
      for (const row of results.distribution) {
        const r = document.createElement('div');
        r.className = 'poker-dist-row';

        const cardLbl = document.createElement('strong');
        cardLbl.textContent = row.label;

        const track = document.createElement('div');
        track.className = 'poker-dist-track';
        const fill = document.createElement('div');
        fill.className = 'poker-dist-fill';
        fill.style.width = `${row.percent}%`;
        track.append(fill);

        const pct = document.createElement('span');
        pct.style.textAlign = 'right';
        pct.style.color = 'var(--muted)';
        pct.textContent = `${row.count} (${row.percent}%)`;

        r.append(cardLbl, track, pct);
        distList.append(r);
      }

      resCard.append(resHead, metrics, consensusLine, distList);
      mainCol.append(resCard);
    }

    // Right sidebar
    const sidebar = document.createElement('aside');
    sidebar.className = 'poker-sidebar';

    // Timer Panel
    const timerPanel = document.createElement('section');
    timerPanel.className = 'poker-panel';
    const timerHead = document.createElement('div');
    timerHead.className = 'poker-panel-head';
    const timerH3 = document.createElement('h3');
    timerH3.textContent = tr.sidebar.timer;
    timerHead.append(timerH3);

    const timerPresets = document.createElement('div');
    timerPresets.className = 'poker-timer-presets';
    for (const sec of [30, 60, 120]) {
      const pBtn = document.createElement('button');
      pBtn.type = 'button';
      pBtn.className =
        state.timerDuration === sec ? 'pk-btn pk-btn-primary' : 'pk-btn';
      pBtn.textContent = sec >= 60 ? `${sec / 60} min` : `${sec}s`;
      pBtn.disabled=!state.isDemo&&!host;
      pBtn.addEventListener('click', () => {
        if(!state.isDemo){void action('timer',sec);return;}
        stopTimerLoop();
        state.timerDuration = sec;
        state.timeLeft = sec;
        state.timerRunning = false;
        state.timerEnded = false;
        render();
      });
      timerPresets.append(pBtn);
    }

    const timerDisplay = document.createElement('div');
    timerDisplay.className = `poker-timer-display${state.timerEnded ? ' ended' : ''}`;
    timerDisplay.setAttribute('data-testid', 'poker-timer-display');
    timerDisplay.textContent =
      state.timeLeft === 0 && state.timerEnded
        ? tr.sidebar.timesUp
        : `${state.timeLeft}s`;

    const timerControls = document.createElement('div');
    timerControls.className = 'poker-timer-controls';

    const toggleTimerBtn = document.createElement('button');
    toggleTimerBtn.type = 'button';
    toggleTimerBtn.className = 'pk-btn pk-btn-primary';
    toggleTimerBtn.textContent = state.timerRunning
      ? tr.sidebar.pause
      : tr.sidebar.start;
    toggleTimerBtn.disabled=!state.isDemo&&!host;
    toggleTimerBtn.addEventListener('click', () => {
      if(!state.isDemo){void action('timer','toggle');return;}
      if (state.timerRunning) {
        stopTimerLoop();
        state.timerRunning = false;
        render();
      } else {
        if (state.timeLeft === 0) state.timeLeft = state.timerDuration;
        startTimerLoop();
      }
    });

    const resetTimerBtn = document.createElement('button');
    resetTimerBtn.type = 'button';
    resetTimerBtn.className = 'pk-btn';
    resetTimerBtn.textContent = tr.sidebar.reset;
    resetTimerBtn.disabled=!state.isDemo&&!host;
    resetTimerBtn.addEventListener('click', () => {
      if(!state.isDemo){void action('timer','reset');return;}
      stopTimerLoop();
      state.timerRunning = false;
      state.timeLeft = state.timerDuration;
      state.timerEnded = false;
      render();
    });

    timerControls.append(toggleTimerBtn, resetTimerBtn);
    timerPanel.append(timerHead, timerPresets, timerDisplay, timerControls);

    // Participants Panel
    const partPanel = document.createElement('section');
    partPanel.className = 'poker-panel';
    const partHead = document.createElement('div');
    partHead.className = 'poker-panel-head';
    const partH3 = document.createElement('h3');
    partH3.textContent = tr.sidebar.participants;
    const partCount = document.createElement('span');
    partCount.className = 'poker-meta-count';
    partCount.textContent = tr.sidebar.votesCount(
      state.votes.length,
      state.participants.length
    );
    partHead.append(partH3, partCount);

    const partList = document.createElement('ul');
    partList.className = 'poker-participants-list';
    for (const person of state.participants) {
      const vote = state.votes.find((v) => v.userId === person.id);
      const li = document.createElement('li');
      li.className = 'poker-participant-row';

      const info = document.createElement('div');
      info.className = 'poker-participant-info';

      const av = document.createElement('div');
      av.className = `poker-participant-avatar${person.isBot ? ' bot' : ''}`;
      av.append(avatarSvg(person.avatar));

      const nameWrap = document.createElement('div');
      nameWrap.style.minWidth = '0';
      const nameEl = document.createElement('div');
      nameEl.className = 'poker-participant-name';
      nameEl.textContent = person.name;
      const subEl = document.createElement('div');
      subEl.className = 'poker-participant-sub';
      subEl.textContent =
        person.id === state.currentUser?.id
          ? tr.sidebar.youTag
          : person.isBot
            ? tr.sidebar.botTag
            : person.email || '';
      nameWrap.append(nameEl);
      if (subEl.textContent) nameWrap.append(subEl);

      info.append(av, nameWrap);

      const slot = document.createElement('div');
      slot.className = `poker-vote-slot${
        vote ? (state.revealed ? ' revealed' : ' voted') : ''
      }`;
      slot.textContent = !vote
        ? '—'
        : state.revealed
          ? formatPokerCard(vote.value)
          : '✓';

      li.append(info, slot);
      partList.append(li);
    }

    partPanel.append(partHead, partList);

    // History Panel
    const histPanel = document.createElement('section');
    histPanel.className = 'poker-panel';
    const histHead = document.createElement('div');
    histHead.className = 'poker-panel-head';
    const histH3 = document.createElement('h3');
    histH3.textContent = tr.sidebar.historyTitle;
    histHead.append(histH3);

    if (state.history.length > 0) {
      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'pk-btn';
      copyBtn.textContent = tr.sidebar.copyMarkdown;
      copyBtn.addEventListener('click', async () => {
        const md = buildPokerSummaryMarkdown(state.sessionCode, state.history);
        try {
          await navigator.clipboard.writeText(md);
        } catch {
          // Ignore headless clipboard restriction
        }
        showToast(tr.sidebar.markdownCopied);
      });
      histHead.append(copyBtn);
    }

    histPanel.append(histHead);

    if (state.history.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'poker-history-empty';
      empty.textContent = tr.sidebar.historyEmpty;
      histPanel.append(empty);
    } else {
      const hList = document.createElement('ul');
      hList.className = 'poker-history-list';
      hList.setAttribute('data-testid', 'poker-history-list');
      for (const item of state.history) {
        const li = document.createElement('li');
        li.className = 'poker-history-row';
        const title = document.createElement('span');
        title.textContent = item.story;
        const val = document.createElement('span');
        val.className = 'poker-history-val';
        val.textContent = item.estimate;
        li.append(title, val);
        hList.append(li);
      }
      histPanel.append(hList);
    }

    sidebar.append(timerPanel, partPanel, histPanel);
    workspace.append(mainCol, sidebar);
    shell.append(workspace);
    return shell;
  }

  function render() {
    appEl.dataset.contrast = state.contrast;
    document.title = `${t().title} | Scrum Tools`;
    bodyHost.replaceChildren(
      buildHeader(),
      state.step === 'login' ? renderLoginView() : renderVoteView()
    );
  }

  render();
  void resume();
}
