// The public site is static and does not require Firebase to initialise.
const params = new URLSearchParams(location.search);
const appRequested = params.get('app') === '1' || params.has('tool');
const rouletteMode = params.get('roulette');
const pokerRequested = params.get('poker') !== null || /^\/p\/[A-F0-9]{12}$/.test(location.pathname);

if (appRequested) {
  const landing = document.querySelector('#landing');
  const app = document.querySelector('#app');
  landing.hidden = true;
  app.hidden = false;
  const loading = document.createElement('p');
  loading.className = 'app-loading';
  loading.textContent = 'Chargement de votre espace Scrum Tools…';
  app.append(loading);
  import('./main.js').catch(() => {
    loading.textContent = 'L’espace de connexion est momentanément indisponible. ';
    const back = document.createElement('a');
    back.href = '/';
    back.textContent = 'Retour à l’accueil';
    loading.append(back);
  });
} else if (rouletteMode !== null) {
  const landing = document.querySelector('#landing');
  const rouletteRoot = document.querySelector('#roulette');
  landing.hidden = true;
  rouletteRoot.hidden = false;
  const loading = document.createElement('p');
  loading.className = 'app-loading';
  loading.textContent = 'Chargement de la Roulette Scrum Tools…';
  rouletteRoot.append(loading);
  import('./roulette.js')
    .then(({ mountRoulette }) => {
      return mountRoulette(rouletteRoot, rouletteMode === 'retro' ? 'retro' : 'daily');
    })
    .catch(() => {
      loading.textContent = 'La roulette est momentanément indisponible. ';
      const back = document.createElement('a');
      back.href = '/';
      back.textContent = 'Retour à l’accueil';
      loading.append(back);
    });
} else if (pokerRequested) {
  const landing = document.querySelector('#landing');
  const pokerRoot = document.querySelector('#poker');
  landing.hidden = true;
  pokerRoot.hidden = false;
  const loading = document.createElement('p');
  loading.className = 'app-loading';
  loading.textContent = 'Chargement du Planning Poker Scrum Tools…';
  pokerRoot.append(loading);
  import('./poker.js')
    .then(({ mountPoker }) => {
      mountPoker(pokerRoot);
    })
    .catch(() => {
      loading.textContent = 'Le Planning Poker est momentanément indisponible. ';
      const back = document.createElement('a');
      back.href = '/';
      back.textContent = 'Retour à l’accueil';
      loading.append(back);
    });
}
