import { findUserVoucherByUserid, UserVoucherResponse } from "@/services/uservoucherService";
import { useState } from "react";

export default function useUserVoucher(){
    const [userVouchers, setUserVouchers] = useState<UserVoucherResponse[]>([]);

    const fetchUserVoucherByUserId = async (userId : number) => {
        try {
            const response = await findUserVoucherByUserid(userId);
            setUserVouchers(response);
        } catch (error) {
            console.log("Lỗi",error);
        }
    }
    return {userVouchers, fetchUserVoucherByUserId};
}