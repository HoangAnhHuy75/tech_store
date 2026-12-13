import { getOrderDetail, getPreviewOrder, PreviewOrderRequest, OrderResponse } from "@/services/orderService";
import { useCallback, useState } from "react";

export default function useOrder() {
    const [previewOrder, setPreviewOrder] = useState<OrderResponse | null>(null);
    const [orderPayment, setOrderPayment] = useState<OrderResponse | null>(null);
    const [orderDetail, setOrderDetail] = useState<OrderResponse | null>(null);

    const fetchPreviewOrder = async (data: PreviewOrderRequest) => {
        try {
            const response = await getPreviewOrder(data);
            setPreviewOrder(response);
        } catch (error) {
            console.log("Lỗi", error);
        }
    }

    const fetchOrderPayment = useCallback((orderId: number) => {
        const savedOrder = sessionStorage.getItem(`sepay-order-${orderId}`);
        if (savedOrder) {
            try {
                setOrderPayment(JSON.parse(savedOrder) as OrderResponse);
            } catch {
                setOrderPayment(null);
            }
        }
    },[])

    const fetchOrderById =useCallback(async (orderId: number) => {
        try{
            const response = await getOrderDetail(orderId);
            setOrderDetail(response);
        }catch(err){
            console.log("Lỗi",err);
        }
    },[])

    return { previewOrder, fetchPreviewOrder, orderPayment, fetchOrderPayment, orderDetail, fetchOrderById };
}
