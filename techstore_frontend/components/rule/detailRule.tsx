import type { ReactNode } from "react";
import { RuleStatus, RuleType, type RuleResponse } from "@/services/ruleService";
import { UserType } from "@/services/userService";

interface DetailRuleProps {
    rule: RuleResponse;
}

const ruleTypeLabels: Record<RuleType, string> = {
    [RuleType.BUY_X_GET_Y]: "Mua X tặng Y",
    [RuleType.PERCENTAGE]: "Giảm theo phần trăm",
    [RuleType.FIXED]: "Giảm cố định",
    [RuleType.TIERED]: "Theo mức đơn hàng",
};

const userTypeLabels: Record<UserType, string> = {
    [UserType.ALL]: "Tất cả khách hàng",
    [UserType.NORMAL]: "Khách hàng thường",
    [UserType.BRONZE]: "Thành viên đồng",
    [UserType.SILVER]: "Thành viên bạc",
    [UserType.GOLD]: "Thành viên vàng",
};

function formatDateTime(value: string) {
    return new Date(value).toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function formatMoney(value: number | null) {
    if (value === null) return "—";
    return `${value.toLocaleString("vi-VN")} ₫`;
}

function getRuleValue(rule: RuleResponse) {
    if (rule.ruleType === RuleType.PERCENTAGE) {
        return `${rule.value ?? 0}%`;
    }
    if (rule.ruleType === RuleType.FIXED) {
        return formatMoney(rule.value);
    }
    if (rule.ruleType === RuleType.TIERED) {
        const tiers = rule.payload?.tiers;
        return Array.isArray(tiers) ? `${tiers.length} mức ưu đãi` : "Chưa có mức ưu đãi";
    }
    return "Theo sản phẩm mua và tặng";
}

function getRecord(value: unknown): Record<string, unknown> | null {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return null;
    }
    return value as Record<string, unknown>;
}

function formatPayloadNumber(value: unknown) {
    if (typeof value !== "number" && typeof value !== "string") return null;
    const numberValue = Number(value);
    return Number.isFinite(numberValue) ? numberValue : null;
}

function DetailItem({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="rounded-lg bg-slate-50 px-4 py-3">
            <dt className="text-xs font-medium text-slate-500">{label}</dt>
            <dd className="mt-1 break-words text-sm font-medium text-slate-900">{children}</dd>
        </div>
    );
}

export default function DetailRule({ rule }: DetailRuleProps) {
    const xProduct = getRecord(rule.payload?.x_product);
    const yProduct = getRecord(rule.payload?.y_product);
    const tiers = Array.isArray(rule.payload?.tiers)
        ? rule.payload.tiers.map(getRecord).filter((tier) => tier !== null)
        : [];

    return (
        <div className="space-y-6">
            <section>
                <div className="mb-3 flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-slate-900">Thông tin áp dụng</h3>
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${rule.status === RuleStatus.ACTIVE ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-600"}`}>
                        {rule.status === RuleStatus.ACTIVE ? "Đang bật" : "Đã tắt"}
                    </span>
                </div>
                <dl className="grid gap-3 sm:grid-cols-2">
                    <DetailItem label="Loại rule">{ruleTypeLabels[rule.ruleType]}</DetailItem>
                    <DetailItem label="Đối tượng áp dụng">{userTypeLabels[rule.userType]}</DetailItem>
                    <DetailItem label="Đơn hàng tối thiểu">{formatMoney(rule.minOrderValue)}</DetailItem>
                    <DetailItem label="Ngày tạo">{formatDateTime(rule.createAt)}</DetailItem>
                </dl>
            </section>

            <section className="rounded-xl border border-blue-100 bg-blue-50/70 p-4 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Mức ưu đãi</p>
                <p className="mt-2 text-lg font-semibold text-slate-900">{getRuleValue(rule)}</p>
                {rule.ruleType === RuleType.PERCENTAGE && rule.maxDiscountValue !== null && (
                    <p className="mt-1 text-sm text-slate-600">
                        Giảm tối đa {formatMoney(rule.maxDiscountValue)}
                    </p>
                )}
            </section>

            <section>
                <h3 className="mb-3 text-sm font-semibold text-slate-900">Thời gian áp dụng</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                    <DetailItem label="Bắt đầu">{formatDateTime(rule.startTime)}</DetailItem>
                    <DetailItem label="Kết thúc">{formatDateTime(rule.endTime)}</DetailItem>
                </div>
            </section>

            {rule.ruleType === RuleType.BUY_X_GET_Y && (
                <section>
                    <h3 className="mb-3 text-sm font-semibold text-slate-900">Điều kiện mua và quà tặng</h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-lg border border-slate-200 p-4">
                            <p className="text-sm text-slate-500">Sản phẩm cần mua</p>
                            <dl className="mt-3 space-y-2">
                                <DetailItem label="Mã sản phẩm">#{String(xProduct?.product_id ?? "—")}</DetailItem>
                                <DetailItem label="Số lượng">{String(xProduct?.product_quantity ?? "—")}</DetailItem>
                            </dl>
                        </div>
                        <div className="rounded-lg border border-slate-200 p-4">
                            <p className="text-sm text-slate-500">Sản phẩm được tặng</p>
                            <dl className="mt-3 space-y-2">
                                <DetailItem label="Mã sản phẩm">#{String(yProduct?.product_id ?? "—")}</DetailItem>
                                <DetailItem label="Số lượng">{String(yProduct?.product_quantity ?? "—")}</DetailItem>
                            </dl>
                        </div>
                    </div>
                </section>
            )}

            {rule.ruleType === RuleType.TIERED && (
                <section>
                    <h3 className="mb-3 text-sm font-semibold text-slate-900">Các mức ưu đãi</h3>
                    {tiers.length > 0 ? (
                        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                            <table className="w-full border-collapse text-sm">
                                <thead className="border-b bg-slate-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left font-medium text-slate-600">Đơn hàng từ</th>
                                        <th className="px-4 py-3 text-left font-medium text-slate-600">Số tiền giảm</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {tiers.map((tier, index) => (
                                        <tr key={index} className="border-b last:border-0">
                                            <td className="px-4 py-3">{formatMoney(formatPayloadNumber(tier.min_order_value))}</td>
                                            <td className="px-4 py-3">{formatMoney(formatPayloadNumber(tier.discount_value))}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="rounded-lg border border-slate-200 p-4 text-sm text-slate-500">
                            Rule chưa có thông tin các mức ưu đãi.
                        </p>
                    )}
                </section>
            )}
        </div>
    );
}
