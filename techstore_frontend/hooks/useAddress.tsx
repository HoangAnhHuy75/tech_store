import { gethWard, getProvince, ProvinceResponse, WardResponse } from "@/services/addressService";
import { useCallback, useState } from "react";

export default function useAddress(){
    const [province, setProvince] = useState<ProvinceResponse[]>([]);
    const [ward, setWard] = useState<WardResponse[]>([]);

    const fetchProvince = useCallback(async () => {
        try {
            const response = await getProvince();
            setProvince(response);
        } catch (error) {
            console.log("Lỗi",error)
        }
    },[])

    const fetchWard = useCallback(async (code: number) => {
        try {
            const response = await gethWard(code);
            setWard(response);
        } catch (error) {
            console.log("Lỗi",error)
        }
    },[])

    return {province, fetchProvince, ward, setWard, fetchWard};
}