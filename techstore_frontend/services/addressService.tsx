import axios from "axios";

export interface ProvinceResponse {
    code: number;
    name: string;
}

export interface WardResponse {
    code: number;
    name: string;
}

export const getProvince = async () => {
    const response = await axios.get("https://provinces.open-api.vn/api/v2/p/");
    return response.data;
}

export const gethWard = async (code: number) => {
    const response = await axios.get(`https://provinces.open-api.vn/api/v2/w/?province=${code}`);
    return response.data;
}