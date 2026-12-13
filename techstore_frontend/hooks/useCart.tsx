"use client";

import { useCallback, useState } from "react";
import {addCartItem, CartItem} from "@/services/cartService";
import { STORAGE_KEY } from "@/lib/config";

export default function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);

  const getCartItems = useCallback(() => {
    const storage = localStorage.getItem(STORAGE_KEY);
    if(storage){
      setItems(JSON.parse(storage));
    } else {
      setItems([]);
    }
  },[]);

  return { items, setItems, getCartItems, addItem: addCartItem };
}
