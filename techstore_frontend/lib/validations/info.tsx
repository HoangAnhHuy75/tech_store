import { z } from "zod";

export const infoSchema = z.object({
    receiverName: z.string().trim().min(1, "Vui lòng nhập họ và tên người nhận"),
    street: z.string().trim().min(1, "Vui lòng nhập tên đường"),
    ward: z.string().trim().min(1, "Vui lòng chọn xã / phường"),
    province: z.string().trim().min(1, "Vui lòng chọn tỉnh / thành phố"),
});
