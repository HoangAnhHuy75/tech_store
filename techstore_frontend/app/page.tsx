
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import Header from "@/components/shared/header";
import Footer from "@/components/shared/footer";
import ProductHome from "@/components/product/productHome";
import VoucherHome from "@/components/voucher/voucherHome";

import useProduct from "@/hooks/useProduct";
import useVoucher from "@/hooks/useVoucher";

export default function Home() {
  const { products, fetchProducts } = useProduct();
  const { activeOffers, fetchActiveOffers } = useVoucher();

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    fetchActiveOffers();
  }, [fetchActiveOffers]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <main>
        {/* Banner giới thiệu */}
        <section className="bg-gradient-to-br from-slate-950 via-blue-950 to-blue-700 px-4 py-20 text-white sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-blue-100">
                <Sparkles className="h-4 w-4" />
                Công nghệ chính hãng, giá tốt mỗi ngày
              </div>

              <h1 className="text-4xl font-black tracking-tight sm:text-6xl">
                Nâng cấp công nghệ của bạn
              </h1>

              <p className="mt-5 text-lg leading-8 text-blue-100">
                Khám phá những sản phẩm nổi bật được chọn theo từng danh mục.
              </p>

              <Link
                href="/products"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-blue-700 transition hover:bg-blue-50"
              >
                Xem tất cả sản phẩm
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Danh sách voucher */}
        <VoucherHome vouchers={activeOffers} />

        {/* Danh sách sản phẩm */}
        <ProductHome products={products} />
      </main>

      <Footer />
    </div>
  );
}
