import { z } from "zod";
import { RuleType } from "@/services/ruleService";
import { UserType } from "@/services/userService";

const ruleTierSchema = z.object({
    minOrderValue: z.string(),
    discountValue: z.string(),
});

export const ruleSchema = z.object({
    name: z.string().trim().min(1, "Tên rule không được để trống").max(255, "Tên rule tối đa 255 ký tự"),
    ruleType: z.nativeEnum(RuleType),
    userType: z.nativeEnum(UserType),
    value: z.string(),
    maxDiscountValue: z.string(),
    minOrderValue: z.string(),
    startTime: z.string().min(1, "Vui lòng chọn thời gian bắt đầu"),
    endTime: z.string().min(1, "Vui lòng chọn thời gian kết thúc"),
    xProductId: z.string(),
    xQuantity: z.string(),
    yProductId: z.string(),
    yQuantity: z.string(),
    tiers: z.array(ruleTierSchema),
}).superRefine((data, context) => {
    const checkNonNegative = (
        value: string,
        path: (string | number)[],
        label: string,
        required = false,
    ) => {
        if (value.trim() === "") {
            if (required) {
                context.addIssue({
                    code: "custom",
                    path,
                    message: `${label} không được để trống`,
                });
            }
            return;
        }

        const numberValue = Number(value);
        if (!Number.isFinite(numberValue) || numberValue < 0) {
            context.addIssue({
                code: "custom",
                path,
                message: `${label} phải là số lớn hơn hoặc bằng 0`,
            });
        }
    };

    if (data.ruleType === RuleType.PERCENTAGE || data.ruleType === RuleType.FIXED) {
        checkNonNegative(data.value, ["value"], "Giá trị ưu đãi", true);
    }

    checkNonNegative(data.maxDiscountValue, ["maxDiscountValue"], "Mức giảm tối đa");
    if (data.ruleType !== RuleType.TIERED) {
        checkNonNegative(data.minOrderValue, ["minOrderValue"], "Giá trị đơn hàng tối thiểu");
    }

    if (data.ruleType === RuleType.BUY_X_GET_Y) {
        [
            [data.xProductId, "xProductId", "Sản phẩm cần mua"],
            [data.yProductId, "yProductId", "Sản phẩm được tặng"],
        ].forEach(([value, field, label]) => {
            if (!value) {
                context.addIssue({
                    code: "custom",
                    path: [field],
                    message: `Vui lòng chọn ${label.toLowerCase()}`,
                });
            }
        });

        [
            [data.xQuantity, "xQuantity", "Số lượng sản phẩm cần mua"],
            [data.yQuantity, "yQuantity", "Số lượng sản phẩm được tặng"],
        ].forEach(([value, field, label]) => {
            const quantity = Number(value);
            if (!value || !Number.isInteger(quantity) || quantity < 1) {
                context.addIssue({
                    code: "custom",
                    path: [field],
                    message: `${label} phải từ 1 trở lên`,
                });
            }
        });
    }

    if (data.ruleType === RuleType.TIERED) {
        if (data.tiers.length === 0) {
            context.addIssue({
                code: "custom",
                path: ["tiers"],
                message: "Thêm ít nhất một mức ưu đãi",
            });
        }

        data.tiers.forEach((tier, index) => {
            checkNonNegative(tier.minOrderValue, ["tiers", index, "minOrderValue"], "Giá trị đơn hàng", true);
            checkNonNegative(tier.discountValue, ["tiers", index, "discountValue"], "Mức giảm", true);
        });
    }

    const startTime = new Date(data.startTime).getTime();
    const endTime = new Date(data.endTime).getTime();
    if (Number.isFinite(startTime) && Number.isFinite(endTime) && endTime <= startTime) {
        context.addIssue({
            code: "custom",
            path: ["endTime"],
            message: "Thời gian kết thúc phải sau thời gian bắt đầu",
        });
    }
});
