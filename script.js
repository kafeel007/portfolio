/* =========================================================
   KAFEEL A. — INTERACTIONS
   No dependencies. Everything degrades gracefully.
   ========================================================= */
(() => {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const site = window.SITE || {};
  const skills = Array.isArray(window.SKILLS) ? window.SKILLS : [];
  const projects = Array.isArray(window.PROJECTS) ? window.PROJECTS : [];
  const email = site.email || "mohammedkafeel178@gmail.com";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const escapeHTML = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (character) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };
      return entities[character];
    });

  const safeUrl = (value) => {
    const url = String(value ?? "").trim();
    if (!url) return "";
    if (/^(javascript|data|vbscript):/i.test(url)) return "";
    return url;
  };

  const pad = (number) => String(number).padStart(2, "0");

  /* =======================================================
     NAVIGATION — scrolled state + active section
     ======================================================= */
  const nav = $("#nav");
  const navLinks = $$(".nav__link");
  const linkMap = new Map(
    navLinks.map((link) => [link.getAttribute("href").replace("#", ""), link])
  );

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      const isActive = link === linkMap.get(id);
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const updateNav = () => {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  window.addEventListener("scroll", updateNav, { passive: true });
  updateNav();

  const sections = $$("main section[id]");
  if ("IntersectionObserver" in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveLink(entry.target.id);
        });
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
    );
    sections.forEach((section) => sectionObserver.observe(section));
  }

  window.addEventListener(
    "scroll",
    () => {
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4
      ) {
        setActiveLink("contact");
      }
    },
    { passive: true }
  );

  /* =======================================================
     MOBILE MENU
     ======================================================= */
  const menuBtn = $("#menuBtn");
  const menu = $("#menuOverlay");
  let menuOpen = false;

  const setMenu = (open, restoreFocus = true) => {
    if (!menuBtn || !menu) return;
    menuOpen = open;

    menuBtn.classList.toggle("is-open", open);
    menu.classList.toggle("is-open", open);
    nav?.classList.toggle("is-menu-open", open);
    document.body.classList.toggle("menu-open", open);

    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.setAttribute("aria-hidden", String(!open));

    if (open) {
      window.setTimeout(() => {
        $(".menu__link", menu)?.focus({ preventScroll: true });
      }, 220);
    } else if (restoreFocus) {
      menuBtn.focus({ preventScroll: true });
    }
  };

  menuBtn?.addEventListener("click", () => setMenu(!menuOpen));

  $$(".menu__link, .menu__foot a", menu || document).forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  $(".nav__logo")?.addEventListener("click", () => {
    if (menuOpen) setMenu(false, false);
  });

  document.addEventListener("keydown", (event) => {
    if (!menuOpen) return;

    if (event.key === "Escape") {
      setMenu(false);
      return;
    }

    if (event.key !== "Tab") return;

    const focusable = [menuBtn, ...$$("a[href], button", menu)].filter(Boolean);
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900 && menuOpen) setMenu(false, false);
  });

  /* =======================================================
     SKILLS — orbital renderer + detail panel
     ======================================================= */
  const orbitNodes = $("#orbitNodes");
  const skillsGrid = $("#skillsGrid");
  const detail = {
    wrap: $("#skillDetail"),
    index: $("#skillIndex"),
    category: $("#skillCategory"),
    name: $("#skillName"),
    desc: $("#skillDesc"),
    hint: $("#skillHint"),
  };

  const renderSkills = () => {
    if (!skills.length) return;

    skills.forEach((skill, index) => {
      const angle = -90 + (360 / skills.length) * index;

      if (orbitNodes) {
        const node = document.createElement("button");
        node.type = "button";
        node.className = "orbit-node";
        node.dataset.skill = skill.id;
        node.style.setProperty("--angle", `${angle}deg`);
        node.style.setProperty("--angle-neg", `${-angle}deg`);
        node.setAttribute("aria-label", `${skill.name}, ${skill.category}`);
        node.setAttribute("aria-pressed", "false");
        node.innerHTML = `
          <span class="orbit-node__inner">
            <span class="orbit-node__icon">
              <img src="${escapeHTML(skill.icon)}" alt="" width="28" height="28" loading="lazy" />
            </span>
            <span class="orbit-node__name">${escapeHTML(skill.name)}</span>
          </span>
        `;
        node.addEventListener("click", () => selectSkill(skill.id));
        orbitNodes.append(node);
      }

      if (skillsGrid) {
        const card = document.createElement("article");
        card.className = "skill-card";
        card.innerHTML = `
          <div class="skill-card__top">
            <img class="skill-card__icon" src="${escapeHTML(skill.icon)}" alt="" width="34" height="34" loading="lazy" />
            <span class="skill-card__index">${pad(index + 1)}</span>
          </div>
          <h3 class="skill-card__name">${escapeHTML(skill.name)}</h3>
          <p class="skill-card__category">${escapeHTML(skill.category)}</p>
          <p class="skill-card__desc">${escapeHTML(skill.description)}</p>
        `;
        skillsGrid.append(card);
      }
    });
  };

  const selectSkill = (id) => {
    const skill = skills.find((item) => item.id === id);
    if (!skill || !detail.wrap) return;

    const index = skills.indexOf(skill);

    detail.index.textContent = `${pad(index + 1)} / ${pad(skills.length)} — ${skill.category}`;
    detail.category.textContent = skill.category;
    detail.name.textContent = skill.name;
    detail.desc.textContent = skill.description;
    detail.hint.innerHTML = `<span>Selected — ${escapeHTML(skill.name)}</span>
      <svg class="icon" aria-hidden="true"><use href="#i-arrow-up" /></svg>`;
    detail.wrap.classList.add("is-selected");

    $$(".orbit-node", orbitNodes || document).forEach((node) => {
      const isActive = node.dataset.skill === id;
      node.classList.toggle("is-active", isActive);
      node.setAttribute("aria-pressed", String(isActive));
    });
  };

  renderSkills();

  /* =======================================================
     PROJECTS — data-driven grid, filters, empty state
     ======================================================= */
  const projectGrid = $("#projectGrid");
  const projectEmpty = $("#projectEmpty");
  const projectFilters = $("#projectFilters");
  let activeFilter = "All";

  const projectInitials = (title) =>
    String(title)
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join("");

  const projectCard = (project, index) => {
    const title = project.title || "Untitled project";
    const description = project.description || "";
    const tech = Array.isArray(project.tech) ? project.tech : [];
    const github = safeUrl(project.github);
    const demo = safeUrl(project.demo);
    const image = safeUrl(project.image);
    const status = project.status || "";
    const year = project.year || "";

    const article = document.createElement("article");
    article.className = "project-card";
    article.style.animationDelay = `${index * 70}ms`;

    const media = image
      ? `<img src="${escapeHTML(image)}" alt="${escapeHTML(title)} project screenshot" width="800" height="500" loading="lazy" data-fallback="${escapeHTML(projectInitials(title))}" />`
      : `<div class="project-card__fallback" aria-hidden="true">${escapeHTML(projectInitials(title))}</div>`;

    const links = [
      github
        ? `<a href="${escapeHTML(github)}" target="_blank" rel="noopener noreferrer"><svg class="icon" aria-hidden="true"><use href="#i-github" /></svg>Repository</a>`
        : "",
      demo
        ? `<a href="${escapeHTML(demo)}" target="_blank" rel="noopener noreferrer"><svg class="icon" aria-hidden="true"><use href="#i-arrow-up" /></svg>Live demo</a>`
        : "",
    ]
      .filter(Boolean)
      .join("");

    article.innerHTML = `
      <div class="project-card__media">
        ${media}
        <span class="project-card__index">${pad(index + 1)}</span>
      </div>
      <div class="project-card__meta">
        <span>${escapeHTML(year || "Selected work")}</span>
        <span>${escapeHTML(status)}</span>
      </div>
      <h3 class="project-card__title">${escapeHTML(title)}</h3>
      <p class="project-card__desc">${escapeHTML(description)}</p>
      ${
        tech.length
          ? `<div class="project-card__tags">${tech
              .map((item) => `<span class="project-card__tag">${escapeHTML(item)}</span>`)
              .join("")}</div>`
          : ""
      }
      ${links ? `<div class="project-card__links">${links}</div>` : ""}
    `;

    const imageElement = $("img", article);
    imageElement?.addEventListener("error", () => {
      const fallback = document.createElement("div");
      fallback.className = "project-card__fallback";
      fallback.setAttribute("aria-hidden", "true");
      fallback.textContent = imageElement.dataset.fallback || projectInitials(title);
      imageElement.replaceWith(fallback);
    });

    return article;
  };

  const renderProjects = () => {
    if (!projectGrid) return;

    const filtered =
      activeFilter === "All"
        ? projects
        : projects.filter(
            (project) =>
              Array.isArray(project.tech) && project.tech.includes(activeFilter)
          );

    projectGrid.innerHTML = "";
    filtered.forEach((project, index) => {
      projectGrid.append(projectCard(project, index));
    });

    if (projectEmpty) projectEmpty.hidden = projects.length > 0;
    projectGrid.hidden = projects.length === 0;
  };

  const renderFilters = () => {
    if (!projectFilters) return;

    const technologies = Array.from(
      new Set(
        projects.flatMap((project) =>
          Array.isArray(project.tech) ? project.tech : []
        )
      )
    );

    if (projects.length < 2 || technologies.length < 2) {
      projectFilters.hidden = true;
      return;
    }

    const options = ["All", ...technologies];
    projectFilters.hidden = false;
    projectFilters.innerHTML = "";

    options.forEach((option) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "filter-btn";
      button.dataset.filter = option;
      button.textContent = option;
      button.setAttribute("aria-pressed", String(option === activeFilter));
      button.classList.toggle("is-active", option === activeFilter);

      button.addEventListener("click", () => {
        activeFilter = option;
        $$(".filter-btn", projectFilters).forEach((item) => {
          const isActive = item === button;
          item.classList.toggle("is-active", isActive);
          item.setAttribute("aria-pressed", String(isActive));
        });
        renderProjects();
      });

      projectFilters.append(button);
    });
  };

  renderFilters();
  renderProjects();

  /* =======================================================
     PHOTO — show only once the real file exists
     ======================================================= */
  const photo = $("#profilePhoto");
  if (photo) {
    const placeholder = $("#photoPlaceholder");

    photo.addEventListener("load", () => {
      photo.classList.add("is-loaded");
      placeholder?.classList.add("is-hidden");
    });

    photo.addEventListener("error", () => {
      placeholder?.classList.remove("is-hidden");
      photo.removeAttribute("src");
      photo.setAttribute("aria-hidden", "true");
    });

    if (photo.dataset.src) photo.src = photo.dataset.src;
  }

  /* =======================================================
     REVEALS
     ======================================================= */
  const revealElements = $$(".reveal");

  if (!("IntersectionObserver" in window) || reduceMotion) {
    revealElements.forEach((element) => element.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );

    revealElements.forEach((element) => revealObserver.observe(element));
  }

  /* =======================================================
     LOCAL TIME — Trichy, India
     ======================================================= */
  const timeElement = $("#localTime");
  const footerTime = $("#footerTime");
  const timeFormatter =
    typeof Intl !== "undefined"
      ? new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
        })
      : null;

  const updateTime = () => {
    if (!timeFormatter) return;
    const time = timeFormatter.format(new Date());
    if (timeElement) timeElement.textContent = `Trichy, IN — ${time} IST`;
    if (footerTime) footerTime.textContent = `${time} IST`;
  };

  updateTime();
  window.setInterval(updateTime, 30000);

  /* =======================================================
     FOOTER YEAR
     ======================================================= */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* =======================================================
     COPY EMAIL
     ======================================================= */
  const copyEmail = $("#copyEmail");

  const copyToClipboard = async (text) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      /* fall through to the legacy method */
    }

    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.append(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      textarea.remove();
      return copied;
    } catch {
      return false;
    }
  };

  copyEmail?.addEventListener("click", async () => {
    const value = copyEmail.dataset.email || email;
    const copied = await copyToClipboard(value);
    const label = $(".copy-btn__text", copyEmail);

    copyEmail.classList.toggle("is-copied", copied);
    if (label) label.textContent = copied ? "Copied" : "Select";
    copyEmail.setAttribute(
      "aria-label",
      copied ? "Email address copied" : "Copy email address"
    );

    window.setTimeout(() => {
      copyEmail.classList.remove("is-copied");
      if (label) label.textContent = "Copy";
      copyEmail.setAttribute("aria-label", "Copy email address");
    }, 2200);
  });

  /* =======================================================
     CONTACT FORM — validation + real submission
     ======================================================= */
  const form = $("#contactForm");
  const formStatus = $("#formStatus");
  const submitBtn = $("#submitBtn");

  if (form) {
    const rules = {
      name: {
        validate: (value) =>
          value.trim().length >= 2 && value.trim().length <= 80
            ? ""
            : "Please enter your name (2–80 characters).",
      },
      email: {
        validate: (value) =>
          /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
            ? ""
            : "Please enter a valid email address.",
      },
      subject: {
        validate: (value) =>
          value.trim().length >= 3 && value.trim().length <= 120
            ? ""
            : "Please add a subject (3–120 characters).",
      },
      message: {
        validate: (value) =>
          value.trim().length >= 10 && value.trim().length <= 3000
            ? ""
            : "Please write a message (10–3000 characters).",
      },
    };

    const fields = Object.keys(rules).map((name) => {
      const input = form.elements[name];
      const field = input?.closest(".field");
      const error = field ? $(".field__error", field) : null;
      return { name, input, field, error };
    });

    const setError = (entry, message) => {
      if (!entry.field || !entry.error) return;
      entry.field.classList.toggle("is-invalid", Boolean(message));
      entry.error.textContent = message;
      entry.input.setAttribute("aria-invalid", String(Boolean(message)));
    };

    const validateField = (entry) => {
      const message = rules[entry.name].validate(entry.input.value);
      setError(entry, message);
      return !message;
    };

    const validateAll = () => {
      let firstInvalid = null;

      fields.forEach((entry) => {
        const valid = validateField(entry);
        if (!valid && !firstInvalid) firstInvalid = entry.input;
      });

      firstInvalid?.focus({ preventScroll: false });
      return !firstInvalid;
    };

    fields.forEach((entry) => {
      entry.input?.addEventListener("input", () => {
        if (entry.field?.classList.contains("is-invalid")) validateField(entry);
      });

      entry.input?.addEventListener("blur", () => {
        if (entry.input.value.trim()) validateField(entry);
      });
    });

    const buildMailto = (values) => {
      const subject = encodeURIComponent(
        `Portfolio enquiry — ${values.subject || "Hello Kafeel"}`
      );
      const body = encodeURIComponent(
        `${values.message}\n\n— ${values.name}\n${values.email}`
      );
      return `mailto:${email}?subject=${subject}&body=${body}`;
    };

    const showFallback = (values, prefix) => {
      if (!formStatus) return;
      formStatus.className = "form-status is-error";
      formStatus.textContent = prefix;

      const link = document.createElement("a");
      link.href = buildMailto(values);
      link.textContent = "Email me directly instead";
      formStatus.append(" ", link, ".");
    };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (formStatus) {
        formStatus.textContent = "";
        formStatus.className = "form-status";
      }

      if (!validateAll()) {
        if (formStatus) {
          formStatus.className = "form-status is-error";
          formStatus.textContent = "Please check the highlighted fields and try again.";
        }
        return;
      }

      const values = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        subject: form.elements.subject.value.trim(),
        message: form.elements.message.value.trim(),
        company: form.elements.company?.value || "",
      };

      const originalLabel = submitBtn ? $(".btn__label", submitBtn)?.textContent : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        const label = $(".btn__label", submitBtn);
        if (label) label.textContent = "Sending…";
      }

      if (formStatus) {
        formStatus.className = "form-status";
        formStatus.textContent = "Sending your message…";
      }

      try {
        const response = await fetch(form.action, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(values),
        });

        let payload = null;
        try {
          payload = await response.json();
        } catch {
          payload = null;
        }

        if (!response.ok) {
          throw new Error(
            payload?.error || `The message could not be sent (${response.status}).`
          );
        }

        if (formStatus) {
          formStatus.className = "form-status is-success";
          formStatus.textContent =
            "Message sent. Thank you — I'll get back to you soon.";
        }

        form.reset();
        fields.forEach((entry) => setError(entry, ""));
      } catch (error) {
        console.error("Contact form error:", error);
        showFallback(
          values,
          "That didn't go through — the form service may not be configured yet."
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          const label = $(".btn__label", submitBtn);
          if (label && originalLabel) label.textContent = originalLabel;
        }
      }
    });
  }
})();
