const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const revealItems = [
  ...document.querySelectorAll(".card, .scope-panel, .tile, .event")
];

if (prefersReducedMotion) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
  );

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index * 70, 260)}ms`;
    observer.observe(item);
  });
}

const animatePrice = (price) => {
  const target = Number(price.dataset.price);
  if (!Number.isFinite(target) || price.dataset.done === "true") {
    return;
  }

  price.dataset.done = "true";
  const duration = 900;
  const start = performance.now();

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    price.textContent = `$${(target * eased).toFixed(1)}k`;

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      price.textContent = `$${target.toFixed(1)}k`;
    }
  };

  requestAnimationFrame(tick);
};

const prices = [...document.querySelectorAll("[data-price]")];

if (prefersReducedMotion) {
  prices.forEach((price) => {
    const target = Number(price.dataset.price);
    if (Number.isFinite(target)) {
      price.textContent = `$${target.toFixed(1)}k`;
    }
  });
} else if (prices.length) {
  const priceObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animatePrice(entry.target);
          priceObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.65 }
  );

  prices.forEach((price) => priceObserver.observe(price));
}
