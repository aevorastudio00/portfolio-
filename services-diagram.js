(function () {
  const mounts = document.querySelectorAll("[data-services-diagram]");
  if (!mounts.length) return;

  const services = window.AEVORA_SERVICES;
  const positions = {
    top: [500, 152],
    "upper-right": [780, 266],
    "lower-right": [780, 494],
    bottom: [500, 608],
    "lower-left": [220, 494],
    "upper-left": [220, 266]
  };
  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);

  if (!Array.isArray(services) || services.length !== 6) {
    throw new Error("The Core Services diagram requires exactly six service records.");
  }

  services.forEach(service => {
    if (!positions[service.position] || !/^#[0-9a-f]{6}$/i.test(service.color)) {
      throw new Error(`Invalid Core Services diagram data for "${service.id}".`);
    }
  });

  mounts.forEach((mount, index) => {
    const dialogId = `service-details-${index + 1}`;
    const titleId = `${dialogId}-title`;
    const descriptionId = `${dialogId}-description`;
    const lines = services.map(service => {
      const [x, y] = positions[service.position];
      return `<line class="services-connector" data-connection-id="${escapeHtml(service.id)}" x1="500" y1="380" x2="${x}" y2="${y}"></line>`;
    }).join("");
    const cards = services.map(service => `
      <article class="service-node service-node--${escapeHtml(service.position)}" style="--service-accent:${escapeHtml(service.color)}">
        <button class="service-card-button" type="button" data-service-id="${escapeHtml(service.id)}"
          aria-haspopup="dialog" aria-controls="${dialogId}"
          aria-label="View ${escapeHtml(service.title)} service details">
          <span class="service-card-kicker">${escapeHtml(service.number)} / ${escapeHtml(service.tag)}</span>
          <span class="service-card-title">${escapeHtml(service.shortTitle)}</span>
          <span class="service-card-summary">${escapeHtml(service.summary)}</span>
          <span class="service-card-action">Explore service <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></span>
        </button>
        <button class="service-tag" type="button" data-service-id="${escapeHtml(service.id)}"
          aria-haspopup="dialog" aria-controls="${dialogId}"
          aria-label="Open ${escapeHtml(service.tag)} service details">
          <i class="${escapeHtml(service.icon)}" aria-hidden="true"></i>
          <span>${escapeHtml(service.tag)}</span>
        </button>
      </article>
    `).join("");

    mount.innerHTML = `
      <div class="services-orbit" role="group" aria-label="Six connected core services">
        <svg class="services-connectors" viewBox="0 0 1000 760" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          ${lines}
          <line class="services-stand" x1="500" y1="452" x2="500" y2="740"></line>
          <line class="services-ground" x1="438" y1="740" x2="562" y2="740"></line>
          <line class="services-ground-hatch" x1="450" y1="746" x2="462" y2="740"></line>
          <line class="services-ground-hatch" x1="468" y1="746" x2="480" y2="740"></line>
          <line class="services-ground-hatch" x1="486" y1="746" x2="498" y2="740"></line>
          <line class="services-ground-hatch" x1="504" y1="746" x2="516" y2="740"></line>
          <line class="services-ground-hatch" x1="522" y1="746" x2="534" y2="740"></line>
          <line class="services-ground-hatch" x1="540" y1="746" x2="552" y2="740"></line>
        </svg>
        <div class="services-hub" role="img" aria-label="Core Services, six connected services">
          <span class="services-hub-count">01 — 06</span>
          <strong>CORE<br>SERVICES</strong>
          <span class="services-hub-orbit" aria-hidden="true"></span>
        </div>
        ${cards}
      </div>
      <p class="services-diagram-hint">Choose a service or its badge to explore the details.</p>
      <dialog class="service-dialog" id="${dialogId}" aria-labelledby="${titleId}" aria-describedby="${descriptionId}">
        <div class="service-dialog-content"></div>
      </dialog>
    `;

    mount.querySelectorAll("[data-connection-id]").forEach(line => {
      const service = services.find(item => item.id === line.dataset.connectionId);
      line.style.stroke = service.color;
    });

    const dialog = mount.querySelector(`#${dialogId}`);
    let activeTrigger = null;

    mount.addEventListener("click", event => {
      const trigger = event.target.closest("button[data-service-id]");
      if (!trigger || !mount.contains(trigger)) return;

      const service = services.find(item => item.id === trigger.dataset.serviceId);
      if (!service) throw new Error(`Unknown Core Services record "${trigger.dataset.serviceId}".`);

      activeTrigger = trigger;
      dialog.style.setProperty("--service-accent", service.color);
      dialog.querySelector(".service-dialog-content").innerHTML = `
        <div class="service-dialog-header">
          <div class="service-dialog-kicker">
            <span class="service-dialog-icon"><i class="${escapeHtml(service.icon)}" aria-hidden="true"></i></span>
            <span>${escapeHtml(service.number)} / ${escapeHtml(service.tag)}</span>
          </div>
          <button class="service-dialog-close" type="button" data-service-close aria-label="Close service details">
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </div>
        <h3 id="${titleId}">${escapeHtml(service.title)}</h3>
        <p class="service-dialog-description" id="${descriptionId}">${escapeHtml(service.description)}</p>
        <h4>What’s included</h4>
        <ul class="service-dialog-features">
          ${service.features.map(feature => `<li><i class="fa-solid fa-check" aria-hidden="true"></i><span>${escapeHtml(feature)}</span></li>`).join("")}
        </ul>
        <h4>Tools &amp; focus areas</h4>
        <div class="service-dialog-tags">
          ${service.stack.map(item => `<span>${escapeHtml(item)}</span>`).join("")}
        </div>
        <a class="service-dialog-cta" href="service-detail.html?service=${encodeURIComponent(service.id)}">View service details <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
      `;

      dialog.showModal();
      dialog.querySelector("[data-service-close]").focus();
    });

    dialog.addEventListener("click", event => {
      if (event.target === dialog || event.target.closest("[data-service-close]")) {
        dialog.close();
      }
    });

    dialog.addEventListener("cancel", event => {
      event.preventDefault();
      dialog.close();
    });

    dialog.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        event.preventDefault();
        dialog.close();
      }
    });

    dialog.addEventListener("close", () => {
      if (activeTrigger && activeTrigger.isConnected) activeTrigger.focus();
    });
  });
})();
