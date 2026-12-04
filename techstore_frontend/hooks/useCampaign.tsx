import {
    findAll,
    findById,
    type CampaignResponse,
} from "@/services/campaignService";
import { useCallback, useState } from "react";

export default function useCampaign() {

    const [campaigns, setCampaigns] = useState<CampaignResponse[]>([]);
    const [campaign, setCampaign] = useState<CampaignResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingCampaign, setIsLoadingCampaign] = useState(false);
    const [campaignError, setCampaignError] = useState<string | null>(null);

    const fetchCampaigns = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await findAll();
            setCampaigns(response);
        } catch (error) {
            console.error("Error fetching campaigns:", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const fetchCampaignById = useCallback(async (id: number) => {
        setIsLoadingCampaign(true);
        setCampaignError(null);

        try {
            const response = await findById(id);
            setCampaign(response);
            return response;
        } catch (error) {
            console.error("Không thể tải thông tin chiến dịch:", error);
            setCampaign(null);
            setCampaignError("Không thể tải thông tin chiến dịch.");
            return null;
        } finally {
            setIsLoadingCampaign(false);
        }
    }, []);

    return {
        campaigns,
        setCampaigns,
        fetchCampaigns,
        campaign,
        fetchCampaignById,
        isLoadingCampaign,
        campaignError,
        isLoading,
    };
}
