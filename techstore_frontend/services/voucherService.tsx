import apiClient from "@/lib/axios"
import { RuleType } from "./ruleService"
import { id } from "zod/v4/locales"

export interface VoucherResponse {
    id: number,
    ruleId: number,
    quantity: number,
    ruleName: string,
    campaignName: string,
    ruleType: RuleType,
    quantityRemain: number,
    status: VoucherStatus
}

export enum VoucherStatus {
    ACTIVE = "ACTIVE",
    DISABLED = "DISABLED",
    USED = "USED"
}

export interface VoucherRequest {
    ruleId: number,
    quantity: number,
    limitClient: number
}

export const createVoucher = async (data: VoucherRequest) => {
    const response = await apiClient.post("/vouchers", data);
    return response.data;
}

export const findAll = async () => {
    const response = await apiClient.get("/vouchers");
    return response.data.result as VoucherResponse[];
}

export const findActive = async () => {
    const response = await apiClient.get("/vouchers/active");
    return response.data.result as VoucherResponse[];
}

export const findById = async (id: number) => {
    const response = await apiClient.get(`/vouchers/${id}`);
    return response.data.result as VoucherResponse;
}

export const updateStatus = async (id: number, status: VoucherStatus) => {
    const response = await apiClient.put(`/vouchers/${id}/status`, status);
    return response.data;
}
