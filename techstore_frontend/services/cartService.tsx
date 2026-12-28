
import type { ProductResponse } from "@/services/productService";
import { STORAGE_KEY } from "@/lib/config";

export interface CartItem {
  product: ProductResponse;
  quantity: number;
}

let cartItems: CartItem[] = [];

// Đọc trạng thái mới nhất từ localStorage trước khi cập nhật giỏ hàng.
function loadCart(): CartItem[] {
  try {
    const storedItems = window.localStorage.getItem(STORAGE_KEY);
    if (!storedItems) {
      cartItems = [];
      return cartItems;
    }

    const parsedItems: unknown = JSON.parse(storedItems);
    if (Array.isArray(parsedItems)) {
      cartItems = parsedItems as CartItem[];
    }
  } catch (error) {
    console.error("Không thể đọc giỏ hàng:", error);
  }

  return cartItems;
}

// Lưu giỏ hàng vào localStorage
function saveCart(items: CartItem[]) {
  cartItems = items;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error("Không thể lưu giỏ hàng:", error);
  }
}

export function clearCart() {
  cartItems = [];
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("Không thể xóa giỏ hàng:", error);
  }
}

// Thêm sản phẩm vào giỏ hàng
export function addCartItem(product: ProductResponse, quantity: number) {
  const currentItems = loadCart();
  const currentItem = currentItems.find(
    (item) => item.product.id === product.id,
  );
  if (currentItem) {
    saveCart(currentItems.map((item) =>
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
    ...currentItems,
    { product, quantity: Math.min(quantity, product.quantity) },
  ]);
}

// Cập nhật số lượng sản phẩm trong giỏ hàng
export function updateCartItemQuantity(
  productId: number | string,
  quantity: number,
): CartItem[] {
  const currentItems = loadCart();
  const updatedItems = currentItems
    .map((item) => {
      if (item.product.id !== productId) return item;
      const maxQty = item.product.quantity ?? quantity;
      const clampedQty = Math.min(Math.max(quantity, 1), maxQty);
      return { ...item, quantity: clampedQty };
    })
    .filter((item) => item.quantity > 0);

  saveCart(updatedItems);
  return updatedItems;
}

// Xóa sản phẩm khỏi giỏ hàng
export function removeCartItem(productId: number | string): CartItem[] {
  const currentItems = loadCart();
  const updatedItems = currentItems.filter(
    (item) => item.product.id !== productId,
  );
  saveCart(updatedItems);
  return updatedItems;
}
