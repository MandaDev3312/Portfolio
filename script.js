const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  navigation.classList.remove('is-open');
}
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('is-open', open);
});
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuButton.focus();
  }
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('.header')) closeMenu();
});
document.querySelector('#year').textContent = new Date().getFullYear();
if ('IntersectionObserver' in window) {
  const sections = document.querySelectorAll('main section[id]');
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      navigation.querySelectorAll('a').forEach((link) => {
        if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
  }, { rootMargin: '-15% 0px -60% 0px', threshold: 0 });
  sections.forEach((section) => observer.observe(section));
}

// Animate on arrival without leaving content hidden if scripting is unavailable.
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const activeReveals = new Set();
if ('IntersectionObserver' in window && typeof Element.prototype.animate === 'function') {
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      revealObserver.unobserve(entry.target);
      if (motionPreference.matches) continue;
      const siblings = [...entry.target.parentElement.children];
      const stagger = entry.target.matches('.project-card, .skills-grid article')
        ? (siblings.indexOf(entry.target) % 2) * 90 : 0;
      const animation = entry.target.animate([
        { opacity: 0, transform: 'translateY(24px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 650, delay: stagger, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
      activeReveals.add(animation);
      animation.onfinish = animation.oncancel = () => activeReveals.delete(animation);
    }
  }, { threshold: 0, rootMargin: '0px 0px -30px 0px' });
  document.querySelectorAll('.about > *, .section-heading, .project-card, .timeline article, .skills-grid article, .education-languages > *, .contact-layout > *')
    .forEach((element) => revealObserver.observe(element));
}

const portrait = document.querySelector('.hero-visual');
let portraitFrame = 0;
function resetPortrait() {
  cancelAnimationFrame(portraitFrame);
  portraitFrame = 0;
  portrait.style.removeProperty('--portrait-x');
  portrait.style.removeProperty('--portrait-y');
}
portrait.addEventListener('pointermove', (event) => {
  if (motionPreference.matches || !finePointer.matches || event.pointerType === 'touch') return;
  const bounds = portrait.getBoundingClientRect();
  const x = Math.max(-.5, Math.min(.5, (event.clientX - bounds.left) / bounds.width - .5));
  const y = Math.max(-.5, Math.min(.5, (event.clientY - bounds.top) / bounds.height - .5));
  cancelAnimationFrame(portraitFrame);
  portraitFrame = requestAnimationFrame(() => {
    portrait.style.setProperty('--portrait-x', `${-y * 8}deg`);
    portrait.style.setProperty('--portrait-y', `${x * 8}deg`);
  });
});
portrait.addEventListener('pointerleave', resetPortrait);
portrait.addEventListener('pointercancel', resetPortrait);
window.addEventListener('blur', resetPortrait);
motionPreference.addEventListener('change', () => {
  resetPortrait();
  if (motionPreference.matches) {
    for (const animation of activeReveals) animation.cancel();
  }
});
finePointer.addEventListener('change', resetPortrait);
