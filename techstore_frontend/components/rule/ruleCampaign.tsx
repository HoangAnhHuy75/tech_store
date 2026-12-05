"use client";

import {useState } from "react";
import { Eye, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,} from "@/components/ui/dialog";
import { RuleStatus, RuleType, type RuleResponse } from "@/services/ruleService";
import { UserType } from "@/services/userService";
import DetailRule from "@/components/rule/detailRule";

interface RuleCampaignProps {
    rules: RuleResponse[];
    onEdit?: (rule: RuleResponse) => void;
    onStatusChange: (id: number, status: RuleStatus) => void;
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

function formatMoney(value: number | null) {
    if (value === null) return "—";
    return `${value.toLocaleString("vi-VN")} ₫`;
}

function getRuleValue(rule: RuleResponse) {
    if (rule.ruleType === RuleType.PERCENTAGE) {
        const maximum = rule.maxDiscountValue === null
            ? ""
            : `, tối đa ${formatMoney(rule.maxDiscountValue)}`;
        return `${rule.value ?? 0}%${maximum}`;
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

export default function RuleCampaign({ rules, onEdit, onStatusChange }: RuleCampaignProps) {
    const [selectedRule, setSelectedRule] = useState<RuleResponse | null>(null);

    if (rules.length === 0) {
        return (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
                <p className="font-medium text-slate-800">Chiến dịch chưa có rule</p>
                <p className="mt-1 text-sm text-slate-500">
                    Tạo rule để thiết lập ưu đãi áp dụng cho chiến dịch này.
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
            <table className="w-full border-collapse">
                <thead className="border-b bg-gray-50">
                    <tr>
                        <th className="px-4 py-3 text-center">Tên rule</th>
                        <th className="px-4 py-3 text-center">Loại</th>
                        <th className="px-4 py-3 text-center">Đối tượng</th>
                        <th className="px-4 py-3 text-center">Ưu đãi</th>
                        <th className="px-4 py-3 text-center">Trạng thái</th>
                        <th className="px-4 py-3 text-center">Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    {rules.map((rule) => (
                        <tr key={rule.id} className="border-b last:border-0">
                            <td className="px-4 py-3 text-center">{rule.name}</td>
                            <td className="px-4 py-3 text-center">{ruleTypeLabels[rule.ruleType]}</td>
                            <td className="px-4 py-3 text-center">{userTypeLabels[rule.userType]}</td>
                            <td className="px-4 py-3 text-center">{getRuleValue(rule)}</td>
                            <td className="px-4 py-3 text-center">
                                <select
                                    value={rule.status}
                                    onChange={(event) => onStatusChange(rule.id, event.target.value as RuleStatus)}
                                    className="mx-auto block w-36 cursor-pointer appearance-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-center text-sm font-medium text-slate-700 outline-none transition-all hover:border-blue-300 hover:bg-blue-50 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    aria-label={`Trạng thái rule ${rule.name}`}
                                >
                                    <option value={RuleStatus.ACTIVE}>Đang bật</option>
                                    <option value={RuleStatus.INACTIVE}>Đã tắt</option>
                                </select>
                            </td>
                            <td className="px-4 py-3 text-center">
                                <div className="flex justify-center gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon-sm"
                                        title="Xem chi tiết rule"
                                        aria-label={`Xem chi tiết rule ${rule.name}`}
                                        onClick={() => setSelectedRule(rule)}
                                    >
                                        <Eye />
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon-sm"
                                        title="Chỉnh sửa rule"
                                        aria-label={`Chỉnh sửa rule ${rule.name}`}
                                        onClick={() => onEdit?.(rule)}
                                    >
                                        <Pencil />
                                    </Button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <Dialog
                open={selectedRule !== null}
                onOpenChange={(open) => {
                    if (!open) setSelectedRule(null);
                }}
            >
                <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] gap-6 overflow-y-auto p-5 sm:max-w-2xl sm:p-8">
                    <DialogHeader className="space-y-2 border-b border-slate-200 pb-5">
                        <DialogTitle className="text-xl font-semibold leading-tight text-slate-900 sm:text-2xl">
                            {selectedRule?.name ?? "Chi tiết rule"}
                        </DialogTitle>
                        {selectedRule && (
                            <DialogDescription>
                                Cấu hình ưu đãi trong chiến dịch {selectedRule.campaign.name}.
                            </DialogDescription>
                        )}
                    </DialogHeader>
                    {selectedRule && <DetailRule rule={selectedRule} />}
                </DialogContent>
            </Dialog>
        </div>
    );
}
