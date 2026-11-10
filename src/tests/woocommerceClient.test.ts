
import {
  fetchWooProducts
} from "../services/woocommerceClient.js";

const products = await fetchWooProducts(1, 5);

console.log("Products received:", products.length);

console.table(
  products.map((product) => ({
    id: product.id,
    name: product.name,
    price: product.price,
    stock: product.stock_status,
    categories: product.categories
      .map((category) => category.name)
      .join(", ")
  }))
);

console.log("PASS: WooCommerce API connection");
