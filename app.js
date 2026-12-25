document.addEventListener('DOMContentLoaded', () => {
  const scene = document.getElementById('scene');
  const giftTrigger = document.getElementById('gift-trigger');
  const greetingTitle = document.getElementById('greeting-title');
  const btnMakeCard = document.getElementById('btn-make-card');
  const btnViewMessage = document.getElementById('btn-view-message');
  const btnReplay = document.getElementById('btn-replay');
  const btnReplayBottom = document.getElementById('btn-replay-bottom');
  const creatorCard = document.getElementById('creator-card');
  const recipientInput = document.getElementById('recipient-input');
  const btnCopy = document.getElementById('btn-copy');
  const generatedWrap = document.getElementById('generated-wrap');
  const generatedLink = document.getElementById('generated-link');
  const copyFeedback = document.getElementById('copy-feedback');
  const letterSection = document.getElementById('letter-section');
  const letterBody = document.getElementById('letter-body');

  const MELANIE_MESSAGE =
    'Para ti mi niña , que tanto te quiero y te amo con todo corazón , te deseo una !Feliz Navidad! pasala muy bonito en este dia tan especial con tus familia y seres queridos. Me siento afortunado de tenerte en mi vida, hoy se cumple un año mas y te sigo amando con todo mi ser jsjs, y se viene otro año y te seguiré amando aún mucho mas.';

  let resetTimer = null;

  // 1. Leer si la URL trae ?to=Nombre
  const params = new URLSearchParams(window.location.search);
  const recipient = (params.get('to') || '').trim();
  const isMelanie = recipient.toLowerCase() === 'melanie';

  if (recipient) {
    // textContent evita inyección de HTML si alguien edita la URL
    greetingTitle.textContent = `Feliz Navidad, ${recipient}`;
    document.title = `Feliz Navidad, ${recipient} 🎄`;

    // En modo personalizado, ocultar "Crear tu propia tarjeta"
    btnMakeCard.hidden = true;
    creatorCard.hidden = true;
  }

  // Solo si va dirigido a Melanie (mayúsculas, minúsculas o mixto)
  if (isMelanie) {
    btnViewMessage.hidden = false;
    letterBody.textContent = MELANIE_MESSAGE;
  } else {
    btnViewMessage.hidden = true;
    letterSection.hidden = true;
  }

  // 2. Función reutilizable para reiniciar todo a la caja de regalo inicial
  function resetScene() {
    scene.classList.remove('is-open');
    letterSection.classList.remove('is-visible');
    letterSection.hidden = true;
    creatorCard.hidden = true;
    generatedWrap.hidden = true;
    copyFeedback.textContent = '';
    giftTrigger.setAttribute('aria-label', 'Pulse para abrir el regalo');

    // Reflow para reiniciar las animaciones CSS desde el inicio
    void scene.offsetWidth;
  }

  function handleReplay() {
    clearTimeout(resetTimer);
    if (window.scrollY > 40) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      resetTimer = setTimeout(resetScene, 450);
    } else {
      resetScene();
    }
  }

  // 3. Abrir el regalo
  giftTrigger.addEventListener('click', () => {
    if (!scene.classList.contains('is-open')) {
      clearTimeout(resetTimer);
      scene.classList.add('is-open');
      giftTrigger.setAttribute('aria-label', 'Regalo abierto');
    }
  });

  // 4. Abrir la carta especial (solo Melanie) y hacer scroll suave hacia abajo
  btnViewMessage.addEventListener('click', () => {
    if (!isMelanie) return;
    clearTimeout(resetTimer);

    if (letterSection.hidden) {
      letterSection.hidden = false;
      void letterSection.offsetWidth;
      letterSection.classList.add('is-visible');
    }

    letterSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // 5. Botones "Repetir" (arriba) y "Repetir de nuevo" (debajo de la carta)
  btnReplay.addEventListener('click', handleReplay);
  btnReplayBottom.addEventListener('click', handleReplay);

  // 6. Mostrar u ocultar el panel "Crear tu propia tarjeta"
  btnMakeCard.addEventListener('click', () => {
    const isHidden = creatorCard.hidden;
    creatorCard.hidden = !isHidden;
    if (isHidden) {
      recipientInput.focus();
    }
  });

  // 7. Generar y copiar el enlace dinámico (funciona tanto en local como en Netlify)
  async function copyShareLink() {
    const name = recipientInput.value.trim();

    if (!name) {
      generatedWrap.hidden = false;
      generatedLink.value = '';
      copyFeedback.textContent = 'Por favor, escribe un nombre primero ✨';
      recipientInput.focus();
      return;
    }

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
      generatedLink.select();
      document.execCommand('copy');
      copyFeedback.textContent = `Link copied! Send it to ${name} 🎁`;
    }
  }

  btnCopy.addEventListener('click', copyShareLink);

  recipientInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      copyShareLink();
    }
  });
});