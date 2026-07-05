document.documentElement.classList.add("js-ready");

document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  const currentPage = body.dataset.page;
  const year = document.querySelector("#year");
  const typingStatements = document.querySelectorAll("[data-typing-statement]");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const profileModal = document.querySelector("#profile-modal");
  const profileTriggers = document.querySelectorAll(".profile-modal-trigger");
  const profileCloseButtons = document.querySelectorAll("[data-profile-close]");
  const facebookPluginBlocks = document.querySelectorAll("[data-facebook-plugin]");
  let lastProfileTrigger = null;

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // Keep the active state tied to each page without changing existing URLs.
  document.querySelectorAll("[data-nav]").forEach((link) => {
    if (link.dataset.nav === currentPage) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });

  if (navToggle && navLinks) {
    const closeMenu = () => {
      body.classList.remove("nav-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open navigation");
    };

    navToggle.addEventListener("click", () => {
      const isOpen = body.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (event) => {
      if (!body.classList.contains("nav-open")) {
        return;
      }

      if (navLinks.contains(event.target) || navToggle.contains(event.target)) {
        return;
      }

      closeMenu();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768) {
        closeMenu();
      }
    });
  }

  if (profileModal && profileTriggers.length) {
    const modalImage = profileModal.querySelector("#profile-modal-image");
    const modalTitle = profileModal.querySelector("#profile-modal-title");
    const modalMessage = profileModal.querySelector("#profile-modal-message");
    const modalClose = profileModal.querySelector(".profile-modal-close");

    const closeProfileModal = () => {
      profileModal.classList.remove("is-open");
      profileModal.setAttribute("aria-hidden", "true");
      body.classList.remove("modal-open");

      if (lastProfileTrigger) {
        lastProfileTrigger.focus();
      }
    };

    const openProfileModal = (trigger) => {
      lastProfileTrigger = trigger;

      if (modalImage) {
        modalImage.src = trigger.dataset.profileImage;
        modalImage.alt = `${trigger.dataset.profileName} portrait`;
      }

      if (modalTitle) {
        modalTitle.textContent = trigger.dataset.profileTitle;
      }

      if (modalMessage) {
        modalMessage.textContent = trigger.dataset.profileMessage;
      }

      profileModal.classList.add("is-open");
      profileModal.setAttribute("aria-hidden", "false");
      body.classList.add("modal-open");

      if (modalClose) {
        modalClose.focus();
      }
    };

    profileTriggers.forEach((trigger) => {
      trigger.addEventListener("click", () => openProfileModal(trigger));
    });

    profileCloseButtons.forEach((button) => {
      button.addEventListener("click", closeProfileModal);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && profileModal.classList.contains("is-open")) {
        closeProfileModal();
      }
    });
  }

  if (facebookPluginBlocks.length) {
    const renderFacebookPlugins = () => {
      facebookPluginBlocks.forEach((block) => {
        const iframe = block.querySelector("iframe");
        const pageHref = block.dataset.pageHref;
        const availableWidth = Math.floor(block.clientWidth);

        if (!iframe || !pageHref || availableWidth <= 0) {
          return;
        }

        const pluginWidth = Math.min(500, Math.max(180, availableWidth));
        const pluginHeight = window.matchMedia("(max-width: 520px)").matches ? 700 : 740;

        if (iframe.dataset.renderWidth === String(pluginWidth) && iframe.dataset.renderHeight === String(pluginHeight)) {
          return;
        }

        const query = new URLSearchParams({
          href: pageHref,
          tabs: block.dataset.pluginTabs || "timeline",
          width: String(pluginWidth),
          height: String(pluginHeight),
          small_header: "false",
          adapt_container_width: "true",
          hide_cover: "false",
          show_facepile: "true"
        });

        iframe.dataset.renderWidth = String(pluginWidth);
        iframe.dataset.renderHeight = String(pluginHeight);
        iframe.width = String(pluginWidth);
        iframe.height = String(pluginHeight);
        iframe.style.width = `${pluginWidth}px`;
        iframe.style.height = `${pluginHeight}px`;
        iframe.src = `https://www.facebook.com/plugins/page.php?${query.toString()}`;
      });
    };

    let facebookResizeTimer;

    renderFacebookPlugins();
    window.addEventListener("load", renderFacebookPlugins);
    window.addEventListener("resize", () => {
      window.clearTimeout(facebookResizeTimer);
      facebookResizeTimer = window.setTimeout(renderFacebookPlugins, 160);
    });
  }

  const showFullTypingText = (statement) => {
    const output = statement.querySelector(".typing-output");
    if (!output) {
      return;
    }

    output.textContent = statement.dataset.typingStatement.split("|").join("\n");
    statement.classList.add("is-typing-done");
  };

  const startTypingStatement = (statement) => {
    if (statement.dataset.typingStarted === "true") {
      return;
    }

    statement.dataset.typingStarted = "true";

    const output = statement.querySelector(".typing-output");
    const fullText = statement.dataset.typingStatement.split("|").join("\n");

    if (!output || prefersReducedMotion) {
      showFullTypingText(statement);
      return;
    }

    output.textContent = "";
    statement.classList.remove("is-typing-done");

    let index = 0;
    let isDeleting = false;

    const typeNextCharacter = () => {
      output.textContent = fullText.slice(0, index);

      if (!isDeleting && index >= fullText.length) {
        statement.classList.add("is-typing-done");
        isDeleting = true;
        window.setTimeout(typeNextCharacter, 1800);
        return;
      }

      if (isDeleting && index <= 0) {
        statement.classList.remove("is-typing-done");
        isDeleting = false;
        window.setTimeout(typeNextCharacter, 420);
        return;
      }

      const currentCharacter = fullText.charAt(Math.max(index - 1, 0));

      if (isDeleting) {
        index -= 1;
      } else {
        index += 1;
      }

      const delay = isDeleting ? 18 : currentCharacter === "\n" ? 260 : currentCharacter === " " ? 24 : 46;
      window.setTimeout(typeNextCharacter, delay);
    };

    window.setTimeout(typeNextCharacter, 320);
  };

  const revealItems = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    typingStatements.forEach(startTypingStatement);
    return;
  }

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        if (entry.target.matches("[data-typing-statement]")) {
          startTypingStatement(entry.target);
        }
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.16
  });

  revealItems.forEach((item) => revealObserver.observe(item));
});
