"use client";

import { use, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Minus, Plus, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import Header from "@/components/shared/header";
import useProduct from "@/hooks/useProduct";
import useCart from "@/hooks/useCart";

const formatPrice = (price: number | null) =>
  price === null ? "Liên hệ" : `${price.toLocaleString("vi-VN")}₫`;

export default function ProductDetailPage(props: PageProps<"/products/[id]">) {
  const { id } = use(props.params);
  const { product, isLoadingProduct, productError, fetchProductById } = useProduct();
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchProductById(Number(id));
  }, [fetchProductById, id]);

  const availableQuantity = product?.quantity ?? 0;
  const total = (product?.price ?? 0) * quantity;

  const addToCart = () => {
    if (!product) return;
    addItem(product, quantity);
    toast.success(`Đã thêm ${quantity} ${product?.name} vào giỏ hàng`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600">
          <ArrowLeft className="h-4 w-4" /> Quay lại cửa hàng
        </Link>

        {isLoadingProduct ? (
          <div className="rounded-2xl bg-white p-12 text-center text-slate-500">
            Đang tải thông tin sản phẩm...
          </div>
        ) : !product ? (
          <div className="rounded-2xl bg-white p-12 text-center">
            <h1 className="text-xl font-bold text-slate-900">
              {productError || "Không tìm thấy sản phẩm"}
            </h1>
            <p className="mt-2 text-slate-500">
              Sản phẩm có thể đã bị gỡ khỏi cửa hàng.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-2">
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
              <h1 className="mt-2 text-3xl font-black text-slate-900">
                {product.name}
              </h1>
              <div className="flex min-h-[360px] items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 via-slate-50 to-indigo-100 p-6">
                {product.urlImage ? (
                  <Image src={product.urlImage} alt={product.name} width={600} height={500} priority className="max-h-[440px] w-full object-contain" />
                ) : (
                  <p className="text-slate-400">Chưa có hình ảnh</p>
                )}
              </div>
              {product.urlImage && (
                <div className="mt-4 flex gap-3">
                  <div className="rounded-xl border-2 border-blue-500 bg-slate-50 p-2">
                    <Image src={product.urlImage} alt={`${product.name} thumbnail`} width={76} height={76} className="h-16 w-16 object-contain" />
                  </div>
                </div>
              )}
            </section>

            <section className="space-y-6">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <p className="text-sm font-medium text-slate-500">Giá bán</p>
                <p className="mt-2 text-3xl font-black text-blue-600">
                  {formatPrice(product.price)}
                </p>
                <p className="mt-3 text-sm text-slate-500">
                  {availableQuantity > 0 ? `Còn ${availableQuantity} sản phẩm` : "Tạm hết hàng"}
                </p>

                <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-6">
                  <span className="font-semibold text-slate-700">Số lượng</span>
                  <div className="flex items-center rounded-xl border border-slate-200">
                    <button type="button" aria-label="Giảm số lượng" className="p-3 text-slate-600 hover:text-blue-600"
                      onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-10 text-center font-bold">
                      {quantity}
                    </span>
                    <button type="button" aria-label="Tăng số lượng" disabled={quantity >= availableQuantity} className="p-3 text-slate-600 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                      onClick={() => setQuantity((value) => Math.min(availableQuantity, value + 1))}>
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between rounded-xl bg-blue-50 p-4">
                  <span className="font-semibold text-slate-700">Tổng tiền</span>
                  <span className="text-xl font-black text-blue-700">
                    {formatPrice(total)}
                  </span>
                </div>
                <button type="button" disabled={availableQuantity < 1} onClick={addToCart} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300">
                  <ShoppingCart className="h-5 w-5" /> Thêm vào giỏ hàng
                </button>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <h2 className="text-xl font-bold text-slate-900">
                  Thông số kỹ thuật
                </h2>
                {product.specifications?.length ? (
                  <dl className="mt-5 divide-y divide-slate-100">
                    {product.specifications.map((specification) => (
                      <div key={specification.id} className="flex justify-between gap-4 py-3 text-sm">
                        <dt className="text-slate-500">
                          {specification.name}
                        </dt>
                        <dd className="text-right font-semibold text-slate-800">
                          {specification.value}
                          {specification.unit ? ` ${specification.unit}` : ""}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="mt-4 text-sm text-slate-500">
                    Chưa có thông số kỹ thuật cho sản phẩm này.
                  </p>
                )}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
