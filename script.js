(() => {
  const siteHeader = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll(".section-observe"));
  const revealElements = Array.from(document.querySelectorAll(".reveal"));
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  const copyFeedback = document.getElementById("copyFeedback");
  const directEmailLink = document.getElementById("directEmailLink");
  const copyPhoneBtn = document.getElementById("copyPhoneBtn");
  const copyPhoneFeedback = document.getElementById("copyPhoneFeedback");
  const directPhoneLink = document.getElementById("directPhoneLink");
  const callNowBtn = document.getElementById("callNowBtn");
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");
  const currentYearEl = document.getElementById("currentYear");

  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     Profile Photo Fallback (shows monogram if nadeem-photo.jpg is not yet present)
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".js-profile-photo").forEach((img) => {
    const markMissing = () => img.closest(".photo-frame")?.classList.add("is-missing");
    img.addEventListener("error", markMissing);
    if (img.complete && img.naturalWidth === 0) {
      markMissing();
    }
  });

  /* ------------------------------------------------------------------------
     Header Scroll State
     ------------------------------------------------------------------------ */
  const syncHeaderState = () => {
    if (!siteHeader) return;
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 20);
  };

  syncHeaderState();
  window.addEventListener("scroll", syncHeaderState, { passive: true });

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const setMenuOpen = (open) => {
    if (!menuToggle || !navMenu) return;
    menuToggle.classList.toggle("is-open", open);
    navMenu.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
  };

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.contains("is-open");
      setMenuOpen(!isOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("click", (event) => {
      if (
        navMenu.classList.contains("is-open") &&
        !navMenu.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768 && navMenu.classList.contains("is-open")) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Active Navigation Link Highlighting
     ------------------------------------------------------------------------ */
  const setActiveNav = (sectionId) => {
    navLinks.forEach((link) => {
      const matches = link.getAttribute("href") === `#${sectionId}`;
      link.classList.toggle("active", matches);
    });
  };

  if ("IntersectionObserver" in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-42% 0px -48% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    revealElements.forEach((el, index) => {
      const staggerMs = (index % 4) * 60;
      el.style.transitionDelay = `${staggerMs}ms`;
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     Direct Contact Helpers (Email & Phone)
     ------------------------------------------------------------------------ */
  const getRecipientEmail = () => {
    if (directEmailLink) {
      const href = directEmailLink.getAttribute("href") || "";
      if (href.startsWith("mailto:")) {
        return href.replace(/^mailto:/i, "").split("?")[0].trim();
      }
    }
    if (copyEmailBtn?.dataset.email) {
      return copyEmailBtn.dataset.email.trim();
    }
    return "your.email@example.com";
  };

  const getPhoneNumber = () => {
    if (directPhoneLink) {
      const href = directPhoneLink.getAttribute("href") || "";
      if (/^tel:/i.test(href)) {
        return href.replace(/^tel:/i, "").trim();
      }
    }
    if (copyPhoneBtn?.dataset.phone) {
      return copyPhoneBtn.dataset.phone.trim();
    }
    return "+910000000000";
  };

  if (callNowBtn && directPhoneLink) {
    const phone = getPhoneNumber();
    callNowBtn.setAttribute("href", `tel:${phone}`);
  }

  const copyTextToClipboard = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const tempInput = document.createElement("input");
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand("copy");
    document.body.removeChild(tempInput);
  };

  const bindCopyButton = ({ button, feedbackEl, getValue, successMessage }) => {
    if (!button || !feedbackEl) return;
    let feedbackTimer = null;

    button.addEventListener("click", async () => {
      const value = getValue();
      try {
        await copyTextToClipboard(value);
        feedbackEl.textContent = successMessage;
      } catch {
        feedbackEl.textContent = `Copy manually: ${value}`;
      }

      clearTimeout(feedbackTimer);
      feedbackTimer = setTimeout(() => {
        feedbackEl.textContent = "";
      }, 3000);
    });
  };

  bindCopyButton({
    button: copyEmailBtn,
    feedbackEl: copyFeedback,
    getValue: getRecipientEmail,
    successMessage: "Email address copied to clipboard.",
  });

  bindCopyButton({
    button: copyPhoneBtn,
    feedbackEl: copyPhoneFeedback,
    getValue: getPhoneNumber,
    successMessage: "Phone number copied to clipboard.",
  });

  /* ------------------------------------------------------------------------
     Contact Form -> Opens Pre-filled Email Client
     ------------------------------------------------------------------------ */
  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = contactForm.name.value.trim();
      const senderEmail = contactForm.email.value.trim();
      const subject = contactForm.subject.value.trim();
      const message = contactForm.message.value.trim();

      formStatus.classList.remove("is-error", "is-success");

      if (!name || !senderEmail || !subject || !message) {
        formStatus.textContent = "Please complete all fields before sending.";
        formStatus.classList.add("is-error");
        return;
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(senderEmail)) {
        formStatus.textContent = "Please enter a valid email address.";
        formStatus.classList.add("is-error");
        return;
      }

      const recipient = getRecipientEmail();
      const composedBody = `From: ${name} (${senderEmail})\n\n${message}`;
      const mailtoUrl = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(composedBody)}`;

      formStatus.textContent = "Opening your default email client...";
      formStatus.classList.add("is-success");

      window.location.href = mailtoUrl;
    });
  }
})();
