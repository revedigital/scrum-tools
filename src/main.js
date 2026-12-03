import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, GoogleAuthProvider, FacebookAuthProvider, OAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, signOut, reload } from 'firebase/auth';
import { formatAuthError } from './auth-errors.js';
import './style.css';

const root = document.querySelector('#app');
const config = { apiKey: import.meta.env.VITE_FIREBASE_API_KEY, authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN, projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID, appId: import.meta.env.VITE_FIREBASE_APP_ID };
const auth = getAuth(initializeApp(config));
auth.useDeviceLanguage();
const q = new URLSearchParams(location.search);
const returnPath=q.get('return');
const safeReturn=returnPath&&(/^\/p\/[A-F0-9]{12}$/.test(returnPath)||['/?poker=1','/?roulette=daily','/?roulette=retro'].includes(returnPath))?returnPath:null;
const requested = q.get('tool');
const challenge = q.get('challenge');
const state = q.get('state');
const validRequest = ['duke','gta'].includes(requested) && /^[A-Za-z0-9_-]{43}$/.test(challenge || '') && /^[A-Za-z0-9_-]{43}$/.test(state || '');
let busy = false;
let handingOff = false;
let mode = 'login';
let catalog = [];
let catalogError = false;

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k,v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k === 'onClick') node.addEventListener('click', v);
    else node.setAttribute(k, v);
  }
  for (const child of children) node.append(child);
  return node;
}
function status(text) { const n = document.querySelector('#status'); if (n) n.textContent = text; }
function button(text, fn, cls = '') { return el('button', { type:'button', class:cls, onClick:fn }, text); }
async function run(fn) {
  if (busy) return;
  busy = true;
  status('');
  try { await fn(); } catch (error) { status(formatAuthError(error, location.hostname)); }
  finally { busy = false; }
}
async function handoff(user) {
  if (!validRequest || !user?.emailVerified || handingOff) return;
  handingOff = true;
  try {
    const response = await fetch('/api/sso/authorize', { method:'POST', headers:{ 'Content-Type':'application/json', Authorization:'Bearer '+await user.getIdToken() }, body:JSON.stringify({ tool:requested, challenge, state }) });
    if (!response.ok) throw Error('SSO denied');
    const { redirect } = await response.json();
    const destination = new URL(redirect);
    if (!catalog.some(t => t.id === requested && t.url && new URL(t.url).origin === destination.origin)) throw Error('Unexpected callback');
    location.assign(destination.toString());
  } catch { status('Impossible de reprendre cette rétro. Réessayez ou revenez au portail.'); }
  finally { handingOff = false; }
}
function render(user) {
  root.replaceChildren();
  const header = el('header', {}, el('a', {href:'/',class:'portal-home'}, 'SCRUM TOOLS'), el('span', {}, 'Votre équipe. Votre sprint.'));
  if (user) header.append(button('Se déconnecter', () => run(() => signOut(auth)), 'secondary'));
  root.append(header);
  const section = el('section', {class:'panel'});
  section.append(el('a',{href:'/',class:'link'},'← Retour à l’accueil'));
  root.append(section, el('p', {id:'status', role:'status'}));
  if (user && !user.emailVerified) {
    section.append(el('h1', {}, 'Vérifiez votre adresse email'), el('p', {}, 'Ouvrez le lien reçu par email, puis revenez ici.'),
      button('Renvoyer le lien', () => run(async()=>{ await sendEmailVerification(user); status('Email envoyé.'); })),
      button('J’ai vérifié mon email', () => run(async()=>{ await reload(user); await user.getIdToken(true); render(auth.currentUser); }), 'secondary'));
    return;
  }
  if (user) {
    if(safeReturn&&!validRequest){location.replace(safeReturn);return;}
    section.append(el('h1', {}, 'Choisissez votre univers de rétrospective'), el('p', {}, 'Une équipe, un sprint, une nouvelle aventure.'));
    if (validRequest) {
      section.append(button('Reprendre la rétro demandée', ()=>handoff(user)),el('a',{class:'link',href:'/?app=1'},'Choisir un autre univers'));
      queueMicrotask(()=>handoff(user));
      return;
    }
    const grid = el('div', {class:'grid'});
    for (const tool of catalog) {
      const card = el('article', {class:'tool '+tool.id}, el('div', {class:'art','aria-hidden':'true'},tool.id==='duke'?'01 / BUNKER':'02 / VICE PLAZA'),el('h2',{},tool.name),el('p',{},tool.description));
      card.append(tool.url ? el('a',{class:'cta',href:tool.url+(tool.url.includes('?')?'&':'?')+'sso_start=1'},'Lancer la rétro') : el('button',{disabled:'',type:'button'},'Lancer la rétro'));
      grid.append(card);
    }
    section.append(grid,el('div',{class:'grid'},el('a',{class:'cta',href:'/?roulette=daily'},'Roulette du Daily'),el('a',{class:'cta',href:'/?roulette=retro'},'Roulette de la rétro'),el('a',{class:'cta',href:'/?poker=1'},'Planning Poker')));
    if(catalogError) status('Catalogue indisponible. Réessayez plus tard.');
    return;
  }
  section.append(el('h1',{},mode==='register'?'Créer votre compte':mode==='reset'?'Réinitialiser le mot de passe':'Connectez-vous à Scrum Tools'));
  if (mode==='login') {
    const googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: 'select_account' });
    const providers = [['Google',googleProvider],['Apple',new OAuthProvider('apple.com')],['Facebook',new FacebookAuthProvider()]];
    for (const [name,provider] of providers) section.append(button('Continuer avec '+name,()=>run(()=>signInWithPopup(auth,provider)),'secondary'));
  }
  const form=el('form',{});
  const email=el('input',{type:'email',required:'',autocomplete:'email',placeholder:'vous@entreprise.fr',id:'email'});
  const password=el('input',{type:'password',required:'',autocomplete:mode==='register'?'new-password':'current-password',id:'password',minlength:'6'});
  form.append(el('label',{for:'email'},'Adresse email'),email);
  if(mode!=='reset') form.append(el('label',{for:'password'},'Mot de passe'),password);
  const confirm=el('input',{type:'password',autocomplete:'new-password',id:'confirm',required:''});
  if(mode==='register') form.append(el('label',{for:'confirm'},'Confirmer le mot de passe'),confirm);
  form.append(el('button',{type:'submit'},mode==='register'?'Créer mon compte':mode==='reset'?'Envoyer le lien':'Se connecter'));
  form.addEventListener('submit',e=>{e.preventDefault();run(async()=>{
    if(mode==='reset'){await sendPasswordResetEmail(auth,email.value.trim());status('Si un compte existe, un lien sera envoyé.');return;}
    if(mode==='register'){if(password.value!==confirm.value){status('Les mots de passe ne correspondent pas.');return;}const credential=await createUserWithEmailAndPassword(auth,email.value.trim(),password.value);await sendEmailVerification(credential.user);return;}
    await signInWithEmailAndPassword(auth,email.value.trim(),password.value);
  });});
  section.append(form);
  for(const [m,label] of [['login','Se connecter'],['register','Créer un compte'],['reset','Mot de passe oublié']]) if(m!==mode) section.append(button(label,()=>{mode=m;render(null);},'link'));
}
fetch('/api/tools').then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{catalog=data;}).catch(()=>{catalogError=true;}).finally(()=>onAuthStateChanged(auth,render));
