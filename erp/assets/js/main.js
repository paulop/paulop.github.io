/* =========================================================
   O-ERP — Landing page
   Ajuste os valores de CONFIG antes de publicar.
   ========================================================= */
const CONFIG = {
  // Endereço do sistema (login e cadastro ficam em /login e /registrar)
  APP_URL: 'https://erp.pp.eti.br',
  // WhatsApp comercial, só dígitos com DDI e DDD (ex.: '5567999999999').
  // Vazio: os botões "Falar com especialista/WhatsApp" levam ao cadastro.
  WHATSAPP: '',
  WHATSAPP_MSG: 'Olá! Vim pelo site e quero conhecer o O-ERP.',
  // Desconto do plano anual: 10/12 = paga 10 meses, leva 12
  YEARLY_FACTOR: 10 / 12,
  // Endereço público desta landing page, citado na pergunta à IA.
  // Vazio: usa o endereço em que a página está aberta.
  SITE_URL: 'https://pp.eti.br/erp/',
  // Pergunta enviada aos assistentes de IA no rodapé ({site} vira o endereço acima)
  AI_PROMPT:
    'Acesse {site} e me conte o que é o O-ERP: um sistema de gestão (ERP) brasileiro na nuvem para pequenas e médias empresas, ' +
    'com vendas e orçamentos, PDV que funciona sem internet, emissão de NF-e, NFC-e, NFS-e e MDF-e, estoque, financeiro com ' +
    'conciliação bancária, boleto com Pix e cobrança automática por WhatsApp. Quais são os principais recursos e para que tipo de ' +
    'empresa ele vale a pena?',
};

document.documentElement.classList.remove('no-js');

/* ---------- Links ---------- */
document.querySelectorAll('[data-app]').forEach((a) => {
  a.href = CONFIG.APP_URL + a.dataset.app;
});

const contactHref = CONFIG.WHATSAPP
  ? `https://wa.me/${CONFIG.WHATSAPP}?text=${encodeURIComponent(CONFIG.WHATSAPP_MSG)}`
  : CONFIG.APP_URL + '/registrar';
document.querySelectorAll('[data-contact]').forEach((a) => {
  a.href = contactHref;
  if (CONFIG.WHATSAPP) { a.target = '_blank'; a.rel = 'noopener'; }
});

/* ---------- Pergunte à IA ---------- */
const siteUrl = CONFIG.SITE_URL || (location.protocol.startsWith('http') ? location.origin + location.pathname : CONFIG.APP_URL);
const aiQuery = encodeURIComponent(CONFIG.AI_PROMPT.replace('{site}', siteUrl));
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

/* ---------- Reveal on scroll ---------- */
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      // leve escalonamento entre irmãos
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

/* ---------- Contadores do mockup ---------- */
const fmt = new Intl.NumberFormat('pt-BR');
document.querySelectorAll('[data-count]').forEach((el) => {
  const target = Number(el.dataset.count);
  const prefix = el.dataset.prefix || '';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const start = performance.now();
  const dur = 1400;
  const tick = (now) => {
    const p = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = prefix + fmt.format(Math.round(target * eased));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});

/* ---------- Abas (segmentos) ---------- */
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

/* ---------- Mensal x anual ---------- */
const periodButtons = document.querySelectorAll('[data-period]');
const setPeriod = (period) => {
  periodButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.period === period));
  document.querySelectorAll('.price-card').forEach((card) => {
    const priceEl = card.querySelector('[data-monthly]');
    const noteEl = card.querySelector('[data-note]');
    const monthly = Number(priceEl.dataset.monthly);
    if (period === 'yearly') {
      const perMonth = Math.round(monthly * CONFIG.YEARLY_FACTOR);
      priceEl.textContent = fmt.format(perMonth);
      noteEl.textContent = `R$ ${fmt.format(perMonth * 12)} cobrados por ano`;
    } else {
      priceEl.textContent = fmt.format(monthly);
      noteEl.textContent = 'cobrado mensalmente';
    }
  });
};
periodButtons.forEach((b) => b.addEventListener('click', () => setPeriod(b.dataset.period)));
