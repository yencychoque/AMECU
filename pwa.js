(() => {
  const base = new URL('./', document.currentScript.src);
  let installPrompt;
  const install = document.querySelector('[data-amecu-install]');
  const dialog = document.getElementById('amecu-install-help');
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const update = () => {if(install) install.hidden = installed();};
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    if(install) install.textContent = 'Instalar AMECU';
  });
  window.addEventListener('appinstalled', () => { installPrompt = null; if(install) install.hidden = true; });
  install?.addEventListener('click', async () => {
    if (installPrompt) {
      const prompt = installPrompt;
      installPrompt = null;
      try { await prompt.prompt(); await prompt.userChoice; } catch { dialog?.showModal(); }
    } else {
      dialog?.showModal();
    }
  });
  document.querySelector('[data-amecu-close]')?.addEventListener('click', () => dialog?.close());
  update();
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register(new URL('sw.js',base)).then(async () => {
      const legacyScope = new URL('clase14/',base).href;
      for (const registration of await navigator.serviceWorker.getRegistrations()) {
        if (registration.scope === legacyScope) await registration.unregister();
      }
    }).catch(error => console.warn('AMECU: no se pudo habilitar el modo sin conexión.', error));
  }
})();
