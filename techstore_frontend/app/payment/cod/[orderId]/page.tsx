"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import Header from "@/components/shared/header";
import Footer from "@/components/shared/footer";
import useOrder from "@/hooks/useOrder";
import { formatPrice } from "@/lib/utils";
import { OrderStatus, PaymentMethod } from "@/services/orderService";

export default function CodOrderPage() {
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
        const intervalId = setInterval(() => fetchOrderById(orderId), 3000);
        return () => clearInterval(intervalId);
    }, [fetchOrderById, orderDetail?.status, orderId]);

    const isValidOrder = Number.isInteger(orderId) && orderId > 0;
    const isCodOrder = orderDetail?.paymentMethod === PaymentMethod.COD;
    const isCancelled = orderDetail?.status === OrderStatus.CANCELLED;
    const isSuccess = orderDetail?.status === OrderStatus.SUCCESS;

    return (
        <div className="flex min-h-screen flex-col bg-slate-50">
            <Header />

            <main className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-4 py-12 sm:px-6">
                <section className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                    {!isValidOrder ? (
                        <div className="px-6 py-16 text-center sm:px-12">
                            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-3xl text-red-500">
                                !
                            </div>
                            <h1 className="mt-6 text-2xl font-bold text-slate-900">
                                Mã đơn hàng không hợp lệ
                            </h1>
                            <p className="mt-3 text-sm text-slate-500">
                                Vui lòng kiểm tra lại đường dẫn hoặc mã đơn hàng của bạn.
                            </p>
                        </div>
                    ) : !orderDetail ? (
                        <div className="px-6 py-20 text-center">
                            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                            <p className="mt-5 font-medium text-slate-700">
                                Đang tải thông tin đơn hàng...
                            </p>
                            <p className="mt-2 text-sm text-slate-400">
                                Vui lòng chờ trong giây lát.
                            </p>
                        </div>
                    ) : !isCodOrder ? (
                        <div className="px-6 py-16 text-center sm:px-12">
                            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-50 text-3xl text-amber-500">
                                !
                            </div>
                            <h1 className="mt-6 text-2xl font-bold text-slate-900">
                                Không tìm thấy đơn COD
                            </h1>
                            <p className="mt-3 text-sm text-slate-500">
                                Đơn hàng này không sử dụng phương thức thanh toán khi nhận hàng.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className={`px-6 py-10 text-center sm:px-12 ${isCancelled ? "bg-red-50" : isSuccess ? "bg-green-50" : "bg-blue-50"
                                }`}>
                                <div className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full text-4xl font-bold ${isCancelled
                                        ? "bg-red-100 text-red-600"
                                        : isSuccess
                                            ? "bg-green-100 text-green-600"
                                            : "bg-blue-100 text-blue-600"
                                    }`}>
                                    {isCancelled ? "×" : isSuccess ? "✓" : "✓"}
                                </div>

                                <h1 className="mt-6 text-2xl font-bold text-slate-900 sm:text-3xl">
                                    {isCancelled
                                        ? "Đơn hàng đã bị hủy"
                                        : isSuccess
                                            ? "Đơn hàng đã hoàn tất"
                                            : "Đặt hàng thành công!"}
                                </h1>

                                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600">
                                    {isCancelled
                                        ? "Đơn hàng của bạn đã bị hủy. Nếu cần hỗ trợ, vui lòng liên hệ với chúng tôi."
                                        : isSuccess
                                            ? "Đơn hàng đã được giao thành công và thanh toán COD đã được xác nhận."
                                            : "Cảm ơn bạn đã mua sắm tại TechStore. Đơn hàng của bạn đang chờ xác nhận và sẽ được thanh toán khi nhận hàng."}
                                </p>
                            </div>

                            <div className="px-6 py-8 sm:px-10">
                                <div className="rounded-xl border border-slate-200 p-5">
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
                                        <span className="text-sm text-slate-500">
                                            Phương thức thanh toán
                                        </span>
                                        <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                                            Thanh toán khi nhận hàng
                                        </span>
                                    </div>

                                    <div className="mt-4 flex items-center justify-between gap-3">
                                        <span className="text-sm text-slate-500">
                                            Trạng thái
                                        </span>
                                        <span className={`text-sm font-semibold ${isCancelled
                                                ? "text-red-600"
                                                : isSuccess
                                                    ? "text-green-600"
                                                    : "text-amber-600"
                                            }`}>
                                            {isCancelled
                                                ? "Đã hủy"
                                                : isSuccess
                                                    ? "Hoàn tất"
                                                    : "Chờ xác nhận"}
                                        </span>
                                    </div>

                                    <div className="my-5 border-t border-dashed border-slate-200" />

                                    <div className="flex items-center justify-between gap-3">
                                        <span className="font-semibold text-slate-700">
                                            Tổng thanh toán
                                        </span>
                                        <span className="text-2xl font-bold text-blue-600">
                                            {formatPrice(orderDetail.finalPrice)}
                                        </span>
                                    </div>
                                </div>

                                {!isCancelled && !isSuccess && (
                                    <div className="mt-5 rounded-xl bg-slate-50 p-4">
                                        <p className="text-sm font-semibold text-slate-800">
                                            Lưu ý về thanh toán
                                        </p>
                                        <p className="mt-2 text-sm leading-6 text-slate-500">
                                            Bạn chưa cần thanh toán ngay. Vui lòng chuẩn bị số tiền trên để thanh toán cho nhân viên giao hàng khi nhận được sản phẩm.
                                        </p>
                                    </div>
                                )}

                                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                    <Link
                                        href="/"
                                        className="flex flex-1 items-center justify-center rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                                    >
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
