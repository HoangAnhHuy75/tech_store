
import { formatPrice } from "@/lib/utils";
import { TicketPercent, Truck, Wallet } from "lucide-react";
import { PaymentMethod } from "@/services/orderService";

interface OrderSummaryProps {
    totalPrice: number;
    discount: number;
    finalPrice: number;
    paymentMethod: PaymentMethod;
    onPaymentMethodChange: (method: PaymentMethod) => void;
    onOpenVoucher: () => void;
    isSubmittingOrder: boolean;
    isCartEmpty: boolean;
    onCheckout: () => void;
}

export default function OrderSummary({
    totalPrice,
    discount,
    finalPrice,
    paymentMethod,
    onPaymentMethodChange,
    onOpenVoucher,
    isSubmittingOrder,
    isCartEmpty,
    onCheckout
}: OrderSummaryProps) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <h2 className="border-b border-slate-200 pb-5 text-lg font-bold text-slate-900">
                Tóm tắt đơn hàng
            </h2>

            {/* Voucher */}
            <div className="my-5">
                <span className="mb-2 block text-xs font-bold tracking-wider text-slate-500">
                    VOUCHER
                </span>

                <button
                    type="button"
                    onClick={onOpenVoucher}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-blue-500 px-4 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
                >
                    <TicketPercent size={18} />
                    Lấy từ kho voucher đã nhận
                </button>
            </div>

            {/* Tạm tính */}
            <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-5">
                <span className="text-sm text-slate-600">
                    Tạm tính
                </span>

                <span className="font-semibold text-slate-900">
                    {formatPrice(totalPrice)}
                </span>
            </div>

            {/* Giảm giá */}
            <div className="mb-5 flex items-center justify-between">
                <span className="text-sm text-slate-600">
                    Giảm giá
                </span>

                <span className="font-semibold text-green-600">
                    -{formatPrice(discount)}
                </span>
            </div>

            {/* Phương thức thanh toán */}
            <div className="mb-5">
                <h3 className="mb-3 text-sm font-semibold text-slate-800">
                    Phương thức thanh toán
                </h3>

                <div className="space-y-3 rounded-lg border border-slate-200 p-4">

                    {/* COD */}
                    <label className="flex cursor-pointer items-center gap-3">
                        <input
                            type="radio"
                            name="paymentMethod"
                            value={PaymentMethod.COD}
                            checked={paymentMethod === PaymentMethod.COD}
                            onChange={() => onPaymentMethodChange(PaymentMethod.COD)}
                            className="h-4 w-4 accent-blue-600"
                        />

                        <Truck size={19} className="text-slate-600" />

                        <span className="text-sm text-slate-700">
                            Thanh toán khi nhận hàng
                        </span>
                    </label>

                    <div className="border-t border-slate-100" />

                    {/* SePay */}
                    <label className="flex cursor-pointer items-center gap-3">
                        <input
                            type="radio"
                            name="paymentMethod"
                            value={PaymentMethod.SEPAY}
                            checked={paymentMethod === PaymentMethod.SEPAY}
                            onChange={() => onPaymentMethodChange(PaymentMethod.SEPAY)}
                            className="h-4 w-4 accent-blue-600"
                        />

                        <Wallet size={19} className="text-slate-600" />

                        <span className="text-sm text-slate-700">
                            Thanh toán qua hình thức chuyển khoản
                        </span>
                    </label>

                </div>
            </div>

            {/* Tổng thanh toán */}
            <div className="mb-6 flex items-center justify-between gap-3 border-t border-slate-200 pt-5">
                <span className="font-semibold text-slate-900">
                    Tổng thanh toán
                </span>

                <span className="text-lg font-bold text-blue-600">
                    {formatPrice(finalPrice)}
                </span>
            </div>

            {/* Tiến hành thanh toán */}
            <button
                type="button"
                onClick={onCheckout}
                disabled={isCartEmpty || isSubmittingOrder}
                className="w-full cursor-pointer rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
                {isSubmittingOrder ? "Đang tạo đơn hàng..." : "Tiến hành thanh toán"}
            </button>

        </section>
    );
}
