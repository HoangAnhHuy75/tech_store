import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const formatPrice = (price: number | null) => {
  return price === null ? "Liên hệ" : `${price.toLocaleString("vi-VN")} VNĐ`;
}