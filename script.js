// Sans ce script, toute la page reste visible et utilisable.
const root = document.documentElement;
root.classList.add('js');
const EN = root.lang === 'en';

// Menu hamburger (téléphone et tablette).
const header = document.querySelector('.top');
const burger = document.querySelector('.burger');
const behind = document.querySelectorAll('main, footer, .skip');
const toggleMenu = (open) => {
  document.body.classList.toggle('menu-open', open);
  header.style.setProperty('--bar', `${header.offsetHeight}px`);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', EN ? (open ? 'Close menu' : 'Open menu') : (open ? 'Fermer le menu' : 'Ouvrir le menu'));
  behind.forEach((el) => { el.inert = open; });
};
burger.addEventListener('click', () => toggleMenu(burger.getAttribute('aria-expanded') !== 'true'));
header.querySelectorAll('.brand, nav a').forEach((a) => a.addEventListener('click', () => toggleMenu(false)));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { toggleMenu(false); burger.focus(); }
});
matchMedia('(min-width: 64.01rem)').addEventListener('change', () => toggleMenu(false));

// Lien du menu correspondant à la partie affichée.
const links = [...header.querySelectorAll('li a')];
const sections = links.map((a) => document.querySelector(a.hash));
const spot = () => {
  const end = scrollY + innerHeight >= root.scrollHeight - 2;
  const at = end ? sections.length - 1 : sections.findLastIndex((el) => el.getBoundingClientRect().top <= innerHeight * 0.4);
  links.forEach((a, i) => { if (i === at) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
};
addEventListener('scroll', spot, { passive: true });
spot();

// Fenêtre de message : prépare l'e-mail dans la messagerie du visiteur.
// shortcut: pas d'envoi direct sans serveur, à remplacer par un envoi côté hébergeur une fois celui-ci choisi.
const MAIL = 'ibrahim.k.kaba@grc-guinee.com';
const dialog = document.querySelector('.mail');
const form = dialog.querySelector('form');
const done = dialog.querySelector('.mail-done');
document.querySelectorAll('[data-mail]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  done.replaceChildren();
  dialog.showModal();
  form.elements.nom.focus();
}));
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('pointerdown', (e) => { if (e.target === dialog) dialog.close(); });
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = Object.fromEntries([...new FormData(form)].map(([k, x]) => [k, x.trim()]));
  const subject = `${v.projet}${EN ? "" : " "}: ${v.nom}`;
  const body = [
    v.message, '', v.nom, v.entreprise, v.telephone && `${EN ? 'Tel.' : 'Tél.'} ${v.telephone}`,
  ].filter((line, i) => i < 2 || line).join('\r\n');
  const link = document.createElement('a');
  link.href = `mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  link.click();

  const copy = document.createElement('button');
  copy.type = 'button';
  copy.textContent = EN ? 'Copy the message' : 'Copiez le message';
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(`${subject}\n\n${body}`);
      copy.textContent = EN ? 'Message copied' : 'Message copié';
    } catch {
      copy.textContent = EN ? 'Copy failed, select your text above' : 'Copie impossible, sélectionnez votre texte ci-dessus';
    }
  });
  done.replaceChildren(EN ? 'Email app not opening? ' : 'Votre messagerie ne s’ouvre pas ? ', copy, EN ? ` and send it to ${MAIL}.` : ` et envoyez-le à ${MAIL}.`);
  done.scrollIntoView({ block: 'nearest' });
});

// Accueil : le curseur règle la limite entre le plan et le chantier.
const compare = document.querySelector('.compare');
const range = compare.querySelector('input');
const setCut = () => {
  compare.style.animation = 'none'; // la main du visiteur prime sur l'ouverture animée
  compare.style.setProperty('--x', range.value);
};
range.addEventListener('input', setCut);
if (range.value !== range.defaultValue) setCut(); // valeur restaurée par le navigateur

// Métiers : un panneau ouvert à la fois, au survol, au clic ou au clavier.
const jobs = [...document.querySelectorAll('.job')];
const open = (job) => jobs.forEach((j) => {
  j.classList.toggle('on', j === job);
  j.querySelector('button').setAttribute('aria-expanded', j === job);
});
const wide = matchMedia('(min-width: 48.01rem)');
jobs.forEach((job) => {
  job.querySelector('button').addEventListener('click', () => open(job));
  job.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && wide.matches) open(job); });
});

if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  document.querySelectorAll('video').forEach(v => v.play().catch(() => {}));
  // Apparitions : les éléments qui entrent ensemble à l'écran se suivent en cascade.
  const seen = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      const targets = e.target.matches('.mosaic, .craft, .duo') ? [...e.target.children] : [e.target];
      targets.forEach((t, k) => {
        t.style.setProperty('--d', `${(i + k) * 0.09}s`);
        t.classList.add('in');
      });
      e.target.querySelectorAll('.count').forEach(count);
      seen.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.about h2, .about dl > div, .block > h2, .team article, .partners, footer .wrap > *')
    .forEach((el) => { el.classList.add('r'); seen.observe(el); });
  // Les blocs masqués par clip-path sont observés par leur parent, toujours mesurable.
  document.querySelectorAll('.mosaic, .craft, .duo').forEach((group) => {
    [...group.children].forEach((el) => el.classList.add('r'));
    seen.observe(group);
  });

  // Chiffres qui montent jusqu'à leur valeur, puis texte d'origine rétabli.
  function count(el) {
    const text = el.textContent;
    const end = parseFloat(text.replace(',', '.'));
    const start = performance.now();
    requestAnimationFrame(function step(now) {
      const t = Math.min(Math.max(now - start, 0) / 1800, 1);
      el.textContent = t < 1 ? (end * (1 - (1 - t) ** 3)).toFixed(1).replace('.', EN ? '.' : ',') : text;
      if (t < 1) requestAnimationFrame(step);
    });
  }

  const progress = () => {
    const max = root.scrollHeight - innerHeight;
    header.style.setProperty('--p', max > 0 ? Math.min(Math.max(scrollY / max, 0), 1) : 0);
  };
  addEventListener('scroll', progress, { passive: true });
  addEventListener('resize', progress);
  progress();
}
