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

  // 360 Tour interactive stage
  const tourStage = document.getElementById("interactiveTourStage");
  const tourRoomLabel = document.getElementById("tourRoomLabel");
  const hotspots = Array.from(document.querySelectorAll(".tour-hotspot[data-tour-room]"));

  if (tourStage) {
    tourStage.addEventListener("pointermove", (event) => {
      const rect = tourStage.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      tourStage.style.setProperty("--pan-x", `${x.toFixed(1)}%`);
      tourStage.style.setProperty("--pan-y", `${y.toFixed(1)}%`);
    });
  }

  hotspots.forEach((btn) => {
    btn.addEventListener("click", () => {
      hotspots.forEach((h) => h.classList.remove("active"));
      btn.classList.add("active");
      if (tourRoomLabel) {
        tourRoomLabel.textContent = `نمای فعال: ${btn.dataset.tourRoom}`;
      }
    });
  });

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

  if (closeDialogBtn && previewDialog) {
    closeDialogBtn.addEventListener("click", () => previewDialog.close());
    previewDialog.addEventListener("click", (event) => {
      if (event.target === previewDialog) {
        previewDialog.close();
      }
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
    const service = document.getElementById("serviceType")?.value || "";
    const note = (document.getElementById("projectNote")?.value || "").trim();
    const parts = [
      "سلام استودیو حسین نفریه،",
      name ? `نام / مجموعه: ${name}` : "",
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
