/* script.js — Portfolio v3
   - Typing animation (soft)
   - Floating glassy shapes (donut / triangle / X) with parallax and life loop
   - Smooth pad pointer-follow (smoothed)
   - IntersectionObserver reveal
   - Mobile nav toggle & basic accessibility
   - Respects prefers-reduced-motion
*/

/* ---------- Utils ---------- */
const isReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));

/* ---------- Typing animation (soft & elegant) ---------- */
(function typing(){
  const el = document.getElementById('typed');
  if(!el) return;
  const phrases = [
    "Minimal marks. Thoughtful systems.",
    "Design that lives quietly and clearly.",
    "Brand identities built to last."
  ];
  let pi = 0, ci = 0, deleting = false;
  const TYPE = 38, DEL = 22, PAUSE = 1400;

  function tick(){
    if(isReducedMotion){ el.textContent = phrases[0]; return; }
    const current = phrases[pi];
    if(!deleting){
      el.textContent = current.slice(0, ci + 1);
      ci++;
      if(ci === current.length){ deleting = true; setTimeout(tick, PAUSE); return; }
    } else {
      el.textContent = current.slice(0, ci - 1);
      ci--;
      if(ci === 0){ deleting = false; pi = (pi + 1) % phrases.length; }
    }
    setTimeout(tick, deleting ? DEL : TYPE);
  }
  tick();
})();

/* ---------- Floating shapes (glassy forms) ---------- */
(function floats(){
  const root = document.getElementById('floating-shapes');
  if(!root) return;
  const COUNT = 18;
  const items = [];
  function rnd(a,b){ return Math.random()*(b-a)+a; }

  // create shapes
  for(let i=0;i<COUNT;i++){
    const el = document.createElement('div');
    const kind = ['donut','triangle','x'][Math.floor(Math.random()*3)];
    el.className = `shape ${kind}`;
    const size = Math.floor(rnd(40,120));
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    el.style.left = `${rnd(2,92)}%`;
    el.style.top = `${rnd(4,88)}%`;
    el.style.opacity = `${rnd(0.03,0.22)}`;
    el.dataset.speed = rnd(0.2,1.0);
    root.appendChild(el);
    items.push(el);

    // life loop
    (function life(el){
      const delay = rnd(1800, 9000);
      setTimeout(()=>{
        if(!el) return;
        el.style.transition = `opacity ${rnd(900,2200)}ms ease, transform ${rnd(900,2400)}ms ease`;
        el.style.opacity = `${rnd(0.02,0.28)}`;
        el.style.transform = `translate3d(${rnd(-30,30)}px,${rnd(-20,20)}px,0) rotate(${rnd(-45,45)}deg)`;
        life(el);
      }, delay);
    })(el);
  }

  // add visual CSS for shapes (glassy look) — injected to head
  const style = document.createElement('style');
  style.innerHTML = `
  .shape{ position:absolute; pointer-events:none; z-index:0; mix-blend-mode: screen; filter: drop-shadow(0 10px 30px rgba(0,0,0,0.5)); border-radius:12px; background: linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01)); border: 1px solid rgba(255,255,255,0.03); }
  .shape.donut{ border-radius:50%; border:6px solid rgba(181,139,255,0.12); background: radial-gradient(circle at 30% 30%, rgba(181,139,255,0.06), transparent 30%); }
  .shape.triangle{ width:0;height:0;border-left:calc(50% * 1) solid transparent;border-right:calc(50% * 1) solid transparent;border-bottom: calc(1 * 1) solid rgba(138,76,255,0.08); transform-origin:50% 60%; }
  .shape.x{ position:absolute; }
  .shape.x::before, .shape.x::after{ content:''; position:absolute; left:50%; top:50%; width:70%; height:8px; background: linear-gradient(90deg, rgba(181,139,255,0.14), rgba(138,76,255,0.12)); transform-origin:center; border-radius:6px; }
  .shape.x::before{ transform: translate(-50%,-50%) rotate(45deg); }
  .shape.x::after{ transform: translate(-50%,-50%) rotate(-45deg); }
  `;
  document.head.appendChild(style);

  // parallax on mouse
  let mx = 0, my = 0;
  if(!isReducedMotion){
    document.addEventListener('mousemove', (e) => {
      mx = (e.clientX / window.innerWidth) - 0.5;
      my = (e.clientY / window.innerHeight) - 0.5;
    });

    function loop(){
      items.forEach((el, idx) => {
        const s = parseFloat(el.dataset.speed) || 1;
        const tx = mx * (idx % 7 - 3) * 8 * s;
        const ty = my * (idx % 5 - 2) * 6 * s;
        const rot = (idx * 11) % 360;
        el.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg)`;
      });
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  } else {
    items.forEach(el => el.style.transition = 'none');
  }
})();

/* ---------- Interactive pad pointer-follow (smoothed) ---------- */
(function pads(){
  const nodes = document.querySelectorAll('.interactive-pad');
  const smoothing = 0.12;
  nodes.forEach(node => {
    let targetX = 0, targetY = 0, rx = 0, ry = 0;
    let raf = null;

    function moveLoop(){
      rx += (targetX - rx) * smoothing;
      ry += (targetY - ry) * smoothing;
      const rotY = rx * 8;
      const rotX = -ry * 8;
      const translateX = rx * 10;
      const translateY = ry * 6;
      node.style.transform = `perspective(800px) translate3d(${translateX}px, ${translateY}px, 0) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      node.style.boxShadow = '0 28px 70px rgba(138,76,255,0.10)';
      raf = requestAnimationFrame(moveLoop);
    }

    function onMove(e){
      const rect = node.getBoundingClientRect();
      const px = ((e.clientX || (e.touches && e.touches[0].clientX)) - rect.left) / rect.width - 0.5;
      const py = ((e.clientY || (e.touches && e.touches[0].clientY)) - rect.top) / rect.height - 0.5;
      targetX = clamp(px, -0.6, 0.6);
      targetY = clamp(py, -0.6, 0.6);
      if(!raf) moveLoop();
    }
    node.addEventListener('mousemove', onMove, {passive:true});
    node.addEventListener('touchmove', onMove, {passive:true});
    node.addEventListener('mouseleave', ()=> {
      targetX = targetY = 0;
      cancelAnimationFrame(raf);
      raf = null;
      node.style.transform = '';
      node.style.boxShadow = '';
    });
    node.addEventListener('touchend', ()=> {
      targetX = targetY = 0;
      cancelAnimationFrame(raf);
      raf = null;
      node.style.transform = '';
      node.style.boxShadow = '';
    });
  });
})();

/* ---------- Scroll reveal (IntersectionObserver) ---------- */
(function reveal(){
  const els = document.querySelectorAll('.section, .project-card, .gallery-item, .process-step, .about-visual, .initials-wrap, .teaser');
  const obs = new IntersectionObserver((entries)=>{
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('entered');
        obs.unobserve(entry.target);
      }
    });
  }, {threshold: 0.12});
  els.forEach(el => obs.observe(el));
})();

/* ---------- Mobile nav toggle ---------- */
(function mobileNav(){
  const btn = document.getElementById('menu-toggle');
  const mobile = document.getElementById('mobile-nav');
  if(!btn || !mobile) return;
  btn.addEventListener('click', ()=>{
    const open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!open));
    mobile.hidden = open;
  });
  // close when link clicked
  mobile.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', ()=> { mobile.hidden = true; btn.setAttribute('aria-expanded','false'); });
  });
})();

/* ---------- Accessibility fallback for reduced motion ---------- */
(function reducedMotion(){
  if(isReducedMotion){
    // remove transitions/animations
    document.querySelectorAll('.interactive-pad, .project-card, .process-step, .gallery-item, .shape').forEach(el=>{
      el.style.transition = 'none';
      el.style.animation = 'none';
    });
  }
})();
