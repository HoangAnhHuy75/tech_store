import apiClient from "@/lib/axios"

export interface CampaignResponse {
    id: number;
    name: string;
    status: CampaignStatus;
    budget: number;
    startTime: string;
    endTime: string;
}

export enum CampaignStatus {
    ACTIVE = "ACTIVE",
    UPCOMING = "UPCOMING",
    END = "END",
}

export interface CampaignRequest {
    name: string,
    budget: number,
    startTime: string,
    endTime: string
}

export const createCampaign = async (data: CampaignRequest) => {
    const response = await apiClient.post("/campaigns", data);
    return response.data;
}

export const updateStatus = async (id: number, data: CampaignStatus) => {
    const response = await apiClient.put(`/campaigns/${id}/status`, data);
    return response.data;
}

export const updateCampaign = async (id: number, data: CampaignRequest) => {
    const response = await apiClient.put(`/campaigns/${id}`, data);
    return response.data;
}

export const findAll = async () => {
    const response = await apiClient.get("/campaigns");
    return response.data.result as CampaignResponse[];
}

export const findById = async (id: number): Promise<CampaignResponse> => {
    const response = await apiClient.get(`/campaigns/${id}`);
    return response.data.result as CampaignResponse;
};
