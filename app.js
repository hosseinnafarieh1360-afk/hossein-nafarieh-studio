(() => {
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      mobileDrawer.hidden = isOpen;
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileDrawer.hidden = true;
      });
    });
  }

  // Portfolio category tabs
  const tabs = Array.from(document.querySelectorAll('[role="tab"][data-filter]'));
  const groups = Array.from(document.querySelectorAll(".portfolio-group[data-category]"));

  function activateTab(tab) {
    const filter = tab.dataset.filter;
    tabs.forEach((item) => {
      const selected = item === tab;
      item.classList.toggle("active", selected);
      item.setAttribute("aria-selected", String(selected));
    });

    groups.forEach((group) => {
      const match = filter === "all" || group.dataset.category === filter;
      group.hidden = !match;
    });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        tabs[(index + 1) % tabs.length].focus();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        tabs[(index - 1 + tabs.length) % tabs.length].focus();
      }
    });
  });

  // 360 Tour Pannellum viewer
  const panoramaEl = document.getElementById("panoramaViewer");
  const sceneButtons = Array.from(document.querySelectorAll(".tour-hotspot[data-scene]"));

  if (panoramaEl && typeof window.pannellum !== "undefined") {
    const viewer = window.pannellum.viewer("panoramaViewer", {
      default: {
        firstScene: "yard",
        sceneFadeDuration: 700,
        autoLoad: true,
        hfov: 120,
        maxHfov: 150,
        minHfov: 50
      },
      scenes: {
        yard: {
          title: "محوطه و استخر",
          type: "equirectangular",
          panorama: "assets/360/scene-1.jpg",
          hotSpots: [
            { pitch: -4, yaw: -115, type: "scene", text: "ورود به سالن پذیرایی", sceneId: "living" }
          ]
        },
        living: {
          title: "سالن پذیرایی",
          type: "equirectangular",
          panorama: "assets/360/scene-2.jpg",
          hotSpots: [
            { pitch: -5, yaw: 135, type: "scene", text: "خروج به محوطه و استخر", sceneId: "yard" },
            { pitch: -4, yaw: 55, type: "scene", text: "ورود به اتاق خواب ۱", sceneId: "bedroom1" },
            { pitch: -4, yaw: 18, type: "scene", text: "ورود به اتاق خواب ۲", sceneId: "bedroom2" }
          ]
        },
        bedroom1: {
          title: "اتاق خواب ۱",
          type: "equirectangular",
          panorama: "assets/360/scene-3.jpg",
          hotSpots: [
            { pitch: -5, yaw: 10, type: "scene", text: "بازگشت به سالن پذیرایی", sceneId: "living" }
          ]
        },
        bedroom2: {
          title: "اتاق خواب ۲",
          type: "equirectangular",
          panorama: "assets/360/scene-4.jpg",
          hotSpots: [
            { pitch: -5, yaw: -15, type: "scene", text: "بازگشت به سالن پذیرایی", sceneId: "living" },
            { pitch: -5, yaw: 115, type: "scene", text: "ورود به مستر و سرویس", sceneId: "master" }
          ]
        },
        master: {
          title: "مستر و سرویس",
          type: "equirectangular",
          panorama: "assets/360/scene-5.jpg",
          hotSpots: [
            { pitch: -5, yaw: -140, type: "scene", text: "بازگشت به اتاق خواب ۲", sceneId: "bedroom2" },
            { pitch: -4, yaw: 10, type: "scene", text: "بازگشت به سالن پذیرایی", sceneId: "living" }
          ]
        }
      }
    });

    viewer.on("scenechange", (sceneId) => {
      sceneButtons.forEach((b) => {
        b.classList.toggle("active", b.dataset.scene === sceneId);
      });
    });

    sceneButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        sceneButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        viewer.loadScene(btn.dataset.scene);
      });
    });
  }

  // Native <dialog> preview modal
  const previewDialog = document.getElementById("previewDialog");
  const dialogTitle = document.getElementById("dialogTitle");
  const dialogDesc = document.getElementById("dialogDesc");
  const dialogStage = document.getElementById("dialogStage");
  const closeDialogBtn = document.getElementById("closeDialogBtn");

  document.querySelectorAll("[data-preview-trigger]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      if (!previewDialog || !dialogTitle || !dialogDesc || !dialogStage) return;
      dialogTitle.textContent = trigger.dataset.previewTitle || "پیش‌نمایش";
      dialogDesc.textContent = trigger.dataset.previewDesc || "";
      const kind = trigger.dataset.previewKind || "video";
      const kindLabel =
        kind === "reel"
          ? "اسلات ویدئوی عمودی ریلز (9:16)"
          : kind === "tour360"
            ? "کادر تعاملی تور مجازی ۳۶۰ درجه (Iframe Ready)"
            : kind === "website"
              ? "پیش‌نمایش قالب وب‌سایت"
              : "اسلات ویدئوی سینمایی (16:9)";

      dialogStage.innerHTML = `<div><strong style="color:#e2b75b;display:block;margin-bottom:8px;">${kindLabel}</strong><span style="color:#9ca3af;font-size:0.9rem;">فایل ویدئو، تصویر یا لینک تور مجازی شما در این بخش نمایش داده می‌شود.</span></div>`;
      previewDialog.showModal();
    });
  });

  // Drag-to-scroll for horizontal overlapping carousels (Reels & Websites)
  document.querySelectorAll(".grid-reels, .grid-web-mobile").forEach((track) => {
    let isDown = false;
    let startX = 0;
    let scrollStart = 0;
    let dragged = false;

    track.addEventListener("pointerdown", (e) => {
      isDown = true;
      dragged = false;
      startX = e.clientX;
      scrollStart = track.scrollLeft;
      track.classList.add("is-dragging");
    });

    window.addEventListener("pointermove", (e) => {
      if (!isDown) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) dragged = true;
      track.scrollLeft = scrollStart - dx;
    });

    window.addEventListener("pointerup", () => {
      if (!isDown) return;
      isDown = false;
      track.classList.remove("is-dragging");
    });

    track.addEventListener(
      "click",
      (e) => {
        if (dragged) {
          e.preventDefault();
          e.stopPropagation();
          dragged = false;
        }
      },
      true
    );
  });

  // Coverflow 3D carousel for Websites
  const cfWrap = document.getElementById("webCoverflow");
  if (cfWrap) {
    const cards = Array.from(cfWrap.querySelectorAll(".cf-card"));
    const cfTitle = document.getElementById("cfTitle");
    const cfSub = document.getElementById("cfSub");
    const cfDots = document.getElementById("cfDots");
    const cfPrev = document.getElementById("cfPrev");
    const cfNext = document.getElementById("cfNext");
    let activeIdx = 0;

    if (cfDots) {
      cards.forEach((_, idx) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "cf-dot" + (idx === 0 ? " active" : "");
        dot.setAttribute("aria-label", `نمایش سایت ${idx + 1}`);
        dot.addEventListener("click", () => setCoverflow(idx));
        cfDots.appendChild(dot);
      });
    }

    function setCoverflow(idx) {
      activeIdx = (idx + cards.length) % cards.length;
      cards.forEach((card, i) => {
        let offset = i - activeIdx;
        if (offset > cards.length / 2) offset -= cards.length;
        if (offset < -cards.length / 2) offset += cards.length;

        const abs = Math.abs(offset);
        const scale = offset === 0 ? 1 : abs === 1 ? 0.84 : 0.7;
        const tx = offset * 175;
        const opacity = offset === 0 ? 1 : abs === 1 ? 0.78 : 0.48;
        const z = 10 - abs;

        card.style.transform = `translateX(${tx}px) scale(${scale})`;
        card.style.opacity = String(opacity);
        card.style.zIndex = String(z);
        card.classList.toggle("is-center", offset === 0);

        const trigger = card.querySelector(".reel-modal-trigger");
        if (trigger) trigger.style.pointerEvents = offset === 0 ? "auto" : "none";
      });

      const activeCard = cards[activeIdx];
      if (cfTitle) cfTitle.textContent = activeCard.dataset.cfTitle || "";
      if (cfSub) cfSub.textContent = activeCard.dataset.cfSub || "";
      if (cfDots) {
        Array.from(cfDots.children).forEach((d, i) => d.classList.toggle("active", i === activeIdx));
      }
    }

    let hoverTimer;
    cards.forEach((card, i) => {
      card.addEventListener("mouseenter", () => {
        clearTimeout(hoverTimer);
        hoverTimer = setTimeout(() => {
          if (i !== activeIdx) setCoverflow(i);
        }, 320);
      });
      card.addEventListener("mouseleave", () => clearTimeout(hoverTimer));
      card.addEventListener("click", () => {
        if (i !== activeIdx) setCoverflow(i);
      });
    });

    if (cfPrev) cfPrev.addEventListener("click", () => setCoverflow(activeIdx - 1));
    if (cfNext) cfNext.addEventListener("click", () => setCoverflow(activeIdx + 1));

    let swipeStartX = 0;
    const stage = cfWrap.querySelector(".coverflow-stage");
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (stage) {
      stage.addEventListener("pointermove", (e) => {
        if (prefersReduced) return;
        const rect = stage.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        const centerCard = cards[activeIdx];
        if (centerCard) {
          centerCard.style.transform = `translateX(0px) scale(1) rotateY(${(nx * 3.5).toFixed(2)}deg) rotateX(${(-ny * 2.5).toFixed(2)}deg)`;
        }
      });
      stage.addEventListener("pointerleave", () => {
        const centerCard = cards[activeIdx];
        if (centerCard) {
          centerCard.style.transform = "translateX(0px) scale(1)";
        }
      });
      stage.addEventListener("pointerdown", (e) => {
        swipeStartX = e.clientX;
      });
      stage.addEventListener("pointerup", (e) => {
        const dx = e.clientX - swipeStartX;
        if (dx > 40) setCoverflow(activeIdx - 1);
        else if (dx < -40) setCoverflow(activeIdx + 1);
      });
    }

    setCoverflow(0);
  }

  // Live iframe modal (Instagram Reels & Websites) — locked backdrop until close button
  document.querySelectorAll("[data-modal-iframe]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      if (!previewDialog || !dialogTitle || !dialogDesc || !dialogStage) return;
      const url = trigger.dataset.modalIframe;
      const kind = trigger.dataset.modalKind || "website";
      previewDialog.classList.toggle("is-reel-modal", kind === "reel" || kind === "website");
      dialogTitle.textContent = trigger.dataset.modalTitle || "پیش‌نمایش";
      dialogDesc.textContent = "";
      dialogStage.innerHTML = `<iframe src="${url}" title="${dialogTitle.textContent}" allowfullscreen></iframe>`;
      previewDialog.showModal();
    });
  });

  if (closeDialogBtn && previewDialog) {
    closeDialogBtn.addEventListener("click", () => {
      previewDialog.close();
      if (dialogStage) dialogStage.innerHTML = "";
    });
    previewDialog.addEventListener("cancel", (event) => {
      event.preventDefault();
    });
  }

  // Toast helper
  const toastEl = document.getElementById("toastMessage");
  let toastTimer;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  // Copy phone number
  const copyPhoneBtn = document.getElementById("copyPhoneBtn");
  if (copyPhoneBtn) {
    copyPhoneBtn.addEventListener("click", async () => {
      const value = copyPhoneBtn.dataset.copy || "09192627119";
      try {
        await navigator.clipboard.writeText(value);
        showToast("شماره تماس 09192627119 کپی شد.");
      } catch {
        showToast("شماره تماس: 09192627119");
      }
    });
  }

  // Placeholder links notice (Aparat & Bale)
  document.querySelectorAll("[data-placeholder-platform]").forEach((el) => {
    el.addEventListener("click", (event) => {
      event.preventDefault();
      showToast(`لینک ${el.dataset.placeholderPlatform} هنوز تنظیم نشده است.`);
    });
  });

  // Consultation message builder
  function buildConsultMessage() {
    const name = (document.getElementById("clientName")?.value || "").trim();
    const phone = (document.getElementById("clientPhone")?.value || "").trim();
    const service = document.getElementById("serviceType")?.value || "";
    const note = (document.getElementById("projectNote")?.value || "").trim();
    const parts = [
      "سلام استودیو حسین نفریه،",
      name ? `نام و نام خانوادگی: ${name}` : "",
      phone ? `شماره تماس: ${phone}` : "",
      service ? `خدمت مورد نیاز: ${service}` : "",
      note ? `توضیحات: ${note}` : ""
    ].filter(Boolean);
    return parts.join("\n");
  }

  const sendTelegramBtn = document.getElementById("sendTelegramBtn");
  const sendWhatsappBtn = document.getElementById("sendWhatsappBtn");

  if (sendTelegramBtn) {
    sendTelegramBtn.addEventListener("click", () => {
      const msg = encodeURIComponent(buildConsultMessage());
      window.open(`https://t.me/HOSSEIN_NAFARIEH?text=${msg}`, "_blank", "noopener,noreferrer");
    });
  }

  if (sendWhatsappBtn) {
    sendWhatsappBtn.addEventListener("click", () => {
      const msg = encodeURIComponent(buildConsultMessage());
      window.open(`https://wa.me/hossein.nafarieh?text=${msg}`, "_blank", "noopener,noreferrer");
    });
  }
})();
