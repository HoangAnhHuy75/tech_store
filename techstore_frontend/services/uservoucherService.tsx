import apiClient from "@/lib/axios"
import { VoucherResponse } from "./voucherService"

export interface UserVoucherResponse {
    id: number,
    voucher: VoucherResponse,
    collectedAt: string,
    status: UserVoucherStatus
}

export enum UserVoucherStatus {
    USED = "USED",
    UNUSED = "UNUSED",
    RESERVED = "RESERVED"
}

export interface UserVoucherRequest {
    voucherId: number;
}

export const claimVoucher = async (data: UserVoucherRequest) => {
const response = await apiClient.post(`/user-vouchers`,data);
    return response.data;
}

export const findUserVoucherByUserid = async (userId: number) => {
    const response = await apiClient.get(`/user-vouchers/${userId}`);
    return response.data.result as UserVoucherResponse[];
}