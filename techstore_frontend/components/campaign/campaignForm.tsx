"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { campaignSchema } from "@/lib/validations/campaign";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CampaignResponse, createCampaign, updateCampaign } from "@/services/campaignService";
import { toast } from "sonner";
import { useEffect } from "react";

type CampaignFormValues = z.infer<typeof campaignSchema>;

interface CampaignFormProps {
    campaign?: CampaignResponse | null;
    onSubmit?: () => void;
}

export default function CampaignForm({ campaign, onSubmit }: CampaignFormProps) {
    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<CampaignFormValues>({
        resolver: zodResolver(campaignSchema),
        defaultValues: {
            name: "",
            budget: 1,
            startTime: "",
            endTime: "",
        },
    });

    useEffect(() => {
        if (campaign) {
            reset({
                name: campaign.name,
                budget: campaign.budget,
                startTime: campaign.startTime.slice(0, 16),
                endTime: campaign.endTime.slice(0, 16),
            });
        } else {
            reset({
                name: "",
                budget: 1,
                startTime: "",
                endTime: "",
            });
        }
    }, [campaign, reset]);

    const checkDateCampaignCreate = (startTime: string, endTime: string) => {
        const start = new Date(startTime);
        const end = new Date(endTime);
        const now = new Date();

        if (start < now || end < now) {
            return false;
        }
        if (start >= end) {
            return false;
        }
        return true;
    };

    const checkDateCampaignUpdate = (startTime: string, endTime: string, campaign: CampaignResponse) => {
        const start = new Date(startTime);
        const end = new Date(endTime);
        const now = new Date();

        if (campaign.status === "END") {
            return false;
        }

        if (campaign.status === "ACTIVE") {
            if (startTime !== campaign.startTime.slice(0, 16)) {
                return false;
            }

            if (new Date(campaign.endTime) < now) {
                return false;
            }
        }

        if (campaign.status === "UPCOMING") {
            if (start < now || end < now) {
                return false;
            }
            if (start >= end) {
                return false;
            }
        }
        return true;
    };

    const handleCreateCampaign = async (data: CampaignFormValues) => {
        const response = await createCampaign(data);
        if (response.code === 201) {
            toast.success("Tạo chiến dịch thành công !");
            onSubmit?.();
        }
    }

    const handleUpdateCampaign = async (id: number, data: CampaignFormValues) => {
        const response = await updateCampaign(id, data);
        if (response.code === 200) {
            toast.success("Cập nhật chiến dịch thành công !");
            onSubmit?.();
        }
    }

    const handleFormSubmit = async (data: CampaignFormValues) => {
        const isValidDate = campaign ? checkDateCampaignUpdate(data.startTime, data.endTime, campaign) : checkDateCampaignCreate(data.startTime, data.endTime);
        if (!isValidDate) {
            toast.error("Vui lòng kiểm tra lại ngày chiến dịch");
            return;
        }
        const campaignData = {
            name: data.name,
            budget: data.budget,
            startTime: data.startTime,
            endTime: data.endTime
        }
        if (campaign) {
            handleUpdateCampaign(campaign.id, campaignData);
        } else {
            handleCreateCampaign(campaignData);
        }
    };

    return (
        <form
            onSubmit={handleSubmit(handleFormSubmit)}
            className="rounded-xl border border-gray-200 bg-white p-5 sm:p-8"
        >
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <section className="space-y-6">
                    <h2 className="border-b border-gray-200 pb-3 text-center font-semibold text-gray-900">
                        THÔNG TIN CHIẾN DỊCH
                    </h2>

                    <div className="space-y-2">
                        <Label htmlFor="campaign-name">Tên chiến dịch</Label>
                        <Input
                            id="campaign-name"
                            className="h-11 px-3"
                            placeholder="Nhập tên chiến dịch"
                            aria-invalid={Boolean(errors.name)}
                            {...register("name")}
                        />
                        {errors.name && (
                            <p className="text-sm text-red-600">{errors.name.message}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="campaign-budget">Ngân sách</Label>
                        <div className="relative">
                            <Input
                                id="campaign-budget"
                                type="number"
                                min="1"
                                className="h-11 px-3 pr-12"
                                placeholder="Nhập ngân sách"
                                aria-invalid={Boolean(errors.budget)}
                                {...register("budget", { valueAsNumber: true })}
                            />
                            <span className="absolute inset-y-0 right-3 flex items-center text-sm text-gray-500">
                                ₫
                            </span>
                        </div>
                        {errors.budget && (
                            <p className="text-sm text-red-600">{errors.budget.message}</p>
                        )}
                    </div>
                </section>

                <section className="space-y-6 border-t border-gray-200 pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                    <h2 className="border-b border-gray-200 pb-3 text-center font-semibold text-gray-900">
                        THỜI GIAN ÁP DỤNG
                    </h2>

                    <div className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="campaign-start-time">Thời gian bắt đầu</Label>
                            <Input
                                id="campaign-start-time"
                                type="datetime-local"
                                className="h-11 px-3"
                                aria-invalid={Boolean(errors.startTime)}
                                {...register("startTime")}
                            />
                            {errors.startTime && (
                                <p className="text-sm text-red-600">
                                    {errors.startTime.message}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="campaign-end-time">Thời gian kết thúc</Label>
                            <Input
                                id="campaign-end-time"
                                type="datetime-local"
                                className="h-11 px-3"
                                aria-invalid={Boolean(errors.endTime)}
                                {...register("endTime")}
                            />
                            {errors.endTime && (
                                <p className="text-sm text-red-600">
                                    {errors.endTime.message}
                                </p>
                            )}
                        </div>
                    </div>
                </section>
            </div>

            <div className="mt-8 flex justify-end gap-3 border-t border-gray-200 pt-6">
                <Button
                    type="button"
                    variant="outline"
                    className="h-10 px-5"
                    onClick={() => reset()}
                >
                    Làm mới
                </Button>
                <Button type="submit" disabled={isSubmitting} className="h-10 px-5">
                    {isSubmitting ? "Đang xử lý..." : campaign ? "Cập nhật chiến dịch" : "Tạo chiến dịch"}
                </Button>
            </div>
        </form>
    );
}
