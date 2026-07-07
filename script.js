// Vanilla ES6 interactions: typing, counters, particles, scroll reveal, parallax and navigation.
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

// Mobile navigation with accessible expanded state.
const navToggle = $('.nav-toggle');
const navMenu = $('#nav-menu');
navToggle?.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});
$$('.nav-menu a').forEach(link => link.addEventListener('click', () => {
  navMenu.classList.remove('open');
  navToggle?.setAttribute('aria-expanded', 'false');
}));

// Typing animation for the hero role line.
const typedText = $('#typed-text');
const phrases = ['CRM Developer | Salesforce & Zoho Specialist', 'Automation Builder | API Integrator', 'Workflow Optimizer | Lead-to-Win'];
let phraseIndex = 0;
let letterIndex = 0;
let deleting = false;
function typeLoop() {
  const phrase = phrases[phraseIndex];
  typedText.textContent = phrase.slice(0, letterIndex);
  if (!deleting && letterIndex < phrase.length) letterIndex += 1;
  else if (deleting && letterIndex > 0) letterIndex -= 1;
  else {
    deleting = !deleting;
    if (!deleting) phraseIndex = (phraseIndex + 1) % phrases.length;
  }
  const delay = deleting ? 36 : letterIndex === phrase.length ? 1400 : 62;
  window.setTimeout(typeLoop, delay);
}
typeLoop();

// IntersectionObserver powers reveal effects, animated counters, and skill bars only when visible.
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    $$('.bar', entry.target).forEach(bar => { $('span', bar).style.width = `${bar.dataset.level}%`; });
    $$('[data-count]', entry.target).forEach(counter => animateCounter(counter));
    revealObserver.unobserve(entry.target);
  });
}, { threshold: 0.18 });
$$('.reveal, .stats').forEach(el => revealObserver.observe(el));

function animateCounter(element) {
  if (element.dataset.done) return;
  element.dataset.done = 'true';
  const target = Number(element.dataset.count);
  const duration = 1400;
  const start = performance.now();
  const tick = now => {
    const progress = Math.min((now - start) / duration, 1);
    element.textContent = Math.round(target * (1 - Math.pow(1 - progress, 3)));
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// Active section highlighting using a lightweight observer.
const navLinks = new Map($$('.nav-menu a').map(link => [link.getAttribute('href'), link]));
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navLinks.forEach(link => link.classList.remove('active'));
    navLinks.get(`#${entry.target.id}`)?.classList.add('active');
  });
}, { rootMargin: '-35% 0px -55% 0px' });
['top', 'about', 'experience', 'projects', 'skills', 'certifications', 'education', 'contact'].forEach(id => {
  const el = id === 'top' ? document.body : document.getElementById(id);
  if (el) sectionObserver.observe(el);
});

// Cursor glow follows the pointer without triggering expensive layout reads.
const glow = $('.cursor-glow');
let mouseX = innerWidth / 2;
let mouseY = innerHeight / 2;
window.addEventListener('pointermove', event => { mouseX = event.clientX; mouseY = event.clientY; }, { passive: true });
function moveGlow() {
  if (glow) glow.style.transform = `translate3d(${mouseX - 160}px, ${mouseY - 160}px, 0)`;
  requestAnimationFrame(moveGlow);
}
moveGlow();

// Scroll-driven parallax background with requestAnimationFrame batching.
let ticking = false;
window.addEventListener('scroll', () => {
  if (ticking) return;
  requestAnimationFrame(() => {
    document.documentElement.style.setProperty('--parallax', `${window.scrollY * -0.08}px`);
    ticking = false;
  });
  ticking = true;
}, { passive: true });

// Canvas particle field resizes with the viewport and pauses gracefully for reduced motion users.
const canvas = $('#particles');
const ctx = canvas?.getContext('2d');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let particles = [];
function resizeCanvas() {
  if (!canvas) return;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth * ratio;
  canvas.height = innerHeight * ratio;
  canvas.style.width = `${innerWidth}px`;
  canvas.style.height = `${innerHeight}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  particles = Array.from({ length: Math.min(90, Math.floor(innerWidth / 16)) }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: Math.random() * 1.8 + 0.4,
    vx: (Math.random() - 0.5) * 0.25,
    vy: Math.random() * 0.35 + 0.08,
    hue: Math.random() > 0.72 ? 32 : 202
  }));
}
function drawParticles() {
  if (!ctx || reduceMotion) return;
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  particles.forEach(p => {
    p.x += p.vx; p.y += p.vy;
    if (p.y > innerHeight) p.y = -5;
    if (p.x < -5) p.x = innerWidth + 5;
    if (p.x > innerWidth + 5) p.x = -5;
    ctx.beginPath();
    ctx.fillStyle = `hsla(${p.hue}, 100%, 62%, .8)`;
    ctx.shadowColor = `hsl(${p.hue}, 100%, 55%)`;
    ctx.shadowBlur = 10;
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });
  requestAnimationFrame(drawParticles);
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas, { passive: true });
drawParticles();
