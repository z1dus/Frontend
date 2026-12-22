document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const STORAGE_KEY = "nopain-cart-v1";
  const catalog = document.querySelector("main .row.g-4");
  if (!catalog) return;

  const cards = Array.from(catalog.children).map((column, index) => {
    const card = column.querySelector(".card");
    if (!card) return null;

    const title = card.querySelector(".card-title")?.textContent.trim() || `Товар ${index + 1}`;
    const description = card.querySelector(".card-text")?.textContent.trim() || "";
    const priceText = card.querySelector(".fw-bold")?.textContent || "";
    const price = Number(priceText.replace(/[^\d]/g, ""));
    const badge = card.querySelector(".badge")?.textContent.trim() || "";
    const image = card.querySelector("img")?.getAttribute("src") || "";
    const details = card.querySelector('a[href*="product.html"]')?.getAttribute("href") || "product.html";

    const category = column.dataset.category || "training";

    const product = { id: String(column.dataset.productId || `product-${index + 1}`), title, description, price, badge, image, details, category };
    column.dataset.productId = product.id;

    const actions = card.querySelector(".card-body .d-flex.gap-2");
    if (actions && !actions.querySelector("[data-add-to-cart]")) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn-outline-primary";
      button.textContent = "В корзину";
      button.dataset.addToCart = product.id;
      actions.append(button);
    }
    return product;
  }).filter(Boolean);

  if (!cards.length) return;

  let cart = loadCart();

  function loadCart() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(parsed) ? parsed.filter(item =>
        item && typeof item.id === "string" && Number.isInteger(item.quantity) && item.quantity > 0
      ) : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {}
  }

  const toolbar = document.createElement("section");
  toolbar.className = "catalog-tools mb-4";
  toolbar.innerHTML = `
    <div class="row g-3 align-items-end">
      <div class="col-12 col-md-5">
        <label class="form-label" for="catalogSearch">Поиск по каталогу</label>
        <input class="form-control" id="catalogSearch" type="search" placeholder="Название или описание…">
      </div>
      <div class="col-6 col-md-3">
        <label class="form-label" for="catalogCategory">Категория</label>
        <select class="form-select" id="catalogCategory">
          <option value="all">Все товары</option>
          <option value="training">Программы тренировок</option>
          <option value="nutrition">Рационы питания</option>
        </select>
      </div>
      <div class="col-6 col-md-4">
        <label class="form-label" for="catalogSort">Сортировка</label>
        <select class="form-select" id="catalogSort">
          <option value="default">По умолчанию</option>
          <option value="price-asc">Сначала дешевле</option>
          <option value="price-desc">Сначала дороже</option>
          <option value="title">По названию</option>
        </select>
      </div>
      <div class="col-12 d-flex flex-wrap align-items-center justify-content-between gap-2">
        <span class="small text-muted" id="catalogResultCount" aria-live="polite"></span>
        <button class="btn btn-primary" type="button" data-open-cart>
          Корзина <span class="badge bg-light text-dark ms-1" id="cartCount">0</span>
          <span class="ms-1" id="cartTotal">0 руб.</span>
        </button>
      </div>
    </div>`;
  catalog.parentElement.insertBefore(toolbar, catalog);

  const search = toolbar.querySelector("#catalogSearch");
  const category = toolbar.querySelector("#catalogCategory");
  const sort = toolbar.querySelector("#catalogSort");
  const resultCount = toolbar.querySelector("#catalogResultCount");

  // Создаём модальное окно корзины
  const modal = document.createElement("div");
  modal.className = "modal fade";
  modal.id = "shoppingCartModal";
  modal.tabIndex = -1;
  modal.setAttribute("aria-labelledby", "shoppingCartTitle");
  modal.setAttribute("aria-hidden", "true");
  modal.innerHTML = `
    <div class="modal-dialog modal-lg modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h2 class="modal-title h5" id="shoppingCartTitle">Корзина</h2>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Закрыть"></button>
        </div>
        <div class="modal-body" id="cartContent"></div>
        <div class="modal-footer justify-content-between">
          <strong id="cartGrandTotal">Итого: 0 руб.</strong>
          <div class="d-flex gap-2">
            <button type="button" class="btn btn-outline-secondary" data-clear-cart>Очистить</button>
            <button type="button" class="btn btn-primary" data-checkout>Оформить заказ</button>
          </div>
        </div>
      </div>
    </div>`;
  document.body.append(modal);

  const cartModal = window.bootstrap?.Modal
    ? window.bootstrap.Modal.getOrCreateInstance(modal)
    : null;

  function money(value) {
    return `${new Intl.NumberFormat("ru-RU").format(value)} руб.`;
  }

  function cartLines() {
    return cart.map(item => {
      const product = cards.find(card => card.id === item.id);
      return product ? { ...product, quantity: item.quantity } : null;
    }).filter(Boolean);
  }

  function totals() {
    const lines = cartLines();
    return {
      count: lines.reduce((sum, item) => sum + item.quantity, 0),
      sum: lines.reduce((sum, item) => sum + item.price * item.quantity, 0)
    };
  }

  function renderCart() {
    const { count, sum } = totals();
    toolbar.querySelector("#cartCount").textContent = count;
    toolbar.querySelector("#cartTotal").textContent = money(sum);
    modal.querySelector("#cartGrandTotal").textContent = `Итого: ${money(sum)}`;

    const content = modal.querySelector("#cartContent");
    const lines = cartLines();

    if (!lines.length) {
      content.innerHTML = '<p class="text-muted mb-0">Корзина пока пуста. Добавьте понравившуюся программу из каталога.</p>';
      return;
    }

    content.innerHTML = lines.map(item => `
      <div class="cart-line d-flex flex-wrap align-items-center gap-3 py-3 border-bottom" data-cart-line="${item.id}">
        <div class="flex-grow-1">
          <strong>${escapeHtml(item.title)}</strong>
          <div class="small text-muted">${money(item.price)} за единицу</div>
        </div>
        <div class="btn-group btn-group-sm" role="group" aria-label="Количество">
          <button class="btn btn-outline-secondary" type="button" data-quantity="-1" data-id="${item.id}" aria-label="Уменьшить">−</button>
          <span class="px-3 align-self-center">${item.quantity}</span>
          <button class="btn btn-outline-secondary" type="button" data-quantity="1" data-id="${item.id}" aria-label="Увеличить">+</button>
        </div>
        <strong>${money(item.price * item.quantity)}</strong>
        <button class="btn btn-sm btn-outline-danger" type="button" data-remove="${item.id}">Удалить</button>
      </div>`).join("");
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function renderCatalog() {
    const query = search.value.trim().toLocaleLowerCase("ru");
    const selectedCategory = category.value;
    const sortMode = sort.value;

    let visible = cards.filter(product => {
      const matchesText = `${product.title} ${product.description} ${product.badge}`
        .toLocaleLowerCase("ru").includes(query);
      const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
      return matchesText && matchesCategory;
    });

    if (sortMode === "price-asc") visible.sort((a, b) => a.price - b.price);
    if (sortMode === "price-desc") visible.sort((a, b) => b.price - a.price);
    if (sortMode === "title") visible.sort((a, b) => a.title.localeCompare(b.title, "ru"));

    const visibleIds = new Set(visible.map(product => product.id));

    cards.forEach(product => {
      const column = catalog.querySelector(`[data-product-id="${product.id}"]`);
      if (column) column.hidden = !visibleIds.has(product.id);
    });

    visible.forEach(product => {
      const column = catalog.querySelector(`[data-product-id="${product.id}"]`);
      if (column) catalog.append(column);
    });

    resultCount.textContent = `Найдено товаров: ${visible.length} из ${cards.length}`;
  }

  function addToCart(id) {
    const item = cart.find(entry => entry.id === id);
    if (item) item.quantity += 1;
    else cart.push({ id, quantity: 1 });

    saveCart();
    renderCart();

    const product = cards.find(entry => entry.id === id);
    announce(`${product?.title || "Товар"} добавлен в корзину`);
  }

  let toastTimer;

  function announce(message) {
    let toast = document.getElementById("catalogToast");

    if (!toast) {
      toast = document.createElement("div");
      toast.id = "catalogToast";
      toast.className = "catalog-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.append(toast);
    }

    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }

  catalog.addEventListener("click", event => {
    const button = event.target.closest("[data-add-to-cart]");
    if (button) addToCart(button.dataset.addToCart);
  });

  toolbar.addEventListener("click", event => {
    if (event.target.closest("[data-open-cart]")) {
      renderCart();

      if (cartModal) {
        cartModal.show();
      } else {
        announce("Для открытия корзины подключите Bootstrap Bundle JS");
      }
    }
  });

  modal.addEventListener("click", event => {
    const quantityButton = event.target.closest("[data-quantity]");
    const removeButton = event.target.closest("[data-remove]");

    if (quantityButton) {
      const item = cart.find(entry => entry.id === quantityButton.dataset.id);

      if (item) {
        item.quantity += Number(quantityButton.dataset.quantity);
        if (item.quantity <= 0) {
          cart = cart.filter(entry => entry.id !== item.id);
        }
      }

      saveCart();
      renderCart();
    }

    if (removeButton) {
      cart = cart.filter(entry => entry.id !== removeButton.dataset.remove);
      saveCart();
      renderCart();
    }

    if (event.target.closest("[data-clear-cart]")) {
      cart = [];
      saveCart();
      renderCart();
    }

    if (event.target.closest("[data-checkout]")) {
      if (!cart.length) {
        announce("Сначала добавьте товары в корзину");
        return;
      }

      const order = cartLines().map(item => `${item.title} × ${item.quantity}`).join("\n");
      const total = money(totals().sum);

      alert(`Состав заказа:\n${order}\n\nИтого: ${total}\n\nДля подтверждения заполните форму заявки на сайте.`);
      cartModal?.hide();
      window.location.href = "order.html";
    }
  });

  [search, category, sort].forEach(control => {
    control.addEventListener(control === search ? "input" : "change", renderCatalog);
  });

  renderCatalog();
  renderCart();
});
