import { findAll, type CampaignResponse } from "@/services/campaignService";
import { useCallback, useState } from "react";

export default function useCampaign() {

    const [campaigns, setCampaigns] = useState<CampaignResponse[]>([]);
    const [isLoading, setIsLoading] = useState(false);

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

    return {
        campaigns,
        setCampaigns,
        fetchCampaigns,
        isLoading,
    };
}
