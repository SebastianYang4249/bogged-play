'use strict';
(() => {
  const config = JSON.parse(document.currentScript.dataset.engine);
  const local = ['127.0.0.1','localhost'].includes(location.hostname);
  let endpoint = '';
  try {
    const url = new URL(window.BOGGED_RELAY || (local ? 'http://127.0.0.1:8787' : ''));
    if (['https:', 'wss:'].includes(url.protocol) || (local && ['127.0.0.1','localhost'].includes(url.hostname) && ['http:','ws:'].includes(url.protocol))) {
      endpoint = url.origin.replace(/^http/, 'ws');
    }
  } catch { /* Single-player is always available, even with no relay. */ }
  window.boggedRooms = {endpoint};
  const canvas = document.querySelector('canvas'), stage = document.querySelector('main');
  const sheet = document.querySelector('#sheet'), progress = document.querySelector('progress');
  const rotate = document.querySelector('#rotate');
  let allowed = false, timer;
  function fit() {
    const w = Math.min(stage.clientWidth, stage.clientHeight * 16 / 9);
    canvas.style.width = w + 'px';
    canvas.style.height = w * 9 / 16 + 'px';
    const landscape = innerWidth >= innerHeight || screen.orientation?.type?.startsWith('landscape') || Math.abs(window.orientation) === 90;
    if (landscape) allowed = false;
    rotate.hidden = !!(allowed || landscape || !navigator.maxTouchPoints || sheet.isConnected);
  }
  rotate.querySelector('button').onclick = () => { allowed = true; fit(); canvas.focus(); };
  function resize() { fit(); clearTimeout(timer); timer = setTimeout(fit,400); }
  for (const event of ['resize','orientationchange','pageshow']) window.addEventListener(event,resize);
  window.visualViewport?.addEventListener('resize',resize);
  window.screen.orientation?.addEventListener('change',resize);
  if (window.ResizeObserver) new ResizeObserver(fit).observe(stage);
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  fit();
  async function boot() {
    const missing = Engine.getMissingFeatures({threads:false});
    if (missing.length) throw new Error(missing.join(', '));
    const engine = new Engine(config);
    await engine.startGame({canvas,onProgress(loaded,total){if(total>0) progress.value = loaded / total * 100;}});
    sheet.remove(); fit(); canvas.style.opacity = 1; canvas.focus({preventScroll:true});
  }
  boot().catch(e => {
    console.error(e); progress.hidden = true;
    document.querySelector('#status').textContent = '启动失败 · WebGL 2 / WebAssembly required. ' + e.message;
  });
})();
