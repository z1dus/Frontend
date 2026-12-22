
document.addEventListener("DOMContentLoaded", () => {
  const catalog = document.querySelector("#productsCatalog");

  if (!catalog || !Array.isArray(products)) return;

  catalog.textContent = "";

  products.forEach(product => {
    const column = document.createElement("div");
    column.classList.add("col-12", "col-md-6", "col-lg-4");
    column.dataset.productId = product.id;
    column.dataset.category = product.category;

    const card = document.createElement("div");
    card.classList.add("card", "h-100", "shadow-sm");

    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.imageAlt;
    image.classList.add("card-img-top");

    const body = document.createElement("div");
    body.classList.add("card-body", "d-flex", "flex-column");

    const headingRow = document.createElement("div");
    headingRow.classList.add(
      "d-flex",
      "justify-content-between",
      "align-items-start",
      "mb-3"
    );

    const title = document.createElement("h2");
    title.classList.add("card-title", "h5");
    title.textContent = product.title;

    const badge = document.createElement("span");
    badge.className = `badge ${product.badgeClass}`;
    badge.textContent = product.badge;

    headingRow.append(title, badge);

    const description = document.createElement("p");
    description.classList.add("card-text", "text-muted");
    description.textContent = product.description;

    const price = document.createElement("p");
    price.classList.add("fw-bold", "fs-5", "mt-auto");
    price.textContent = `${product.price} руб.`;

    const actions = document.createElement("div");
    actions.classList.add("d-flex", "gap-2");

    const details = document.createElement("a");
    details.classList.add("btn", "btn-primary");
    details.href = product.link;
    details.textContent = "Подробнее";

    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.classList.add("btn", "btn-outline-primary");
    addButton.textContent = "В корзину";
    addButton.dataset.addToCart = product.id;

    if (!product.isAvailable) {
      addButton.disabled = true;
      addButton.textContent = "Нет в наличии";
    }

    actions.append(details, addButton);
    body.append(headingRow, description, price, actions);
    card.append(image, body);
    column.append(card);

    catalog.append(column);
  });
});
