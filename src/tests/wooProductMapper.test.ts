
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


console.log("\nWooCommerce attributes:");

for (const product of wooProducts) {
  console.log(`\n${product.name}`);

  console.log(
    JSON.stringify(product.attributes, null, 2)
  );
}
