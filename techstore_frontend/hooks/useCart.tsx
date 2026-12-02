"use client";

import { useCallback, useState } from "react";
import {addCartItem, CartItem} from "@/services/cartService";

export default function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);

  const getCartItems = useCallback(() => {
    const storage = localStorage.getItem("techstore-cart-items");
    if(storage){
      setItems(JSON.parse(storage));
    }
  },[]);

  return { items, setItems, getCartItems, addItem: addCartItem };
}
