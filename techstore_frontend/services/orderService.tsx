import apiClient from "@/lib/axios"

export interface OrderResponse {
    id: number,
    totalPrice: number,
    discount: number,
    status: OrderStatus,
    paymentMethod: PaymentMethod | null,
    finalPrice: number
}

export interface OrderItemRequest {
    productId: number,
    quantity: number
}

export enum PaymentMethod {
    COD = "COD",
    SEPAY = "SEPAY"
}

export interface PreviewOrderRequest {
    voucherId?: number,
    items: OrderItemRequest[]
}

export interface OrderRequest extends PreviewOrderRequest {
    paymentMethod: PaymentMethod,
}

export enum OrderStatus {
    SUCCESS = "SUCCESS",
    PENDING = "PENDING",
    CANCELLED = "CANCELLED"
}

export const getPreviewOrder = async (data: PreviewOrderRequest) => {
    const response = await apiClient.post("/orders/preview", data);
    return response.data.result as OrderResponse;
}

export const createOrder = async (data: OrderRequest, idempotencyKey: string) => {
    const response = await apiClient.post("/orders", data, {
        headers: { "Idempotency-Key": idempotencyKey },
    });
    return response.data.result as OrderResponse;
}

export const getOrderDetail = async (orderId: number) => {
    const response = await apiClient.get(`/orders/${orderId}`);
    return response.data.result as OrderResponse;
}


