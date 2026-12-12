
"use client";

import { TicketPercent } from "lucide-react";
import { UserVoucherResponse } from "@/services/uservoucherService";
import { Button } from "../ui/button";

interface ListUserVoucherProps {
    list: UserVoucherResponse[];
    onSubmit?: (item: UserVoucherResponse) => void;
}

export default function ListVoucher({ list, onSubmit }: ListUserVoucherProps) {

    if (list.length === 0) {
        return (
            <div className="py-8 text-center">
                <TicketPercent
                    size={32}
                    className="mx-auto mb-2 text-slate-300"
                />

                <p className="text-sm font-semibold text-slate-700">
                    Bạn chưa có voucher nào
                </p>

                <p className="mt-1 text-xs text-slate-500">
                    Hãy thu thập voucher để nhận ưu đãi khi mua sắm nhé!
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            {list.map((item) => (
                <div key={item.id} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                        <TicketPercent size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800">
                            {item.voucher.campaignName}
                        </p>

                        <p className="mt-1 truncate text-sm text-slate-500">
                            {item.voucher.ruleName}
                        </p>
                    </div>
                    <div>
                        <Button onClick={() => onSubmit?.(item)} className="bg-blue-600 text-white cursor-pointer">
                            Sử dụng
                        </Button>
                    </div>
                </div>
            ))}
        </div>
    );
}
