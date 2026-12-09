// Orbit card stack: add this to public/js/script.js
(() => {
  const stack = document.getElementById('orbit-stack');
  if (!stack) return;

  const cards = Array.from(stack.querySelectorAll('.orbit-card'));
  const count = cards.length;
  if (!count) return;

  const SPREAD = 210; // px between neighbouring cards
  const LIFT = 40;    // px the front card rises
  const ARC = 26;     // how much the outer cards drop, makes the fan curve
  const TOP = 60;     // must match "top" of .orbit-card in the CSS

  const label = document.getElementById('orbit-current');
  const dotsWrap = document.getElementById('orbit-dots');
  const half = Math.floor(count / 2);
  let active = 0;

  const dots = cards.map((card, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'orbit-dot';
    dot.setAttribute('aria-label', `Show ${card.dataset.title}`);
    dot.addEventListener('click', () => go(index));
    dotsWrap.append(dot);
    return dot;
  });

  const render = () => {
    cards.forEach((card, index) => {
      // shortest distance around the loop, so the stack orbits
      const offset = ((index - active + count + half) % count) - half;
      const distance = Math.abs(offset);
      const isActive = offset === 0;

      card.style.setProperty('--o', offset);
      card.style.setProperty('--y', `${isActive ? -LIFT : distance * distance * ARC}px`);
      card.style.zIndex = 20 - distance;
      card.classList.toggle('is-active', isActive);
      card.setAttribute('aria-label', `${index + 1} of ${count}`);
      card.querySelectorAll('a').forEach(link => {
        link.tabIndex = isActive ? 0 : -1;
      });
    });

    dots.forEach((dot, index) => {
      dot.setAttribute('aria-current', index === active ? 'true' : 'false');
    });
    if (label) label.textContent = cards[active].dataset.title;
  };

  let lastChange = 0;
  const go = index => {
    active = ((index % count) + count) % count;
    lastChange = performance.now();
    render();
  };

  const layout = () => {
    stack.style.setProperty('--spread', `${Math.min(SPREAD, stack.clientWidth * 0.3)}px`);
    const tallest = Math.max(...cards.map(card => card.offsetHeight));
    const drop = half * half * ARC;
    stack.style.height = `${tallest + TOP + drop + 60}px`;
  };

  // click a card behind to bring it forward
  let dragged = false;
  cards.forEach((card, index) => {
    card.addEventListener('click', event => {
      if (dragged) return;
      if (index !== active) {
        event.preventDefault();
        go(index);
      }
    });
  });

  // hover a card behind to bring it forward (mouse only, touch uses tap or swipe)
  // It needs real mouse movement and a short pause, otherwise the cards would
  // keep swapping when they slide under a cursor that is standing still.
  const HOVER_DELAY = 120; // ms the mouse must rest on a card
  const COOLDOWN = 500;    // ms after a change before hover can switch again
  let hoverTimer = null;
  cards.forEach((card, index) => {
    card.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || index === active) return;
      if (performance.now() - lastChange < COOLDOWN) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => {
        if (card.matches(':hover') && index !== active) go(index);
      }, HOVER_DELAY);
    });
    card.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
  });

  // swipe or drag left and right
  let startX = null;
  stack.addEventListener('pointerdown', event => {
    startX = event.clientX;
    dragged = false;
  });
  stack.addEventListener('pointerup', event => {
    if (startX === null) return;
    const dx = event.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) {
      dragged = true;
      go(active + (dx < 0 ? 1 : -1));
      setTimeout(() => { dragged = false; }, 0);
    }
  });
  stack.addEventListener('pointercancel', () => { startX = null; });

  stack.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') go(active + 1);
    else if (event.key === 'ArrowLeft') go(active - 1);
    else return;
    event.preventDefault();
  });

  document.querySelectorAll('.orbit-btn').forEach(button => {
    button.addEventListener('click', () => go(active + Number(button.dataset.dir)));
  });

  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(layout);
    observer.observe(stack);
    cards.forEach(card => observer.observe(card));
  }
  window.addEventListener('resize', layout);
  window.addEventListener('load', layout);

  layout();
  render();
})();
