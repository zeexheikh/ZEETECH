// Flag JavaScript availability for progressive enhancement (mobile menu)
document.documentElement.classList.add("js");

// Mobile Navigation Toggle
const menuToggle = document.querySelector(".menu-toggle");
const menuLabel = document.querySelector(".menu-toggle-label");
const primaryNav = document.querySelector("#primary-nav");

function setMenuOpen(isOpen) {
  primaryNav.classList.toggle("open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuLabel.textContent = isOpen ? "Close" : "Menu";
}

menuToggle.addEventListener("click", () => {
  const isOpen = primaryNav.classList.contains("open");
  setMenuOpen(!isOpen);
});

primaryNav.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    setMenuOpen(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && primaryNav.classList.contains("open")) {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

// Active Navigation Link Tracking on Scroll
const navLinks = Array.from(primaryNav.querySelectorAll('a[href^="#"]'));
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window && sections.length > 0) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach((link) => {
          const isMatch = link.getAttribute("href") === id;
          link.classList.toggle("active", isMatch);
          if (isMatch) {
            link.setAttribute("aria-current", "page");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    },
    {
      rootMargin: "-35% 0px -55% 0px"
    }
  );

  sections.forEach((section) => observer.observe(section));
}

// Dynamic Copyright Year
const yearEl = document.querySelector("#year");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

// Project Preview Dialog
const projectDialog = document.querySelector("#project-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogTag = document.querySelector("#dialog-tag");
const dialogPreview = document.querySelector("#dialog-preview");
const dialogDescription = document.querySelector("#dialog-description");
const dialogClose = document.querySelector("#dialog-close");
let lastTrigger = null;

document.querySelectorAll(".project-preview-btn").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".project-card");
    if (!card || !projectDialog) return;

    lastTrigger = button;
    dialogTag.textContent = card.querySelector(".badge")?.textContent || "";
    dialogTitle.textContent = card.querySelector("h3")?.textContent || "";
    dialogDescription.textContent = card.querySelector(".project-body p")?.textContent || "";

    const thumbSvg = card.querySelector(".project-thumb svg");
    dialogPreview.innerHTML = "";
    if (thumbSvg) {
      dialogPreview.appendChild(thumbSvg.cloneNode(true));
    }

    if (typeof projectDialog.showModal === "function") {
      projectDialog.showModal();
    }
  });
});

if (dialogClose && projectDialog) {
  dialogClose.addEventListener("click", () => projectDialog.close());

  projectDialog.addEventListener("click", (event) => {
    if (event.target === projectDialog) {
      projectDialog.close();
    }
  });

  projectDialog.addEventListener("close", () => {
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  });
}

// Copy Email / Phone Buttons
const copyStatus = document.querySelector("#copy-status");
document.querySelectorAll(".copy-btn").forEach((button) => {
  button.addEventListener("click", async () => {
    const value = button.getAttribute("data-copy");
    if (!value) return;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const tempInput = document.createElement("input");
        tempInput.value = value;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        tempInput.remove();
      }
      copyStatus.textContent = `Copied "${value}" to clipboard.`;
    } catch {
      copyStatus.textContent = `Please copy manually: ${value}`;
    }
  });
});

// Contact Form Validation & Honest Email Draft Preparation
const form = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const messageField = document.querySelector("#message");
const messageCount = document.querySelector("#message-count");

const validationRules = {
  name: (value) => (value.length >= 2 ? "" : "Please enter your full name (at least 2 characters)."),
  email: (value) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) ? "" : "Please enter a valid email address."),
  subject: (value) => (value.length >= 3 ? "" : "Please enter a subject (at least 3 characters)."),
  message: (value) => (value.length >= 10 ? "" : "Please enter a message of at least 10 characters.")
};

function validateField(field) {
  const rule = validationRules[field.name];
  if (!rule) return true;

  const errorMessage = rule(field.value.trim());
  const errorEl = document.querySelector(`#${field.name}-error`);
  if (errorEl) {
    errorEl.textContent = errorMessage;
  }
  field.setAttribute("aria-invalid", String(Boolean(errorMessage)));
  return !errorMessage;
}

if (messageField && messageCount) {
  messageField.addEventListener("input", () => {
    messageCount.textContent = `${messageField.value.length} / 1500`;
  });
}

if (form) {
  form.addEventListener("input", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) return;
    formStatus.textContent = "";
    formStatus.className = "form-status";
    if (target.getAttribute("aria-invalid") === "true") {
      validateField(target);
    }
  });

  form.addEventListener("blur", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) return;
    if (target.value.trim().length > 0) {
      validateField(target);
    }
  }, true);

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const fields = Object.keys(validationRules)
      .map((name) => form.elements.namedItem(name))
      .filter(Boolean);

    const invalidFields = fields.filter((field) => !validateField(field));

    if (invalidFields.length > 0) {
      formStatus.className = "form-status fail";
      formStatus.textContent = "Please fix the highlighted fields before continuing.";
      invalidFields[0].focus();
      return;
    }

    const [name, email, subject, message] = fields.map((field) => field.value.trim());
    const body = `${message}\n\n---\nFrom: ${name}\nReply Email: ${email}`;

    formStatus.className = "form-status success";
    formStatus.textContent =
      "All fields are valid. Opening a draft in your email app now—please press Send there. If no email app opens, send your message directly to digitalsameerzia@gmail.com.";

    window.location.href = `mailto:digitalsameerzia@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}
