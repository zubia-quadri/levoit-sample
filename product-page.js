(() => {
  const CART_KEY = "levoit_cart";
  const DEMO_WEBHOOK_URL =
    "https://script.google.com/macros/s/AKfycbwuDiqK5HmM5lsBRiBMX43Odp0BJlLugTrhNo37jueN39MT6RfkiLFANl78vTzWu7bM/exec";

  // Mobile Nav Drawer
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const navBackdrop = document.getElementById("navBackdrop");
  const navClose = document.getElementById("navClose");

  const closeNav = () => {
    navLinks?.classList.remove("open");
    navBackdrop?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
  };

  menuToggle?.addEventListener("click", () => {
    const open = navLinks?.classList.toggle("open");
    navBackdrop?.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("nav-open", open);
  });
  navClose?.addEventListener("click", closeNav);
  navBackdrop?.addEventListener("click", closeNav);
  navLinks?.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeNav));

  // Gallery Thumbnail Switcher + Mobile Swipe Track + Scrollable Lightbox
  const mainStage = document.getElementById("galleryMainStage");
  const mainLabel = document.getElementById("galleryMainLabel");
  const mainSpec = document.getElementById("galleryMainSpec");
  const mobileTrack = document.getElementById("galleryMobileTrack");
  const lightbox = document.getElementById("lightboxModal");
  const closeLightboxBtn = document.getElementById("closeLightbox");
  const lightboxTrack = document.getElementById("lightboxTrack");
  const lightboxThumbs = document.getElementById("lightboxThumbs");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");

  const desktopThumbs = Array.from(document.querySelectorAll(".thumb-btn"));
  const allThumbs = Array.from(document.querySelectorAll(".thumb-btn, .mobile-rail-thumb-btn"));
  const galleryItems = desktopThumbs.map((btn, idx) => {
    const thumbImg = btn.querySelector("img");
    return {
      index: Number(btn.dataset.index ?? idx),
      short: btn.textContent.trim() || `View ${idx + 1}`,
      label: btn.dataset.label || "Product Image",
      spec: btn.dataset.spec || "1000 × 1000 · 1:1 WebP",
      imgSrc: btn.dataset.image || (thumbImg ? thumbImg.currentSrc || thumbImg.getAttribute("src") : "")
    };
  });
  let currentIdx = 0;
  let mobileScrollLock = null;
  let lbScrollLock = null;

  const makeSlidePlaceholder = (item, iconSize = 42) => {
    if (item.imgSrc) {
      const img = document.createElement("img");
      img.className = "gallery-slide-img";
      img.src = item.imgSrc;
      img.alt = item.label;
      img.loading = "lazy";
      img.decoding = "async";
      return img;
    }
    const wrap = document.createElement("div");
    wrap.className = "img-placeholder";
    wrap.innerHTML = `<svg width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.6"/><path d="M21 15l-5-5L5 21"/></svg>`;
    const strong = document.createElement("strong");
    strong.textContent = item.label;
    const span = document.createElement("span");
    span.textContent = item.spec;
    wrap.append(strong, span);
    return wrap;
  };

  const lbThumbBtns = [];
  let lbBuilt = false;
  let mobileBuilt = false;

  const ensureMobileTrack = () => {
    if (mobileBuilt || !mobileTrack || !galleryItems.length) return;
    if (!window.matchMedia("(max-width: 600px)").matches) return;
    mobileBuilt = true;
    galleryItems.forEach((item) => {
      const slide = document.createElement("div");
      slide.className = "gallery-mobile-slide";
      slide.appendChild(makeSlidePlaceholder(item, 38));
      mobileTrack.appendChild(slide);
    });
  };
  ensureMobileTrack();
  window.addEventListener("resize", ensureMobileTrack, { passive: true });

  const ensureLightboxBuilt = () => {
    if (lbBuilt || !lightboxTrack || !lightboxThumbs || !galleryItems.length) return;
    lbBuilt = true;
    galleryItems.forEach((item, i) => {
      const slide = document.createElement("div");
      slide.className = "lightbox-slide";
      slide.appendChild(makeSlidePlaceholder(item, 48));
      lightboxTrack.appendChild(slide);

      const tBtn = document.createElement("button");
      tBtn.type = "button";
      tBtn.className = "lightbox-thumb" + (i === currentIdx ? " is-active" : "");
      tBtn.setAttribute("aria-label", `View ${item.label}`);
      tBtn.title = item.label;
      if (item.imgSrc) {
        const previewImg = document.createElement("img");
        previewImg.src = item.imgSrc;
        previewImg.alt = item.label;
        previewImg.loading = "lazy";
        previewImg.decoding = "async";
        tBtn.appendChild(previewImg);
      } else {
        const mini = document.createElement("span");
        mini.className = "img-placeholder img-placeholder--compact";
        mini.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.6"/><path d="M21 15l-5-5L5 21"/></svg>`;
        tBtn.appendChild(mini);
      }
      tBtn.addEventListener("click", () => {
        setActiveGallery(item.index, { scrollMobile: true, scrollLb: true });
      });
      lightboxThumbs.appendChild(tBtn);
      lbThumbBtns.push(tBtn);
    });
  };

  const scrollTrackTo = (track, idx, smooth = true) => {
    if (!track) return;
    track.scrollTo({ left: idx * track.clientWidth, behavior: smooth ? "smooth" : "auto" });
  };

  const setActiveGallery = (index, opts = { scrollMobile: true, scrollLb: false, smooth: true }) => {
    const clamped = Math.max(0, Math.min(galleryItems.length - 1, index));
    currentIdx = clamped;
    allThumbs.forEach((btn) => {
      btn.classList.toggle("is-active", Number(btn.dataset.index) === clamped);
    });
    lbThumbBtns.forEach((btn, i) => {
      btn.classList.toggle("is-active", i === clamped);
    });
    const item = galleryItems[clamped];
    if (item) {
      if (mainLabel) mainLabel.textContent = item.label;
      if (mainSpec) mainSpec.textContent = item.spec;
      if (mainStage) {
        let deskImg = mainStage.querySelector(".gallery-desktop-img");
        const deskPh = mainStage.querySelector(".gallery-desktop-placeholder");
        if (item.imgSrc) {
          if (!deskImg) {
            deskImg = document.createElement("img");
            deskImg.className = "gallery-desktop-img";
            deskImg.decoding = "async";
            mainStage.insertBefore(deskImg, mainStage.firstChild);
          }
          deskImg.src = item.imgSrc;
          deskImg.alt = item.label;
          if (deskPh) deskPh.hidden = true;
        } else {
          if (deskImg) deskImg.remove();
          if (deskPh) deskPh.hidden = false;
        }
      }
    }
    if (opts.scrollMobile && mobileTrack && mobileTrack.clientWidth > 0) {
      clearTimeout(mobileScrollLock);
      mobileScrollLock = setTimeout(() => { mobileScrollLock = null; }, 420);
      scrollTrackTo(mobileTrack, clamped, opts.smooth !== false);
    }
    if (opts.scrollLb && lightboxTrack && lightboxTrack.clientWidth > 0) {
      clearTimeout(lbScrollLock);
      lbScrollLock = setTimeout(() => { lbScrollLock = null; }, 420);
      scrollTrackTo(lightboxTrack, clamped, opts.smooth !== false);
    }
  };

  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  allThumbs.forEach((btn) => {
    btn.addEventListener("click", () =>
      setActiveGallery(Number(btn.dataset.index) || 0, { scrollMobile: true, scrollLb: false })
    );
    if (canHover && btn.classList.contains("thumb-btn")) {
      btn.addEventListener("mouseenter", () =>
        setActiveGallery(Number(btn.dataset.index) || 0, { scrollMobile: false, scrollLb: false })
      );
    }
  });

  // Sync manual swipe on mobile hero gallery
  if (mobileTrack) {
    let mRaf = null;
    mobileTrack.addEventListener(
      "scroll",
      () => {
        if (mobileScrollLock || mRaf || !mobileTrack.clientWidth) return;
        mRaf = requestAnimationFrame(() => {
          const idx = Math.round(mobileTrack.scrollLeft / mobileTrack.clientWidth);
          if (idx !== currentIdx && idx >= 0 && idx < galleryItems.length) {
            setActiveGallery(idx, { scrollMobile: false, scrollLb: false });
          }
          mRaf = null;
        });
      },
      { passive: true }
    );
  }

  // Sync manual swipe inside expanded lightbox
  if (lightboxTrack) {
    let lRaf = null;
    lightboxTrack.addEventListener(
      "scroll",
      () => {
        if (lbScrollLock || lRaf || !lightboxTrack.clientWidth) return;
        lRaf = requestAnimationFrame(() => {
          const idx = Math.round(lightboxTrack.scrollLeft / lightboxTrack.clientWidth);
          if (idx !== currentIdx && idx >= 0 && idx < galleryItems.length) {
            setActiveGallery(idx, { scrollMobile: true, scrollLb: false, smooth: false });
          }
          lRaf = null;
        });
      },
      { passive: true }
    );
  }

  lightboxPrev?.addEventListener("click", (e) => {
    e.stopPropagation();
    const next = (currentIdx - 1 + galleryItems.length) % galleryItems.length;
    setActiveGallery(next, { scrollMobile: true, scrollLb: true });
  });
  lightboxNext?.addEventListener("click", (e) => {
    e.stopPropagation();
    const next = (currentIdx + 1) % galleryItems.length;
    setActiveGallery(next, { scrollMobile: true, scrollLb: true });
  });

  const openLightbox = () => {
    if (!lightbox) return;
    ensureLightboxBuilt();
    lightbox.classList.add("open");
    lightbox.removeAttribute("inert");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("nav-open");
    requestAnimationFrame(() => {
      scrollTrackTo(lightboxTrack, currentIdx, false);
      setActiveGallery(currentIdx, { scrollMobile: false, scrollLb: false });
    });
    closeLightboxBtn?.focus();
  };

  const closeLightbox = () => {
    if (!lightbox?.classList.contains("open")) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    lightbox.setAttribute("inert", "");
    document.body.classList.remove("nav-open");
  };

  mainStage?.addEventListener("click", (e) => {
    if (e.target.closest(".product-share-btn")) return;
    openLightbox();
  });
  closeLightboxBtn?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Share Product Button
  const shareBtn = document.getElementById("productShareBtn");
  shareBtn?.addEventListener("click", async (e) => {
    e.stopPropagation();
    const url = window.location.href;
    const title = document.title;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
    } catch {
      // ignore cancelled share
    }
    shareBtn.classList.add("is-copied");
    setTimeout(() => shareBtn.classList.remove("is-copied"), 1800);
  });

  // Scroll Reveal
  const revealEls = document.querySelectorAll(".scroll-reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-revealed"));
  }

  // Mobile Collapsible Specs Table Toggle
  const specsToggleBtn = document.getElementById("specsToggleBtn");
  const specsWrap = specsToggleBtn?.closest(".specs-table-wrap");
  specsToggleBtn?.addEventListener("click", () => {
    const expanded = specsWrap?.classList.toggle("is-expanded");
    specsToggleBtn.setAttribute("aria-expanded", String(Boolean(expanded)));
    specsToggleBtn.textContent = expanded ? "Show fewer specifications" : "View all specifications";
  });

  // FAQs Accordion
  document.querySelectorAll(".faq-card").forEach((card) => {
    const btn = card.querySelector(".faq-q");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const isOpen = card.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(isOpen));
    });
  });

  // Help / Enquiry Drawer
  const drawer = document.getElementById("enquiryDrawer");
  const fab = document.getElementById("helpFab");
  const closeDrawerBtn = document.getElementById("closeDrawer");
  const enquiryForm = document.getElementById("enquiryForm");
  const enquiryMsg = document.getElementById("enquiryMsg");
  const drawerContext = document.getElementById("drawerContext");
  const enquiryProduct = document.getElementById("enquiryProduct");
  const enquiryIntent = document.getElementById("enquiryIntent");

  const openDrawer = (product = "", intent = "General") => {
    closeNav();
    closeCartDrawer(false);
    if (enquiryProduct) enquiryProduct.value = product;
    if (enquiryIntent) enquiryIntent.value = intent;
    if (drawerContext) drawerContext.textContent = product ? `${intent} enquiry: ${product}` : "";
    if (enquiryMsg) enquiryMsg.style.display = "none";
    if (enquiryForm) enquiryForm.style.display = "grid";
    drawer?.classList.add("open");
    drawer?.removeAttribute("inert");
    drawer?.setAttribute("aria-hidden", "false");
  };

  const closeDrawer = () => {
    drawer?.classList.remove("open");
    drawer?.setAttribute("aria-hidden", "true");
    drawer?.setAttribute("inert", "");
  };

  fab?.addEventListener("click", () => {
    drawer?.classList.contains("open") ? closeDrawer() : openDrawer();
  });
  document.querySelectorAll(".open-enquiry").forEach((btn) => {
    btn.addEventListener("click", () => openDrawer(btn.dataset.product || "", btn.dataset.intent || "General"));
  });
  closeDrawerBtn?.addEventListener("click", closeDrawer);
  enquiryForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    enquiryForm.reset();
    enquiryForm.style.display = "none";
    if (enquiryMsg) enquiryMsg.style.display = "block";
  });

  // Shared Cart Drawer (synced with index.html via levoit_cart)
  const navCartBtn = document.getElementById("navCartBtn");
  const cartBadge = document.getElementById("cartBadge");
  const cartBackdrop = document.getElementById("cartBackdrop");
  const cartDrawer = document.getElementById("cartDrawer");
  const closeCartBtn = document.getElementById("closeCartDrawer");
  const cartBody = document.getElementById("cartBody");
  const cartFooter = document.getElementById("cartFooter");
  const cartHeadCount = document.getElementById("cartHeadCount");
  const cartSubtotal = document.getElementById("cartSubtotal");
  const cartTotal = document.getElementById("cartTotal");
  const cartCheckoutBtn = document.getElementById("cartCheckoutBtn");
  const cartClearBtn = document.getElementById("cartClearBtn");
  let lastCartFocused = null;

  const readJson = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };
  const writeJson = (key, val) => {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  };
  const formatINR = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
  const getCart = () => {
    const parsed = readJson(CART_KEY, []);
    return Array.isArray(parsed) ? parsed : [];
  };

  const renderCart = () => {
    const items = getCart();
    const totalQty = items.reduce((s, item) => s + (Number(item.qty) || 0), 0);
    const subtotal = items.reduce((s, item) => s + (Number(item.price) || 0) * (Number(item.qty) || 0), 0);

    if (cartBadge) {
      cartBadge.textContent = String(totalQty);
      cartBadge.hidden = totalQty === 0;
    }
    if (cartHeadCount) cartHeadCount.textContent = totalQty === 1 ? "1 item" : `${totalQty} items`;
    if (cartSubtotal) cartSubtotal.textContent = formatINR(subtotal);
    if (cartTotal) cartTotal.textContent = formatINR(subtotal);
    if (cartFooter) cartFooter.hidden = items.length === 0;
    if (!cartBody) return;

    cartBody.replaceChildren();
    if (items.length === 0) {
      const empty = document.createElement("div");
      empty.className = "cart-empty";
      empty.innerHTML = `<div class="cart-empty-icon" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.4"/><circle cx="17.5" cy="20" r="1.4"/><path d="M2.5 3.5h2.7l2.2 10.6a1.8 1.8 0 0 0 1.8 1.4h8.6a1.8 1.8 0 0 0 1.75-1.35L21 7.5H6.2"/></svg></div><strong>Your cart is empty</strong><p>Add a Levoit air purifier to see it here.</p>`;
      const homeLink = document.createElement("a");
      homeLink.href = "index.html#products";
      homeLink.className = "btn btn-primary";
      homeLink.style.width = "auto";
      homeLink.textContent = "Browse Products";
      empty.appendChild(homeLink);
      cartBody.appendChild(empty);
      return;
    }

    items.forEach((item) => {
      const row = document.createElement("div");
      row.className = "cart-item";

      const img = document.createElement("img");
      img.className = "cart-item-img";
      img.src = item.image || "";
      img.alt = item.name || "Product";
      img.loading = "lazy";

      const info = document.createElement("div");
      info.className = "cart-item-info";

      const top = document.createElement("div");
      top.className = "cart-item-top";
      const nameEl = document.createElement("span");
      nameEl.className = "cart-item-name";
      nameEl.textContent = item.name || "Product";
      const rmBtn = document.createElement("button");
      rmBtn.type = "button";
      rmBtn.className = "cart-remove-btn";
      rmBtn.setAttribute("aria-label", `Remove ${item.name}`);
      rmBtn.textContent = "×";
      rmBtn.addEventListener("click", () => {
        writeJson(CART_KEY, getCart().filter((entry) => entry.id !== item.id));
        renderCart();
      });
      top.append(nameEl, rmBtn);

      const bottom = document.createElement("div");
      bottom.className = "cart-item-bottom";
      const qtyWrap = document.createElement("div");
      qtyWrap.className = "cart-qty";
      const dec = document.createElement("button");
      dec.type = "button";
      dec.textContent = "−";
      dec.addEventListener("click", () => {
        writeJson(
          CART_KEY,
          getCart()
            .map((e) => (e.id === item.id ? { ...e, qty: e.qty - 1 } : e))
            .filter((e) => e.qty > 0)
        );
        renderCart();
      });
      const val = document.createElement("span");
      val.textContent = String(item.qty);
      const inc = document.createElement("button");
      inc.type = "button";
      inc.textContent = "+";
      inc.addEventListener("click", () => {
        writeJson(
          CART_KEY,
          getCart().map((e) => (e.id === item.id ? { ...e, qty: Math.min(20, e.qty + 1) } : e))
        );
        renderCart();
      });
      qtyWrap.append(dec, val, inc);

      const priceEl = document.createElement("span");
      priceEl.className = "cart-item-price";
      priceEl.textContent = formatINR((Number(item.price) || 0) * (Number(item.qty) || 0));

      bottom.append(qtyWrap, priceEl);
      info.append(top, bottom);
      row.append(img, info);
      cartBody.appendChild(row);
    });
  };

  function openCartDrawer(triggerEl) {
    closeNav();
    closeDrawer();
    lastCartFocused = triggerEl || document.activeElement;
    renderCart();
    cartBackdrop?.classList.add("open");
    cartDrawer?.classList.add("open");
    cartDrawer?.removeAttribute("inert");
    cartDrawer?.setAttribute("aria-hidden", "false");
    navCartBtn?.setAttribute("aria-expanded", "true");
    document.body.classList.add("nav-open");
    closeCartBtn?.focus();
  }

  function closeCartDrawer(restoreFocus = true) {
    if (!cartDrawer?.classList.contains("open")) return;
    cartBackdrop?.classList.remove("open");
    cartDrawer.classList.remove("open");
    cartDrawer.setAttribute("aria-hidden", "true");
    cartDrawer.setAttribute("inert", "");
    navCartBtn?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
    if (restoreFocus && lastCartFocused && typeof lastCartFocused.focus === "function") {
      lastCartFocused.focus();
    }
  }

  navCartBtn?.addEventListener("click", () => {
    cartDrawer?.classList.contains("open") ? closeCartDrawer() : openCartDrawer(navCartBtn);
  });
  closeCartBtn?.addEventListener("click", () => closeCartDrawer());
  cartBackdrop?.addEventListener("click", () => closeCartDrawer());
  cartClearBtn?.addEventListener("click", () => {
    writeJson(CART_KEY, []);
    renderCart();
  });
  cartCheckoutBtn?.addEventListener("click", () => {
    const items = getCart();
    if (!items.length) return;
    const summary = items.map((i) => `${i.name} ×${i.qty}`).join(", ");
    const total = items.reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.qty) || 0), 0);
    closeCartDrawer(false);
    openDrawer(`${summary} (${formatINR(total)})`, "Order");
  });

  document.querySelectorAll(".add-to-cart").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const name = btn.dataset.product;
      const price = Number(btn.dataset.price) || 0;
      const image = btn.dataset.image || "";
      if (!id || !name) return;
      const items = getCart();
      const existing = items.find((i) => i.id === id);
      if (existing) existing.qty = Math.min(20, (Number(existing.qty) || 0) + 1);
      else items.push({ id, name, price, image, qty: 1 });
      writeJson(CART_KEY, items);
      renderCart();

      btn.classList.add("is-added");
      btn.textContent = "Added ✓";
      setTimeout(() => {
        btn.classList.remove("is-added");
        btn.textContent = "Add to Cart";
      }, 1200);
      openCartDrawer(btn);
    });
  });

  window.addEventListener("storage", (e) => {
    if (e.key === CART_KEY) renderCart();
  });
  renderCart();

  // Demo Booking Modal (connected to Google Apps Script)
  const demoModal = document.getElementById("demoModal");
  const demoModalCard = demoModal?.querySelector(".modal-card");
  const closeDemoBtn = document.getElementById("closeDemoModal");
  const demoDoneBtn = document.getElementById("demoDoneBtn");
  const demoForm = document.getElementById("demoForm");
  const demoErrorMsg = document.getElementById("demoErrorMsg");
  const demoSentState = document.getElementById("demoSentState");
  const demoProductInput = document.getElementById("demoProduct");
  const demoProductTag = document.getElementById("demoModalProductTag");
  const demoNameInput = document.getElementById("demoFullName");
  const demoContactInput = document.getElementById("demoContact");
  const demoCitySelect = document.getElementById("demoCity");
  const demoSubmitBtn = demoForm?.querySelector(".demo-submit-btn");
  const demoSubmitLabel = demoSubmitBtn?.querySelector("span") || null;
  let lastDemoFocused = null;
  let demoSeqTimer = null;

  const PHONE_ERR_MSG = "Invalid input (Use 10-digit number only)";
  const bindStrictPhone = (inputEl, errorEl) => {
    if (!inputEl) return;
    inputEl.addEventListener("input", () => {
      const raw = inputEl.value;
      const clean = raw.replace(/\D/g, "").slice(0, 10);
      const hadInvalid = /\D/.test(raw);
      if (inputEl.value !== clean) inputEl.value = clean;
      if (errorEl) {
        if (hadInvalid) {
          errorEl.textContent = PHONE_ERR_MSG;
          errorEl.style.display = "block";
        } else if (errorEl.textContent === PHONE_ERR_MSG) {
          errorEl.textContent = "";
          errorEl.style.display = "none";
        }
      }
    });
  };
  const demoPhoneError = document.getElementById("demoPhoneError");
  bindStrictPhone(demoContactInput, demoPhoneError);

  const clearDemoSeq = () => {
    clearTimeout(demoSeqTimer);
    demoSentState?.classList.remove("is-playing", "is-done");
  };

  const resetDemoModal = () => {
    clearDemoSeq();
    demoModalCard?.classList.remove("is-confirmed");
    demoModalCard?.setAttribute("aria-labelledby", "demoModalTitle");
    if (demoErrorMsg) {
      demoErrorMsg.textContent = "";
      demoErrorMsg.style.display = "none";
    }
    if (demoPhoneError) {
      demoPhoneError.textContent = "";
      demoPhoneError.style.display = "none";
    }
    if (demoSubmitBtn) demoSubmitBtn.disabled = false;
    if (demoSubmitLabel) demoSubmitLabel.textContent = "Book My Demo";
  };

  const openDemoModal = (triggerEl) => {
    closeNav();
    closeDrawer();
    closeCartDrawer(false);
    lastDemoFocused = triggerEl || document.activeElement;
    const product = triggerEl?.dataset?.product || "";
    demoForm?.reset();
    if (demoProductInput) demoProductInput.value = product;
    if (demoProductTag) demoProductTag.textContent = product.toUpperCase();
    if (demoForm) demoForm.style.display = "grid";
    resetDemoModal();
    demoModal?.classList.add("open");
    demoModal?.removeAttribute("inert");
    demoModal?.setAttribute("aria-hidden", "false");
    document.body.classList.add("nav-open");
    demoNameInput?.focus();
  };

  const closeDemoModal = () => {
    if (!demoModal?.classList.contains("open")) return;
    demoModal.classList.remove("open");
    demoModal.setAttribute("aria-hidden", "true");
    demoModal.setAttribute("inert", "");
    document.body.classList.remove("nav-open");
    if (lastDemoFocused && typeof lastDemoFocused.focus === "function") lastDemoFocused.focus();
  };

  document.querySelectorAll('.btn-demo[data-intent="Demo"]').forEach((btn) => {
    btn.addEventListener("click", () => openDemoModal(btn));
  });
  closeDemoBtn?.addEventListener("click", closeDemoModal);
  demoDoneBtn?.addEventListener("click", closeDemoModal);
  demoModal?.addEventListener("click", (e) => {
    if (e.target === demoModal) closeDemoModal();
  });

  demoForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = (demoNameInput?.value || "").trim();
    const phone = (demoContactInput?.value || "").trim();
    const location = (demoCitySelect?.value || "").trim();
    const brand = (demoProductInput?.value || "").trim();

    const showErr = (text, el) => {
      if (demoErrorMsg) {
        demoErrorMsg.textContent = text;
        demoErrorMsg.style.display = "block";
      }
      el?.focus();
    };
    if (!name) return showErr("Please enter your full name.", demoNameInput);
    if (!/^\d{10}$/.test(phone)) {
      if (demoErrorMsg) { demoErrorMsg.textContent = ""; demoErrorMsg.style.display = "none"; }
      if (demoPhoneError) { demoPhoneError.textContent = PHONE_ERR_MSG; demoPhoneError.style.display = "block"; }
      demoContactInput?.focus();
      return;
    }
    if (demoPhoneError) { demoPhoneError.textContent = ""; demoPhoneError.style.display = "none"; }
    if (!location) return showErr("Please select your city or Virtual Demo.", demoCitySelect);
    if (!brand) return showErr("Product missing. Please reopen the form.");

    if (demoErrorMsg) {
      demoErrorMsg.textContent = "";
      demoErrorMsg.style.display = "none";
    }

    // Show confirmation immediately; send to Google Apps Script in background
    demoForm.reset();
    demoForm.style.display = "none";
    demoModalCard?.classList.add("is-confirmed");
    demoModalCard?.setAttribute("aria-labelledby", "demoConfirmedTitle");
    clearDemoSeq();
    void demoSentState?.offsetWidth;
    demoSentState?.classList.add("is-playing");
    demoSeqTimer = setTimeout(() => {
      demoSentState?.classList.remove("is-playing");
      demoSentState?.classList.add("is-done");
      if (demoModal?.classList.contains("open")) demoDoneBtn?.focus();
    }, 2150);

    fetch(DEMO_WEBHOOK_URL, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        name,
        phone,
        location,
        brand,
        source: `Product Page Book Demo (${brand})`
      })
    }).catch(() => {});
  });

  // Inline 2-Column Book Free Demo Form (before FAQs)
  const inlineDemoForm = document.getElementById("inlineDemoForm");
  const inlineDemoSuccess = document.getElementById("inlineDemoSuccess");
  const inlineDemoError = document.getElementById("inlineDemoError");
  const inlineDemoReset = document.getElementById("inlineDemoReset");
  const inlineDemoPhoneEl = document.getElementById("inlineDemoPhone");
  const inlinePhoneError = document.getElementById("inlinePhoneError");
  bindStrictPhone(inlineDemoPhoneEl, inlinePhoneError);

  inlineDemoForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameEl = document.getElementById("inlineDemoName");
    const phoneEl = inlineDemoPhoneEl;
    const cityEl = document.getElementById("inlineDemoCity");
    const prodEl = document.getElementById("inlineDemoProduct");

    const name = (nameEl?.value || "").trim();
    const phone = (phoneEl?.value || "").trim();
    const location = (cityEl?.value || "").trim();
    const brand = (prodEl?.value || "").trim();

    const showErr = (text, el) => {
      if (inlineDemoError) {
        inlineDemoError.textContent = text;
        inlineDemoError.style.display = "block";
      }
      el?.focus();
    };
    if (!name) return showErr("Please enter your full name.", nameEl);
    if (!/^\d{10}$/.test(phone)) {
      if (inlineDemoError) { inlineDemoError.textContent = ""; inlineDemoError.style.display = "none"; }
      if (inlinePhoneError) { inlinePhoneError.textContent = PHONE_ERR_MSG; inlinePhoneError.style.display = "block"; }
      phoneEl?.focus();
      return;
    }
    if (inlinePhoneError) { inlinePhoneError.textContent = ""; inlinePhoneError.style.display = "none"; }
    if (!location) return showErr("Please select your city / experience store.", cityEl);

    if (inlineDemoError) {
      inlineDemoError.textContent = "";
      inlineDemoError.style.display = "none";
    }

    inlineDemoForm.reset();
    inlineDemoForm.style.display = "none";
    inlineDemoSuccess?.classList.add("is-visible");

    fetch(DEMO_WEBHOOK_URL, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        name,
        phone,
        location,
        brand,
        source: `Product Page Inline Book Demo (${brand})`
      })
    }).catch(() => {});
  });

  inlineDemoReset?.addEventListener("click", () => {
    inlineDemoSuccess?.classList.remove("is-visible");
    if (inlineDemoForm) inlineDemoForm.style.display = "grid";
    document.getElementById("inlineDemoName")?.focus();
  });

  // Left Call FAB & Modal
  const callFab = document.getElementById("callFab");
  const callModal = document.getElementById("callModal");
  const closeCallBtn = document.getElementById("closeCallModal");
  const callOkBtn = document.getElementById("callModalOkBtn");
  let lastCallFocused = null;

  const openCallModal = (triggerEl) => {
    closeNav();
    closeDrawer();
    closeCartDrawer(false);
    closeDemoModal();
    lastCallFocused = triggerEl || document.activeElement;
    callModal?.classList.add("open");
    callModal?.removeAttribute("inert");
    callModal?.setAttribute("aria-hidden", "false");
    callFab?.setAttribute("aria-expanded", "true");
    document.body.classList.add("nav-open");
    callOkBtn?.focus();
  };

  const closeCallModal = () => {
    if (!callModal?.classList.contains("open")) return;
    callModal.classList.remove("open");
    callModal.setAttribute("aria-hidden", "true");
    callModal.setAttribute("inert", "");
    callFab?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
    if (lastCallFocused && typeof lastCallFocused.focus === "function") lastCallFocused.focus();
  };

  callFab?.addEventListener("click", () => {
    callModal?.classList.contains("open") ? closeCallModal() : openCallModal(callFab);
  });
  closeCallBtn?.addEventListener("click", closeCallModal);
  callOkBtn?.addEventListener("click", closeCallModal);
  callModal?.addEventListener("click", (e) => {
    if (e.target === callModal) closeCallModal();
  });

  // Keyboard navigation: ArrowLeft/ArrowRight in lightbox + Escape closes top-most overlay
  document.addEventListener("keydown", (e) => {
    if (lightbox?.classList.contains("open")) {
      if (e.key === "ArrowLeft") {
        setActiveGallery((currentIdx - 1 + galleryItems.length) % galleryItems.length, {
          scrollMobile: true,
          scrollLb: true
        });
        return;
      }
      if (e.key === "ArrowRight") {
        setActiveGallery((currentIdx + 1) % galleryItems.length, {
          scrollMobile: true,
          scrollLb: true
        });
        return;
      }
    }
    if (e.key !== "Escape") return;
    if (lightbox?.classList.contains("open")) closeLightbox();
    else if (callModal?.classList.contains("open")) closeCallModal();
    else if (demoModal?.classList.contains("open")) closeDemoModal();
    else if (cartDrawer?.classList.contains("open")) closeCartDrawer();
    else if (navLinks?.classList.contains("open")) closeNav();
    else if (drawer?.classList.contains("open")) closeDrawer();
  });
})();
