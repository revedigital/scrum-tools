export const FIBONACCI_OPTIONS = [1, 2, 3, 5, 8, 13, 20, 'coffee', '?', 'infinity'];
export const FIBONACCI_NUMBERS = [1, 2, 3, 5, 8, 13, 20];
export const TSHIRT_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'coffee', '?', 'infinity'];

export const POKER_TRANSLATIONS = {
  fr: {
    eyebrow: '03 / ESTIMATION AGILE',
    title: 'Planning Poker',
    subtitle: 'Estimez vos user stories en équipe en points Fibonacci ou tailles T-Shirt, révélez ensemble et validez le consensus.',
    backHome: 'Accueil',
    openRoulette: 'Roulette',
    openPortal: 'Espace connexion',
    login: {
      heading: 'Rejoindre une session d’estimation',
      sub: 'Partagez un code de session avec votre équipe ou testez immédiatement avec des coéquipiers simulés.',
      labelSession: 'Code de session',
      placeholderSession: 'ex. SPRINT-14',
      labelName: 'Votre prénom / nom',
      placeholderName: 'ex. Camille Laurent',
      labelEmail: 'Email (optionnel)',
      placeholderEmail: 'ex. camille@equipe.fr',
      labelAvatar: 'Avatar',
      btnJoin: 'Rejoindre la session',
      btnDemo: 'Lancer en mode démo (avec bots)',
      favoritesLabel: 'Sessions favorites :',
      errorRequired: 'Indiquez votre nom et un code de session.',
      or: 'OU',
    },
    header: {
      modeFib: 'Fibonacci',
      modeTshirt: 'T-Shirt',
      reveal: 'Révéler',
      hide: 'Masquer',
      reset: 'Nouveau tour',
      share: 'Partager',
      copied: 'Lien copié !',
      favorite: 'Favori',
      soundOn: 'Son activé',
      soundOff: 'Son coupé',
      contrastHigh: 'Contraste élevé',
      contrastNormal: 'Contraste standard',
      leave: 'Quitter',
      demoTag: 'DÉMO HORS-LIGNE',
      syncLocal: 'Sync locale multi-onglets',
    },
    board: {
      storyLabel: 'Story / sujet en cours',
      storyPlaceholder: 'ex. SCR-142 — Paiement en un clic pour les clients enregistrés',
      deckHeading: 'Choisissez votre carte',
      votedLabel: 'Vote enregistré',
      waitingVote: 'Sélectionnez une carte pour voter',
      revealedHint: 'Cartes révélées — lancez un nouveau tour pour revoter.',
      archiveBtn: 'Enregistrer cette estimation',
      archivedToast: 'Estimation ajoutée à l’historique.',
    },
    sidebar: {
      timer: 'Chronomètre',
      timesUp: 'Temps écoulé !',
      start: 'Démarrer',
      pause: 'Pause',
      reset: 'RAZ',
      results: 'Résultats du tour',
      average: 'Moyenne',
      median: 'Médiane',
      nearest: 'Recommandé',
      majority: 'Majorité',
      distribution: 'Répartition',
      consensusUnanimous: 'Unanimité parfaite',
      consensusClose: 'Consensus proche',
      consensusDivergent: 'Divergence — faites parler les extrêmes',
      consensusPending: 'Aucun vote numérique',
      participants: 'Participants',
      votesCount: (v, total) => `${v}/${total} votes`,
      youTag: 'Vous',
      botTag: 'BOT',
      historyTitle: 'Estimations validées',
      historyEmpty: 'Aucune estimation enregistrée dans cette session.',
      copyMarkdown: 'Copier le résumé',
      markdownCopied: 'Résumé Markdown copié.',
    },
    cards: {
      coffee: 'Pause',
      question: 'Incertain',
      infinity: 'Trop grand',
    },
  },
  en: {
    eyebrow: '03 / AGILE ESTIMATION',
    title: 'Planning Poker',
    subtitle: 'Estimate user stories together with Fibonacci points or T-Shirt sizes, reveal cards simultaneously, and reach consensus.',
    backHome: 'Home',
    openRoulette: 'Roulette',
    openPortal: 'Sign in',
    login: {
      heading: 'Join an estimation session',
      sub: 'Share a session code with your team or jump straight in with simulated teammates.',
      labelSession: 'Session code',
      placeholderSession: 'e.g. SPRINT-14',
      labelName: 'Your name',
      placeholderName: 'e.g. Camille Laurent',
      labelEmail: 'Email (optional)',
      placeholderEmail: 'e.g. camille@team.com',
      labelAvatar: 'Avatar',
      btnJoin: 'Join session',
      btnDemo: 'Try demo mode (with bots)',
      favoritesLabel: 'Favorite sessions:',
      errorRequired: 'Please enter both your name and a session code.',
      or: 'OR',
    },
    header: {
      modeFib: 'Fibonacci',
      modeTshirt: 'T-Shirt',
      reveal: 'Reveal',
      hide: 'Hide',
      reset: 'New round',
      share: 'Share',
      copied: 'Link copied!',
      favorite: 'Favorite',
      soundOn: 'Sound on',
      soundOff: 'Sound muted',
      contrastHigh: 'High contrast',
      contrastNormal: 'Standard contrast',
      leave: 'Leave',
      demoTag: 'OFFLINE DEMO',
      syncLocal: 'Multi-tab local sync',
    },
    board: {
      storyLabel: 'Current story / topic',
      storyPlaceholder: 'e.g. SCR-142 — One-click checkout for returning customers',
      deckHeading: 'Pick your card',
      votedLabel: 'Vote recorded',
      waitingVote: 'Select a card to cast your vote',
      revealedHint: 'Cards revealed — start a new round to vote again.',
      archiveBtn: 'Record this estimate',
      archivedToast: 'Estimate saved to session history.',
    },
    sidebar: {
      timer: 'Timer',
      timesUp: 'Time’s up!',
      start: 'Start',
      pause: 'Pause',
      reset: 'Reset',
      results: 'Round results',
      average: 'Average',
      median: 'Median',
      nearest: 'Nearest',
      majority: 'Majority',
      distribution: 'Breakdown',
      consensusUnanimous: 'Unanimous consensus',
      consensusClose: 'Close consensus',
      consensusDivergent: 'Divergent — discuss extremes',
      consensusPending: 'No numeric votes',
      participants: 'Participants',
      votesCount: (v, total) => `${v}/${total} voted`,
      youTag: 'You',
      botTag: 'BOT',
      historyTitle: 'Recorded estimates',
      historyEmpty: 'No estimates recorded in this session yet.',
      copyMarkdown: 'Copy summary',
      markdownCopied: 'Markdown summary copied.',
    },
    cards: {
      coffee: 'Break',
      question: 'Unsure',
      infinity: 'Too big',
    },
  },
};

export function sanitizeSessionCode(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 24);
}

export function formatPokerCard(value) {
  if (value === 'coffee') return '☕';
  if (value === 'infinity') return '∞';
  return String(value);
}

export function findNearestFibonacci(value) {
  return FIBONACCI_NUMBERS.reduce((prev, curr) => {
    const diffCurr = Math.abs(curr - value);
    const diffPrev = Math.abs(prev - value);
    if (diffCurr < diffPrev) return curr;
    if (diffCurr === diffPrev && curr > prev) return curr;
    return prev;
  }, FIBONACCI_NUMBERS[0]);
}

export function calculatePokerResults(votes, mode = 'fibonacci') {
  if (!Array.isArray(votes) || votes.length === 0) return null;

  const counts = {};
  for (const v of votes) {
    const key = String(v.value);
    counts[key] = (counts[key] || 0) + 1;
  }

  const distribution = Object.entries(counts)
    .map(([value, count]) => ({
      value,
      label: formatPokerCard(value),
      count,
      percent: Math.round((count / votes.length) * 100),
    }))
    .sort((a, b) => b.count - a.count);

  if (mode === 'tshirt') {
    const top = distribution[0];
    const uniqueValues = Object.keys(counts).length;
    const consensus =
      uniqueValues === 1
        ? 'unanimous'
        : top.count >= Math.ceil(votes.length * 0.6)
          ? 'close'
          : 'divergent';
    return {
      mode: 'tshirt',
      recommended: top.label,
      rawRecommended: top.value,
      consensus,
      distribution,
      totalVotes: votes.length,
    };
  }

  const numeric = votes
    .map((v) => v.value)
    .filter((val) => typeof val === 'number' && Number.isFinite(val))
    .sort((a, b) => a - b);

  if (numeric.length === 0) {
    return {
      mode: 'fibonacci',
      average: null,
      median: null,
      recommended: '?',
      rawRecommended: '?',
      min: null,
      max: null,
      consensus: 'pending',
      distribution,
      totalVotes: votes.length,
    };
  }

  const sum = numeric.reduce((acc, n) => acc + n, 0);
  const average = Math.round((sum / numeric.length) * 10) / 10;
  const mid = Math.floor(numeric.length / 2);
  const median =
    numeric.length % 2 === 1
      ? numeric[mid]
      : Math.round(((numeric[mid - 1] + numeric[mid]) / 2) * 10) / 10;

  const nearest = findNearestFibonacci(average);
  const min = numeric[0];
  const max = numeric[numeric.length - 1];
  const minIdx = FIBONACCI_NUMBERS.indexOf(min);
  const maxIdx = FIBONACCI_NUMBERS.indexOf(max);

  let consensus;
  if (min === max) {
    consensus = 'unanimous';
  } else if (minIdx !== -1 && maxIdx !== -1 && maxIdx - minIdx <= 1) {
    consensus = 'close';
  } else {
    consensus = 'divergent';
  }

  return {
    mode: 'fibonacci',
    average,
    median,
    recommended: String(nearest),
    rawRecommended: nearest,
    min,
    max,
    consensus,
    distribution,
    totalVotes: votes.length,
  };
}

export function buildPokerSummaryMarkdown(sessionCode, history) {
  const lines = [`# Planning Poker — ${sessionCode || 'Session'}`, ''];
  if (!history || history.length === 0) {
    lines.push('- Aucune estimation enregistrée');
    return lines.join('\n');
  }
  for (const item of history) {
    lines.push(
      `- **${item.story}** : ${item.estimate} (${item.mode === 'tshirt' ? 'T-Shirt' : 'Fibonacci'} · ${item.votesCount} votes · ${item.time})`
    );
  }
  return lines.join('\n');
}
