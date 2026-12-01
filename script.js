/* ===== Elements ===== */
const navbar = document.getElementById("navbar");
const navLinks = document.getElementById("navLinks");
const menuBtn = document.getElementById("menuBtn");
const themeToggle = document.getElementById("themeToggle");
const cursorGlow = document.querySelector(".cursor-glow");

/* ===== Theme ===== */
const savedTheme = localStorage.getItem("theme");
if (savedTheme) document.documentElement.setAttribute("data-theme", savedTheme);

themeToggle.addEventListener("click", () => {
  const isLight = document.documentElement.getAttribute("data-theme") === "light";
  const next = isLight ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
});

/* ===== Mobile menu ===== */
menuBtn.addEventListener("click", () => {
  menuBtn.classList.toggle("open");
  navLinks.classList.toggle("open");
});

document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    menuBtn.classList.remove("open");
    navLinks.classList.remove("open");
  });
});

/* ===== Navbar scroll state ===== */
const onScroll = () => navbar.classList.toggle("scrolled", window.scrollY > 20);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ===== Active link on scroll ===== */
const sections = document.querySelectorAll("section[id]");
const linkMap = new Map();
document.querySelectorAll(".nav-link").forEach((l) => {
  const id = l.getAttribute("href").slice(1);
  linkMap.set(id, l);
});

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        linkMap.forEach((l) => l.classList.remove("active"));
        linkMap.get(entry.target.id)?.classList.add("active");
      }
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
sections.forEach((s) => sectionObserver.observe(s));

/* ===== Cursor glow ===== */
if (cursorGlow && window.matchMedia("(pointer: fine)").matches) {
  let raf = null;
  document.addEventListener("mousemove", (e) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      cursorGlow.style.left = e.clientX + "px";
      cursorGlow.style.top = e.clientY + "px";
      raf = null;
    });
  });
}

/* ===== Typing effect ===== */
const typingEl = document.getElementById("typing");
const phrases = ["Frontend Developer", "Web Designer", "JavaScript Enthusiast", "Problem Solver"];
let phraseIndex = 0;
let charIndex = 0;
let deleting = false;

function type() {
  const current = phrases[phraseIndex];
  typingEl.textContent = current.slice(0, charIndex);

  if (!deleting && charIndex < current.length) {
    charIndex++;
    setTimeout(type, 75);
  } else if (!deleting) {
    deleting = true;
    setTimeout(type, 1600);
  } else if (charIndex > 0) {
    charIndex--;
    setTimeout(type, 35);
  } else {
    deleting = false;
    phraseIndex = (phraseIndex + 1) % phrases.length;
    setTimeout(type, 350);
  }
}
type();

/* ===== Counters ===== */
const counters = document.querySelectorAll("[data-count]");
const counterObserver = new IntersectionObserver(
  (entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = +el.dataset.count;
      const duration = 1400;
      const start = performance.now();

      const step = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + (p === 1 ? "+" : "");
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      obs.unobserve(el);
    });
  },
  { threshold: 0.5 }
);
counters.forEach((c) => counterObserver.observe(c));

/* ===== Reveal on scroll + skill bars ===== */
const revealObserver = new IntersectionObserver(
  (entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      obs.unobserve(entry.target);
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

const barObserver = new IntersectionObserver(
  (entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const bar = entry.target.querySelector("span");
      bar.style.width = bar.dataset.width;
      obs.unobserve(entry.target);
    });
  },
  { threshold: 0.4 }
);
document.querySelectorAll(".bar").forEach((b) => barObserver.observe(b));

/* ===== Contact form validation ===== */
const form = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

const rules = {
  name: (v) => (v.trim().length >= 2 ? "" : "Please enter your name."),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Please enter a valid email."),
  message: (v) => (v.trim().length >= 10 ? "" : "Message should be at least 10 characters."),
};

form.addEventListener("submit", (e) => {
  e.preventDefault();
  let valid = true;

  Object.keys(rules).forEach((key) => {
    const input = form.elements[key];
    const field = input.closest(".field");
    const error = field.querySelector(".error");
    const msg = rules[key](input.value);
    error.textContent = msg;
    field.classList.toggle("invalid", !!msg);
    if (msg) valid = false;
  });

  if (!valid) {
    formStatus.textContent = "";
    return;
  }

  // No backend here — simulate a successful send.
  formStatus.textContent = "Thanks! Your message has been sent.";
  form.reset();
  setTimeout(() => (formStatus.textContent = ""), 5000);
});

/* Live-clear errors while typing */
form.querySelectorAll("input, textarea").forEach((input) => {
  input.addEventListener("input", () => {
    const field = input.closest(".field");
    if (field.classList.contains("invalid")) {
      field.classList.remove("invalid");
      field.querySelector(".error").textContent = "";
    }
  });
});

/* ===== Footer year ===== */
document.getElementById("year").textContent = new Date().getFullYear();
