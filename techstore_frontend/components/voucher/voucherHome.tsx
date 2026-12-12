"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { RuleType } from "@/services/ruleService";
import { VoucherResponse } from "@/services/voucherService";
import { Button } from "../ui/button";
import { claimVoucher } from "@/services/uservoucherService";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/authStore";

const VOUCHERS_PER_SLIDE = 4;
const MAX_VOUCHERS = 8;

const ruleTypeLabels: Record<RuleType, string> = {
    [RuleType.BUY_X_GET_Y]: "Mua X tặng Y",
    [RuleType.PERCENTAGE]: "Giảm theo phần trăm",
    [RuleType.FIXED]: "Giảm số tiền cố định",
    [RuleType.TIERED]: "Ưu đãi theo mức đơn hàng",
};


export default function VoucherHome({ vouchers }: { vouchers: VoucherResponse[] }) {
    const [activeSlide, setActiveSlide] = useState(0);
    const visibleVouchers = vouchers.slice(0, MAX_VOUCHERS);
    const slideCount = Math.ceil(visibleVouchers.length / VOUCHERS_PER_SLIDE);

    const moveSlide = (direction: number) => {
        setActiveSlide((current) => (current + direction + slideCount) % slideCount);
    };
    const token = useAuthStore((state) => state.token);

    const handleClaimVoucher = async (voucherId: number) => {
        if (token == null || !token) {
            toast.error("Hãy đăng nhập để có thể nhận ngay voucher");
            return;
        }
        const data = {
            voucherId: voucherId
        }
        const response = await claimVoucher(data);
        if (response?.code === 201) {
            toast.success("Nhận voucher thành công");
        }
    }

    return (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="mb-6 flex items-end justify-between gap-4">
                <div>
                    <p className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-blue-600">
                        Ưu đãi đang áp dụng
                    </p>
                    <h2 className="text-2xl font-black text-slate-900 sm:text-3xl">
                        Voucher dành cho bạn
                    </h2>
                </div>

                {slideCount > 1 && (
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => moveSlide(-1)}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
                            aria-label="Xem nhóm voucher trước"
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button
                            type="button"
                            onClick={() => moveSlide(1)}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
                            aria-label="Xem nhóm voucher tiếp theo"
                        >
                            <ChevronRight className="h-5 w-5" />
                        </button>
                    </div>
                )}
            </div>

            {visibleVouchers.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-8 text-center text-sm text-slate-500">
                    Hiện chưa có voucher đang áp dụng.
                </div>
            ) : (
                <div className="overflow-hidden">
                    <div
                        className="flex transition-transform duration-500 ease-in-out"
                        style={{ transform: `translateX(-${activeSlide * 100}%)` }}
                        aria-live="polite"
                    >
                        {Array.from({ length: slideCount }, (_, slideIndex) => {
                            const slideVouchers = visibleVouchers.slice(
                                slideIndex * VOUCHERS_PER_SLIDE,
                                (slideIndex + 1) * VOUCHERS_PER_SLIDE
                            );

                            return (
                                <div
                                    key={slideIndex}
                                    className="grid w-full shrink-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
                                >
                                    {slideVouchers.map((voucher) => (
                                        <article
                                            key={voucher.id}
                                            className="relative overflow-hidden rounded-2xl border border-blue-100 bg-white p-5 shadow-sm"
                                        >
                                            <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-blue-50" />
                                            <div className="relative">
                                                <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                                                    {ruleTypeLabels[voucher.ruleType]}
                                                </p>
                                                <h3 className="mt-3 line-clamp-2 min-h-12 font-semibold text-slate-900">
                                                    {voucher.ruleName}
                                                </h3>
                                                <p className="mt-2 truncate text-sm text-slate-500">
                                                    Chiến dịch: {voucher.campaignName}
                                                </p>
                                                <div className="flex items-center justify-between mt-5 border-t border-dashed border-slate-200 pt-3 text-sm text-slate-600">
                                                    <span>Còn {voucher.quantityRemain} lượt</span>
                                                    <Button onClick={() => handleClaimVoucher(voucher.id)} className="cursor-pointer">Nhận</Button>
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {slideCount > 1 && (
                <p className="mt-4 text-center text-sm text-slate-500">
                    {activeSlide + 1} / {slideCount}
                </p>
            )}
        </section>
    );
}
