import { findActive as findActiveVoucherOffers, findAll, findById, VoucherResponse } from "@/services/voucherService";
import { useCallback, useState } from "react";


export default function useVoucher() {
    const [vouchers, setVouchers] = useState<VoucherResponse[]>([]);
    const [voucher, setVoucher] = useState<VoucherResponse | null>(null);
    const [activeOffers, setActiveOffers] = useState<VoucherResponse[]>([]);

    const fetchVouchers = useCallback(async () => {
        try {
            const response = await findAll();
            setVouchers(response);
        } catch (error) {
            console.log("Lỗi", error);
        }

    },[])

    const fetchVoucher = useCallback(async (id: number) => {
        try {
            const response = await findById(id);
            setVoucher(response);
        } catch (error) {
            console.log("Lỗi", error);
        }

    },[])

    const fetchActiveOffers = useCallback(async () => {
        try {
            const response = await findActiveVoucherOffers();
            setActiveOffers(response.slice(0, 8));
        } catch (error) {
            console.error("Không thể tải danh sách voucher đang áp dụng:", error);
            setActiveOffers([]);
        }
    }, []);

    return {
        vouchers,
        fetchVouchers,
        voucher,
        fetchVoucher,
        activeOffers,
        fetchActiveOffers,
    };
}
