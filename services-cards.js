(function () {
  const mount = document.querySelector("[data-services-cards]");
  if (!mount) return;

  const services = window.AEVORA_SERVICES;
  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);

  if (!Array.isArray(services) || services.length === 0) {
    throw new Error("The Services page requires service records to render its cards.");
  }

  services.forEach(service => {
    if (!/^#[0-9a-f]{6}$/i.test(service.color) || !Array.isArray(service.features) || !Array.isArray(service.stack)) {
      throw new Error(`Invalid Services page data for "${service.id}".`);
    }
  });

  mount.innerHTML = services.map(service => `
    <article class="service-overview-card" style="--service-accent:${escapeHtml(service.color)}">
      <div class="service-overview-top">
        <span class="service-overview-icon"><i class="${escapeHtml(service.icon)}" aria-hidden="true"></i></span>
        <span class="service-overview-number">${escapeHtml(service.number)}</span>
      </div>
      <p class="service-overview-tag">
        ${escapeHtml(service.tag)}
        ${service.featured ? '<span class="service-overview-featured">Featured</span>' : ""}
      </p>
      <h2>${escapeHtml(service.title)}</h2>
      <p class="service-overview-description">${escapeHtml(service.description)}</p>
      <h3 class="service-overview-includes-heading">What's included</h3>
      <details class="service-overview-includes" open>
        <summary>What's included</summary>
        <ul class="service-overview-features">
          ${service.features.map(feature => `<li><i class="fa-solid fa-check" aria-hidden="true"></i><span>${escapeHtml(feature)}</span></li>`).join("")}
        </ul>
      </details>
      <div class="service-overview-tools" aria-label="Tools and focus areas">
        ${service.stack.map(item => `<span>${escapeHtml(item)}</span>`).join("")}
      </div>
      <a class="service-overview-cta" href="contact.html?service=${encodeURIComponent(service.title)}#projectForm">
        Discuss this service <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
      </a>
    </article>
  `).join("");

  const mobileLayout = window.matchMedia("(max-width: 640px)");
  const syncIncludesVisibility = () => {
    mount.querySelectorAll(".service-overview-includes").forEach(details => {
      details.open = !mobileLayout.matches;
    });
  };

  syncIncludesVisibility();
  mobileLayout.addEventListener("change", syncIncludesVisibility);
})();
