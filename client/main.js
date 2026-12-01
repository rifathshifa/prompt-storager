(function () {
  const THEME_STORAGE_KEY = "prompt-storager-theme";

  const saveBtn = document.getElementById("saveBtn");
  const titleInput = document.getElementById("titleInput");
  const promptInput = document.getElementById("promptInput");
  const searchInput = document.getElementById("searchInput");
  const resultList = document.getElementById("resultList");

  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const searchKbdHint = document.getElementById("searchKbdHint");
  const totalPromptCount = document.getElementById("totalPromptCount");
  const filteredCountSummary = document.getElementById("filteredCountSummary");
  const composerStats = document.getElementById("composerStats");
  const formFeedback = document.getElementById("formFeedback");
  const formFeedbackText = document.getElementById("formFeedbackText");
  const toastContainer = document.getElementById("toastContainer");
  const themeToggle = document.getElementById("themeToggle");
  const themeToggleLabel = document.getElementById("themeToggleLabel");
  const navSearchLink = document.getElementById("navSearchLink");
  const navComposeLink = document.getElementById("navComposeLink");
  const navLibraryLink = document.getElementById("navLibraryLink");

  function getPrompts() {
    try {
      const parsed = JSON.parse(localStorage.getItem("prompts"));
      return Array.isArray(parsed) ? parsed : [];
    } catch (_err) {
      return [];
    }
  }

  function savePrompts(prompts) {
    localStorage.setItem("prompts", JSON.stringify(prompts));
  }

  function countWords(text) {
    const trimmed = text.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }

  function updateComposerStats() {
    if (!composerStats || !promptInput) return;
    const text = promptInput.value;
    const chars = text.length;
    const words = countWords(text);
    composerStats.textContent = `${words} ${words === 1 ? "word" : "words"} · ${chars} ${chars === 1 ? "char" : "chars"}`;
  }

  function setInlineError(message) {
    if (!formFeedback || !formFeedbackText) return;
    if (!message) {
      formFeedback.classList.add("hidden");
      formFeedback.classList.remove("flex");
      formFeedbackText.textContent = "";
      return;
    }
    formFeedbackText.textContent = message;
    formFeedback.classList.remove("hidden");
    formFeedback.classList.add("flex");
  }

  function showToast(message, variant = "success") {
    if (!toastContainer) return;

    const toast = document.createElement("div");
    toast.setAttribute("role", "status");

    const variantStyles =
      variant === "warning"
        ? "bg-white dark:bg-[#1B162D] border-[#F59E0B]/40 dark:border-[#F59E0B]/40 text-[#92400E] dark:text-[#FCD34D]"
        : "bg-white dark:bg-[#1B162D] border-[#C4B5FD] dark:border-[#6D28D9] text-[#171326] dark:text-[#F4F2FA]";

    toast.className =
      `pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl border shadow-[0_16px_40px_-12px_rgba(23,19,38,0.22)] dark:shadow-[0_16px_40px_-12px_rgba(0,0,0,0.55)] text-sm font-medium animate-toast-in ${variantStyles}`;

    const iconWrap = document.createElement("span");
    iconWrap.setAttribute("aria-hidden", "true");
    iconWrap.className =
      variant === "warning"
        ? "shrink-0 text-[#D97706] dark:text-[#FBBF24]"
        : "shrink-0 text-[#6D28D9] dark:text-[#A78BFA]";

    iconWrap.innerHTML =
      variant === "warning"
        ? `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`
        : `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;

    const textNode = document.createElement("span");
    textNode.textContent = message;

    toast.appendChild(iconWrap);
    toast.appendChild(textNode);
    toastContainer.appendChild(toast);

    window.setTimeout(() => {
      toast.style.transition = "opacity 180ms ease, transform 180ms ease";
      toast.style.opacity = "0";
      toast.style.transform = "translateY(6px)";
      window.setTimeout(() => {
        toast.remove();
      }, 190);
    }, 2800);
  }

  async function copyPromptText(text, buttonEl) {
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch (_err) {
      copied = false;
    }

    if (!copied) {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      try {
        copied = document.execCommand("copy");
      } catch (_err) {
        copied = false;
      }
      textarea.remove();
    }

    if (copied) {
      const labelSpan = buttonEl.querySelector("[data-copy-label]");
      const iconSpan = buttonEl.querySelector("[data-copy-icon]");
      if (labelSpan) labelSpan.textContent = "Copied";
      if (iconSpan) {
        iconSpan.innerHTML = `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;
      }
      buttonEl.classList.add(
        "bg-[#EDE9FE]",
        "dark:bg-[#2E2252]",
        "text-[#5B21B6]",
        "dark:text-[#DDD6FE]"
      );
      showToast("Prompt copied to clipboard");

      window.setTimeout(() => {
        if (labelSpan) labelSpan.textContent = "Copy";
        if (iconSpan) {
          iconSpan.innerHTML = `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
        }
        buttonEl.classList.remove(
          "bg-[#EDE9FE]",
          "dark:bg-[#2E2252]",
          "text-[#5B21B6]",
          "dark:text-[#DDD6FE]"
        );
      }, 1700);
    }
  }

  function renderEmptyState(isFiltering, filterText) {
    const emptyWrap = document.createElement("div");
    emptyWrap.className =
      "rounded-2xl border border-dashed border-[#D8CFF0] dark:border-[#2E264A] bg-white/70 dark:bg-[#141122]/70 px-6 py-12 text-center animate-card-enter";

    const svgWrap = document.createElement("div");
    svgWrap.className =
      "mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F1ECFE] dark:bg-[#1E1736] text-[#6D28D9] dark:text-[#A78BFA]";
    svgWrap.setAttribute("aria-hidden", "true");
    svgWrap.innerHTML = isFiltering
      ? `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M8 11h6"/></svg>`
      : `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/><path d="M8 7h8"/><path d="M8 11h6"/></svg>`;

    const heading = document.createElement("h3");
    heading.className =
      "font-display text-base font-semibold text-[#171326] dark:text-[#F4F2FA]";
    heading.textContent = isFiltering
      ? "No matching prompts found"
      : "Your prompt vault is empty";

    const desc = document.createElement("p");
    desc.className =
      "mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-[#62597E] dark:text-[#9E95BA]";
    desc.textContent = isFiltering
      ? `No saved titles match "${filterText}". Try a different keyword or clear the search filter.`
      : "Save your first prompt using the composer to start building a clean, searchable prompt library.";

    const actionBtn = document.createElement("button");
    actionBtn.type = "button";
    actionBtn.className =
      "mt-5 inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium bg-[#F1ECFE] dark:bg-[#221A3C] text-[#5B21B6] dark:text-[#DDD6FE] hover:bg-[#E5DCFD] dark:hover:bg-[#2D2350] transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]";

    if (isFiltering) {
      actionBtn.textContent = "Clear search";
      actionBtn.addEventListener("click", () => {
        searchInput.value = "";
        displayPrompts("");
        searchInput.focus();
      });
    } else {
      actionBtn.textContent = "Create your first prompt";
      actionBtn.addEventListener("click", () => {
        if (titleInput) {
          titleInput.scrollIntoView({ behavior: "smooth", block: "center" });
          titleInput.focus();
        }
      });
    }

    emptyWrap.appendChild(svgWrap);
    emptyWrap.appendChild(heading);
    emptyWrap.appendChild(desc);
    emptyWrap.appendChild(actionBtn);
    resultList.appendChild(emptyWrap);
  }

  function displayPrompts(filterText = "") {
    const prompts = getPrompts();
    resultList.innerHTML = "";

    const normalizedFilter = filterText.trim();
    const filtered = prompts.filter((item) =>
      String(item.title || "")
        .toLowerCase()
        .includes(filterText.toLowerCase())
    );
    const sortedResults = [...filtered];

    if (totalPromptCount) {
      totalPromptCount.textContent = `${prompts.length} ${prompts.length === 1 ? "saved prompt" : "saved prompts"}`;
    }

    if (filteredCountSummary) {
      if (normalizedFilter) {
        filteredCountSummary.textContent = `Showing ${sortedResults.length} of ${prompts.length}`;
      } else {
        filteredCountSummary.textContent = `${prompts.length} ${prompts.length === 1 ? "entry" : "entries"}`;
      }
    }

    if (clearSearchBtn && searchKbdHint) {
      const hasSearch = filterText.length > 0;
      clearSearchBtn.classList.toggle("hidden", !hasSearch);
      clearSearchBtn.classList.toggle("flex", hasSearch);
      searchKbdHint.classList.toggle("hidden", hasSearch);
    }

    if (sortedResults.length === 0) {
      renderEmptyState(normalizedFilter.length > 0, normalizedFilter);
      return;
    }

    sortedResults.forEach((item, index) => {
      const card = document.createElement("article");
      card.className =
        "result-card group rounded-2xl bg-white dark:bg-[#141122] border border-[#E5E0F3] dark:border-[#26203D] p-5 sm:p-6 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#C4B5FD] dark:hover:border-[#5B21B6] hover:shadow-[0_14px_34px_-14px_rgba(109,40,217,0.16)] dark:hover:shadow-[0_14px_34px_-14px_rgba(139,92,246,0.22)] animate-card-enter";
      card.style.animationDelay = `${Math.min(index * 35, 210)}ms`;

      // Header row: index + title + copy action
      const header = document.createElement("div");
      header.className = "flex items-start justify-between gap-4";

      const titleGroup = document.createElement("div");
      titleGroup.className = "min-w-0 flex-1";

      const indexLabel = document.createElement("span");
      indexLabel.className =
        "block font-mono text-xs tabular-nums text-[#7C3AED] dark:text-[#A78BFA] mb-1";
      indexLabel.textContent = String(index + 1).padStart(2, "0");

      const h3 = document.createElement("h3");
      h3.className =
        "font-display text-[17px] font-semibold leading-snug tracking-[-0.015em] text-[#171326] dark:text-[#F4F2FA] break-words";
      h3.textContent = item.title;

      titleGroup.appendChild(indexLabel);
      titleGroup.appendChild(h3);

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className =
        "inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium text-[#524A6B] dark:text-[#B8B0D1] bg-[#F5F3FC] dark:bg-[#1D1830] hover:bg-[#EDE9FE] dark:hover:bg-[#2B2247] hover:text-[#5B21B6] dark:hover:text-[#DDD6FE] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]";
      copyBtn.setAttribute("aria-label", `Copy prompt ${item.title}`);

      const iconSpan = document.createElement("span");
      iconSpan.setAttribute("data-copy-icon", "true");
      iconSpan.setAttribute("aria-hidden", "true");
      iconSpan.innerHTML = `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;

      const labelSpan = document.createElement("span");
      labelSpan.setAttribute("data-copy-label", "true");
      labelSpan.textContent = "Copy";

      copyBtn.appendChild(iconSpan);
      copyBtn.appendChild(labelSpan);
      copyBtn.addEventListener("click", () => {
        copyPromptText(item.prompt, copyBtn);
      });

      header.appendChild(titleGroup);
      header.appendChild(copyBtn);

      // Prompt body
      const bodyP = document.createElement("p");
      bodyP.className =
        "mt-3.5 text-[15px] leading-relaxed text-[#433B5C] dark:text-[#C5BEDB] whitespace-pre-wrap break-words";
      bodyP.textContent = item.prompt;

      // Quiet unboxed metadata footer (zero pills)
      const meta = document.createElement("div");
      meta.className =
        "mt-4 pt-3.5 border-t border-[#F0ECFA] dark:border-[#211B36] flex items-center gap-2 text-xs font-mono tabular-nums text-[#766E91] dark:text-[#867DA5]";

      const words = countWords(String(item.prompt || ""));
      const chars = String(item.prompt || "").length;

      const wordsEl = document.createElement("span");
      wordsEl.textContent = `${words} ${words === 1 ? "word" : "words"}`;

      const sep = document.createElement("span");
      sep.setAttribute("aria-hidden", "true");
      sep.textContent = "·";

      const charsEl = document.createElement("span");
      charsEl.textContent = `${chars} ${chars === 1 ? "char" : "chars"}`;

      meta.appendChild(wordsEl);
      meta.appendChild(sep);
      meta.appendChild(charsEl);

      card.appendChild(header);
      card.appendChild(bodyP);
      card.appendChild(meta);

      resultList.appendChild(card);
    });
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
    }
    if (themeToggleLabel) {
      themeToggleLabel.textContent = isDark ? "Light" : "Dark";
    }
  }

  function initTheme() {
    const isDark = document.documentElement.classList.contains("dark");
    applyTheme(isDark ? "dark" : "light");

    if (themeToggle) {
      themeToggle.addEventListener("click", () => {
        const nextTheme = document.documentElement.classList.contains("dark")
          ? "light"
          : "dark";
        localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
        applyTheme(nextTheme);
      });
    }
  }

  if (saveBtn) {
    saveBtn.addEventListener("click", function () {
      const title = titleInput.value.trim();
      const prompt = promptInput.value.trim();

      if (title === "" || prompt === "") {
        const msg = "Please enter both Title and Prompt before saving.";
        setInlineError(msg);
        showToast(msg, "warning");
        if (title === "") {
          titleInput.focus();
        } else {
          promptInput.focus();
        }
        return;
      }

      setInlineError("");

      const prompts = getPrompts();
      prompts.push({ title: title, prompt: prompt });
      savePrompts(prompts);

      showToast("Saved successfully!");

      titleInput.value = "";
      promptInput.value = "";
      updateComposerStats();

      displayPrompts(searchInput.value);
    });
  }

  if (titleInput) {
    titleInput.addEventListener("input", () => setInlineError(""));
    titleInput.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        saveBtn.click();
      }
    });
  }

  if (promptInput) {
    promptInput.addEventListener("input", () => {
      setInlineError("");
      updateComposerStats();
    });
    promptInput.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        saveBtn.click();
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      displayPrompts(searchInput.value);
    });
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && searchInput.value) {
        searchInput.value = "";
        displayPrompts("");
      }
    });
  }

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener("click", () => {
      searchInput.value = "";
      displayPrompts("");
      searchInput.focus();
    });
  }

  // Global "/" shortcut focuses search cleanly
  document.addEventListener("keydown", (e) => {
    if (
      e.key === "/" &&
      document.activeElement &&
      !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)
    ) {
      e.preventDefault();
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
    }
  });

  if (navSearchLink) {
    navSearchLink.addEventListener("click", (e) => {
      e.preventDefault();
      if (searchInput) {
        searchInput.scrollIntoView({ behavior: "smooth", block: "center" });
        searchInput.focus();
      }
    });
  }

  if (navComposeLink) {
    navComposeLink.addEventListener("click", (e) => {
      e.preventDefault();
      const composerSection = document.getElementById("composerSection");
      if (composerSection) {
        composerSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      if (titleInput) titleInput.focus();
    });
  }

  if (navLibraryLink) {
    navLibraryLink.addEventListener("click", (e) => {
      e.preventDefault();
      const librarySection = document.getElementById("librarySection");
      if (librarySection) {
        librarySection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  initTheme();
  updateComposerStats();
  displayPrompts();
})();
