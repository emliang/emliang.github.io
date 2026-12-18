(() => {
  const figure = document.getElementById("survey-motion");
  const control = document.getElementById("survey-play");
  const samples = figure.querySelector("#sm-samples");
  const ball = figure.querySelector("#sm-ball");
  const end = figure.querySelector("#sm-end");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const duration = 6100;
  const fract = x => x - Math.floor(x);
  const move = (node, x, y) => node.setAttribute("transform", `translate(${x} ${y})`);
  function ease(t) {
    const p = Math.max(0, Math.min(1, t));
    return p * p * (3 - 2 * p);
  }

  // Project orthogonally onto the chord x - y = 0.72 * 46 in SVG coordinates.
  const x = 22.56, y = -10.56;
  move(figure.querySelector("#sm-start"), x + 22, y - 22);
  move(end, x, y);
  figure.querySelector("#sm-line").setAttribute("d", `M${x} ${y}l22 -22`);
  figure.querySelector("#sm-square").setAttribute("d", `M${x} ${y}l3 3 3 -3 -3 -3`);

  // Illustrative paths into two clusters within the annulus, not experimental data.
  const particles = Array.from({ length: 42 }, (_, i) => {
    const dot = document.createElementNS(figure.namespaceURI, "circle");
    dot.setAttribute("r", "1.65");
    samples.append(dot);
    const angle = (i % 3 === 0 ? -0.6 : 2.32) + (fract(i * 0.618034) - 0.5) * 1.58;
    return {
      dot, angle,
      radius: 25 + 17 * fract(i * 0.414214 + 0.31),
      initialAngle: angle + (fract(i * 0.7236 + 0.2) - 0.5) * 2.85,
      initialRadius: i % 4 === 0 ? 6 + 10 * fract(i * 0.73) : 49 + 8 * fract(i * 0.79),
      delay: fract(i * 0.387) * 1550
    };
  });

  function draw(time) {
    const k = ease((time - 500) / 2700);
    move(ball, x + 22 * (1 - k), y - 22 * (1 - k));
    end.setAttribute("opacity", 0.28 + 0.72 * k);
    ball.setAttribute("opacity", 1 - ease((k - 0.91) / 0.09));
    for (const p of particles) {
      const t = ease((time - p.delay) / 3350);
      const a = p.initialAngle + (p.angle - p.initialAngle) * t;
      const r = p.initialRadius + (p.radius - p.initialRadius) * t;
      move(p.dot, r * Math.cos(a), -r * Math.sin(a));
      const inside = r >= 22.7 && r <= 44.3;
      if (inside !== p.inside) {
        p.inside = inside;
        p.dot.setAttribute("fill", inside ? "var(--samples)" : "var(--bg)");
        p.dot.setAttribute("stroke", inside ? "var(--bg)" : "var(--axes)");
        p.dot.setAttribute("stroke-width", inside ? "0.4" : "0.85");
      }
    }
  }

  let elapsed = reducedMotion.matches ? duration : 0;
  let visible = false;
  let playing = !reducedMotion.matches;
  let frame, start;
  function tick(now) {
    elapsed = Math.min(duration, Math.max(0, now - start));
    draw(elapsed);
    if (elapsed < duration) {
      frame = requestAnimationFrame(tick);
    } else {
      playing = false;
      update();
    }
  }

  function update() {
    cancelAnimationFrame(frame);
    control.textContent = playing ? "Pause" : elapsed === duration ? "Replay" : "Play";
    control.setAttribute("aria-label", control.textContent + " survey animation");
    if (playing && visible && !document.hidden) {
      start = performance.now() - elapsed;
      frame = requestAnimationFrame(tick);
    }
  }

  control.addEventListener("click", () => {
    if (elapsed === duration) elapsed = 0;
    playing = !playing;
    update();
  });
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) {
      playing = false;
      elapsed = duration;
      draw(elapsed);
      update();
    }
  });
  document.addEventListener("visibilitychange", update);
  draw(elapsed);
  control.hidden = false;
  update();
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.5;
    update();
  }, { threshold: 0.5 }).observe(figure);
})();
