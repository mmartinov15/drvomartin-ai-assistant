(() => {
  "use strict";

  const config = window.drvomartinChatConfig;

  if (!config?.endpoint) return;

  const MAX_QUESTION_LENGTH = 1000;

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function initChat() {
    const root = createElement("div", "dm-chat");

    const toggle = createElement("button", "dm-chat-toggle", "Chat");
    toggle.type = "button";
    toggle.setAttribute("aria-label", "Otvori AI chat");
    toggle.setAttribute("aria-expanded", "false");

    const panel = createElement("section", "dm-chat-panel");
    panel.id = "dm-chat-panel";
    panel.hidden = true;
    panel.setAttribute("aria-label", "drvomARTin AI asistent");

    toggle.setAttribute("aria-controls", panel.id);

    const header = createElement("div", "dm-chat-header");

    const title = createElement(
      "strong",
      "dm-chat-title",
      "drvomARTin asistent",
    );

    const close = createElement("button", "dm-chat-close", "×");
    close.type = "button";
    close.setAttribute("aria-label", "Zatvori chat");

    header.append(title, close);

    const messages = createElement("div", "dm-chat-messages");
    messages.setAttribute("role", "log");
    messages.setAttribute("aria-live", "polite");
    messages.setAttribute("aria-relevant", "additions");

    const form = createElement("form", "dm-chat-form");

    const input = createElement("textarea", "dm-chat-input");
    input.placeholder = "Napišite pitanje...";
    input.rows = 1;
    input.maxLength = MAX_QUESTION_LENGTH;
    input.required = true;
    input.setAttribute("aria-label", "Vaše pitanje");

    const send = createElement("button", "dm-chat-send", "Pošalji");
    send.type = "submit";

    form.append(input, send);
    panel.append(header, messages, form);
    root.append(panel, toggle);
    document.body.append(root);

    let isSending = false;

    function setOpen(open) {
      panel.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute(
        "aria-label",
        open ? "Zatvori AI chat" : "Otvori AI chat",
      );

      if (open) {
        input.focus();
      } else {
        toggle.focus();
      }
    }

    function addMessage(text, role) {
      const message = createElement(
        "div",
        `dm-chat-message dm-chat-message--${role}`,
      );

      // AI text is never interpreted as HTML.
      // Convert only validated product URLs into links.
      const urlPattern = /https:\/\/[^\s<>"']+/g;
      let lastIndex = 0;

      for (const match of text.matchAll(urlPattern)) {
        const rawUrl = match[0];
        const index = match.index;

        message.append(document.createTextNode(text.slice(lastIndex, index)));

        const cleanUrl = rawUrl.replace(/[.,!?;:)\]]+$/, "");
        const trailing = rawUrl.slice(cleanUrl.length);

        try {
          const url = new URL(cleanUrl);

          if (
            url.hostname === "drvomartin.com" ||
            url.hostname === "www.drvomartin.com"
          ) {
            const link = createElement(
              "a",
              "dm-chat-link",
              "Pogledajte proizvod",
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

        message.append(document.createTextNode(trailing));
        lastIndex = index + rawUrl.length;
      }

      message.append(document.createTextNode(text.slice(lastIndex)));

      messages.append(message);
      messages.scrollTop = messages.scrollHeight;

      return message;
    }

    function setSending(sending) {
      isSending = sending;
      send.disabled = sending;
      input.disabled = sending;
      send.textContent = sending ? "Šaljem..." : "Pošalji";
    }

    toggle.addEventListener("click", () => {
      setOpen(panel.hidden);
    });

    close.addEventListener("click", () => {
      setOpen(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !panel.hidden) {
        setOpen(false);
      }
    });

    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        form.requestSubmit();
      }
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (isSending) return;

      const question = input.value.trim();

      if (!question || question.length > MAX_QUESTION_LENGTH) {
        return;
      }

      addMessage(question, "user");
      input.value = "";
      setSending(true);

      const loading = addMessage("Asistent priprema odgovor...", "assistant");

      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 35000);

        let response;

        try {
          response = await fetch(config.endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ question }),
            signal: controller.signal,
            credentials: "same-origin",
          });
        } finally {
          clearTimeout(timeout);
        }

        const data = await response.json();

        if (
          !response.ok ||
          data.success !== true ||
          typeof data.reply !== "string"
        ) {
          throw new Error("Chat request failed");
        }

        loading.remove();
        addMessage(data.reply, "assistant");
      } catch {
        loading.remove();

        addMessage(
          "Trenutno ne mogu da odgovorim. Pokušajte ponovo za trenutak.",
          "assistant",
        );
      } finally {
        setSending(false);
        input.focus();
      }
    });

    addMessage(
      "Zdravo! Mogu da vam pomognem da pronađete odgovarajući prsten ili burme. Šta vas zanima?",
      "assistant",
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initChat);
  } else {
    initChat();
  }
})();
