import {z} from "zod"
export const voucherSchema = z.object({
    ruleId: z.number().min(1, "Vui lòng nhập Rule ID"),
    quantity: z.number().min(1,"Số lượng voucher phải lớn hơn 1"),
    limitClient: z.number().min(1,"Giới hạn cho người dùng sử dụng voucher phải lớn hơn 1")
})
