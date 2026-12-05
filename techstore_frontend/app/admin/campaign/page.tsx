"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import useCampaign from "@/hooks/useCampaign";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import CampaignForm from "@/components/campaign/campaignForm";
import { CampaignResponse } from "@/services/campaignService";
import { CampaignStatus, updateStatus } from "@/services/campaignService";
import { toast } from "sonner";

export default function Campaign() {
    const [openForm, setOpenForm] = useState(false);
    const [selectCampaign, setSelectCampaign] = useState<CampaignResponse | null>(null);
    const { campaigns, fetchCampaigns } = useCampaign();

    useEffect(() => {
        fetchCampaigns();
    }, [fetchCampaigns]);

    const formatBudget = (budget: number) => {
        return budget.toLocaleString("vi-VN");
    }

    const formatDate = (date: string) => {
        return new Date(date).toLocaleString("vi-VN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const handleStatusChange = async (id: number, status: CampaignStatus) => {
        try {
            await updateStatus(id, status);
            await fetchCampaigns();
            toast.success("Cập nhật trạng thái chiến dịch thành công");
        } catch (error) {
            console.error("Không thể cập nhật trạng thái chiến dịch:", error);
            toast.error("Không thể cập nhật trạng thái chiến dịch");
        }
    };

    return (
        <div className="min-h-full bg-slate-50 p-4 sm:p-8">
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Chiến dịch</h1>
                    <p className="mt-2 text-sm text-gray-500">
                        Quản lý các chiến dịch trong cửa hàng.
                    </p>
                </div>
                <Button onClick={() => { setOpenForm(true); setSelectCampaign(null) }} type="button">
                    <Plus className="mr-2 h-4 w-4" />
                    Thêm chiến dịch
                </Button>
            </div>

            <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
                <table className="w-full border-collapse">
                    <thead className="border-b bg-gray-50">
                        <tr>
                            <th className="px-4 py-3 text-center">Tên chiến dịch</th>
                            <th className="px-4 py-3 text-center">Trạng thái</th>
                            <th className="px-4 py-3 text-center">Ngân sách</th>
                            <th className="px-4 py-3 text-center">Thời gian bắt đầu</th>
                            <th className="px-4 py-3 text-center">Thời gian kết thúc</th>
                            <th className="px-4 py-3 text-center">Thao tác</th>
                        </tr>
                    </thead>

                    <tbody>
                        {campaigns.map((campaign) => (
                            <tr key={campaign.id} className="border-b last:border-0">
                                <td className="px-4 py-3 text-center">{campaign.name}</td>
                                <td className="px-4 py-3 text-center">
                                    <select
                                        value={campaign.status}
                                        onChange={(event) =>
                                            void handleStatusChange(
                                                campaign.id,
                                                event.target.value as CampaignStatus,
                                            )
                                        }
                                        className="mx-auto block w-40 cursor-pointer appearance-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-center text-sm font-medium text-slate-700 outline-none transition-all hover:border-blue-300 hover:bg-blue-50 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                        aria-label={`Trạng thái chiến dịch ${campaign.name}`}
                                    >
                                        <option value={CampaignStatus.UPCOMING}>Sắp diễn ra</option>
                                        <option value={CampaignStatus.ACTIVE}>Đang hoạt động</option>
                                        <option value={CampaignStatus.END}>Đã kết thúc</option>
                                    </select>
                                </td>
                                <td className="px-4 py-3 text-center">
                                    {formatBudget(campaign.budget)}
                                </td>
                                <td className="px-4 py-3 text-center">
                                    {formatDate(campaign.startTime)}
                                </td>
                                <td className="px-4 py-3 text-center">
                                    {formatDate(campaign.endTime)}
                                </td>
                                <td className="px-4 py-3 text-center">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        title="Xem chi tiết chiến dịch"
                                        aria-label={`Xem chi tiết chiến dịch ${campaign.name}`}
                                        asChild
                                    >
                                        <Link href={`/admin/campaign/${campaign.id}`}>
                                            <Eye className="h-4 w-4" />
                                        </Link>
                                    </Button>
                                    <Button
                                        onClick={() => { setSelectCampaign(campaign); setOpenForm(true) }}
                                        type="button"
                                        variant="outline"
                                    >
                                        <Pencil className="h-4 w-4" />
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Dialog open={openForm} onOpenChange={setOpenForm}>
                <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] overflow-y-auto p-6 sm:max-w-2xl sm:p-8 lg:max-w-4xl">
                    <DialogHeader>
                        <DialogTitle>
                            {selectCampaign ? "Câp nhật chiến dịch" : "Tạo chiến dịch"}
                        </DialogTitle>
                    </DialogHeader>
                    <CampaignForm
                        campaign={selectCampaign}
                        onSubmit={() => {fetchCampaigns(); setOpenForm(false); setSelectCampaign(null)} } />
                </DialogContent>
            </Dialog>
        </div>
    );
}
