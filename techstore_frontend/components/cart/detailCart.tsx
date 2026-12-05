import Image from "next/image";
import { PackageSearch } from "lucide-react";
import type { CartItem } from "@/services/cartService";

const formatPrice = (price: number | null) =>
  price === null ? "Liên hệ" : `${price.toLocaleString("vi-VN")}₫`;

export default function DetailCart( {item} : { item: CartItem } ) {
  const { product, quantity } = item;
  const categoryName =
    product.category?.parent?.name ||
    product.category?.name ||
    "Chưa phân loại";

  return (
    <div className="grid gap-6 sm:grid-cols-[220px_1fr]">
      <div className="flex min-h-52 items-center justify-center rounded-xl bg-slate-50 p-4">
        {product.urlImage ? (
          <Image
            src={product.urlImage}
            alt={product.name}
            width={220}
            height={220}
            className="max-h-52 w-full object-contain"
          />
        ) : (
          <PackageSearch className="h-12 w-12 text-slate-300" />
        )}
      </div>

      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
          {categoryName}
        </p>
        <h2 className="mt-2 text-2xl font-bold text-slate-900">
          {product.name}
        </h2>
        <dl className="mt-5 divide-y divide-slate-100 rounded-xl border border-slate-100 px-4">
          <div className="flex justify-between gap-4 py-3 text-sm">
            <dt className="text-slate-500">Đơn giá</dt>
            <dd className="font-semibold text-slate-900">
              {formatPrice(product.price)}
            </dd>
          </div>
          <div className="flex justify-between gap-4 py-3 text-sm">
            <dt className="text-slate-500">Số lượng trong giỏ</dt>
            <dd className="font-semibold text-slate-900">{quantity}</dd>
          </div>
          <div className="flex justify-between gap-4 py-3 text-sm">
            <dt className="text-slate-500">Tạm tính</dt>
            <dd className="font-bold text-blue-600">
              {formatPrice((product.price ?? 0) * quantity)}
            </dd>
          </div>
        </dl>

        <h3 className="mt-6 font-semibold text-slate-900">
          Thông số kỹ thuật
        </h3>
        {product.specifications?.length ? (
          <dl className="mt-2 divide-y divide-slate-100">
            {product.specifications.map((specification) => (
              <div
                key={specification.id}
                className="flex justify-between gap-4 py-2 text-sm"
              >
                <dt className="text-slate-500">{specification.name}</dt>
                <dd className="text-right font-medium text-slate-800">
                  {specification.value}
                  {specification.unit ? ` ${specification.unit}` : ""}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-2 text-sm text-slate-500">
            Sản phẩm chưa có thông số kỹ thuật.
          </p>
        )}
      </div>
    </div>
  );
}
