// ゲームのページに、保存と読み上げと画面の切りかえを渡す（Android版の Native と同じ形）
(() => {
  if (location.origin !== 'https://kotonoha.example') return;
  const h = chrome.webview.hostObjects.sync.host, voice = () => { const v = speechSynthesis.getVoices().filter(x => /^en/i.test(x.lang)); return v.find(x => /^en[-_]US/i.test(x.lang)) || v[0]; };
  speechSynthesis.getVoices();
  window.Native = {
    load: () => h.Load() || null, save: j => { h.Save(j); },
    ttsReady: () => !!voice() || h.HasVoice(), speak(s, rate) { const v = voice(); if (!v) { h.Speak(s, rate); return; } speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(s); u.voice = v; u.lang = v.lang; u.rate = rate; speechSynthesis.speak(u); },
    kept: () => h.Kept() || null, keep: j => { h.Keep(j); }, saveFile: (n, t) => { h.SaveFile(n, t); }, openFile: () => { h.OpenFile(); },
    isFull: () => h.IsFull(), full: on => { h.Full(!!on); }, quit: () => { h.Quit(); },
  };
  addEventListener('keydown', e => { if (e.key === 'F11' || e.key === 'Enter' && e.altKey) { e.preventDefault(); if (!e.repeat) h.Full(!h.IsFull()); } }, true);
})();
