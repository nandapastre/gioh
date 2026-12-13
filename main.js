// gioh/ — comportamentos compartilhados
{
document.documentElement.classList.remove('no-js');

// Menu do celular
const burger = document.querySelector('.burger');
const menu = document.getElementById('menu');
if (burger && menu) {
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    burger.querySelector('b').textContent = open ? 'Fechar' : 'Menu';
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { burger.click(); burger.focus(); }
  });
}

// Ano no rodapé
document.querySelectorAll('.yr').forEach(e => e.textContent = new Date().getFullYear());

// Cabeçalho recolhe ao rolar
const top = document.querySelector('.top');
const onScroll = () => top && top.classList.toggle('scrolled', window.scrollY > 12);
window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Itens de uma mesma grade entram em sequência
document.querySelectorAll('.rv').forEach(el => {
  const sibs = [...el.parentElement.children].filter(c => c.classList.contains('rv'));
  if (sibs.length > 1) el.style.setProperty('--i', sibs.indexOf(el));
});

// Parallax: camadas com data-speed (vertical) e data-x (horizontal)
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const layers = [...document.querySelectorAll('[data-speed],[data-x]')];
if (layers.length && !reduce.matches) {
  let ticking = false;
  const run = () => {
    ticking = false;
    const vh = innerHeight, k = innerWidth < 760 ? .55 : 1;
    for (const el of layers) {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) continue;
      const d = (r.top + r.height / 2 - vh / 2) * k;
      const y = -d * (parseFloat(el.dataset.speed) || 0);
      const x = d * (parseFloat(el.dataset.x) || 0);
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    }
  };
  const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  run();
}

// Barra de leitura e a "/" do rodapé que gira
const prog = document.getElementById('prog'), rot = document.querySelector('[data-rot]');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let pt = false;
const runP = () => { pt = false;
  const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? scrollY / max : 0;
  if (prog) prog.style.setProperty('--p', (p * 100).toFixed(1) + '%');
  if (rot && !still) rot.style.transform = `rotate(${(p * -30).toFixed(1)}deg)`;
};
addEventListener('scroll', () => { if (!pt) { pt = true; requestAnimationFrame(runP); } }, { passive: true });
runP();

// Animação de entrada
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .12 });
document.querySelectorAll('.rv').forEach(el => io.observe(el));

// Filtro de projetos
const filter = document.querySelector('.filter');
if (filter) {
  const cards = [...document.querySelectorAll('.pcard')];
  const count = document.querySelector('.count');
  const apply = type => {
    let n = 0;
    cards.forEach(c => { const show = type === 'todos' || c.dataset.type === type; c.hidden = !show; if (show) n++; });
    filter.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === type));
    count.textContent = n === 1 ? '1 projeto' : n + ' projetos';
  };
  filter.addEventListener('click', e => { const b = e.target.closest('button'); if (b) apply(b.dataset.f); });
  apply('todos');
}

// Monte sua mensagem (contato)
const form = document.getElementById('briefing');
if (form) {
  const out = document.getElementById('msg');
  const status = document.getElementById('status');
  const val = n => { const el = form.elements[n]; return (el && el.value || '').trim(); };
  const build = () => {
    const nome = val('nome'), negocio = val('negocio'), tipo = val('tipo'), site = val('site'), detalhe = val('detalhe');
    let t = `Oii, Nanda! Tudo bem?\n`;
    t += nome ? `Aqui é ${nome}` + (negocio ? `, do ${negocio}.` : '.') + '\n' : (negocio ? `Sou do ${negocio}.\n` : '');
    t += tipo ? `Queria um orçamento de ${tipo.toLowerCase()}.\n` : `Queria um orçamento.\n`;
    if (site) t += `Sobre site hoje: ${site.toLowerCase()}.\n`;
    if (detalhe) t += `\n${detalhe}\n`;
    out.textContent = t;
    return t;
  };
  form.addEventListener('input', build);
  form.addEventListener('change', build);
  build();
  const check = () => {
    const f = form.querySelector('[data-need]');
    const ok = !!val('nome');
    f.classList.toggle('bad', !ok);
    if (!ok) form.elements.nome.focus();
    return ok;
  };
  form.elements.nome.addEventListener('input', () => form.querySelector('[data-need]').classList.remove('bad'));
  const copy = async () => {
    try { await navigator.clipboard.writeText(build()); status.textContent = '✓ Mensagem copiada. É só colar no direct.'; return true; }
    catch (e) { status.textContent = 'Não consegui copiar sozinha. Selecione o texto acima e copie.'; return false; }
  };
  document.getElementById('copiar').addEventListener('click', async e => { e.preventDefault(); if (check()) copy(); });
  document.getElementById('enviar').addEventListener('click', e => {
    if (!check()) { e.preventDefault(); return; }
    copy();
  });
  form.addEventListener('submit', e => e.preventDefault());
}
}
