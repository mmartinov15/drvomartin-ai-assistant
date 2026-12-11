(() => {
  "use strict";

  const config = window.drvomartinChatConfig;
  if (!config?.endpoint) return;

  const LOGO_URL =
    "https://drvomartin.com/wp-content/uploads/2026/09/logo-novi.png";

  const MAX_QUESTION_LENGTH = 1000;

  const categories = [
    {
      title: "Vereničko prstenje",
      description: "Za vaše posebno DA",
      question: "Tražim verenički prsten.",
      icon: "gem",
    },
    {
      title: "Burme",
      description: "Simbol zajedničkog života",
      question: "Želim da pogledam burme.",
      icon: "heart",
    },
    {
      title: "Memory kolekcija",
      description: "Sačuvajte dragocenu uspomenu",
      question: "Zanima me Memory kolekcija.",
      icon: "memory",
    },
    {
      title: "Prsten za poklon",
      description: "Pronađite nešto posebno",
      question: "Tražim prsten za poklon.",
      icon: "gift",
    },
  ];

  const icons = {
    chat: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l2-4a8.5 8.5 0 1 1 15-4.5Z"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    arrow: '<path d="M12 19V5m-6 6 6-6 6 6"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    gem: '<path d="m3 8 4-5h10l4 5-9 13L3 8Zm0 0h18M7 3l5 18 5-18"/>',
    heart:
      '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8Z"/>',
    memory: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8H7a2.5 2.5 0 1 1 2.5-2.5L12 8Zm0 0h5a2.5 2.5 0 1 0-2.5-2.5L12 8Z"/>',
  };

  function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;

    return element;
  }

  function createIcon(name) {
    const wrapper = createElement("span", "dm-chat-icon");

    wrapper.setAttribute("aria-hidden", "true");

    // Only predefined SVG icons are used here.
    wrapper.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg"
           width="24"
           height="24"
           viewBox="0 0 24 24"
           fill="none"
           stroke="currentColor"
           stroke-width="1.5"
           stroke-linecap="round"
           stroke-linejoin="round">
        ${icons[name] || ""}
      </svg>
    `;

    return wrapper;
  }

  function initChat() {
    if (document.querySelector(".dm-chat")) return;

    const root = createElement("div", "dm-chat");

    const toggle = createElement("button", "dm-chat-toggle");
    toggle.type = "button";
    toggle.setAttribute("aria-label", "Otvori asistenta");
    toggle.setAttribute("aria-expanded", "false");

    toggle.append(
      createIcon("chat"),
      createElement("span", "dm-chat-toggle-label", "Pomoć pri izboru"),
    );

    const panel = createElement("section", "dm-chat-panel");
    panel.id = "dm-chat-panel";
    panel.hidden = true;
    panel.setAttribute("aria-label", "drvomARTin asistent");

    toggle.setAttribute("aria-controls", panel.id);

    // Header and original brand logo.

    const header = createElement("div", "dm-chat-header");
    const branding = createElement("div", "dm-chat-branding");

    const logo = createElement("img", "dm-chat-logo");
    logo.src = config.logoUrl;
    logo.alt = "drvomARTin";

    logo.addEventListener("error", () => {
      logo.replaceWith(
        createElement("strong", "dm-chat-brand-name", "drvomARTin"),
      );
    });

    const subtitle = createElement(
      "span",
      "dm-chat-subtitle",
      "PERSONAL SHOPPING ASSISTANT",
    );

    branding.append(logo, subtitle);

    const close = createElement("button", "dm-chat-close");
    close.type = "button";
    close.setAttribute("aria-label", "Zatvori chat");
    close.append(createIcon("close"));

    header.append(branding, close);

    // Welcome screen.

    const content = createElement("div", "dm-chat-content");
    const welcome = createElement("div", "dm-chat-welcome");

    welcome.append(
      createElement(
        "h2",
        "dm-chat-heading",
        "Pronađite prsten koji priča vašu priču.",
      ),
      createElement(
        "p",
        "dm-chat-intro",
        "Tu sam da vam pomognem pri izboru materijala, modela i personalizacije.",
      ),
    );

    const options = createElement("div", "dm-chat-options");

    categories.forEach((category) => {
      const button = createElement("button", "dm-chat-option");
      button.type = "button";

      const icon = createIcon(category.icon);
      const text = createElement("span", "dm-chat-option-text");

      text.append(
        createElement("strong", "dm-chat-option-title", category.title),
        createElement(
          "span",
          "dm-chat-option-description",
          category.description,
        ),
      );

      button.append(icon, text, createIcon("chevron"));

      button.addEventListener("click", () => {
        sendQuestion(category.question);
      });

      options.append(button);
    });

    welcome.append(options);

    // Conversation.

    const messages = createElement("div", "dm-chat-messages");
    messages.hidden = true;
    messages.setAttribute("role", "log");
    messages.setAttribute("aria-live", "polite");

    content.append(welcome, messages);

    // Input area.

    const footer = createElement("div", "dm-chat-footer");
    const form = createElement("form", "dm-chat-form");

    const input = createElement("textarea", "dm-chat-input");
    input.placeholder = "Napišite svoje pitanje...";
    input.rows = 1;
    input.maxLength = MAX_QUESTION_LENGTH;
    input.setAttribute("aria-label", "Vaše pitanje");

    const send = createElement("button", "dm-chat-send");
    send.type = "submit";
    send.setAttribute("aria-label", "Pošalji pitanje");
    send.append(createIcon("arrow"));

    form.append(input, send);

    const signature = createElement(
      "div",
      "dm-chat-signature",
      "Ručno izrađeno. Lično odabrano.",
    );

    // AI disclosure and privacy notice.
    const notice = createElement(
      "div",
      "dm-chat-signature",
      "AI asistent, može da pogreši. Ne unosite lične podatke.",
    );

    footer.append(form, notice, signature);

    panel.append(header, content, footer);
    root.append(panel, toggle);
    document.body.append(root);

    let isSending = false;

    function setOpen(open) {
      panel.hidden = !open;

      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute(
        "aria-label",
        open ? "Zatvori asistenta" : "Otvori asistenta",
      );

      if (open) {
        close.focus();
      } else {
        toggle.focus();
      }
    }

    function scrollToBottom() {
      content.scrollTop = content.scrollHeight;
    }

    function addMessage(text, role) {
      const message = createElement(
        "div",
        `dm-chat-message dm-chat-message--${role}`,
      );

      if (role !== "assistant") {
        message.textContent = text;
      } else {
        const urlPattern = /https:\/\/[^\s<>"']+/g;
        let lastIndex = 0;

        for (const match of text.matchAll(urlPattern)) {
          const rawUrl = match[0];
          const index = match.index;

          message.append(document.createTextNode(text.slice(lastIndex, index)));

          const cleanUrl = rawUrl.replace(/[.,!?;:)\]]+$/, "");

          try {
            const url = new URL(cleanUrl);

            if (
              url.hostname === "drvomartin.com" ||
              url.hostname === "www.drvomartin.com"
            ) {
              const link = createElement(
                "a",
                "dm-chat-link",
                linkLabel(url.pathname),
              );

              link.href = url.href;
              link.target = "_blank";
              link.rel = "noopener noreferrer";

              message.append(link);
            } else {
              message.append(document.createTextNode(cleanUrl));
            }
          } catch {
            message.append(document.createTextNode(cleanUrl));
          }

          message.append(
            document.createTextNode(rawUrl.slice(cleanUrl.length)),
          );

          lastIndex = index + rawUrl.length;
        }

        message.append(document.createTextNode(text.slice(lastIndex)));
      }

      messages.append(message);
      scrollToBottom();

      return message;
    }

    function setSending(sending) {
      isSending = sending;
      send.disabled = sending;
      input.disabled = sending;
      send.classList.toggle("dm-chat-send--loading", sending);
    }

    async function sendQuestion(value) {
      if (isSending) return;

      const question = value.trim();

      if (!question || question.length > MAX_QUESTION_LENGTH) {
        return;
      }

      welcome.hidden = true;
      messages.hidden = false;

      addMessage(question, "user");

      input.value = "";
      setSending(true);

      const loading = addMessage("Pripremam odgovor...", "assistant");

      loading.classList.add("dm-chat-loading");

      const controller = new AbortController();

      const timeout = setTimeout(() => controller.abort(), 35000);

      try {
        const response = await fetch(config.endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ question }),
          signal: controller.signal,
          credentials: "same-origin",
        });

        if (response.status === 429) {
          throw new Error("RATE_LIMIT");
        }

        const data = await response.json();

        if (
          !response.ok ||
          data.success !== true ||
          typeof data.reply !== "string"
        ) {
          throw new Error("REQUEST_FAILED");
        }

        loading.remove();
        addMessage(data.reply, "assistant");
      } catch (error) {
        loading.remove();

        addMessage(
          error.message === "RATE_LIMIT"
            ? "Asistent je trenutno zauzet. Pokušajte ponovo malo kasnije."
            : "Trenutno nisam u mogućnosti da odgovorim. Pokušajte ponovo.",
          "assistant",
        );
      } finally {
        clearTimeout(timeout);
        setSending(false);

        if (!panel.hidden) {
          input.focus();
        }

        scrollToBottom();
      }
    }

    toggle.addEventListener("click", () => {
      setOpen(panel.hidden);
    });

    close.addEventListener("click", () => {
      setOpen(false);
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      sendQuestion(input.value);
    });

    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        form.requestSubmit();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !panel.hidden) {
        setOpen(false);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initChat);
  } else {
    initChat();
  }
})();

// Button label based on where the link points.
function linkLabel(pathname) {
  if (pathname.includes("kontakt")) return "Kontaktirajte nas";
  if (pathname.includes("kategorija-proizvoda")) return "Pogledajte ponudu";
  return "Pogledajte proizvod";
}
