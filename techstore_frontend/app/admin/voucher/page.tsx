"use client";

import { useEffect } from "react";
import useVoucher from "@/hooks/useVoucher";
import { VoucherStatus } from "@/services/voucherService";
import VoucherForm from "@/components/voucher/voucherForm";
import { useState } from "react";
import Link from "next/link";
import { Eye, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
export default function Voucher() {
    const [openForm, setOpenForm] = useState(false);
    const { vouchers, fetchVouchers } = useVoucher();

    useEffect(() => {
        fetchVouchers();
    }, [fetchVouchers]);

    const formatNumber = (value: number) => {
        return value.toLocaleString("vi-VN");
    };

    const getStatusLabel = (status: VoucherStatus) => {
        switch (status) {
            case VoucherStatus.ACTIVE:
                return "Đang hoạt động";
            case VoucherStatus.DISABLED:
                return "Đã vô hiệu hóa";
            case VoucherStatus.USED:
                return "Đã sử dụng hết";
            default:
                return "Không xác định";
        }
    };

    const getStatusStyle = (status: VoucherStatus) => {
        switch (status) {
            case VoucherStatus.ACTIVE:
                return "bg-green-100 text-green-700";
            case VoucherStatus.DISABLED:
                return "bg-gray-100 text-gray-600";
            case VoucherStatus.USED:
                return "bg-blue-100 text-blue-700";
            default:
                return "bg-gray-100 text-gray-600";
        }
    };

    return (
        <div className="min-h-full bg-slate-50 p-4 sm:p-8">
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Voucher
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Quản lý các Voucher trong cửa hàng.
                    </p>
                </div>

                <Button
                    onClick={() => setOpenForm(true)}
                    type="button"
                >
                    <Plus className="mr-2 h-4 w-4" />
                    Thêm Voucher
                </Button>
            </div>

            <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
                <table className="w-full border-collapse">
                    <thead className="border-b bg-gray-50">
                        <tr>
                            <th className="px-4 py-3 text-center">STT</th>
                            <th className="px-4 py-3 text-center">Trạng thái</th>
                            <th className="px-4 py-3 text-center">Tổng số lượng</th>
                            <th className="px-4 py-3 text-center">Số lượng còn lại</th>
                            <th className="px-4 py-3 text-center">Đã sử dụng</th>
                            <th className="px-4 py-3 text-center">Thao tác</th>
                        </tr>
                    </thead>

                    <tbody>
                        {vouchers.length > 0 ? (
                            vouchers.map((voucher, index) => (
                                <tr key={index} className="border-b last:border-0">
                                    <td className="px-4 py-3 text-center">
                                        {index + 1}
                                    </td>

                                    <td className="px-4 py-3 text-center">
                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(voucher.status)}`}
                                        >
                                            {getStatusLabel(voucher.status)}
                                        </span>
                                    </td>

                                    <td className="px-4 py-3 text-center">
                                        {formatNumber(voucher.quantity)}
                                    </td>

                                    <td className="px-4 py-3 text-center">
                                        {formatNumber(voucher.quantityRemain)}
                                    </td>

                                    <td className="px-4 py-3 text-center">
                                        {formatNumber(
                                            voucher.quantity - voucher.quantityRemain
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <Button type="button" variant="outline" title="Xem chi tiết Voucher" asChild>
                                                <Link href={`/admin/voucher/${voucher.id}`}>
                                                    <Eye className="h-4 w-4" />
                                                </Link>
                                            </Button>

                                            <Button
                                                type="button"
                                                variant="outline"
                                                title="Chỉnh sửa Voucher"
                                                disabled
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="px-4 py-10 text-center text-sm text-gray-500"
                                >
                                    Chưa có Voucher nào.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <Dialog open={openForm} onOpenChange={setOpenForm}>
                <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] overflow-y-auto p-6 sm:max-w-2xl sm:p-8">
                    <DialogHeader>
                        <DialogTitle className="text-center">Tạo Voucher</DialogTitle>
                    </DialogHeader>

                    <VoucherForm
                        onSubmit={() => {
                            fetchVouchers();
                            setOpenForm(false);
                        }}
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
}
