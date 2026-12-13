"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import {
    CircleCheck,
    CircleX,
    Clock,
    CreditCard,
    LoaderCircle,
    ShoppingBag,
} from "lucide-react";
import Header from "@/components/shared/header";
import Footer from "@/components/shared/footer";
import useOrder from "@/hooks/useOrder";
import { formatPrice } from "@/lib/utils";
import { OrderStatus, PaymentMethod } from "@/services/orderService";
import { clearCart } from "@/services/cartService";

export default function SepaySuccessPage() {
    const params = useParams<{ orderId: string }>();
    const orderId = Number(params.orderId);
    const { orderDetail, fetchOrderById } = useOrder();

    useEffect(() => {
        if (!Number.isInteger(orderId) || orderId <= 0) return;
        if (
            orderDetail?.status === OrderStatus.SUCCESS ||
            orderDetail?.status === OrderStatus.CANCELLED
        ) return;

        fetchOrderById(orderId);

        const intervalId = setInterval(() => {
            fetchOrderById(orderId);
        }, 3000);

        return () => clearInterval(intervalId);
    }, [fetchOrderById, orderDetail?.status, orderId]);

    useEffect(() => {
        if (
            orderDetail?.paymentMethod === PaymentMethod.SEPAY &&
            orderDetail.status === OrderStatus.SUCCESS
        ) {
            clearCart();
        }
    }, [orderDetail?.paymentMethod, orderDetail?.status]);

    const isValidOrder = Number.isInteger(orderId) && orderId > 0;
    const isSepayOrder = orderDetail?.paymentMethod === PaymentMethod.SEPAY;
    const isPaid = orderDetail?.status === OrderStatus.SUCCESS;
    const isCancelled = orderDetail?.status === OrderStatus.CANCELLED;

    const isChecking = isValidOrder && orderDetail && isSepayOrder && !isPaid && !isCancelled;

    return (
        <div className="flex min-h-screen flex-col bg-slate-50">
            <Header />

            <main className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-4 py-12 sm:px-6">
                <section className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                    {/* Mã đơn hàng không hợp lệ */}
                    {!isValidOrder ? (
                        <div className="px-6 py-16 text-center sm:px-12">
                            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
                                <CircleX className="h-11 w-11 text-red-500" />
                            </div>

                            <h1 className="mt-6 text-2xl font-bold text-slate-900">
                                Mã đơn hàng không hợp lệ
                            </h1>

                            <p className="mt-3 text-sm text-slate-500">
                                Vui lòng kiểm tra lại đường dẫn hoặc mã đơn hàng của bạn.
                            </p>
                        </div>

                    ) : !orderDetail ? (
                        /* Đang tải thông tin đơn hàng */
                        <div className="px-6 py-16 text-center sm:px-12">
                            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-50">
                                <LoaderCircle className="h-11 w-11 animate-spin text-blue-600" />
                            </div>

                            <h1 className="mt-6 text-2xl font-bold text-slate-900">
                                Đang xác minh thanh toán
                            </h1>

                            <p className="mt-3 text-sm leading-6 text-slate-500">
                                Hệ thống đang tải thông tin đơn hàng. Vui lòng chờ trong giây lát.
                            </p>
                        </div>

                    ) : !isSepayOrder ? (
                        /* Không phải đơn SePay */
                        <div className="px-6 py-16 text-center sm:px-12">
                            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
                                <CircleX className="h-11 w-11 text-red-500" />
                            </div>

                            <h1 className="mt-6 text-2xl font-bold text-slate-900">
                                Đơn hàng không sử dụng SePay
                            </h1>

                            <p className="mt-3 text-sm text-slate-500">
                                Phương thức thanh toán của đơn hàng này không phải chuyển khoản qua SePay.
                            </p>
                        </div>

                    ) : (
                        <>
                            {/* Phần trạng thái */}
                            <div className={`px-6 py-10 text-center sm:px-12 ${isPaid
                                    ? "bg-green-50"
                                    : isCancelled
                                        ? "bg-red-50"
                                        : "bg-blue-50"
                                }`}>
                                <div className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${isPaid
                                        ? "bg-green-100"
                                        : isCancelled
                                            ? "bg-red-100"
                                            : "bg-blue-100"
                                    }`}>
                                    {isPaid ? (
                                        <CircleCheck className="h-12 w-12 text-green-600" />
                                    ) : isCancelled ? (
                                        <CircleX className="h-12 w-12 text-red-600" />
                                    ) : (
                                        <Clock className="h-11 w-11 animate-pulse text-blue-600" />
                                    )}
                                </div>

                                <h1 className="mt-6 text-2xl font-bold text-slate-900 sm:text-3xl">
                                    {isPaid
                                        ? "Thanh toán thành công!"
                                        : isCancelled
                                            ? "Đơn hàng đã bị hủy"
                                            : "Đang xác nhận thanh toán"}
                                </h1>

                                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600">
                                    {isPaid
                                        ? "Giao dịch của bạn đã được xác nhận. TechStore cảm ơn bạn đã tin tưởng và mua sắm!"
                                        : isCancelled
                                            ? "Đơn hàng đã hết thời gian thanh toán hoặc bị hủy. Giao dịch chưa được xác nhận cho đơn hàng này."
                                            : "Chúng tôi đang chờ ngân hàng xác nhận giao dịch. Vui lòng không đóng trang này trong khi hệ thống kiểm tra thanh toán."}
                                </p>

                                {isChecking && (
                                    <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-blue-700 shadow-sm">
                                        <LoaderCircle className="h-4 w-4 animate-spin" />
                                        Hệ thống đang kiểm tra giao dịch...
                                    </div>
                                )}
                            </div>

                            {/* Thông tin đơn hàng */}
                            <div className="px-6 py-8 sm:px-10">
                                <div className="rounded-xl border border-slate-200 p-5 sm:p-6">
                                    <p className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                                        Thông tin đơn hàng
                                    </p>

                                    <div className="mt-5 flex items-center justify-between gap-3">
                                        <span className="text-sm text-slate-500">
                                            Mã đơn hàng
                                        </span>
                                        <span className="font-bold text-slate-900">
                                            #{orderDetail.id}
                                        </span>
                                    </div>

                                    <div className="mt-4 flex items-center justify-between gap-3">
                                        <span className="flex items-center gap-2 text-sm text-slate-500">
                                            <CreditCard className="h-4 w-4" />
                                            Phương thức thanh toán
                                        </span>
                                        <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                                            Chuyển khoản ngân hàng
                                        </span>
                                    </div>

                                    <div className="mt-4 flex items-center justify-between gap-3">
                                        <span className="text-sm text-slate-500">
                                            Trạng thái
                                        </span>
                                        <span className={`text-sm font-semibold ${isPaid
                                                ? "text-green-600"
                                                : isCancelled
                                                    ? "text-red-600"
                                                    : "text-amber-600"
                                            }`}>
                                            {isPaid
                                                ? "Đã thanh toán"
                                                : isCancelled
                                                    ? "Đã hủy"
                                                    : "Đang chờ thanh toán"}
                                        </span>
                                    </div>

                                    <div className="my-5 border-t border-dashed border-slate-200" />

                                    <div className="flex items-center justify-between gap-3">
                                        <span className="font-semibold text-slate-700">
                                            Tổng thanh toán
                                        </span>
                                        <span className="text-xl font-bold text-blue-600 sm:text-2xl">
                                            {formatPrice(orderDetail.finalPrice)}
                                        </span>
                                    </div>
                                </div>

                                {/* Hướng dẫn khi đang chờ */}
                                {!isPaid && !isCancelled && (
                                    <div className="mt-5 rounded-xl bg-amber-50 p-4">
                                        <p className="text-sm font-semibold text-amber-800">
                                            Lưu ý
                                        </p>
                                        <p className="mt-2 text-sm leading-6 text-amber-700">
                                            Nếu bạn đã chuyển khoản, vui lòng chờ hệ thống nhận được thông báo từ ngân hàng. Không thực hiện chuyển khoản nhiều lần cho cùng một đơn hàng.
                                        </p>
                                    </div>
                                )}

                                {/* Nút điều hướng */}
                                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                    <Link
                                        href="/"
                                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                                    >
                                        <ShoppingBag className="h-4 w-4" />
                                        Tiếp tục mua sắm
                                    </Link>
                                </div>
                            </div>
                        </>
                    )}
                </section>
            </main>

            <Footer />
        </div>
    );
}
