
"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { voucherSchema } from "@/lib/validations/voucher";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { createVoucher } from "@/services/voucherService";
import { toast } from "sonner";

import useCampaign from "@/hooks/useCampaign";
import useRule from "@/hooks/useRule";

type VoucherFormValues = z.infer<typeof voucherSchema>;

interface VoucherFormProps {
    onSubmit?: () => void;
}

export default function VoucherForm({ onSubmit }: VoucherFormProps) {
    const { campaigns, fetchCampaigns } = useCampaign();
    const { rules, setRules, fetchRules } = useRule();

    const [campaignId, setCampaignId] = useState<number | null>(null);

    useEffect(() => {
        fetchCampaigns();
    }, [fetchCampaigns]);

    const {register, handleSubmit, reset, setValue, formState: { errors, isSubmitting },} = useForm<VoucherFormValues>({
        resolver: zodResolver(voucherSchema),
        defaultValues: {
            ruleId: 0,
            quantity: 1,
            limitClient: 1,
        },
    });

    // Xử lý khi người dùng chọn Campaign
    const handleCampaignChange = (value: string) => {
        const selectedId = value ? Number(value) : null;
        setCampaignId(selectedId);
        setValue("ruleId", 0);
        if (selectedId !== null) {
            fetchRules(selectedId);
        } else {
            setRules([])
        }
    };

    // Xử lý tạo Voucher
    const handleCreateVoucher = async (data: VoucherFormValues) => {
        try {
            const response = await createVoucher(data);

            if (response.code === 201) {
                toast.success("Tạo Voucher thành công!");

                reset();
                setCampaignId(null);
                setRules([]);

                onSubmit?.();
            }
        } catch (error) {
            console.error("Không thể tạo Voucher:", error);
            toast.error("Không thể tạo Voucher");
        }
    };

    return (
        <form
            onSubmit={handleSubmit(handleCreateVoucher)}
            className="rounded-xl border border-gray-200 bg-white p-5 sm:p-8"
        >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {/* Chọn Campaign */}
                <div className="space-y-2">
                    <Label htmlFor="campaign-id">
                        Chọn chiến dịch
                    </Label>

                    <select
                        id="campaign-id"
                        value={campaignId ?? ""}
                        onChange={(e) => handleCampaignChange(e.target.value)}
                        className="h-11 w-full rounded-md border border-gray-300 px-3"
                    >
                        <option value="">-- Chọn chiến dịch --</option>

                        {campaigns.map((campaign) => (
                            <option key={campaign.id} value={campaign.id}>
                                {campaign.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Chọn Rule */}
                <div className="space-y-2">
                    <Label htmlFor="voucher-rule-id">
                        Rule áp dụng
                    </Label>

                    <select
                        id="voucher-rule-id"
                        disabled={campaignId === null || rules.length === 0}
                        className="h-11 w-full rounded-md border border-gray-300 px-3 disabled:bg-gray-100"
                        {...register("ruleId", {
                            valueAsNumber: true,
                        })}
                    >
                        <option value={0}>
                            {campaignId === null
                                ? "Vui lòng chọn Campaign trước"
                                : rules.length === 0
                                    ? "Campaign chưa có Rule"
                                    : "-- Chọn Rule --"}
                        </option>

                        {rules.map((rule) => (
                            <option key={rule.id} value={rule.id}>
                                {rule.name} ({rule.ruleType})
                            </option>
                        ))}
                    </select>

                    {errors.ruleId && (
                        <p className="text-sm text-red-600">
                            {errors.ruleId.message}
                        </p>
                    )}
                </div>

                {/* Số lượng Voucher */}
                <div className="space-y-2">
                    <Label htmlFor="voucher-quantity">
                        Tổng số lượng Voucher
                    </Label>

                    <Input
                        id="voucher-quantity"
                        type="number"
                        min="1"
                        className="h-11 px-3"
                        placeholder="Nhập số lượng Voucher"
                        aria-invalid={Boolean(errors.quantity)}
                        {...register("quantity", {
                            valueAsNumber: true,
                        })}
                    />

                    {errors.quantity && (
                        <p className="text-sm text-red-600">
                            {errors.quantity.message}
                        </p>
                    )}
                </div>

                {/* Giới hạn mỗi khách hàng */}
                <div className="space-y-2">
                    <Label htmlFor="voucher-limit-client">
                        Giới hạn mỗi khách hàng
                    </Label>

                    <Input
                        id="voucher-limit-client"
                        type="number"
                        min="1"
                        className="h-11 px-3"
                        placeholder="Nhập giới hạn sử dụng"
                        aria-invalid={Boolean(errors.limitClient)}
                        {...register("limitClient", {
                            valueAsNumber: true,
                        })}
                    />

                    {errors.limitClient && (
                        <p className="text-sm text-red-600">
                            {errors.limitClient.message}
                        </p>
                    )}
                </div>
            </div>

            {/* Nút thao tác */}
            <div className="mt-8 flex justify-end gap-3 border-t border-gray-200 pt-6">
                <Button
                    type="button"
                    variant="outline"
                    className="h-10 px-5"
                    onClick={() => {
                        reset();
                        setCampaignId(null);
                        setRules([]);
                    }}
                >
                    Làm mới
                </Button>

                <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="h-10 px-5"
                >
                    {isSubmitting ? "Đang xử lý..." : "Tạo Voucher"}
                </Button>
            </div>
        </form>
    );
}
