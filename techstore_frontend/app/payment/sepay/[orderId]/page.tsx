"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import Header from "@/components/shared/header";
import Footer from "@/components/shared/footer";
import useOrder from "@/hooks/useOrder";
import logo from "@/lib/image/logo.png";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";
import { toast } from "sonner";

const bank = process.env.NEXT_PUBLIC_SEPAY_BANK ?? "";
const account = process.env.NEXT_PUBLIC_SEPAY_ACCOUNT ?? "";
const holder = process.env.NEXT_PUBLIC_SEPAY_HOLDER ?? "";

export default function SepayPaymentPage() {
    const params = useParams<{ orderId: string }>();
    const orderId = Array.isArray(params.orderId) ? params.orderId[0] : params.orderId;
    const router = useRouter();
    const { orderPayment, fetchOrderPayment, orderDetail, fetchOrderById } = useOrder();

    useEffect(() => {
        fetchOrderPayment(orderId);
    }, [fetchOrderPayment, orderId]);

    const amount = Number(orderPayment?.finalPrice ?? 0);
    const memo = `DH${orderId}`;

    const qrUrl = useMemo(() => {
        if (!bank || !account || !orderPayment || !Number.isFinite(amount) || amount <= 0) return "";
        const query = new URLSearchParams({
            acc: account,
            bank,
            amount: String(Math.round(amount)),
            des: memo,
            template: "compact",
            showinfo: "true",
            fullacc: "true",
            holder,
        });
        return `https://vietqr.app/img?${query.toString()}`;
    }, [amount, memo, orderPayment]);

    // Tự động kiểm tra trạng thái đơn hàng mỗi 3 giây
    useEffect(() => {
        if (orderDetail?.status === "SUCCESS" || orderDetail?.status === "CANCELLED") {
            return;
        }
        fetchOrderById(orderId);
        const intervalId = setInterval(() => {
            fetchOrderById(orderId);
        }, 3000);
        return () => clearInterval(intervalId);
    }, [orderId, fetchOrderById, orderDetail?.status]);

    // Thông báo khi trạng thái thay đổi
    useEffect(() => {
        if (orderDetail?.status === "SUCCESS") {
            toast.success("Thanh toán thành công");
            router.replace(`/payment/sepay/success/${orderId}`);
        }
        else {
            if (orderDetail?.status === "CANCELLED") {
                toast.error("Đơn hàng đã bị hủy");
            }
        }
    }, [orderDetail?.status, orderId, router]);

    return (
        <div className="min-h-screen bg-slate-50 border border-slate-200 flex flex-col">
            <Header />
            <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
                <div className="mx-auto max-w-5xl rounded-2xl border border-slate-200 bg-white shadow-sm p-6">
                    <h1 className="text-center text-2xl mb-5 font-bold text-slate-900">Thông tin thanh toán</h1>

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">

                        <div className="flex-1 flex-col justify-center">
                            <h3 className="text-center font-bold py-5">Quét mã QR để thanh toán</h3>
                            <div className="flex justify-center py-2">
                                {qrUrl ? (
                                    <Image
                                        src={qrUrl}
                                        alt="QR thanh toán"
                                        width={400}
                                        height={400}
                                        className="w-56 h-56 sm:w-72 sm:h-72 lg:w-80 lg:h-80 object-contain"
                                        unoptimized
                                        loading="eager"
                                    />
                                ) : (
                                    <div className="w-60 h-60 flex items-center justify-center bg-slate-100 rounded-lg">
                                        <p className="text-sm text-gray-500">
                                            Đang tải mã QR...
                                        </p>
                                    </div>
                                )}
                            </div>
                            <p className="text-sm text-center">Sử dụng ứng dụng ngân hàng của bạn để quét mã QR này</p>
                        </div>

                        <div className="flex-1 border border-slate-200 rounded-[10%] overflow-hidden">
                            <div className="bg-slate-50 py-5">
                                <h3 className="text-center font-bold">Chi tiết thanh toán</h3>
                            </div>
                            <div>
                                <div className="flex p-4 border-b border-slate-200">
                                    <Image src={logo} alt="logo" className="w-20 h-15 rounded-[50%]" />
                                    <div className="flex flex-col gap-2 ml-2">
                                        <h2 className="font-bold">{bank}</h2>
                                        <p>Chuyển khoản ngân hàng</p>
                                    </div>
                                </div>

                                <div className="flex justify-between p-4 relative after:content-[''] after:absolute after:bottom-0 after:left-4 after:w-[90%] after:border-b after:border-slate-200">
                                    <span className="text-gray-600">Chủ tài khoản:</span>
                                    <span>{holder}</span>
                                </div>

                                <div className="flex justify-between p-4 relative after:content-[''] after:absolute after:bottom-0 after:left-4 after:w-[90%] after:border-b after:border-slate-200">
                                    <span className="text-gray-600">Số tài khoản:</span>
                                    <span>{account}</span>
                                </div>

                                <div className="flex justify-between p-4 relative after:content-[''] after:absolute after:bottom-0 after:left-4 after:w-[90%] after:border-b after:border-slate-200">
                                    <span className="text-gray-600">Số tiền:</span>
                                    <span>{formatPrice(amount)}</span>
                                </div>

                                <div className="flex justify-between p-4 relative after:content-[''] after:absolute after:bottom-0 after:left-4 after:w-[90%] after:border-b after:border-slate-200">
                                    <span className="text-gray-600">Nội dung chuyển khoản:</span>
                                    <span>{memo}</span>
                                </div>

                                <div className="flex justify-between p-4">
                                    <span className="font-bold">Tổng tiền</span>
                                    <span className="text-red-500 font-bold">{formatPrice(amount)}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 text-center">
                        <Link href="/cart" className="font-semibold text-blue-700 hover:underline">Quay lại giỏ hàng</Link>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}
