"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useProduct from "@/hooks/useProduct";
import { ruleSchema } from "@/lib/validations/rule";
import { createRule, RuleType, type RuleRequest, type RuleResponse, updateRule } from "@/services/ruleService";
import { UserType } from "@/services/userService";
import type { CampaignResponse } from "@/services/campaignService";
import { toast } from "sonner";
import { z } from "zod";

type RuleFormValues = z.infer<typeof ruleSchema>;

interface RuleFormProps {
    campaign: CampaignResponse;
    rule?: RuleResponse | null;
    onSubmit?: () => void;
    onUpdate?: () => void;
    onCancel?: () => void;
}

const defaultValues: RuleFormValues = {
    name: "",
    ruleType: RuleType.PERCENTAGE,
    userType: UserType.ALL,
    value: "",
    maxDiscountValue: "",
    minOrderValue: "",
    startTime: "",
    endTime: "",
    xProductId: "",
    xQuantity: "1",
    yProductId: "",
    yQuantity: "1",
    tiers: [{ minOrderValue: "", discountValue: "" }],
};

const ruleTypeLabels: Record<RuleType, string> = {
    [RuleType.BUY_X_GET_Y]: "Mua X tặng Y",
    [RuleType.PERCENTAGE]: "Giảm theo phần trăm",
    [RuleType.FIXED]: "Giảm số tiền cố định",
    [RuleType.TIERED]: "Ưu đãi theo mức đơn hàng",
};

const userTypeLabels: Record<UserType, string> = {
    [UserType.ALL]: "Tất cả khách hàng",
    [UserType.NORMAL]: "Khách hàng thường",
    [UserType.BRONZE]: "Thành viên đồng",
    [UserType.SILVER]: "Thành viên bạc",
    [UserType.GOLD]: "Thành viên vàng",
};

function getRuleFormValues(rule: RuleResponse): RuleFormValues {
    const payload = rule.payload ?? {};
    const xProduct = payload.x_product as Record<string, unknown> | undefined;
    const yProduct = payload.y_product as Record<string, unknown> | undefined;
    const tiers = Array.isArray(payload.tiers) ? payload.tiers : [];

    return {
        name: rule.name,
        ruleType: rule.ruleType,
        userType: rule.userType,
        value: rule.value?.toString() ?? "",
        maxDiscountValue: rule.maxDiscountValue?.toString() ?? "",
        minOrderValue: rule.minOrderValue?.toString() ?? "",
        startTime: toDateTimeInput(rule.startTime),
        endTime: toDateTimeInput(rule.endTime),
        xProductId: xProduct?.product_id?.toString() ?? "",
        xQuantity: xProduct?.product_quantity?.toString() ?? "1",
        yProductId: yProduct?.product_id?.toString() ?? "",
        yQuantity: yProduct?.product_quantity?.toString() ?? "1",
        tiers: tiers.length > 0
            ? tiers.map((tier) => {
                const item = tier as Record<string, unknown>;
                return {
                    minOrderValue: item.min_order_value?.toString() ?? "",
                    discountValue: item.discount_value?.toString() ?? "",
                };
            })
            : [{ minOrderValue: "", discountValue: "" }],
    };
}

function toDateTimeInput(value: string | Date) {
    if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value) && !/(Z|[+-]\d{2}:?\d{2})$/.test(value)) {
        return value.slice(0, 16);
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
    return localDate.toISOString().slice(0, 16);
}

export default function RuleForm({ campaign, rule, onSubmit, onUpdate, onCancel }: RuleFormProps) {

    const { products, fetchProducts } = useProduct();

    const { register, control, handleSubmit, reset, formState: { errors, isSubmitting }
    } = useForm<RuleFormValues>({
        resolver: zodResolver(ruleSchema),
        defaultValues,
    });

    const { fields, append, remove } = useFieldArray({ control, name: "tiers" });
    const selectedRuleType = useWatch({ control, name: "ruleType" });
    const selectedStartTime = useWatch({ control, name: "startTime" });

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    useEffect(() => {
        reset(rule ? getRuleFormValues(rule) : defaultValues);
    }, [reset, rule]);

    const campaignStart = new Date(campaign.startTime);
    const campaignEnd = new Date(campaign.endTime);
    const campaignStartInput = toDateTimeInput(campaign.startTime);
    const campaignEndInput = toDateTimeInput(campaign.endTime);
    const startTimeMin = campaignStartInput;

    const checkTime = (data: RuleFormValues) => {
        const startTime = new Date(data.startTime);
        const endTime = new Date(data.endTime);
        const now = new Date();
        if ((!rule && startTime < now) || startTime < campaignStart || endTime > campaignEnd || endTime <= startTime) {
            toast.error("Thời gian rule phải nằm trong thời gian chiến dịch");
            return false;
        }
        return true;
    }

    function toOptionalNumber(value: string) {
        return value.trim() === "" ? undefined : Number(value);
    }

    const handleFormSubmit = async (data: RuleFormValues) => {
        if (!checkTime(data)) return;
        const request: RuleRequest = {
            name: data.name.trim(),
            campaignId: campaign.id,
            ruleType: data.ruleType,
            userType: data.userType,
            startTime: data.startTime,
            endTime: data.endTime,
        };

        const value = toOptionalNumber(data.value);
        const maxDiscountValue = toOptionalNumber(data.maxDiscountValue);
        const minOrderValue = toOptionalNumber(data.minOrderValue);

        if (value !== undefined) request.value = value;
        if (maxDiscountValue !== undefined) request.maxDiscountValue = maxDiscountValue;
        if (minOrderValue !== undefined) request.minOrderValue = minOrderValue;

        if (data.ruleType === RuleType.BUY_X_GET_Y) {
            request.payload = {
                x_product: {
                    product_id: Number(data.xProductId),
                    product_quantity: Number(data.xQuantity),
                },
                y_product: {
                    product_id: Number(data.yProductId),
                    product_quantity: Number(data.yQuantity),
                },
            };
        }

        if (data.ruleType === RuleType.TIERED) {
            request.payload = {
                tiers: data.tiers.map((tier) => ({
                    min_order_value: Number(tier.minOrderValue),
                    discount_value: Number(tier.discountValue),
                })),
            };
        }

        try {
            const response = rule ? await updateRule(rule.id, request) : await createRule(request);
            if (response.code === (rule ? 200 : 201)) {
                toast.success(rule ? "Cập nhật rule thành công" : "Tạo rule cho chiến dịch thành công");
                if (rule) onUpdate?.();
                else {
                    reset(defaultValues);
                    onSubmit?.();
                }
                return;
            }

            toast.error(response.message || "Không thể tạo rule");
        } catch (error) {
            console.error(rule ? "Không thể cập nhật rule:" : "Không thể tạo rule:", error);
            const responseMessage = getApiErrorMessage(error);
            toast.error(responseMessage || (rule
                ? "Không thể cập nhật rule. Vui lòng kiểm tra lại thông tin."
                : "Không thể tạo rule. Vui lòng kiểm tra lại thông tin."));
        }
    };

    return (
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-7">
            <section className="space-y-5">

                <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2 sm:col-span-2">
                        <Label htmlFor="rule-name">Tên rule</Label>
                        <Input
                            id="rule-name"
                            placeholder="Ví dụ: Giảm 10% cho thành viên bạc"
                            aria-invalid={Boolean(errors.name)}
                            {...register("name")}
                        />
                        {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="rule-type">Loại rule</Label>
                        <select
                            id="rule-type"
                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                            {...register("ruleType")}
                        >
                            {Object.values(RuleType).map((ruleType) => (
                                <option key={ruleType} value={ruleType}>{ruleTypeLabels[ruleType]}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="rule-user-type">Đối tượng áp dụng</Label>
                        <select
                            id="rule-user-type"
                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                            {...register("userType")}
                        >
                            {Object.values(UserType).map((userType) => (
                                <option key={userType} value={userType}>{userTypeLabels[userType]}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </section>

            {(selectedRuleType === RuleType.PERCENTAGE || selectedRuleType === RuleType.FIXED) && (
                <section className="space-y-5 border-t border-slate-200 pt-6">
                    <h3 className="text-sm font-semibold text-slate-900">Mức ưu đãi</h3>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="rule-value">
                                {selectedRuleType === RuleType.PERCENTAGE ? "Phần trăm giảm" : "Số tiền giảm"}
                            </Label>
                            <Input
                                id="rule-value"
                                type="number"
                                min="0"
                                step="0.01"
                                aria-invalid={Boolean(errors.value)}
                                {...register("value")}
                            />
                            {errors.value && <p className="text-sm text-red-600">{errors.value.message}</p>}
                        </div>

                        {selectedRuleType === RuleType.PERCENTAGE && (
                            <div className="space-y-2">
                                <Label htmlFor="rule-max-discount">Mức giảm tối đa (không bắt buộc)</Label>
                                <Input
                                    id="rule-max-discount"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    aria-invalid={Boolean(errors.maxDiscountValue)}
                                    {...register("maxDiscountValue")}
                                />
                                {errors.maxDiscountValue && (
                                    <p className="text-sm text-red-600">{errors.maxDiscountValue.message}</p>
                                )}
                            </div>
                        )}

                        <div className="space-y-2 sm:col-span-2">
                            <Label htmlFor="rule-min-order">Đơn hàng tối thiểu (không bắt buộc)</Label>
                            <Input
                                id="rule-min-order"
                                type="number"
                                min="0"
                                step="0.01"
                                aria-invalid={Boolean(errors.minOrderValue)}
                                {...register("minOrderValue")}
                            />
                            {errors.minOrderValue && (
                                <p className="text-sm text-red-600">{errors.minOrderValue.message}</p>
                            )}
                        </div>
                    </div>
                </section>
            )}

            {selectedRuleType === RuleType.BUY_X_GET_Y && (
                <section className="space-y-5 border-t border-slate-200 pt-6">
                    <div>
                        <h3 className="text-sm font-semibold text-slate-900">Điều kiện mua và quà tặng</h3>
                        <p className="mt-1 text-sm text-slate-500">
                            Chọn sản phẩm khách cần mua và sản phẩm được tặng.
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="rule-x-product">Sản phẩm cần mua</Label>
                            <select
                                id="rule-x-product"
                                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                                aria-invalid={Boolean(errors.xProductId)}
                                {...register("xProductId")}
                            >
                                <option value="">Chọn sản phẩm</option>
                                {products.map((product) => (
                                    <option key={product.id} value={product.id}>{product.name}</option>
                                ))}
                            </select>
                            {errors.xProductId && (
                                <p className="text-sm text-red-600">{errors.xProductId.message}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="rule-x-quantity">Số lượng cần mua</Label>
                            <Input
                                id="rule-x-quantity"
                                type="number"
                                min="1"
                                step="1"
                                aria-invalid={Boolean(errors.xQuantity)}
                                {...register("xQuantity")}
                            />
                            {errors.xQuantity && (
                                <p className="text-sm text-red-600">{errors.xQuantity.message}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="rule-y-product">Sản phẩm được tặng</Label>
                            <select
                                id="rule-y-product"
                                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                                aria-invalid={Boolean(errors.yProductId)}
                                {...register("yProductId")}
                            >
                                <option value="">Chọn sản phẩm</option>
                                {products.map((product) => (
                                    <option key={product.id} value={product.id}>{product.name}</option>
                                ))}
                            </select>
                            {errors.yProductId && (
                                <p className="text-sm text-red-600">{errors.yProductId.message}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="rule-y-quantity">Số lượng được tặng</Label>
                            <Input
                                id="rule-y-quantity"
                                type="number"
                                min="1"
                                step="1"
                                aria-invalid={Boolean(errors.yQuantity)}
                                {...register("yQuantity")}
                            />
                            {errors.yQuantity && (
                                <p className="text-sm text-red-600">{errors.yQuantity.message}</p>
                            )}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="buy-x-min-order">Đơn hàng tối thiểu (không bắt buộc)</Label>
                        <Input
                            id="buy-x-min-order"
                            type="number"
                            min="0"
                            step="0.01"
                            aria-invalid={Boolean(errors.minOrderValue)}
                            {...register("minOrderValue")}
                        />
                        {errors.minOrderValue && (
                            <p className="text-sm text-red-600">{errors.minOrderValue.message}</p>
                        )}
                    </div>
                </section>
            )}

            {selectedRuleType === RuleType.TIERED && (
                <section className="space-y-5 border-t border-slate-200 pt-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h3 className="text-sm font-semibold text-slate-900">Các mức đơn hàng</h3>
                            <p className="mt-1 text-sm text-slate-500">
                                Mỗi mức gồm giá trị đơn tối thiểu và số tiền được giảm.
                            </p>
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => append({ minOrderValue: "", discountValue: "" })}
                        >
                            Thêm mức
                        </Button>
                    </div>

                    <div className="space-y-3">
                        {fields.map((field, index) => (
                            <div key={field.id} className="grid gap-3 rounded-lg border border-slate-200 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                                <div className="space-y-2">
                                    <Label htmlFor={`tier-min-${index}`}>Đơn hàng từ</Label>
                                    <Input
                                        id={`tier-min-${index}`}
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        aria-invalid={Boolean(errors.tiers?.[index]?.minOrderValue)}
                                        {...register(`tiers.${index}.minOrderValue`)}
                                    />
                                    {errors.tiers?.[index]?.minOrderValue && (
                                        <p className="text-sm text-red-600">
                                            {errors.tiers[index]?.minOrderValue?.message}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor={`tier-discount-${index}`}>Số tiền giảm</Label>
                                    <Input
                                        id={`tier-discount-${index}`}
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        aria-invalid={Boolean(errors.tiers?.[index]?.discountValue)}
                                        {...register(`tiers.${index}.discountValue`)}
                                    />
                                    {errors.tiers?.[index]?.discountValue && (
                                        <p className="text-sm text-red-600">
                                            {errors.tiers[index]?.discountValue?.message}
                                        </p>
                                    )}
                                </div>

                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={fields.length === 1}
                                    onClick={() => remove(index)}
                                >
                                    Xóa
                                </Button>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <section className="space-y-5 border-t border-slate-200 pt-6">
                <div>
                    <h3 className="text-sm font-semibold text-slate-900">Thời gian áp dụng</h3>
                    <p className="mt-1 text-sm text-slate-500">
                        Thời gian rule phải nằm trong thời gian của chiến dịch.
                    </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="rule-start-time">Bắt đầu</Label>
                        <Input
                            id="rule-start-time"
                            type="datetime-local"
                            min={startTimeMin}
                            max={campaignEndInput}
                            aria-invalid={Boolean(errors.startTime)}
                            {...register("startTime")}
                        />
                        {errors.startTime && (
                            <p className="text-sm text-red-600">{errors.startTime.message}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="rule-end-time">Kết thúc</Label>
                        <Input
                            id="rule-end-time"
                            type="datetime-local"
                            min={selectedStartTime || startTimeMin}
                            max={campaignEndInput}
                            aria-invalid={Boolean(errors.endTime)}
                            {...register("endTime")}
                        />
                        {errors.endTime && (
                            <p className="text-sm text-red-600">{errors.endTime.message}</p>
                        )}
                    </div>
                </div>
            </section>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
                <Button type="button" variant="outline" onClick={onCancel}>
                    Hủy
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (rule ? "Đang cập nhật..." : "Đang tạo...") : (rule ? "Cập nhật rule" : "Tạo rule")}
                </Button>
            </div>
        </form>
    );
}

function getApiErrorMessage(error: unknown) {
    if (typeof error !== "object" || error === null || !("response" in error)) return "";

    const response = error.response;
    if (typeof response !== "object" || response === null || !("data" in response)) return "";

    const data = response.data;
    if (typeof data !== "object" || data === null || !("message" in data)) return "";

    return typeof data.message === "string" ? data.message : "";
}
