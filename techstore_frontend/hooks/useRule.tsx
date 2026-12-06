
import { useCallback, useState } from "react";
import { findRuleByCampaignId, type RuleResponse } from "@/services/ruleService";

export default function useRule() {
    const [rules, setRules] = useState<RuleResponse[]>([]);

    const fetchRules = useCallback(async (campaignId: number) => {

        try {
            const response = await findRuleByCampaignId(campaignId);
            setRules(response);
        } catch (error) {
            console.log("lỗi",error);
        }
    }, []);


    return { rules, fetchRules, setRules };
}
