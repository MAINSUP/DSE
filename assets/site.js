// Menu: products list opens on click (and on hover with a mouse), closes with Escape, a click elsewhere or a choice.
{ const head = document.querySelector('header'), drop = head.querySelector('.drop'), btn = drop.querySelector('button'), burger = head.querySelector('.burger');
  const wide = matchMedia('(min-width:821px) and (hover:hover)');
  const set = on => { drop.classList.toggle('on', on); btn.setAttribute('aria-expanded', on); };
  const page = on => { head.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); if (on) set(true); };
  let t, byHover = 0;
  btn.onclick = () => { if (Date.now() - byHover < 400) return; set(!drop.classList.contains('on')); };
  drop.onmouseenter = () => { if (wide.matches) { clearTimeout(t); if (!drop.classList.contains('on')) { byHover = Date.now(); set(true); } } };
  drop.onmouseleave = () => { if (wide.matches) t = setTimeout(() => set(false), 220); };
  burger.onclick = () => page(!head.classList.contains('open'));
  head.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => { page(false); set(false); }));
  addEventListener('keydown', e => { if (e.key === 'Escape' && (drop.classList.contains('on') || head.classList.contains('open'))) { const m = head.classList.contains('open'); page(false); set(false); (m ? burger : btn).focus(); } });
  document.addEventListener('click', e => { if (!head.contains(e.target)) { page(false); set(false); } });
}
