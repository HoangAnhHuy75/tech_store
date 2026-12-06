
"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Power } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogCancel,
} from "@/components/ui/alert-dialog";

import {
    VoucherStatus,
    updateStatus as updateVoucherStatus
} from "@/services/voucherService";

import useVoucher from "@/hooks/useVoucher";

const voucherStatusLabels: Record<VoucherStatus, string> = {
    [VoucherStatus.ACTIVE]: "Đang hoạt động",
    [VoucherStatus.DISABLED]: "Đã vô hiệu hóa",
    [VoucherStatus.USED]: "Đã sử dụng",
};

const statusStyle: Record<VoucherStatus, string> = {
    [VoucherStatus.ACTIVE]: "bg-green-100 text-green-700",
    [VoucherStatus.DISABLED]: "bg-gray-100 text-gray-600",
    [VoucherStatus.USED]: "bg-blue-100 text-blue-700",
};

function formatNumber(value: number) {
    return value.toLocaleString("vi-VN");
}

export default function VoucherDetailPage(props: PageProps<"/admin/voucher/[id]">) {
    const { id } = use(props.params);

    const { voucher, fetchVoucher } = useVoucher();

    const [isUpdating, setIsUpdating] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        fetchVoucher(Number(id));
    }, [fetchVoucher, id]);

    const handleToggleStatus = async () => {
        if (!voucher || isUpdating) return;

        const newStatus = voucher.status === VoucherStatus.ACTIVE
            ? VoucherStatus.DISABLED
            : VoucherStatus.ACTIVE;

        try {
            setIsUpdating(true);
            setErrorMessage("");

            await updateVoucherStatus(voucher.id, newStatus);
            await fetchVoucher(voucher.id);

            setIsConfirmOpen(false);
        } catch (error) {
            console.error("Không thể cập nhật trạng thái Voucher:", error);
            setErrorMessage("Cập nhật trạng thái Voucher thất bại. Vui lòng thử lại.");
        } finally {
            setIsUpdating(false);
        }
    };

    if (!voucher) {
        return (
            <div className="p-8 text-center">
                <p className="text-sm text-gray-500">
                    Không tìm thấy Voucher.
                </p>

                <Link
                    href="/admin/voucher"
                    className="mt-4 inline-block text-sm text-blue-600 hover:underline"
                >
                    Quay lại danh sách Voucher
                </Link>
            </div>
        );
    }

    const usedQuantity = voucher.quantity - voucher.quantityRemain;

    const usagePercentage = voucher.quantity > 0
        ? (usedQuantity / voucher.quantity) * 100
        : 0;

    return (
        <div className="min-h-full bg-slate-50 p-4 sm:p-6">
            <div className="mb-6">
                <Link href="/admin/voucher">
                    <Button type="button" variant="outline">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Quay lại
                    </Button>
                </Link>

                <h1 className="mt-5 text-xl font-semibold text-gray-800">
                    Chi tiết Voucher
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Thông tin và thống kê sử dụng Voucher.
                </p>
            </div>

            <div className="space-y-6 rounded-lg border bg-white p-5">
                {/* Thông tin Voucher */}
                <section>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-base font-medium text-gray-800">
                            Thông tin Voucher
                        </h2>

                        <div className="flex items-center gap-2">
                            <span
                                className={`rounded-full px-3 py-1.5 text-sm ${statusStyle[voucher.status]}`}
                            >
                                {voucherStatusLabels[voucher.status]}
                            </span>

                            {voucher.status !== VoucherStatus.USED && (
                                <Button
                                    className="cursor-pointer"
                                    type="button"
                                    variant={voucher.status === VoucherStatus.ACTIVE ? "destructive" : "outline"}
                                    onClick={() => {
                                        setErrorMessage("");
                                        setIsConfirmOpen(true);
                                    }}
                                    disabled={isUpdating}
                                >
                                    <Power className="mr-2 h-4 w-4" />
                                    {voucher.status === VoucherStatus.ACTIVE
                                        ? "Vô hiệu hóa"
                                        : "Kích hoạt lại"}
                                </Button>
                            )}
                        </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-lg bg-gray-50 p-4">
                            <p className="text-sm text-gray-500">Tên rule</p>
                            <p className="mt-1 text-sm font-medium text-gray-800">
                                {voucher.ruleName}
                            </p>
                        </div>

                        <div className="rounded-lg bg-gray-50 p-4">
                            <p className="text-sm text-gray-500">Loại rule</p>
                            <p className="mt-1 text-sm font-medium text-gray-800">
                                {voucher.ruleType}
                            </p>
                        </div>

                        <div className="rounded-lg bg-gray-50 p-4">
                            <p className="text-sm text-gray-500">Tổng số lượng</p>
                            <p className="mt-1 text-sm font-medium text-gray-800">
                                {formatNumber(voucher.quantity)}
                            </p>
                        </div>

                        <div className="rounded-lg bg-gray-50 p-4">
                            <p className="text-sm text-gray-500">Số lượng còn lại</p>
                            <p className="mt-1 text-sm font-medium text-gray-800">
                                {formatNumber(voucher.quantityRemain)}
                            </p>
                        </div>

                        <div className="rounded-lg bg-gray-50 p-4">
                            <p className="text-sm text-gray-500">Số lượng đã sử dụng</p>
                            <p className="mt-1 text-sm font-medium text-gray-800">
                                {formatNumber(usedQuantity)}
                            </p>
                        </div>

                        <div className="rounded-lg bg-gray-50 p-4">
                            <p className="text-sm text-gray-500">Tỷ lệ sử dụng</p>
                            <p className="mt-1 text-sm font-medium text-gray-800">
                                {usagePercentage.toFixed(1)}%
                            </p>
                        </div>
                    </div>
                </section>

                {/* Thống kê sử dụng */}
                <section className="rounded-lg border bg-gray-50 p-4">
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-700">
                            Tiến độ sử dụng Voucher
                        </p>

                        <p className="text-sm font-medium text-gray-800">
                            {usagePercentage.toFixed(1)}%
                        </p>
                    </div>

                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-200">
                        <div
                            className="h-full rounded-full bg-blue-600 transition-all"
                            style={{
                                width: `${Math.min(100, Math.max(0, usagePercentage))}%`,
                            }}
                        />
                    </div>

                    <div className="mt-3 flex justify-between text-sm text-gray-500">
                        <span>
                            Đã sử dụng: {formatNumber(usedQuantity)}
                        </span>

                        <span>
                            Còn lại: {formatNumber(voucher.quantityRemain)}
                        </span>
                    </div>
                </section>
            </div>

            {/* Dialog xác nhận cập nhật trạng thái */}
            <AlertDialog
                open={isConfirmOpen}
                onOpenChange={(open) => {
                    if (!isUpdating) {
                        setIsConfirmOpen(open);

                        if (!open) {
                            setErrorMessage("");
                        }
                    }
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {voucher.status === VoucherStatus.ACTIVE
                                ? "Vô hiệu hóa Voucher?"
                                : "Kích hoạt lại Voucher?"}
                        </AlertDialogTitle>

                        <AlertDialogDescription>
                            {voucher.status === VoucherStatus.ACTIVE
                                ? "Bạn có chắc chắn muốn vô hiệu hóa Voucher này không? Người dùng sẽ không thể sử dụng Voucher."
                                : "Bạn có chắc chắn muốn kích hoạt lại Voucher này không? Người dùng sẽ có thể sử dụng Voucher."}
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    {errorMessage && (
                        <p className="text-sm text-red-600">
                            {errorMessage}
                        </p>
                    )}

                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isUpdating}>
                            Hủy
                        </AlertDialogCancel>

                        <Button
                            type="button"
                            variant={voucher.status === VoucherStatus.ACTIVE ? "destructive" : "default"}
                            onClick={handleToggleStatus}
                            disabled={isUpdating}
                        >
                            {isUpdating ? "Đang cập nhật..." : "Xác nhận"}
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
