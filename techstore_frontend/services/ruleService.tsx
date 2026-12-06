import apiClient from "@/lib/axios"
import { CampaignResponse } from "./campaignService"
import { UserType } from "./userService"

export interface RuleResponse {
    id: number,
    name: string,
    campaign: CampaignResponse,
    ruleType: RuleType,
    value: number | null,
    maxDiscountValue: number | null,
    minOrderValue: number | null,
    payload: Record<string, unknown> | null,
    startTime: string,
    endTime: string,
    status: RuleStatus,
    userType: UserType,
    isDelete: boolean,
    createAt: string,
}

export interface RuleRequest {
    name: string,
    campaignId: number,
    ruleType: RuleType,
    userType: UserType,
    value?: number,
    maxDiscountValue?: number,
    minOrderValue?: number,
    startTime: string,
    endTime: string,
    payload?: Record<string, unknown>,
}

export enum RuleType {
    BUY_X_GET_Y = "BUY_X_GET_Y",
    PERCENTAGE = "PERCENTAGE",
    FIXED = "FIXED",
    TIERED = "TIERED",
}

export enum RuleStatus {
    ACTIVE = "ACTIVE",
    INACTIVE = "INACTIVE",
}

export const createRule = async (data: RuleRequest) => {
    const response = await apiClient.post("/rules", data);
    return response.data;
}

export const updateRule = async (id: number, data: RuleRequest) => {
    const response = await apiClient.put(`/rules/${id}`, data);
    return response.data;
}

export const updateStatus = async (id: number, status: RuleStatus) => {
    const response = await apiClient.put(`/rules/${id}/status`, status);
    return response.data;
}

export const findRuleByCampaignId = async (id: number) => {
    const rules = await findAllRules();
    return rules.filter((rule) => rule.campaign.id === id && !rule.isDelete);
}

export const findAllRules = async () => {
    const response = await apiClient.get("/rules");
    return response.data.result as RuleResponse[];
}
