(() => {
  const COLORS = ['#2bb673', '#1f7a5c', '#e0a82e'];
  const GAP = 6;      // space between pixels
  const SIZE = 3;     // largest pixel
  const REVEAL = 600; // ms for the wave to cross the card

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.project-card').forEach(card => {
    const canvas = document.createElement('canvas');
    canvas.className = 'project-card__pixels';
    canvas.setAttribute('aria-hidden', 'true');
    card.prepend(canvas);
    const ctx = canvas.getContext('2d');

    let pixels = [];
    let width = 0;
    let height = 0;
    let frameId = 0;
    let last = 0;
    let active = false;
    let changedAt = 0;

    const draw = now => {
      frameId = 0;
      const dt = last ? Math.min(50, now - last) : 16;
      last = now;
      ctx.clearRect(0, 0, width, height);
      let visible = false;

      pixels.forEach(p => {
        if (reduce) p.level = active ? 1 : 0;
        else if (now - changedAt >= p.delay) {
          p.level = Math.max(0, Math.min(1, p.level + (active ? dt : -dt) / 250));
        }
        if (p.level <= 0) return;
        visible = true;
        const twinkle = reduce ? 1 : 0.7 + 0.3 * Math.sin(p.phase + now / 300);
        const size = p.size * p.level * twinkle;
        ctx.globalAlpha = p.strength * p.level;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
      });

      if (!reduce && (active || visible)) frameId = requestAnimationFrame(draw);
      else last = 0;
    };

    const wake = () => {
      if (!frameId) frameId = requestAnimationFrame(draw);
    };

    const build = () => {
      width = card.clientWidth;
      height = card.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const far = Math.hypot(width / 2, height / 2) || 1;
      pixels = [];

      for (let x = GAP / 2; x < width; x += GAP) {
        for (let y = GAP / 2; y < height; y += GAP) {
          const edge = Math.min(x, width - x, y, height - y);
          pixels.push({
            x,
            y,
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            size: SIZE * (0.4 + Math.random() * 0.6),
            phase: Math.random() * Math.PI * 2,
            delay: (Math.hypot(x - width / 2, y - height / 2) / far) * REVEAL,
            // strong at the edges, faint behind the text
            strength: Math.max(0.1, Math.min(0.8, 1 - edge / 60)),
            level: 0
          });
        }
      }
      wake();
    };

    const setActive = value => {
      if (value === active) return;
      active = value;
      changedAt = performance.now();
      wake();
    };

    card.addEventListener('pointerenter', () => setActive(true));
    card.addEventListener('pointerleave', () => setActive(false));
    card.addEventListener('focusin', () => setActive(true));
    card.addEventListener('focusout', event => {
      if (!card.contains(event.relatedTarget)) setActive(false);
    });

    new ResizeObserver(build).observe(card);

    // Play once when the card first scrolls into view
    if (!reduce) {
      new IntersectionObserver((entries, observer) => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        setActive(true);
        setTimeout(() => {
          if (!card.matches(':hover, :focus-within')) setActive(false);
        }, 1400);
      }, { threshold: 0.3 }).observe(card);
    }
  });
})();
