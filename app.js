document.addEventListener('DOMContentLoaded', () => {
  const scene = document.getElementById('scene');
  const giftTrigger = document.getElementById('gift-trigger');
  const greetingTitle = document.getElementById('greeting-title');
  const btnMakeCard = document.getElementById('btn-make-card');
  const btnReplay = document.getElementById('btn-replay');
  const creatorCard = document.getElementById('creator-card');
  const recipientInput = document.getElementById('recipient-input');
  const btnCopy = document.getElementById('btn-copy');
  const generatedWrap = document.getElementById('generated-wrap');
  const generatedLink = document.getElementById('generated-link');
  const copyFeedback = document.getElementById('copy-feedback');

  // 1. Leer si la URL trae ?to=Nombre
  const params = new URLSearchParams(window.location.search);
  const recipient = (params.get('to') || '').trim();

  if (recipient) {
    // textContent evita inyección de HTML si alguien edita la URL
    greetingTitle.textContent = `Merry Christmas, ${recipient}`;
    document.title = `Merry Christmas, ${recipient} 🎄`;

    // En modo personalizado, ocultar "Make your own card" y dejar solo "Replay"
    btnMakeCard.hidden = true;
    creatorCard.hidden = true;
  }

  // 2. Abrir el regalo
  giftTrigger.addEventListener('click', () => {
    if (!scene.classList.contains('is-open')) {
      scene.classList.add('is-open');
      giftTrigger.setAttribute('aria-label', 'Regalo abierto');
    }
  });

  // 3. Reiniciar la animación y el contenido (conservando el nombre si viene por URL)
  btnReplay.addEventListener('click', () => {
    scene.classList.remove('is-open');
    creatorCard.hidden = true;
    generatedWrap.hidden = true;
    copyFeedback.textContent = '';
    giftTrigger.setAttribute('aria-label', 'Pulse para abrir el regalo');

    // Truco de reflow para que todas las animaciones CSS vuelvan al frame 0
    void scene.offsetWidth;
  });

  // 4. Mostrar u ocultar el panel "Make your own card"
  btnMakeCard.addEventListener('click', () => {
    const isHidden = creatorCard.hidden;
    creatorCard.hidden = !isHidden;
    if (isHidden) {
      recipientInput.focus();
    }
  });

  // 5. Generar y copiar el enlace dinámico (funciona tanto en local como en Netlify)
  async function copyShareLink() {
    const name = recipientInput.value.trim();

    if (!name) {
      generatedWrap.hidden = false;
      generatedLink.value = '';
      copyFeedback.textContent = 'Por favor, escribe un nombre primero ✨';
      recipientInput.focus();
      return;
    }

    // Construye la URL tomando el dominio actual (Live Server o Netlify automáticamente)
    const shareUrl = new URL(window.location.href);
    shareUrl.search = '';
    shareUrl.hash = '';
    shareUrl.searchParams.set('to', name);

    const finalLink = shareUrl.toString();
    generatedLink.value = finalLink;
    generatedWrap.hidden = false;

    try {
      await navigator.clipboard.writeText(finalLink);
      copyFeedback.textContent = `Link copied! Send it to ${name} 🎁`;
    } catch {
      // Respaldo por si el navegador bloquea el portapapeles automático
      generatedLink.select();
      document.execCommand('copy');
      copyFeedback.textContent = `Link copied! Send it to ${name} 🎁`;
    }
  }

  btnCopy.addEventListener('click', copyShareLink);

  // Permitir generar con la tecla Enter
  recipientInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      copyShareLink();
    }
  });
});