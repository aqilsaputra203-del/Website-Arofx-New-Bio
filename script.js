(() => {
  const animItems = Array.from(document.querySelectorAll(".anim-item"));
  const toastEl = document.getElementById("toast");
  const sharePageBtn = document.getElementById("sharePageBtn");
  const brandQuickBtn = document.getElementById("brandQuickBtn");
  const infoModal = document.getElementById("infoModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const copyBioFromModal = document.getElementById("copyBioFromModal");
  const moreButtons = document.querySelectorAll(".card-more-btn");

  let toastTimer = null;
  let ticking = false;
  let initialRevealDone = false;

  /**
   * Measure an element's untransformed Y position relative to the document.
   * Using offsetTop avoids CSS transform feedback loops while scrolling.
   */
  function getDocumentTop(el) {
    let top = 0;
    let current = el;
    while (current) {
      top += current.offsetTop;
      current = current.offsetParent;
    }
    return top;
  }

  function setItemState(el, state) {
    el.classList.remove("is-in", "is-out-top", "is-out-bottom");
    el.classList.add(state);
  }

  function updateScrollAnimations() {
    ticking = false;
    const scrollY = window.scrollY || window.pageYOffset;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const docHeight = document.documentElement.scrollHeight;
    const margin = Math.min(28, vh * 0.035);
    const viewTop = scrollY <= 4 ? 0 : scrollY + margin;
    const viewBottom =
      scrollY + vh >= docHeight - 4 ? docHeight : scrollY + vh - margin;

    animItems.forEach((el) => {
      const elTop = getDocumentTop(el);
      const elHeight = el.offsetHeight;
      const elBottom = elTop + elHeight;

      if (elBottom > viewTop && elTop < viewBottom) {
        setItemState(el, "is-in");
      } else if (elBottom <= viewTop) {
        setItemState(el, "is-out-top");
      } else {
        setItemState(el, "is-out-bottom");
      }
    });
  }

  function onScrollOrResize() {
    if (!initialRevealDone) {
      animItems.forEach((el) => {
        el.style.transitionDelay = "0ms";
      });
      initialRevealDone = true;
    }
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollAnimations);
    }
  }

  function initScrollAnimations() {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      animItems.forEach((el) => setItemState(el, "is-in"));
      return;
    }

    // Start items in their initial out-state before first paint reveal
    animItems.forEach((el, index) => {
      setItemState(el, "is-out-bottom");
      el.style.transitionDelay = `${Math.min(index * 45, 360)}ms`;
    });

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        updateScrollAnimations();
      });
    });

    // Clear initial stagger delays after entrance so scroll in/out feels snappy
    window.setTimeout(() => {
      animItems.forEach((el) => {
        el.style.transitionDelay = "0ms";
      });
      initialRevealDone = true;
    }, 850);

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    window.addEventListener("load", updateScrollAnimations);
    document.querySelectorAll("img").forEach((img) => {
      if (!img.complete) {
        img.addEventListener("load", updateScrollAnimations, { once: true });
      }
    });
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2400);
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const tempInput = document.createElement("input");
        tempInput.value = text;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
      }
      showToast(successMsg);
    } catch {
      showToast("Gagal menyalin link");
    }
  }

  moreButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const targetUrl = btn.getAttribute("data-copy-url");
      if (targetUrl) {
        copyText(targetUrl, "Direct link berhasil disalin!");
      }
    });
  });

  if (sharePageBtn) {
    sharePageBtn.addEventListener("click", async () => {
      const shareUrl = window.location.href;
      if (navigator.share) {
        try {
          await navigator.share({
            title: "Arofx Academy | Official Link Bio",
            text: "Join Grup & Channel Resmi Arofx Academy",
            url: shareUrl,
          });
          return;
        } catch {
          // Fallback to clipboard copy if share sheet dismissed
        }
      }
      copyText(shareUrl, "Link bio berhasil disalin!");
    });
  }

  function openModal() {
    if (!infoModal) return;
    infoModal.hidden = false;
  }

  function closeModal() {
    if (!infoModal) return;
    infoModal.hidden = true;
  }

  if (brandQuickBtn) {
    brandQuickBtn.addEventListener("click", openModal);
  }

  if (closeModalBtn) {
    closeModalBtn.addEventListener("click", closeModal);
  }

  if (infoModal) {
    infoModal.addEventListener("click", (e) => {
      if (e.target === infoModal) {
        closeModal();
      }
    });
  }

  if (copyBioFromModal) {
    copyBioFromModal.addEventListener("click", () => {
      copyText(window.location.href, "Link bio berhasil disalin!");
      closeModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && infoModal && !infoModal.hidden) {
      closeModal();
    }
  });

  initScrollAnimations();
})();
