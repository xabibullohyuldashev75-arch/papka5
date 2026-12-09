const STORAGE_KEYS = {
  cart: "zorvo_cart_v1",
  favorites: "zorvo_favorites_v1",
};

const PROMOS = [
  "1 500 000 so'mdan yuqori buyurtmalarga yetkazib berish BEPUL",
  "Yangi yugurish kolleksiyasi — yengil amortizatsiya va nafas oluvchi to'r",
  "14 kun ichida o'lchamni bepul almashtirish kafolati",
];

const IMAGES = {
  shoe1: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80",
  shoe2: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=700&q=80",
  shoe3: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=700&q=80",
  cloth1: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=700&q=80",
  cloth2: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=80",
  acc1: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=80",
  acc2: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=700&q=80",
};

// 54 ta namuna mahsulot generatori (Krossovkalar, Kiyimlar, Aksessuarlar)
function buildCatalog() {
  const items = [];
  const shoeModels = ["AeroPulse", "StrideMax", "CourtPro", "TrailGrip", "FlexRun", "VaporLite"];
  const clothModels = ["Tech Hoodie", "DryFit Tee", "Track Joggers", "Windbreaker", "Training Tank", " Fleece Crew"];
  const accModels = ["Sport Ryukzak", "Pro Kepka", "Crew Paypoq (3 juft)", "Fitnes Sumka", "Suv Idishi 750ml", "Bosh Bog'ich"];

  let id = 1;

  for (let i = 0; i < 20; i++) {
    const model = shoeModels[i % shoeModels.length];
    const variant = Math.floor(i / shoeModels.length) + 1;
    items.push({
      id: `prd-${id++}`,
      name: `${model} ${variant}00`,
      category: "Krossovkalar",
      price: 690000 + (i % 9) * 85000,
      sizes: ["40", "41", "42", "43", "44", "45"],
      image: [IMAGES.shoe1, IMAGES.shoe2, IMAGES.shoe3][i % 3],
      description: `${model} ${variant}00 yugurish va kundalik harakat uchun yumshoq taglik va mustahkam ustki qismga ega.`,
    });
  }

  for (let i = 0; i < 18; i++) {
    const model = clothModels[i % clothModels.length];
    const variant = Math.floor(i / clothModels.length) + 1;
    items.push({
      id: `prd-${id++}`,
      name: `${model} v${variant}`,
      category: "Kiyimlar",
      price: 240000 + (i % 8) * 55000,
      sizes: ["S", "M", "L", "XL"],
      image: [IMAGES.cloth1, IMAGES.cloth2][i % 2],
      description: `Namlikni tez chiqaruvchi matodan tikilgan ${model.toLowerCase()} erkin harakatlanish uchun mos.`,
    });
  }

  for (let i = 0; i < 16; i++) {
    const model = accModels[i % accModels.length];
    const variant = Math.floor(i / accModels.length) + 1;
    items.push({
      id: `prd-${id++}`,
      name: `${model} #${variant}`,
      category: "Aksessuarlar",
      price: 95000 + (i % 7) * 45000,
      sizes: ["Universal"],
      image: [IMAGES.acc1, IMAGES.acc2][i % 2],
      description: `Mashg'ulot va safarlar uchun qulay hamda chidamli ${model.toLowerCase()}.`,
    });
  }

  return items;
}

const PRODUCTS = buildCatalog();

const state = {
  promoIndex: 0,
  category: "all",
  quickQuery: "",
  sort: "default",
  cart: loadStorage(STORAGE_KEYS.cart, []),
  favorites: loadStorage(STORAGE_KEYS.favorites, []),
  drawerMode: "cart", // "cart" | "favorites" | "checkout"
  checkoutStep: 1,
  checkoutData: {
    fullName: "",
    phone: "",
    city: "Toshkent",
    address: "",
    payment: "Karta (Uzcard / Humo)",
  },
};

function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage cheklovida davom etish
  }
}

function formatUZS(amount) {
  return `${Number(amount).toLocaleString("ru-RU").replace(/,/g, " ")} so'm`;
}

// Promo bar
function renderPromo() {
  document.getElementById("promoText").textContent = PROMOS[state.promoIndex];
}

// Katalog filtrlash va saralash
function getFilteredProducts() {
  let list = PRODUCTS.slice();

  if (state.category !== "all") {
    list = list.filter((p) => p.category === state.category);
  }

  if (state.quickQuery.trim()) {
    const q = state.quickQuery.trim().toLowerCase();
    list = list.filter(
      (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    );
  }

  if (state.sort === "price-asc") list.sort((a, b) => a.price - b.price);
  if (state.sort === "price-desc") list.sort((a, b) => b.price - a.price);
  if (state.sort === "name-asc") list.sort((a, b) => a.name.localeCompare(b.name, "uz"));

  return list;
}

function renderCatalog() {
  const grid = document.getElementById("productGrid");
  const title = document.getElementById("catalogTitle");
  const subtitle = document.getElementById("catalogSubtitle");
  const items = getFilteredProducts();

  title.textContent = state.category === "all" ? "Barcha mahsulotlar" : state.category;
  subtitle.textContent = `${items.length} ta mahsulot topildi (jami ${PRODUCTS.length} ta)`;

  if (!items.length) {
    grid.innerHTML = `<p class="muted">Mos mahsulot topilmadi. Filtrlarni tozalab ko'ring.</p>`;
    return;
  }

  grid.innerHTML = items
    .map((p) => {
      const isFav = state.favorites.includes(p.id);
      return `
        <article class="card">
          <div class="card-img-wrap" data-open-product="${p.id}">
            <img src="${p.image}" alt="${p.name}" loading="lazy" />
            <button
              class="fav-toggle ${isFav ? "active" : ""}"
              data-fav="${p.id}"
              type="button"
            >${isFav ? "Saqlangan" : "Saqlash"}</button>
          </div>
          <div class="card-body">
            <span class="card-cat">${p.category}</span>
            <h3 class="card-title" data-open-product="${p.id}">${p.name}</h3>
            <p class="card-price">${formatUZS(p.price)}</p>
            <div class="card-actions">
              <button class="btn btn-primary btn-sm" data-quick-add="${p.id}" type="button">
                Savatchaga
              </button>
              <button class="btn btn-secondary btn-sm" data-open-product="${p.id}" type="button">
                Batafsil
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

// Header hisoblagichlar
function updateCounters() {
  const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById("cartCount").textContent = totalQty;
  document.getElementById("favCount").textContent = state.favorites.length;
}

// Sevimlilar
function toggleFavorite(id) {
  if (state.favorites.includes(id)) {
    state.favorites = state.favorites.filter((x) => x !== id);
  } else {
    state.favorites.push(id);
  }
  saveStorage(STORAGE_KEYS.favorites, state.favorites);
  updateCounters();
  renderCatalog();
  if (!document.getElementById("drawerBackdrop").classList.contains("hidden") && state.drawerMode === "favorites") {
    renderDrawer();
  }
}

// Savatchaga qo'shish
function addToCart(productId, size) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;
  const chosenSize = size || product.sizes[0];
  const existing = state.cart.find((i) => i.id === productId && i.size === chosenSize);

  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      size: chosenSize,
      qty: 1,
    });
  }

  saveStorage(STORAGE_KEYS.cart, state.cart);
  updateCounters();
}

// Mahsulot modali (o'lcham tanlash va validatsiya bilan)
function openProductModal(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  let selectedSize = "";
  const modal = document.getElementById("productModal");
  const container = document.getElementById("productModalContent");

  container.innerHTML = `
    <div class="modal-head">
      <h3>${product.name}</h3>
      <button class="close-btn" id="closeProductModal">&times;</button>
    </div>
    <div class="product-detail-grid">
      <img src="${product.image}" alt="${product.name}" />
      <div>
        <span class="card-cat">${product.category}</span>
        <p class="card-price" style="font-size:1.25rem;margin:0.4rem 0;">${formatUZS(product.price)}</p>
        <p class="muted">${product.description}</p>
        <p style="margin-top:0.8rem;font-weight:600;">O'lchamni tanlang:</p>
        <div class="size-group" id="modalSizeGroup">
          ${product.sizes
            .map((sz) => `<button type="button" class="size-pill" data-size="${sz}">${sz}</button>`)
            .join("")}
        </div>
        <p class="error-text" id="sizeError"></p>
        <button class="btn btn-primary" id="modalAddBtn" type="button" style="width:100%;">
          Savatchaga qo'shish
        </button>
      </div>
    </div>
  `;

  modal.classList.remove("hidden");

  document.getElementById("closeProductModal").onclick = () => modal.classList.add("hidden");

  container.querySelectorAll(".size-pill").forEach((btn) => {
    btn.onclick = () => {
      container.querySelectorAll(".size-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedSize = btn.dataset.size;
      document.getElementById("sizeError").textContent = "";
    };
  });

  document.getElementById("modalAddBtn").onclick = () => {
    if (!selectedSize) {
      document.getElementById("sizeError").textContent = "Iltimos, avval o'lchamni tanlang!";
      return;
    }
    addToCart(product.id, selectedSize);
    modal.classList.add("hidden");
    openDrawer("cart");
  };
}

// Qidiruv modali
function openSearchModal() {
  const modal = document.getElementById("searchModal");
  const input = document.getElementById("searchModalInput");
  modal.classList.remove("hidden");
  input.value = "";
  input.focus();
  renderSearchResults("");
}

function renderSearchResults(query) {
  const q = query.trim().toLowerCase();
  const meta = document.getElementById("searchMeta");
  const box = document.getElementById("searchResults");

  const matches = q
    ? PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      )
    : PRODUCTS.slice(0, 8);

  meta.textContent = q
    ? `"${query}" bo'yicha ${matches.length} ta natija`
    : `Ommabop mahsulotlar (${matches.length} / ${PRODUCTS.length})`;

  box.innerHTML = matches
    .map(
      (p) => `
      <div class="card">
        <div class="card-img-wrap" data-open-product="${p.id}">
          <img src="${p.image}" alt="${p.name}" loading="lazy" />
        </div>
        <div class="card-body">
          <span class="card-cat">${p.category}</span>
          <strong class="card-title" data-open-product="${p.id}">${p.name}</strong>
          <span class="card-price">${formatUZS(p.price)}</span>
        </div>
      </div>
    `
    )
    .join("");
}

// Drawer (Savatcha, Sevimlilar, 4 bosqichli Checkout)
function openDrawer(mode) {
  state.drawerMode = mode;
  if (mode === "checkout") state.checkoutStep = 1;
  document.getElementById("drawerBackdrop").classList.remove("hidden");
  renderDrawer();
}

function closeDrawer() {
  document.getElementById("drawerBackdrop").classList.add("hidden");
}

function getCartSubtotal() {
  return state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function renderDrawer() {
  const titleEl = document.getElementById("drawerTitle");
  const bodyEl = document.getElementById("drawerBody");
  const footerEl = document.getElementById("drawerFooter");

  if (state.drawerMode === "cart") {
    titleEl.textContent = "Savatcha";
    if (!state.cart.length) {
      bodyEl.innerHTML = `<p class="muted">Savatchangiz hozircha bo'sh.</p>`;
      footerEl.innerHTML = `<button class="btn btn-primary" id="continueShopBtn">Xaridni boshlash</button>`;
      document.getElementById("continueShopBtn").onclick = closeDrawer;
      return;
    }

    bodyEl.innerHTML = state.cart
      .map(
        (item, idx) => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" />
          <div style="flex:1;">
            <strong>${item.name}</strong>
            <div class="muted">O'lcham: ${item.size}</div>
            <div><strong>${formatUZS(item.price * item.qty)}</strong></div>
            <div class="qty-box">
              <button type="button" data-qty="${idx}" data-delta="-1">-</button>
              <span>${item.qty}</span>
              <button type="button" data-qty="${idx}" data-delta="1">+</button>
              <button type="button" class="btn btn-secondary btn-sm" data-remove="${idx}" style="margin-left:auto;">
                O'chirish
              </button>
            </div>
          </div>
        </div>
      `
      )
      .join("");

    const subtotal = getCartSubtotal();
    const delivery = subtotal >= 1500000 ? 0 : 35000;
    footerEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;">
        <span>Yetkazib berish:</span>
        <strong>${delivery === 0 ? "BEPUL" : formatUZS(delivery)}</strong>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:1.05rem;">
        <span>Jami:</span>
        <strong>${formatUZS(subtotal + delivery)}</strong>
      </div>
      <button class="btn btn-primary" id="startCheckoutBtn">Buyurtma berish</button>
    `;

    bodyEl.querySelectorAll("[data-qty]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.qty);
        const delta = Number(btn.dataset.delta);
        state.cart[idx].qty += delta;
        if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
        saveStorage(STORAGE_KEYS.cart, state.cart);
        updateCounters();
        renderDrawer();
      };
    });

    bodyEl.querySelectorAll("[data-remove]").forEach((btn) => {
      btn.onclick = () => {
        state.cart.splice(Number(btn.dataset.remove), 1);
        saveStorage(STORAGE_KEYS.cart, state.cart);
        updateCounters();
        renderDrawer();
      };
    });

    document.getElementById("startCheckoutBtn").onclick = () => {
      state.drawerMode = "checkout";
      state.checkoutStep = 1;
      renderDrawer();
    };
  } else if (state.drawerMode === "favorites") {
    titleEl.textContent = "Sevimlilar";
    const favItems = PRODUCTS.filter((p) => state.favorites.includes(p.id));
    if (!favItems.length) {
      bodyEl.innerHTML = `<p class="muted">Saqlangan mahsulotlar yo'q.</p>`;
      footerEl.innerHTML = "";
      return;
    }

    bodyEl.innerHTML = favItems
      .map(
        (p) => `
        <div class="cart-item">
          <img src="${p.image}" alt="${p.name}" />
          <div style="flex:1;">
            <strong>${p.name}</strong>
            <div class="muted">${formatUZS(p.price)}</div>
            <div class="card-actions">
              <button class="btn btn-primary btn-sm" data-fav-add="${p.id}">Savatchaga</button>
              <button class="btn btn-secondary btn-sm" data-fav="${p.id}">Olib tashlash</button>
            </div>
          </div>
        </div>
      `
      )
      .join("");

    footerEl.innerHTML = "";

    bodyEl.querySelectorAll("[data-fav-add]").forEach((btn) => {
      btn.onclick = () => {
        addToCart(btn.dataset.favAdd);
        openDrawer("cart");
      };
    });

    bodyEl.querySelectorAll("[data-fav]").forEach((btn) => {
      btn.onclick = () => toggleFavorite(btn.dataset.fav);
    });
  } else if (state.drawerMode === "checkout") {
    renderCheckout(titleEl, bodyEl, footerEl);
  }
}

function renderCheckout(titleEl, bodyEl, footerEl) {
  const step = state.checkoutStep;
  titleEl.textContent = `Buyurtma (${step}/4 bosqich)`;
  footerEl.innerHTML = "";

  if (step === 1) {
    bodyEl.innerHTML = `
      <div class="checkout-step">
        <h4>1. Aloqa ma'lumotlari</h4>
        <label>Ism familiya
          <input class="input" style="width:100%" id="chkName" value="${state.checkoutData.fullName}" placeholder="Jasur Karimov" />
        </label>
        <label>Telefon raqam
          <input class="input" style="width:100%" id="chkPhone" value="${state.checkoutData.phone}" placeholder="+998 90 123 45 67" />
        </label>
        <p class="error-text" id="chkError"></p>
      </div>
    `;
    footerEl.innerHTML = `
      <button class="btn btn-secondary" id="backToCartBtn">Savatchaga qaytish</button>
      <button class="btn btn-primary" id="nextStepBtn">Davom etish</button>
    `;
    document.getElementById("backToCartBtn").onclick = () => openDrawer("cart");
    document.getElementById("nextStepBtn").onclick = () => {
      const name = document.getElementById("chkName").value.trim();
      const phone = document.getElementById("chkPhone").value.trim();
      if (!name || phone.length < 7) {
        document.getElementById("chkError").textContent = "Ism va telefon raqamni to'g'ri kiriting.";
        return;
      }
      state.checkoutData.fullName = name;
      state.checkoutData.phone = phone;
      state.checkoutStep = 2;
      renderDrawer();
    };
  } else if (step === 2) {
    bodyEl.innerHTML = `
      <div class="checkout-step">
        <h4>2. Yetkazib berish manzili</h4>
        <label>Shahar / Viloyat
          <select class="select" style="width:100%" id="chkCity">
            ${["Toshkent", "Samarqand", "Buxoro", "Farg'ona", "Andijon", "Namangan"]
              .map((c) => `<option ${state.checkoutData.city === c ? "selected" : ""}>${c}</option>`)
              .join("")}
          </select>
        </label>
        <label>Ko'cha va uy
          <input class="input" style="width:100%" id="chkAddress" value="${state.checkoutData.address}" placeholder="Amir Temur ko'chasi, 15-uy" />
        </label>
        <p class="error-text" id="chkError"></p>
      </div>
    `;
    footerEl.innerHTML = `
      <button class="btn btn-secondary" id="prevStepBtn">Orqaga</button>
      <button class="btn btn-primary" id="nextStepBtn">Davom etish</button>
    `;
    document.getElementById("prevStepBtn").onclick = () => {
      state.checkoutStep = 1;
      renderDrawer();
    };
    document.getElementById("nextStepBtn").onclick = () => {
      const address = document.getElementById("chkAddress").value.trim();
      if (!address) {
        document.getElementById("chkError").textContent = "Manzilni kiriting.";
        return;
      }
      state.checkoutData.city = document.getElementById("chkCity").value;
      state.checkoutData.address = address;
      state.checkoutStep = 3;
      renderDrawer();
    };
  } else if (step === 3) {
    const subtotal = getCartSubtotal();
    const delivery = subtotal >= 1500000 ? 0 : 35000;
    bodyEl.innerHTML = `
      <div class="checkout-step">
        <h4>3. To'lov usuli va tekshiruv</h4>
        <label>To'lov turi
          <select class="select" style="width:100%" id="chkPayment">
            ${["Karta (Uzcard / Humo)", "Naqd pul (kuryerga)", "Click / Payme (demo)"]
              .map((m) => `<option ${state.checkoutData.payment === m ? "selected" : ""}>${m}</option>`)
              .join("")}
          </select>
        </label>
        <div class="cart-item" style="flex-direction:column;align-items:flex-start;">
          <div><strong>Xaridor:</strong> ${state.checkoutData.fullName} (${state.checkoutData.phone})</div>
          <div><strong>Manzil:</strong> ${state.checkoutData.city}, ${state.checkoutData.address}</div>
          <div><strong>Jami to'lov:</strong> ${formatUZS(subtotal + delivery)}</div>
        </div>
      </div>
    `;
    footerEl.innerHTML = `
      <button class="btn btn-secondary" id="prevStepBtn">Orqaga</button>
      <button class="btn btn-primary" id="confirmOrderBtn">Buyurtmani tasdiqlash</button>
    `;
    document.getElementById("prevStepBtn").onclick = () => {
      state.checkoutStep = 2;
      renderDrawer();
    };
    document.getElementById("confirmOrderBtn").onclick = () => {
      state.checkoutData.payment = document.getElementById("chkPayment").value;
      state.cart = [];
      saveStorage(STORAGE_KEYS.cart, state.cart);
      updateCounters();
      state.checkoutStep = 4;
      renderDrawer();
    };
  } else {
    const orderNum = `ZRV-${Math.floor(100000 + Math.random() * 900000)}`;
    bodyEl.innerHTML = `
      <div class="checkout-step">
        <h4>4. Buyurtma qabul qilindi (Demo)</h4>
        <p>Buyurtma raqami: <strong>${orderNum}</strong></p>
        <p class="muted">Hurmatli ${state.checkoutData.fullName}, buyurtmangiz ${state.checkoutData.city} bo'yicha rasmiylashtirildi.</p>
      </div>
    `;
    footerEl.innerHTML = `<button class="btn btn-primary" id="finishBtn">Katalogga qaytish</button>`;
    document.getElementById("finishBtn").onclick = closeDrawer;
  }
}

// Hodisalarni ulash
document.addEventListener("DOMContentLoaded", () => {
  renderPromo();
  renderCatalog();
  updateCounters();

  document.getElementById("prevPromo").onclick = () => {
    state.promoIndex = (state.promoIndex - 1 + PROMOS.length) % PROMOS.length;
    renderPromo();
  };
  document.getElementById("nextPromo").onclick = () => {
    state.promoIndex = (state.promoIndex + 1) % PROMOS.length;
    renderPromo();
  };

  document.querySelectorAll(".nav-link").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".nav-link").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.category = btn.dataset.category;
      renderCatalog();
    };
  });

  document.getElementById("logoReset").onclick = (e) => {
    e.preventDefault();
    state.category = "all";
    state.quickQuery = "";
    state.sort = "default";
    document.getElementById("quickFilterInput").value = "";
    document.getElementById("sortSelect").value = "default";
    document.querySelectorAll(".nav-link").forEach((b) => {
      b.classList.toggle("active", b.dataset.category === "all");
    });
    renderCatalog();
  };

  document.getElementById("quickFilterInput").oninput = (e) => {
    state.quickQuery = e.target.value;
    renderCatalog();
  };

  document.getElementById("sortSelect").onchange = (e) => {
    state.sort = e.target.value;
    renderCatalog();
  };

  document.getElementById("heroFeaturedBtn").onclick = () => {
    state.category = "Krossovkalar";
    document.querySelectorAll(".nav-link").forEach((b) => {
      b.classList.toggle("active", b.dataset.category === "Krossovkalar");
    });
    renderCatalog();
    document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
  };

  document.getElementById("productGrid").onclick = (e) => {
    const favBtn = e.target.closest("[data-fav]");
    if (favBtn) {
      toggleFavorite(favBtn.dataset.fav);
      return;
    }
    const quickAddBtn = e.target.closest("[data-quick-add]");
    if (quickAddBtn) {
      addToCart(quickAddBtn.dataset.quickAdd);
      openDrawer("cart");
      return;
    }
    const openEl = e.target.closest("[data-open-product]");
    if (openEl) {
      openProductModal(openEl.dataset.openProduct);
    }
  };

  document.getElementById("searchResults").onclick = (e) => {
    const openEl = e.target.closest("[data-open-product]");
    if (openEl) {
      document.getElementById("searchModal").classList.add("hidden");
      openProductModal(openEl.dataset.openProduct);
    }
  };

  document.getElementById("openSearchBtn").onclick = openSearchModal;
  document.getElementById("searchModalInput").oninput = (e) => renderSearchResults(e.target.value);

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.onclick = () => {
      document.getElementById(btn.dataset.close).classList.add("hidden");
    };
  });

  document.getElementById("openCartBtn").onclick = () => openDrawer("cart");
  document.getElementById("openFavBtn").onclick = () => openDrawer("favorites");
  document.getElementById("closeDrawerBtn").onclick = closeDrawer;
  document.getElementById("drawerBackdrop").onclick = (e) => {
    if (e.target.id === "drawerBackdrop") closeDrawer();
  };
});