const PRODUCTS_URL = '/products.json';
async function requestProducts() {
  const response = await fetch(PRODUCTS_URL);
  if (!response.ok) throw new Error(`Не удалось загрузить каталог (${response.status})`);
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error('Некорректный формат каталога');
  return data;
}
export async function getProducts() { return requestProducts(); }
export async function getProductById(productId) {
  const products = await requestProducts();
  return products.find(product => String(product.id) === String(productId)) || null;
}
