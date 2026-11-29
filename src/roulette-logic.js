export const DEFAULT_PARTICIPANTS_TEXT = [
  'Camille Laurent <camille.laurent@equipe.fr>',
  'Lucas Moreau <lucas.moreau@equipe.fr>',
  'Inès Benali <ines.benali@equipe.fr>',
  'Thomas Girard <thomas.girard@equipe.fr>',
  'Sarah Petit <sarah.petit@equipe.fr>',
  'Maxime Leroy <maxime.leroy@equipe.fr>',
].join('\n');

export const WHEEL_PALETTE = [
  '#0f6b84',
  '#19456b',
  '#b85420',
  '#166a63',
  '#39457d',
  '#8f425a',
  '#236080',
  '#9e6a1e',
  '#2a5772',
  '#5d3f7a',
];

export const TRANSLATIONS = {
  fr: {
    pageTitleDaily: 'Roulette du Daily',
    pageSubDaily: 'Désignez équitablement la personne qui prend la parole ou facilite le Daily Scrum.',
    pageTitleRetro: 'Roulette de la rétro',
    pageSubRetro: 'Choisissez au hasard la personne qui anime ou ouvre la prochaine rétrospective.',
    eyebrowDaily: '01 / DAILY SCRUM',
    eyebrowRetro: '02 / RÉTROSPECTIVE',
    modeDaily: 'Daily',
    modeRetro: 'Rétro',
    backHome: 'Accueil',
    openPortal: 'Espace connexion',
    participantsTitle: 'Équipe & participants',
    inputLabel: 'Collez une liste (Google Agenda, Outlook, Teams, Excel ou prénoms)',
    inputPlaceholder: 'Camille Laurent <camille@equipe.fr>\nLucas Moreau <lucas@equipe.fr>',
    updateBtn: 'Appliquer la liste',
    shuffleBtn: 'Mélanger',
    clearBtn: 'Vider',
    activeCount: (active, total) =>
      `${active} actif${active > 1 ? 's' : ''} sur ${total} participant${total > 1 ? 's' : ''}`,
    absentHint: 'Cliquez sur un prénom pour marquer une absence temporaire.',
    eliminationLabel: 'Retirer automatiquement après tirage (tour complet)',
    resetRoundBtn: 'Réinitialiser le tour',
    spinBtn: 'Lancer la roue',
    spinningBtn: 'Tirage en cours…',
    shortcutHint: 'Raccourci : barre Espace pour lancer',
    emptyWheelTitle: 'Aucun participant actif',
    emptyWheelSub: 'Ajoutez au moins un participant ou réinitialisez le tour.',
    historyTitle: 'Historique de la session',
    historyEmpty: 'Aucun tirage effectué pour le moment.',
    clearHistoryBtn: 'Effacer',
    modalDaily: 'ANIMATEUR DU DAILY',
    modalRetro: 'FACILITATEUR RÉTRO',
    modalExcludeBtn: 'Marquer passé & continuer',
    modalKeepBtn: 'Garder dans la roue',
    modalSpinAgainBtn: 'Relancer',
    soundOn: 'Son activé',
    soundOff: 'Son coupé',
    shareBtn: 'Partager',
    shareCopied: 'Lien de la roulette copié dans le presse-papiers.',
    importTitle: 'Comment importer rapidement votre équipe ?',
    importGoogle: 'Ouvrez l’événement, sélectionnez la liste des invités puis copiez (Ctrl/Cmd + C).',
    importOutlook: 'Copiez directement la ligne des participants (Prénom Nom <email>, …) ou la colonne Teams.',
    importExcel: 'Copiez une colonne de prénoms ou d’adresses email depuis Excel ou Google Sheets.',
    statusActive: 'Dans la roue',
    statusDone: 'Déjà passé',
    statusAbsent: 'Absent',
  },
  en: {
    pageTitleDaily: 'Daily Roulette',
    pageSubDaily: 'Fairly pick who speaks next or facilitates today’s Daily Scrum.',
    pageTitleRetro: 'Retro Roulette',
    pageSubRetro: 'Randomly pick who leads or opens the next Sprint Retrospective.',
    eyebrowDaily: '01 / DAILY SCRUM',
    eyebrowRetro: '02 / RETROSPECTIVE',
    modeDaily: 'Daily',
    modeRetro: 'Retro',
    backHome: 'Home',
    openPortal: 'Sign in',
    participantsTitle: 'Team & participants',
    inputLabel: 'Paste a list (Google Calendar, Outlook, Teams, Excel, or names)',
    inputPlaceholder: 'Camille Laurent <camille@team.com>\nLucas Moreau <lucas@team.com>',
    updateBtn: 'Apply list',
    shuffleBtn: 'Shuffle',
    clearBtn: 'Clear',
    activeCount: (active, total) => `${active} active of ${total} participants`,
    absentHint: 'Click a name to toggle temporary absence.',
    eliminationLabel: 'Remove after draw (full round mode)',
    resetRoundBtn: 'Reset round',
    spinBtn: 'Spin the wheel',
    spinningBtn: 'Spinning…',
    shortcutHint: 'Shortcut: press Space to spin',
    emptyWheelTitle: 'No active participants',
    emptyWheelSub: 'Add at least one participant or reset the current round.',
    historyTitle: 'Session history',
    historyEmpty: 'No draws yet in this session.',
    clearHistoryBtn: 'Clear',
    modalDaily: 'DAILY LEADER',
    modalRetro: 'RETRO FACILITATOR',
    modalExcludeBtn: 'Mark done & continue',
    modalKeepBtn: 'Keep on wheel',
    modalSpinAgainBtn: 'Spin again',
    soundOn: 'Sound on',
    soundOff: 'Sound muted',
    shareBtn: 'Share',
    shareCopied: 'Roulette link copied to clipboard.',
    importTitle: 'How to import your team quickly',
    importGoogle: 'Open the calendar invite, select the guest list, and copy (Ctrl/Cmd + C).',
    importOutlook: 'Copy the attendee line (First Last <email>, …) or Teams attendance list.',
    importExcel: 'Copy any column of names or emails from Excel or Google Sheets.',
    statusActive: 'On wheel',
    statusDone: 'Done',
    statusAbsent: 'Away',
  },
  es: {
    pageTitleDaily: 'Ruleta del Daily',
    pageSubDaily: 'Elige de forma justa quién habla o facilita el Daily Scrum.',
    pageTitleRetro: 'Ruleta de Retro',
    pageSubRetro: 'Selecciona al azar quién facilita la próxima retrospectiva.',
    eyebrowDaily: '01 / DAILY SCRUM',
    eyebrowRetro: '02 / RETROSPECTIVA',
    modeDaily: 'Daily',
    modeRetro: 'Retro',
    backHome: 'Inicio',
    openPortal: 'Acceder',
    participantsTitle: 'Equipo y participantes',
    inputLabel: 'Pega una lista (Google Calendar, Outlook, Teams, Excel o nombres)',
    inputPlaceholder: 'Camille Laurent <camille@equipo.es>\nLucas Moreau <lucas@equipo.es>',
    updateBtn: 'Actualizar',
    shuffleBtn: 'Mezclar',
    clearBtn: 'Vaciar',
    activeCount: (active, total) => `${active} activos de ${total} participantes`,
    absentHint: 'Haz clic en un nombre para marcar una ausencia.',
    eliminationLabel: 'Retirar tras salir (ronda completa)',
    resetRoundBtn: 'Reiniciar ronda',
    spinBtn: 'Girar la ruleta',
    spinningBtn: 'Girando…',
    shortcutHint: 'Atajo: barra espaciadora para girar',
    emptyWheelTitle: 'Sin participantes activos',
    emptyWheelSub: 'Añade participantes o reinicia la ronda.',
    historyTitle: 'Historial de sesión',
    historyEmpty: 'Todavía no hay sorteos.',
    clearHistoryBtn: 'Borrar',
    modalDaily: 'LÍDER DEL DAILY',
    modalRetro: 'FACILITADOR RETRO',
    modalExcludeBtn: 'Marcar turno y seguir',
    modalKeepBtn: 'Mantener en la ruleta',
    modalSpinAgainBtn: 'Girar de nuevo',
    soundOn: 'Sonido activado',
    soundOff: 'Silenciado',
    shareBtn: 'Compartir',
    shareCopied: 'Enlace copiado al portapapeles.',
    importTitle: '¿Cómo importar rápidamente a tu equipo?',
    importGoogle: 'Abre el evento, selecciona la lista de invitados y copia.',
    importOutlook: 'Copia los asistentes desde Outlook o Teams directamente.',
    importExcel: 'Copia la columna de nombres o correos desde Excel o Sheets.',
    statusActive: 'En la ruleta',
    statusDone: 'Ya habló',
    statusAbsent: 'Ausente',
  },
  de: {
    pageTitleDaily: 'Daily-Roulette',
    pageSubDaily: 'Wähle fair aus, wer das Daily Scrum moderiert oder beginnt.',
    pageTitleRetro: 'Retro-Roulette',
    pageSubRetro: 'Bestimme zufällig die Moderation für die nächste Retrospektive.',
    eyebrowDaily: '01 / DAILY SCRUM',
    eyebrowRetro: '02 / RETROSPEKTIVE',
    modeDaily: 'Daily',
    modeRetro: 'Retro',
    backHome: 'Startseite',
    openPortal: 'Anmelden',
    participantsTitle: 'Team & Teilnehmende',
    inputLabel: 'Liste einfügen (Google Kalender, Outlook, Teams, Excel oder Namen)',
    inputPlaceholder: 'Camille Laurent <camille@team.de>\nLucas Moreau <lucas@team.de>',
    updateBtn: 'Übernehmen',
    shuffleBtn: 'Mischen',
    clearBtn: 'Leeren',
    activeCount: (active, total) => `${active} aktiv von ${total} Teilnehmenden`,
    absentHint: 'Klicke auf einen Namen, um Abwesenheit zu markieren.',
    eliminationLabel: 'Nach Ziehung entfernen (komplette Runde)',
    resetRoundBtn: 'Runde zurücksetzen',
    spinBtn: 'Rad drehen',
    spinningBtn: 'Dreht…',
    shortcutHint: 'Tastenkürzel: Leertaste zum Drehen',
    emptyWheelTitle: 'Keine aktiven Teilnehmenden',
    emptyWheelSub: 'Füge Namen hinzu oder setze die Runde zurück.',
    historyTitle: 'Verlauf dieser Sitzung',
    historyEmpty: 'Noch keine Ziehung durchgeführt.',
    clearHistoryBtn: 'Löschen',
    modalDaily: 'DAILY MODERATION',
    modalRetro: 'RETRO MODERATION',
    modalExcludeBtn: 'Abhaken & weiter',
    modalKeepBtn: 'Im Rad behalten',
    modalSpinAgainBtn: 'Nochmal drehen',
    soundOn: 'Ton an',
    soundOff: 'Ton aus',
    shareBtn: 'Teilen',
    shareCopied: 'Link in die Zwischenablage kopiert.',
    importTitle: 'So importierst du dein Team',
    importGoogle: 'Öffne den Termin, markiere die Gästeliste und kopiere sie.',
    importOutlook: 'Kopiere die Teilnehmerzeile aus Outlook oder Teams direkt hierher.',
    importExcel: 'Kopiere einfach eine Spalte mit Namen oder E-Mails aus Excel.',
    statusActive: 'Aktiv',
    statusDone: 'Dran gewesen',
    statusAbsent: 'Abwesend',
  },
  jp: {
    pageTitleDaily: 'デイリールーレット',
    pageSubDaily: 'デイリースクラムの進行役や発表順を公平に決めます。',
    pageTitleRetro: 'レトロルーレット',
    pageSubRetro: '次のふりかえりのファシリテーターをランダムに選出します。',
    eyebrowDaily: '01 / DAILY SCRUM',
    eyebrowRetro: '02 / RETROSPECTIVE',
    modeDaily: 'デイリー',
    modeRetro: 'レトロ',
    backHome: 'ホーム',
    openPortal: 'ログイン',
    participantsTitle: 'メンバー一覧',
    inputLabel: 'リストを貼り付け（Googleカレンダー、Outlook、Teams、Excelなど）',
    inputPlaceholder: 'Camille Laurent <camille@team.jp>\nLucas Moreau <lucas@team.jp>',
    updateBtn: 'リストを更新',
    shuffleBtn: 'シャッフル',
    clearBtn: 'クリア',
    activeCount: (active, total) => `${total}名中 ${active}名が対象`,
    absentHint: '名前をクリックすると一時的に欠席扱いにできます。',
    eliminationLabel: '選出後にルーレットから除外（1周モード）',
    resetRoundBtn: 'ラウンドをリセット',
    spinBtn: 'ルーレットを回す',
    spinningBtn: '抽選中…',
    shortcutHint: 'ショートカット：スペースキーで回転',
    emptyWheelTitle: '対象メンバーがいません',
    emptyWheelSub: 'メンバーを追加するか、ラウンドをリセットしてください。',
    historyTitle: '抽選履歴',
    historyEmpty: 'まだ抽選結果がありません。',
    clearHistoryBtn: '消去',
    modalDaily: 'デイリー担当',
    modalRetro: 'レトロ進行役',
    modalExcludeBtn: '完了にして次へ',
    modalKeepBtn: 'ルーレットに残す',
    modalSpinAgainBtn: 'もう一度回す',
    soundOn: '効果音オン',
    soundOff: 'ミュート',
    shareBtn: '共有',
    shareCopied: 'ルーレットのリンクをコピーしました。',
    importTitle: 'メンバーを素早く取り込むコツ',
    importGoogle: '予定を開き、ゲスト一覧をコピーして貼り付けます。',
    importOutlook: 'OutlookやTeamsの参加者行をそのまま貼り付けられます。',
    importExcel: 'Excelやスプレッドシートの名前列をコピーしてください。',
    statusActive: '対象',
    statusDone: '選出済み',
    statusAbsent: '欠席',
  },
  cn: {
    pageTitleDaily: '每日站会轮盘',
    pageSubDaily: '公平随机地选出每日站会的主持人或发言顺序。',
    pageTitleRetro: '回顾会轮盘',
    pageSubRetro: '随机决定下一次迭代回顾会的主持人。',
    eyebrowDaily: '01 / DAILY SCRUM',
    eyebrowRetro: '02 / RETROSPECTIVE',
    modeDaily: '站会',
    modeRetro: '回顾',
    backHome: '首页',
    openPortal: '登录',
    participantsTitle: '团队成员',
    inputLabel: '粘贴名单（Google 日历、Outlook、Teams、Excel 或姓名）',
    inputPlaceholder: 'Camille Laurent <camille@team.cn>\nLucas Moreau <lucas@team.cn>',
    updateBtn: '应用名单',
    shuffleBtn: '打乱顺序',
    clearBtn: '清空',
    activeCount: (active, total) => `共 ${total} 人 · 当前参与 ${active} 人`,
    absentHint: '点击成员姓名可临时标记缺席。',
    eliminationLabel: '抽中后自动移出（完整轮换模式）',
    resetRoundBtn: '重置本轮',
    spinBtn: '开始旋转',
    spinningBtn: '抽取中…',
    shortcutHint: '快捷键：按空格键开始旋转',
    emptyWheelTitle: '暂无参与成员',
    emptyWheelSub: '请添加成员或重置当前轮次。',
    historyTitle: '本次抽取记录',
    historyEmpty: '暂无抽取记录。',
    clearHistoryBtn: '清除',
    modalDaily: '站会主持人',
    modalRetro: '回顾主持人',
    modalExcludeBtn: '标记已发言并继续',
    modalKeepBtn: '保留在轮盘中',
    modalSpinAgainBtn: '再转一次',
    soundOn: '音效开',
    soundOff: '已静音',
    shareBtn: '分享',
    shareCopied: '轮盘链接已复制到剪贴板。',
    importTitle: '如何快速导入团队名单？',
    importGoogle: '打开日程邀请，选中受邀人列表并复制粘贴。',
    importOutlook: '直接复制 Outlook 或 Teams 的参会人列表。',
    importExcel: '从 Excel 或表格中复制姓名或邮箱列即可。',
    statusActive: '参与中',
    statusDone: '已完成',
    statusAbsent: '缺席',
  },
};

export function capitalizeWord(str) {
  if (!str) return '';
  return str
    .split('-')
    .map((part) =>
      part ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : ''
    )
    .join('-');
}

function stripNoiseTokens(text) {
  return text
    .replace(/\((?:externe|external|guest|invit[ée]|org|admin)[^)]*\)/gi, ' ')
    .replace(/\[(?:externe|external|guest|invit[ée])[^\]]*\]/gi, ' ')
    .replace(/["']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseParticipants(rawInput) {
  if (typeof rawInput !== 'string') return [];
  let text = rawInput.trim();
  if (!text) return [];

  if (text.startsWith('(') && text.endsWith(')')) {
    text = text.slice(1, -1).trim();
  }

  // Split by newlines, semicolons, or commas after ">", while keeping "Last, First <email>" intact
  const entries = text
    .split(/[\r\n;]+/)
    .flatMap((line) => {
      const trimmed = line.trim();
      if (!trimmed) return [];
      const afterAngle = trimmed.split(/(?<=>)\s*,\s*/);
      return afterAngle.flatMap((chunk) => {
        const part = chunk.trim();
        if (!part) return [];
        if (part.includes('<')) return [part];
        return part.split(',');
      });
    })
    .map((e) => e.trim())
    .filter(Boolean);

  const parsed = [];
  const seenKeys = new Set();

  for (const rawEntry of entries) {
    let firstName = '';
    let lastInitial = '';
    let dedupeKey = '';

    if (rawEntry.includes('<')) {
      const [rawNamePart, rest] = rawEntry.split('<');
      const emailPart = (rest || '').split('>')[0].trim().toLowerCase();
      const cleanedName = stripNoiseTokens(rawNamePart);

      if (cleanedName.includes(',')) {
        // "QUEHEN, Benjamin"
        const [lastPart, firstPart] = cleanedName.split(',').map((s) => s.trim());
        const firstWords = firstPart.split(/\s+/).filter(Boolean);
        firstName = capitalizeWord(firstWords[0] || '');
        if (lastPart) lastInitial = lastPart.charAt(0).toUpperCase();
      } else {
        const words = cleanedName.split(/\s+/).filter(Boolean);
        if (words.length > 0) {
          firstName = capitalizeWord(words[0]);
          if (words.length > 1) {
            lastInitial = words[words.length - 1].charAt(0).toUpperCase();
          }
        }
      }
      dedupeKey = emailPart || `${firstName.toLowerCase()}|${lastInitial}`;
    } else if (rawEntry.includes('@')) {
      const email = rawEntry.toLowerCase();
      const local = email.split('@')[0].replace(/-externe$|-ext$/i, '');
      const parts = local.split(/[._]+/).filter(Boolean);
      if (parts.length > 0) {
        firstName = capitalizeWord(parts[0]);
        if (parts.length > 1) {
          lastInitial = parts[parts.length - 1].charAt(0).toUpperCase();
        }
      }
      dedupeKey = email;
    } else {
      const cleaned = stripNoiseTokens(rawEntry);
      const words = cleaned.split(/\s+/).filter(Boolean);
      if (words.length === 0) continue;
      firstName = capitalizeWord(words[0]);
      if (words.length > 1) {
        lastInitial = words[words.length - 1].charAt(0).toUpperCase();
      }
      dedupeKey = cleaned.toLowerCase();
    }

    if (!firstName) continue;
    if (seenKeys.has(dedupeKey)) continue;
    seenKeys.add(dedupeKey);
    parsed.push({ firstName, lastInitial, key: dedupeKey });
  }

  const firstNameCounts = {};
  for (const item of parsed) {
    const k = item.firstName.toLowerCase();
    firstNameCounts[k] = (firstNameCounts[k] || 0) + 1;
  }

  const labels = new Map();
  return parsed.map((item, idx) => {
    const count = firstNameCounts[item.firstName.toLowerCase()];
    let label =
      count > 1 && item.lastInitial
        ? `${item.firstName} ${item.lastInitial}.`
        : item.firstName;
    const n=(labels.get(label)||0)+1;labels.set(label,n);if(n>1)label+=' ('+n+')';
    return {
      id: `p-${idx}-${item.key}`,
      label,
      key: item.key,
    };
  });
}

/**
 * Given the wheel's current rotation in radians and number of slices,
 * returns the index of the slice currently under the 12-o'clock pointer (-PI/2).
 */
export function pickWinnerIndex(rotationRadians, count) {
  if (!Number.isFinite(count) || count <= 0) return -1;
  if (count === 1) return 0;

  const fullCircle = Math.PI * 2;
  const sliceAngle = fullCircle / count;
  const pointerAngle = 1.5 * Math.PI; // 12 o'clock in Canvas coordinates

  let normalizedRotation = rotationRadians % fullCircle;
  if (normalizedRotation < 0) normalizedRotation += fullCircle;

  let hitAngle = (pointerAngle - normalizedRotation) % fullCircle;
  if (hitAngle < 0) hitAngle += fullCircle;

  const index = Math.floor(hitAngle / sliceAngle);
  return Math.min(count - 1, Math.max(0, index));
}

export function shuffleList(items, rng = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Smooth progressive acceleration (zero initial slope) + long natural deceleration
export const SPIN_BEZIER = [0.3, 0, 0.12, 1];
export const SPIN_EASING_CSS = `cubic-bezier(${SPIN_BEZIER.join(', ')})`;

function cubicCoord(u, p1, p2) {
  const inv = 1 - u;
  return 3 * inv * inv * u * p1 + 3 * inv * u * u * p2 + u * u * u;
}

function cubicDeriv(u, p1, p2) {
  const inv = 1 - u;
  return (
    3 * inv * inv * p1 +
    6 * inv * u * (p2 - p1) +
    3 * u * u * (1 - p2)
  );
}

/**
 * Evaluates CSS cubic-bezier(x1, y1, x2, y2) for normalized time progress in [0, 1].
 * Matches the browser's CSS transition curve for exact audio/pointer tick sync.
 */
export function evaluateSpinEasing(progress, bezier = SPIN_BEZIER) {
  if (progress <= 0) return 0;
  if (progress >= 1) return 1;

  const [x1, y1, x2, y2] = bezier;
  // Solve x(u) = progress with Newton-Raphson + bisection fallback
  let lo = 0;
  let hi = 1;
  let u = progress;
  for (let i = 0; i < 8; i += 1) {
    const x = cubicCoord(u, x1, x2) - progress;
    if (Math.abs(x) < 1e-6) break;
    if (x < 0) lo = u;
    else hi = u;
    const dx = cubicDeriv(u, x1, x2);
    if (Math.abs(dx) < 1e-6) {
      u = (lo + hi) * 0.5;
    } else {
      const next = u - x / dx;
      u = next >= lo && next <= hi ? next : (lo + hi) * 0.5;
    }
  }
  return cubicCoord(u, y1, y2);
}

/**
 * Normalized instantaneous angular speed (0..1) along the spin easing curve.
 */
export function evaluateSpinVelocity(progress, bezier = SPIN_BEZIER) {
  const eps = 0.005;
  const a = evaluateSpinEasing(Math.max(0, progress - eps), bezier);
  const b = evaluateSpinEasing(Math.min(1, progress + eps), bezier);
  const slope = (b - a) / (2 * eps);
  return Math.min(1, Math.max(0, slope / 2.2));
}

