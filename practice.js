'use strict';
// Local-only practice assistance. No notifications, silent video tricks or network requests.
const PRACTICE_INTERVALS=[5,10,15,20,30,60];
const normalizePractice=p=>({
  keepScreen:p?.keepScreen!==false,
  reminder:p?.reminder!==false,
  minutes:PRACTICE_INTERVALS.includes(p?.minutes)?p.minutes:15
});

function createPracticeAssistant({getState,onStatus,environment=globalThis}){
  const doc=environment.document,nav=environment.navigator;
  const Audio=environment.AudioContext||environment.webkitAudioContext;
  let lock=null, pending=false, wakeError=false, audio=null, audioError=false, pageAway=false;
  let lastSlot=0, activeSounds=new Set();
  const state=()=>getState();
  const visible=()=>doc.visibilityState==='visible'&&!pageAway;
  const wantLock=()=>state().running&&state().prefs.keepScreen&&visible();
  const slot=()=>Math.floor(Math.max(0,state().elapsed)/(state().prefs.minutes*60));
  function status(){
    const {running,prefs}=state();
    let screen;
    if(!prefs.keepScreen)screen='Schermo sempre acceso: disattivato.';
    else if(!nav?.wakeLock?.request)screen='Schermo sempre acceso non supportato qui. Controlla il blocco automatico del dispositivo.';
    else if(!running)screen='Schermo sempre acceso: si attiva con il cronometro.';
    else if(lock&&!lock.released)screen='Schermo sempre acceso: attivo.';
    else if(!visible())screen='Schermo sempre acceso: disponibile quando l’app è visibile.';
    else if(pending)screen='Schermo sempre acceso: attivazione in corso…';
    else if(wakeError)screen='Il dispositivo non ha consentito di mantenere acceso lo schermo. Controlla batteria e risparmio energetico.';
    else screen='Schermo sempre acceso: in attesa.';
    let sound,enableAudio=false;
    if(!prefs.reminder)sound='Campanella: disattivata.';
    else if(!Audio)sound='Campanella: audio non supportato da questo browser.';
    else if(!running)sound='Campanella ogni '+prefs.minutes+' minuti di recitazione.';
    else if(audio?.state==='running'&&!audioError)sound='Campanella attiva ogni '+prefs.minutes+' minuti di recitazione.';
    else{sound='Campanella in attesa: tocca Attiva audio per abilitarla.';enableAudio=true;}
    onStatus({screen,sound,enableAudio});
  }
  async function releaseLock(){
    const old=lock;lock=null;
    if(old&&!old.released)try{await old.release()}catch{}
    status();
  }
  async function refreshWake(){
    if(!wantLock()){await releaseLock();return;}
    if(!nav?.wakeLock?.request||pending||lock&&!lock.released){status();return;}
    pending=true;wakeError=false;status();
    try{
      const next=await nav.wakeLock.request('screen');
      // A pending request may complete after a pause or visibility change.
      if(!wantLock()){try{await next.release()}catch{}}
      else{
        lock=next;
        next.addEventListener('release',()=>{if(lock===next){lock=null;status();}});
      }
    }catch{wakeError=true;}
    finally{pending=false;status();}
  }
  async function unlock(){
    if(!Audio){status();return false;}
    try{
      if(!audio||audio.state==='closed'){
        audio=new Audio();
        audio.addEventListener?.('statechange',status);
      }
      if(audio.state!=='running')await audio.resume();
      audioError=audio.state!=='running';status();return !audioError;
    }catch{audioError=true;status();return false;}
  }
  function stopSounds(){
    for(const osc of activeSounds){try{osc.stop()}catch{}}
    activeSounds.clear();
  }
  // Two soft struck tones with a decaying envelope; synthesized only on device.
  function chime(){
    if(audio?.state!=='running')return false;
    try{
      const start=audio.currentTime+.015;
      for(const [offset,freq,amp,decay] of [[0,660,.075,1.1],[0,1320,.016,.65],[.28,440,.056,1.3],[.28,880,.012,.7]]){
        const osc=audio.createOscillator(),gain=audio.createGain(),t=start+offset;
        osc.type='sine';osc.frequency.setValueAtTime(freq,t);
        gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(amp,t+.025);gain.gain.exponentialRampToValueAtTime(.0001,t+decay);
        osc.connect(gain);gain.connect(audio.destination);activeSounds.add(osc);
        osc.onended=()=>{activeSounds.delete(osc);osc.disconnect();gain.disconnect()};
        osc.start(t);osc.stop(t+decay+.02);
      }
      audioError=false;return true;
    }catch{audioError=true;stopSounds();status();return false;}
  }
  function tick(){
    const {running,prefs}=state();
    if(running){
      const n=slot();
      if(n>lastSlot){
        lastSlot=n;
        if(prefs.reminder&&visible())chime(); // Never queue a burst of missed reminders.
      }
    }
    status();
  }
  // Rebaseline after start/resume, preference changes, reset or backup restore.
  // Elapsed excludes time spent in pause; no reminder is replayed on resume.
  function sync({userGesture=false}={}){
    lastSlot=slot();
    if(!state().running||!state().prefs.reminder)stopSounds();
    if(state().running&&state().prefs.reminder&&userGesture)void unlock();
    void refreshWake();
    status();
  }
  async function test(){if(await unlock())return chime();return false;}
  function onVisibility(){
    lastSlot=slot(); // Skip intervals while the browser is hidden.
    if(!visible())stopSounds();
    void refreshWake();
    status();
  }
  doc.addEventListener('visibilitychange',onVisibility);
  environment.addEventListener('pagehide',()=>{pageAway=true;onVisibility();});
  environment.addEventListener('pageshow',()=>{pageAway=false;onVisibility();});
  return {sync,tick,refreshWake,unlock,test};
}
