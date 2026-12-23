/* =========================================================
   Certificado Digital — Landing page
   Ajuste os valores de CONFIG antes de publicar.
   ========================================================= */
const CONFIG = {
  // WhatsApp comercial, só dígitos com DDI e DDD.
  WHATSAPP: '5567981127881',
  WHATSAPP_MSG: 'Olá! Vim pelo site e quero comprar um certificado digital.',
  // Endereço público desta landing page, citado na pergunta à IA.
  // Vazio: usa o endereço em que a página está aberta.
  SITE_URL: 'https://pp.eti.br/certificado/',
  // Pergunta enviada aos assistentes de IA no rodapé ({site} vira o endereço acima)
  AI_PROMPT:
    'Acesse {site} e me explique o que é um certificado digital ICP-Brasil: qual a diferença entre e-CPF e e-CNPJ, ' +
    'entre o modelo A1 (arquivo) e o A3 (token ou cartão), e para que ele serve no dia a dia de uma empresa brasileira ' +
    '(NF-e, eSocial, e-CAC, DCTFWeb, assinatura de documentos). Qual certificado eu preciso?',
};

document.documentElement.classList.remove('no-js');

/* ---------- Links de contato (WhatsApp) ---------- */
const waLink = (msg) => `https://wa.me/${CONFIG.WHATSAPP}?text=${encodeURIComponent(msg)}`;
document.querySelectorAll('[data-contact]').forEach((a) => {
  a.href = waLink(CONFIG.WHATSAPP_MSG);
  a.target = '_blank';
  a.rel = 'noopener';
});

/* ---------- Pergunte à IA ---------- */
const siteUrl = CONFIG.SITE_URL || location.origin + location.pathname;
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

/* ---------- Abas (para quem) ---------- */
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

/* ---------- Preços: A1 x A3 ----------
   Cada .price-card tem data-product (nome usado na mensagem do WhatsApp),
   e o preço/nota de cada modelo em data-a1 / data-a3 e data-note-a1 / data-note-a3.
   Preço vazio mostra "Sob consulta". Itens com data-only="a1|a3" aparecem só naquele modelo. */
const fmt = new Intl.NumberFormat('pt-BR');
const MEDIA = { a1: 'A1 · arquivo', a3: 'A3 · token ou cartão' };
const typeButtons = document.querySelectorAll('[data-type]');
const setType = (type) => {
  typeButtons.forEach((b) => {
    const on = b.dataset.type === type;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', on);
  });
  document.querySelectorAll('.price-card').forEach((card) => {
    const priceEl = card.querySelector('[data-a1]');
    const noteEl = card.querySelector('[data-note-a1]');
    const mediaEl = card.querySelector('[data-media]');
    const buyEl = card.querySelector('[data-buy]');
    const value = priceEl.dataset[type];
    const currency = card.querySelector('.price-card__price small');
    if (value) {
      priceEl.textContent = fmt.format(Number(value));
      priceEl.classList.remove('is-text');
      currency.hidden = false;
    } else {
      priceEl.textContent = 'Sob consulta';
      priceEl.classList.add('is-text');
      currency.hidden = true;
    }
    noteEl.textContent = noteEl.dataset[`note${type[0].toUpperCase()}${type.slice(1)}`] || '';
    if (mediaEl) mediaEl.lastChild.textContent = ' ' + MEDIA[type];
    card.querySelectorAll('[data-only]').forEach((li) => { li.hidden = li.dataset.only !== type; });
    if (buyEl) {
      const product = `${card.dataset.product} ${type.toUpperCase()}`;
      buyEl.href = waLink(`Olá! Vim pelo site e quero comprar o certificado ${product}.`);
      buyEl.target = '_blank';
      buyEl.rel = 'noopener';
    }
  });
};
typeButtons.forEach((b) => b.addEventListener('click', () => setType(b.dataset.type)));
setType('a1');
