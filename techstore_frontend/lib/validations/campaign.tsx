
import { z } from "zod";

export const campaignSchema = z.object({
    name: z.string().min(1, "Tên chiến dịch không được để trống"),
    budget: z.number().min(1, "Ngân sách chiến dịch phải lớn hơn 0"),
    startTime: z.string().min(1, "Ngày bắt đầu không được để trống"),
    endTime: z.string().min(1, "Ngày kết thúc không được để trống")
});
