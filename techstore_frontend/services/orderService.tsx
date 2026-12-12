import apiClient from "@/lib/axios"

export interface OrderResponse {
    id: number,
    totalPrice: number,
    discount: number,
    status: OrderStatus,
    finalPrice: number
}

export interface OrderItemRequest {
    productId: number,
    quantity: number
}

export interface OrderRequest {
    voucherId?: number,
    items: OrderItemRequest[]
}

export enum OrderStatus {
    SUCCESS = "SUCCESS",
    PENDING = "PENDING",
    CANCELLED = "CANCELLED"
}

export const getPreviewOrder = async (data: OrderRequest) => {
    const response = await apiClient.post("/orders/preview", data);
    return response.data.result as OrderResponse;
}

export const createOrder = async (data: OrderRequest) => {
    const response = await apiClient.post("/orders", data);
    return response.data.result as OrderResponse;
}

export const getOrderDetail = async (orderId: number) => {
    const response = await apiClient.get(`/orders/${orderId}`);
    return response.data.result as OrderResponse;
}


