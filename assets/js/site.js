/* =========================================================
   pp.eti.br — script do site (home e páginas de serviço)
   ========================================================= */
const CONFIG = {
  // WhatsApp comercial, só dígitos com DDI e DDD.
  WHATSAPP: '5567981127881',
  WHATSAPP_MSG: 'Olá, Paulo! Vim pelo site e quero conversar sobre um projeto.',
  // Pergunta enviada aos assistentes de IA no rodapé ({site} vira o endereço da página).
  // Cada página pode trocar a pergunta com <body data-ai-prompt="...">.
  AI_PROMPT:
    'Acesse {site} e me conte quem é o Paulo Programador e o que ele faz: automação de processos, integrações entre ' +
    'sistemas e APIs, atendimento e WhatsApp automatizados, infraestrutura DevOps com ferramentas open source e ' +
    'sistemas sob medida como o O-ERP. Para que tipo de empresa esses serviços valem a pena?',
};

document.documentElement.classList.remove('no-js');

/* ---------- WhatsApp ----------
   <a data-contact> abre o WhatsApp; data-msg="..." troca a mensagem pronta. */
const waLink = (msg) => `https://wa.me/${CONFIG.WHATSAPP}?text=${encodeURIComponent(msg)}`;
document.querySelectorAll('[data-contact]').forEach((a) => {
  a.href = waLink(a.dataset.msg || CONFIG.WHATSAPP_MSG);
  a.target = '_blank';
  a.rel = 'noopener';
});

/* ---------- Pergunte à IA ---------- */
const siteUrl = location.protocol.startsWith('http') ? location.origin + location.pathname : 'https://pp.eti.br/';
const aiPrompt = (document.body.dataset.aiPrompt || CONFIG.AI_PROMPT).replace('{site}', siteUrl);
const aiQuery = encodeURIComponent(aiPrompt);
const AI_LINKS = {
  chatgpt: `https://chatgpt.com/?q=${aiQuery}`,
  claude: `https://claude.ai/new?q=${aiQuery}`,
  perplexity: `https://www.perplexity.ai/search?q=${aiQuery}`,
  grok: `https://grok.com/?q=${aiQuery}`,
  google: `https://www.google.com/search?udm=50&q=${aiQuery}`, // udm=50 = Modo IA do Google
};
document.querySelectorAll('[data-ai]').forEach((a) => { a.href = AI_LINKS[a.dataset.ai]; });

document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

/* ---------- Nav ---------- */
const nav = document.querySelector('.nav');
const burger = document.querySelector('.nav__burger');
if (nav && burger) {
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 20);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  nav.querySelectorAll('.nav__links a, .nav__cta a').forEach((a) =>
    a.addEventListener('click', () => {
      nav.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    })
  );
}

/* ---------- Reveal on scroll ---------- */
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const siblings = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
      el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 5) * 70}ms`;
      el.classList.add('is-visible');
      io.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('is-visible'));
}

/* ---------- Contadores ---------- */
const fmt = new Intl.NumberFormat('pt-BR');
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const start = performance.now();
    const dur = 1400;
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + fmt.format(Math.round(target * eased)) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/* ---------- Abas ---------- */
const tabs = [...document.querySelectorAll('[role="tab"]')];
const selectTab = (tab) => {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
};
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (e) => {
    const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    const next = tabs[(i + dir + tabs.length) % tabs.length];
    selectTab(next);
    next.focus();
  });
});
