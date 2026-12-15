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
