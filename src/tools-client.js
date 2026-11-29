import { getApps, initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
export async function currentAccount(){
  const config={apiKey:import.meta.env.VITE_FIREBASE_API_KEY,authDomain:import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,projectId:import.meta.env.VITE_FIREBASE_PROJECT_ID,appId:import.meta.env.VITE_FIREBASE_APP_ID};
  if(Object.values(config).some(v=>!v))return null;
  try{const auth=getAuth(getApps()[0]||initializeApp(config));const user=await new Promise(resolve=>{const off=onAuthStateChanged(auth,u=>{off();resolve(u)},()=>resolve(null));});return user?.emailVerified?user:null;}catch{return null;}
}
export async function toolRequest(path,{method='GET',body,user,token}={}){
  const headers={Accept:'application/json'};
  if(body!==undefined)headers['Content-Type']='application/json';
  if(user)headers.Authorization='Bearer '+await user.getIdToken();
  if(token)headers['X-Poker-Token']=token;
  const r=await fetch(path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'});
  if(!r.ok)throw Object.assign(new Error('Service indisponible ('+r.status+')'),{status:r.status});
  return r.json();
}
