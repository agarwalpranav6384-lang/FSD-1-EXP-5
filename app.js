const catalogProduct = {
  name: "Premium Headphones",
  category: "Electronics",
  description:
    "A premium audio product modeled with nested variants and reviews to demonstrate stock methods and aggregation-ready data.",
  variants: [
    {
      sku: "HP-BL-001",
      color: "Black",
      price: 199.99,
      stock: 15
    },
    {
      sku: "HP-WH-001",
      color: "White",
      price: 209.99,
      stock: 8
    }
  ],
  reviews: [
    {
      userId: "65f4a8b7c1e6a8c1f4b8c7d1",
      rating: 5,
      comment: "Excellent sound quality"
    }
  ]
};

function getAverageRating() {
  const total = catalogProduct.reviews.reduce((sum, review) => sum + review.rating, 0);
  return catalogProduct.reviews.length ? +(total / catalogProduct.reviews.length).toFixed(1) : 0;
}

function getTotalStock() {
  return catalogProduct.variants.reduce((sum, variant) => sum + variant.stock, 0);
}

function getAverageVariantPrice() {
  const total = catalogProduct.variants.reduce((sum, variant) => sum + variant.price, 0);
  return +(total / catalogProduct.variants.length).toFixed(2);
}

function adjustStock(sku, delta) {
  const variant = catalogProduct.variants.find((item) => item.sku === sku);
  if (!variant) {
    return;
  }

  variant.stock = Math.max(0, variant.stock + delta);
  render();
}

function createMetric(label, value) {
  return `
    <article class="metric-tile">
      <span class="metric-label">${label}</span>
      <strong class="metric-value">${value}</strong>
    </article>
  `;
}

function renderMetrics() {
  const metrics = [
    createMetric("Variants", catalogProduct.variants.length),
    createMetric("Total Stock", getTotalStock()),
    createMetric("Average Price", `$${getAverageVariantPrice()}`),
    createMetric("Average Rating", `${getAverageRating()} / 5`)
  ];

  document.getElementById("metricsGrid").innerHTML = metrics.join("");
}

function renderVariants() {
  const markup = catalogProduct.variants
    .map((variant) => {
      const stockClass = variant.stock <= 5 ? "low" : "ok";
      return `
        <article class="variant-card">
          <h3>${variant.color} Variant</h3>
          <div class="variant-meta">
            <span>SKU: ${variant.sku}</span>
            <span>Price: $${variant.price}</span>
            <span class="stock-tag ${stockClass}">Stock: ${variant.stock}</span>
          </div>
          <div class="variant-actions">
            <button type="button" onclick="adjustStock('${variant.sku}', -1)">Sell One</button>
            <button type="button" class="secondary-btn" onclick="adjustStock('${variant.sku}', 5)">Restock +5</button>
          </div>
        </article>
      `;
    })
    .join("");

  document.getElementById("variantGrid").innerHTML = markup;
}

function renderReviews() {
  const markup = catalogProduct.reviews
    .map((review) => {
      return `
        <article class="review-item">
          <h3>${review.userId}</h3>
          <p class="rating-line">${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}</p>
          <p>${review.comment}</p>
        </article>
      `;
    })
    .join("");

  document.getElementById("reviewList").innerHTML = markup;
}

function renderAnalytics() {
  const highestPricedVariant = [...catalogProduct.variants].sort((a, b) => b.price - a.price)[0];
  const lowestStockVariant = [...catalogProduct.variants].sort((a, b) => a.stock - b.stock)[0];
  const analyticsMarkup = [
    {
      title: "Price Aggregation",
      detail: `Average variant price is $${getAverageVariantPrice()} in ${catalogProduct.category}.`
    },
    {
      title: "Inventory Summary",
      detail: `Total stock across all SKUs is ${getTotalStock()} units.`
    },
    {
      title: "Top Price Point",
      detail: `${highestPricedVariant.color} is the highest priced variant at $${highestPricedVariant.price}.`
    },
    {
      title: "Restock Priority",
      detail: `${lowestStockVariant.color} should be prioritized next with ${lowestStockVariant.stock} items left.`
    }
  ]
    .map((item) => {
      return `
        <article class="analytics-item">
          <h3>${item.title}</h3>
          <p>${item.detail}</p>
        </article>
      `;
    })
    .join("");

  document.getElementById("analyticsList").innerHTML = analyticsMarkup;
}

function renderJsonPreview() {
  const preview = {
    name: catalogProduct.name,
    category: catalogProduct.category,
    variants: catalogProduct.variants,
    reviews: catalogProduct.reviews,
    avgRating: getAverageRating()
  };

  document.getElementById("jsonPreview").textContent = JSON.stringify(preview, null, 2);
}

function renderProductMeta() {
  document.getElementById("productName").textContent = catalogProduct.name;
  document.getElementById("productCategory").textContent = catalogProduct.category;
  document.getElementById("productDescription").textContent = catalogProduct.description;
}

function render() {
  renderProductMeta();
  renderMetrics();
  renderVariants();
  renderReviews();
  renderAnalytics();
  renderJsonPreview();
}

document.getElementById("reviewForm").addEventListener("submit", (event) => {
  event.preventDefault();

  catalogProduct.reviews.unshift({
    userId: document.getElementById("userId").value.trim(),
    rating: Number(document.getElementById("rating").value),
    comment: document.getElementById("comment").value.trim()
  });

  event.target.reset();
  render();
});

render();