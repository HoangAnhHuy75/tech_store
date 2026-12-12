
import Link from "next/link";
import { Minus, Plus, Eye, Trash2 } from "lucide-react";
import { CartItem } from "@/services/cartService";
import { formatPrice } from "@/lib/utils";

interface ViewCartProps {
    items: CartItem[];
    onChangeQuantity: (item: CartItem, nextQuantity: number) => void;
    onRemoveItem: (productId: number | string) => void;
    onViewItem: (item: CartItem) => void;
}

export default function ViewCart({
    items,
    onChangeQuantity,
    onRemoveItem,
    onViewItem
}: ViewCartProps) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] border-collapse text-center">
                    <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-sm text-slate-600">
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
                                Thao tác
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {items.length > 0 ? (
                            items.map((item) => {
                                const maxQty = item.product.quantity ?? item.quantity;

                                return (
                                    <tr key={item.product.id} className="text-sm text-slate-700">
                                        <td className="px-4 py-4 font-medium text-slate-900">
                                            {item.product.name}
                                        </td>

                                        <td className="px-4 py-4">
                                            <div className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50">
                                                <button
                                                    type="button"
                                                    onClick={() => onChangeQuantity(item, item.quantity - 1)}
                                                    disabled={item.quantity <= 1}
                                                    aria-label="Giảm số lượng"
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center text-slate-600 transition hover:bg-slate-200/70 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    <Minus size={14} />
                                                </button>

                                                <span className="min-w-[2.25rem] px-2 font-semibold text-blue-600">
                                                    {item.quantity}
                                                </span>

                                                <button
                                                    type="button"
                                                    onClick={() => onChangeQuantity(item, item.quantity + 1)}
                                                    disabled={item.quantity >= maxQty}
                                                    aria-label="Tăng số lượng"
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center text-slate-600 transition hover:bg-slate-200/70 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    <Plus size={14} />
                                                </button>
                                            </div>
                                        </td>

                                        <td className="px-4 py-4">
                                            {formatPrice((item.product.price ?? 0) * item.quantity)}
                                        </td>

                                        <td className="px-4 py-4">
                                            <div className="inline-flex items-center justify-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => onViewItem(item)}
                                                    title="Xem chi tiết"
                                                    aria-label="Xem chi tiết"
                                                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-blue-600 transition hover:bg-blue-50 hover:text-blue-700"
                                                >
                                                    <Eye size={18} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => onRemoveItem(item.product.id)}
                                                    title="Xóa sản phẩm"
                                                    aria-label="Xóa sản phẩm"
                                                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-red-500 transition hover:bg-red-50 hover:text-red-600"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan={4} className="px-4 py-12 text-center text-slate-500">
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
    );
}
