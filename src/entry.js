// The public site is static and does not require Firebase to initialise.
const params = new URLSearchParams(location.search);
const appRequested = params.get('app') === '1' || params.has('tool');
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
}
