
import { fetchWooProducts } from "../services/woocommerceClient.js";
import { mapWooProduct } from "../services/wooProductMapper.js";

const wooProducts = await fetchWooProducts(1, 5);

const mappedProducts = wooProducts
  .map(mapWooProduct)
  .filter((product) => product !== null);

console.table(
  mappedProducts.map((product) => ({
    id: product.id,
    name: product.name,
    collection: product.collection,
    materials: product.materials.join(", "),
    price: product.price,
    url: product.productUrl
  }))
);

if (mappedProducts.length === 0) {
  throw new Error("FAIL: No WooCommerce products mapped");
}

console.log("PASS: WooCommerce product mapping");
