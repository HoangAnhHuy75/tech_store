
import type { Product } from "@/services/productService";
import { STORAGE_KEY } from "@/lib/config";

export interface CartItem {
  product: Product;
  quantity: number;
}

let cartItems: CartItem[] = [];

// Lưu giỏ hàng vào localStorage
function saveCart(items: CartItem[]) {
  cartItems = items;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error("Không thể lưu giỏ hàng:", error);
  }
}

// Thêm sản phẩm vào giỏ hàng
export function addCartItem(product: Product, quantity: number) {
  const currentItem = cartItems.find(
    (item) => item.product.id === product.id,
  );
  if (currentItem) {
    saveCart(cartItems.map((item) =>
      item.product.id === product.id ? {
        ...item,
        product,
        quantity: Math.min(
          item.quantity + quantity,
          product.quantity,
        )
      } : item)
    );
    return;
  }
  saveCart([
    ...cartItems,
    { product, quantity: Math.min(quantity, product.quantity) },
  ]);
}
