(() => {
  const SELECTOR = '#contact h3';
  const SPEED = 25; // ms per letter, lower is faster
  const COLOR = '#2bb673'; // colour of scrambled letters
  const CHARS = 'abcdefghijklmnopqrstuvwxyz!@#$%^&*';

  // Leave the text as it is for people who prefer reduced motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

  const style = document.createElement('style');
  style.textContent = `
    .dt-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; }
    .dt-word { white-space: nowrap; }
    .dt-cell { position: relative; display: inline-block; }
    .dt-scrambled > .dt-real { visibility: hidden; }
    .dt-fake { position: absolute; top: 0; left: 50%; transform: translateX(-50%); color: ${COLOR}; }
  `;
  document.head.append(style);

  const make = (className, text = '') => {
    const span = document.createElement('span');
    span.className = className;
    span.textContent = text;
    return span;
  };

  const randomChar = () => CHARS[Math.floor(Math.random() * CHARS.length)];

  document.querySelectorAll(SELECTOR).forEach(heading => {
    const text = heading.textContent.trim().replace(/\s+/g, ' ');
    const visual = make('dt-visual');
    visual.setAttribute('aria-hidden', 'true');
    const letters = [];

    text.split(' ').forEach((word, i) => {
      if (i) visual.append(' ');
      const wordSpan = make('dt-word');
      for (const char of word) {
        // The hidden real letter holds the width, so lines don't jump around
        const cell = make('dt-cell');
        const fake = make('dt-fake');
        cell.append(make('dt-real', char), fake);
        wordSpan.append(cell);
        letters.push({ cell, fake });
      }
      visual.append(wordSpan);
    });

    // Screen readers get the normal sentence
    heading.replaceChildren(make('dt-sr', text), visual);

    const render = revealed => {
      letters.forEach(({ cell, fake }, i) => {
        const hidden = i >= revealed;
        cell.classList.toggle('dt-scrambled', hidden);
        fake.textContent = hidden ? randomChar() : '';
      });
    };

    let timer = null;
    const decrypt = () => {
      if (timer) return;
      let revealed = 0;
      render(revealed);
      timer = setInterval(() => {
        render(++revealed);
        if (revealed >= letters.length) {
          clearInterval(timer);
          timer = null;
        }
      }, SPEED);
    };

    render(0);

    new IntersectionObserver((entries, observer) => {
      if (entries.some(entry => entry.isIntersecting)) {
        decrypt();
        observer.disconnect();
      }
    }, { threshold: 0.1 }).observe(heading);

    heading.addEventListener('mouseenter', decrypt);
  });
})();