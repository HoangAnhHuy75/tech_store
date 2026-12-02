"use client";

import Link from "next/link";
import { useState } from "react";
import Header from "@/components/shared/header";
import Footer from "@/components/shared/footer";
import useCart from "@/hooks/useCart";
import { useEffect } from "react";
import DetailView from "@/components/cart/detailView";
import type { CartItem } from "@/services/cartService";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

const formatPrice = (price: number | null) =>
    price === null ? "Liên hệ" : `${price.toLocaleString("vi-VN")}₫`;

export default function Cart() {
    const { items, getCartItems } = useCart();
    const [selectedItem, setSelectedItem] = useState<CartItem | null>(null);

    useEffect(() => {
        getCartItems();
    }, [getCartItems]);

    console.log("cart items :", items)

    return (
        <div className="min-h-screen bg-slate-50">
            <Header />
            <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
                    <h1 className="mb-6 text-center text-2xl font-bold text-slate-900">
                        Giỏ hàng của bạn
                    </h1>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[720px] border-collapse text-center">
                            <thead>
                                <tr className="border-b border-slate-200 bg-slate-50 text-sm text-slate-600">
                                    <th scope="col" className="px-4 py-3 font-semibold">
                                        STT
                                    </th>
                                    <th scope="col" className="px-4 py-3 font-semibold">
                                        Loại sản phẩm
                                    </th>
                                    <th scope="col" className="px-4 py-3 font-semibold">
                                        Tên sản phẩm
                                    </th>
                                    <th scope="col" className="px-4 py-3 font-semibold">
                                        Số lượng
                                    </th>
                                    <th scope="col" className="px-4 py-3 font-semibold">
                                        Giá
                                    </th>
                                    <th scope="col" className="px-4 py-3 font-semibold">
                                        Xem chi tiết sản phẩm
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {items.length > 0 ? (
                                    items.map((item, index) => (
                                        <tr key={item.product.id} className="text-sm text-slate-700">
                                            <td className="px-4 py-4">{index + 1}</td>
                                            <td className="px-4 py-4">
                                                {item.product.category?.parent?.name ||
                                                    item.product.category?.name ||
                                                    "Chưa phân loại"}
                                            </td>
                                            <td className="px-4 py-4 font-medium text-slate-900">
                                                {item.product.name}
                                            </td>
                                            <td className="px-4 py-4 font-semibold text-blue-600">
                                                {item.quantity}
                                            </td>
                                            <td className="px-4 py-4">
                                                {formatPrice(item.product.price)}
                                            </td>
                                        <td className="px-4 py-4">
                                            <button
                                                type="button"
                                                onClick={() => setSelectedItem(item)}
                                                className="font-semibold text-blue-600 hover:text-blue-700"
                                            >
                                                Xem chi tiết
                                            </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="px-4 py-12 text-center text-slate-500">
                                            Giỏ hàng chưa có sản phẩm.{" "}
                                            <Link href="/" className="font-semibold text-blue-600 hover:text-blue-700">
                                                Tiếp tục mua sắm
                                            </Link>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>

            <Dialog
                open={selectedItem !== null}
                onOpenChange={(isOpen) => {
                    if (!isOpen) setSelectedItem(null);
                }}
            >
                <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] sm:max-w-3xl overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Chi tiết sản phẩm trong giỏ hàng</DialogTitle>
                    </DialogHeader>
                    {selectedItem && <DetailView item={selectedItem} />}
                </DialogContent>
            </Dialog>

            <Footer />
        </div>
    );
}
