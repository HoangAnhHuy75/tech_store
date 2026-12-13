
"use client";

import { TicketPercent, Truck, Wallet } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/shared/header";
import Footer from "@/components/shared/footer";
import useCart from "@/hooks/useCart";
import DetailCart from "@/components/cart/detailCart";
import { formatPrice } from "@/lib/utils";
import InfoReciever from "@/components/cart/infoReciever";
import { removeCartItem, updateCartItemQuantity, type CartItem } from "@/services/cartService";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import useUserVoucher from "@/hooks/useUserVoucher";
import ListVoucher from "@/components/cart/listVoucher";
import { useAuthStore } from "@/stores/authStore";
import useUser from "@/hooks/useUser";
import { toast } from "sonner";
import useOrder from "@/hooks/useOrder";
import { UserVoucherResponse } from "@/services/uservoucherService";
import { createOrder, PaymentMethod } from "@/services/orderService";
import { clearCart } from "@/services/cartService";
import ViewCart from "@/components/cart/viewCart";
import OrderSummary from "@/components/cart/orderSummary";

const CHECKOUT_IDEMPOTENCY_STORAGE_KEY = "techstore-checkout-idempotency";

export default function Cart() {
    const { items, getCartItems } = useCart();
    const { userVouchers, fetchUserVoucherByUserId } = useUserVoucher();
    const router = useRouter();
    const { previewOrder, fetchPreviewOrder } = useOrder();
    const [selectedVoucherId, setSelectedVoucherId] = useState<number | null>(null);
    const token = useAuthStore((state) => state.token);
    const { currentUser, fetchCurrentUser } = useUser();
    const [selectedItem, setSelectedItem] = useState<CartItem | null>(null);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.COD);
    const [isVoucherOpen, setIsVoucherOpen] = useState(false);
    const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
    const submissionInProgress = useRef(false);

    useEffect(() => {
        getCartItems();
        if (token != null) {
            fetchCurrentUser();
        }
    }, [getCartItems, fetchCurrentUser, token]);

    const totalPrice = items.reduce((total, item) => {
        return total + (item.product.price ?? 0) * item.quantity;
    }, 0);

    const handleOpenVoucherModal = () => {
        if (!token || !currentUser) {
            toast.error("Hãy đăng nhập để xem danh sách voucher của bạn");
            return;
        }
        setIsVoucherOpen(true);
        fetchUserVoucherByUserId(currentUser.id);
    };

    const handleSelectVoucher = async (item: UserVoucherResponse) => {
        await fetchPreviewOrder({
            voucherId: item.voucher.id,
            items: items.map((cartItem) => ({
                productId: cartItem.product.id,
                quantity: cartItem.quantity
            }))
        });
        setSelectedVoucherId(item.voucher.id);
        setIsVoucherOpen(false);
    };

    const handleCheckout = async () => {
        if (submissionInProgress.current) return;
        if (!token) {
            toast.error("Hãy đăng nhập để tiến hành thanh toán.");
            return;
        }
        submissionInProgress.current = true;
        setIsSubmittingOrder(true);
        try {
            const orderRequest = {
                paymentMethod,
                voucherId: selectedVoucherId ?? undefined,
                items: items.map((item) => ({
                    productId: item.product.id,
                    quantity: item.quantity,
                })),
            };
            const requestFingerprint = JSON.stringify(orderRequest);
            const savedAttempt = sessionStorage.getItem(CHECKOUT_IDEMPOTENCY_STORAGE_KEY);
            let idempotencyKey: string;
            try {
                const parsedAttempt = savedAttempt ? JSON.parse(savedAttempt) as { key?: string; fingerprint?: string } : null;
                idempotencyKey = parsedAttempt?.fingerprint === requestFingerprint && parsedAttempt.key
                    ? parsedAttempt.key
                    : crypto.randomUUID();
            } catch {
                idempotencyKey = crypto.randomUUID();
            }
            sessionStorage.setItem(CHECKOUT_IDEMPOTENCY_STORAGE_KEY, JSON.stringify({
                key: idempotencyKey,
                fingerprint: requestFingerprint,
            }));

            const order = await createOrder(orderRequest, idempotencyKey);
            sessionStorage.removeItem(CHECKOUT_IDEMPOTENCY_STORAGE_KEY);
            if (paymentMethod === PaymentMethod.SEPAY) {
                sessionStorage.setItem(`sepay-order-${order.id}`, JSON.stringify(order));
                router.push(`/payment/sepay/${order.id}`);
            } else {
                clearCart();
                router.push(`/payment/cod/${order.id}`);
            }
        } catch {
            toast.error("Không thể tạo đơn hàng. Vui lòng thử lại.");
        } finally {
            submissionInProgress.current = false;
            setIsSubmittingOrder(false);
        }
    };

    // Trong Cart.tsx
    const refreshPreviewIfVoucherSelected = async (nextItems: CartItem[]) => {
        if (selectedVoucherId == null) return;
        if (nextItems.length === 0) {
            setSelectedVoucherId(null);
            return;
        }
        await fetchPreviewOrder({
            voucherId: selectedVoucherId,
            items: nextItems.map((cartItem) => ({
                productId: cartItem.product.id,
                quantity: cartItem.quantity,
            })),
        });
    };

    const handleChangeQuantity = async (item: CartItem, nextQuantity: number) => {
        if (nextQuantity < 1) return;
        const maxQty = item.product.quantity ?? nextQuantity;
        if (nextQuantity > maxQty) {
            toast.warning(`Số lượng tối đa còn lại là ${maxQty}`);
            return;
        }
        const updatedItems = updateCartItemQuantity(item.product.id, nextQuantity);
        getCartItems();
        await refreshPreviewIfVoucherSelected(updatedItems);
    };

    const handleRemoveItem = async (productId: number | string) => {
        const updatedItems = removeCartItem(productId);
        getCartItems();
        if (selectedItem?.product.id === productId) {
            setSelectedItem(null);
        }
        await refreshPreviewIfVoucherSelected(updatedItems);
        toast.success("Đã xóa sản phẩm khỏi giỏ hàng");
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <Header />

            <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

                <h1 className="mb-8 text-center text-2xl font-bold text-slate-900">
                    Giỏ hàng của bạn
                </h1>

                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
                    <div className="min-w-0 space-y-6 lg:col-span-2">
                        {/* Bảng danh sách sản phẩm */}
                        <ViewCart items={items} onChangeQuantity={handleChangeQuantity} onRemoveItem={handleRemoveItem} onViewItem={setSelectedItem} />
                        <InfoReciever onSubmit={handleCheckout} />
                    </div>


                    {/* Tóm tắt đơn hàng */}
                    <OrderSummary
                        totalPrice={previewOrder?.totalPrice ?? totalPrice}
                        discount={previewOrder?.discount ?? 0}
                        finalPrice={previewOrder?.finalPrice ?? totalPrice}
                        paymentMethod={paymentMethod}
                        onPaymentMethodChange={setPaymentMethod}
                        onOpenVoucher={handleOpenVoucherModal}
                        isSubmittingOrder={isSubmittingOrder}
                        isCartEmpty={items.length === 0}
                        onCheckout={() => {
                            const form = document.getElementById("receiver-info-form") as HTMLFormElement | null;
                            form?.requestSubmit();
                        }}
                    />

                </div>
            </main>

            {/* Chi tiết sản phẩm */}
            <Dialog open={selectedItem !== null} onOpenChange={(isOpen) => {
                if (!isOpen) setSelectedItem(null);
            }}>
                <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] overflow-y-auto sm:max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>
                            Chi tiết sản phẩm trong giỏ hàng
                        </DialogTitle>
                    </DialogHeader>
                    {selectedItem && <DetailCart item={selectedItem} />}
                </DialogContent>
            </Dialog>

            {/* Modal danh sách voucher */}
            <Dialog open={isVoucherOpen} onOpenChange={setIsVoucherOpen}>
                <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] overflow-y-auto sm:max-w-3xl">
                    <DialogHeader>
                        <DialogTitle className="text-center">
                            Danh sách voucher của bạn
                        </DialogTitle>
                    </DialogHeader>
                    {userVouchers && <ListVoucher
                        list={userVouchers}
                        onSubmit={handleSelectVoucher}
                    />}
                </DialogContent>
            </Dialog>

            <Footer />
        </div>
    );
}
