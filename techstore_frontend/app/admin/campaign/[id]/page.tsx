"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import useCampaign from "@/hooks/useCampaign";
import { CampaignStatus } from "@/services/campaignService";

type CampaignTab = "information" | "rules" | "analytics";

const statusLabels: Record<CampaignStatus, string> = {
  [CampaignStatus.ACTIVE]: "Đang hoạt động",
  [CampaignStatus.UPCOMING]: "Sắp diễn ra",
  [CampaignStatus.END]: "Đã kết thúc",
};

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function CampaignDetailPage(props: PageProps<"/admin/campaign/[id]">) {
  const { id } = use(props.params)
  const { campaign, fetchCampaignById, isLoadingCampaign, campaignError } = useCampaign();
  const [activeTab, setActiveTab] = useState<CampaignTab>("information");

  useEffect(() => {
    fetchCampaignById(Number(id));
  }, [fetchCampaignById, id]);

  const tabs: { id: CampaignTab; label: string }[] = [
    { id: "information", label: "Thông tin" },
    { id: "rules", label: "Rules" },
    { id: "analytics", label: "Phân tích" },
  ];

  return (
    <div className="min-h-full bg-slate-50 p-4 sm:p-8">
      <Link
        href="/admin/campaign"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600"
      >
        <ArrowLeft className="h-4 w-4" /> Quay lại chiến dịch
      </Link>

      {campaign && (
        <div className="mb-6">
          <p className="text-sm text-gray-500">Chiến dịch</p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">
            {campaign.name}
          </h1>
        </div>
      )}

      <div className="mb-6 flex gap-2 border-b border-gray-200">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`border-b-2 px-4 py-3 text-sm font-medium transition ${activeTab === tab.id
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoadingCampaign ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          Đang tải thông tin chiến dịch...
        </div>
      ) : !campaign ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          {campaignError || "Không tìm thấy chiến dịch."}
        </div>
      ) : activeTab === "information" ? (
        
<section className="space-y-6">
  {/* Campaign overview */}
  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <div className="border-b border-slate-100 bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-6 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-600">
            CHIẾN DỊCH
          </p>
          <h2 className="mt-2 text-xl font-bold text-slate-900">
            {campaign.name}
          </h2>
        </div>

        <span
          className={`rounded-full px-4 py-2 text-sm font-semibold ${
            campaign.status === CampaignStatus.ACTIVE
              ? "bg-green-100 text-green-700"
              : campaign.status === CampaignStatus.UPCOMING
                ? "bg-amber-100 text-amber-700"
                : "bg-slate-100 text-slate-600"
          }`}
        >
          {statusLabels[campaign.status] ?? campaign.status}
        </span>
      </div>
    </div>

    <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 sm:p-8">
      {/* Budget */}
      <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-5">
        <p className="text-sm font-medium text-slate-500">
          Ngân sách chiến dịch
        </p>
        <p className="mt-3 text-2xl font-bold text-blue-700">
          {campaign.budget.toLocaleString("vi-VN")} ₫
        </p>
      </div>

      {/* Campaign name */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
        <p className="text-sm font-medium text-slate-500">
          Tên chiến dịch
        </p>
        <p className="mt-3 text-lg font-semibold text-slate-900">
          {campaign.name}
        </p>
      </div>
    </div>
  </div>

  {/* Timeline */}
  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
    <div className="mb-7">
      <h2 className="text-lg font-bold text-slate-900">
        Thời gian chiến dịch
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Thời gian triển khai chiến dịch
      </p>
    </div>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="rounded-xl border border-green-100 bg-green-50/60 p-5">
        <p className="text-sm font-medium text-slate-500">
          Thời gian bắt đầu
        </p>
        <p className="mt-3 font-semibold text-slate-900">
          {formatDateTime(campaign.startTime)}
        </p>
      </div>

      <div className="rounded-xl border border-red-100 bg-red-50/60 p-5">
        <p className="text-sm font-medium text-slate-500">
          Thời gian kết thúc
        </p>
        <p className="mt-3 font-semibold text-slate-900">
          {formatDateTime(campaign.endTime)}
        </p>
      </div>
    </div>
  </div>
</section>

      ) : activeTab === "rules" ? (
        <section className="rounded-xl border border-gray-200 bg-white p-8 text-sm text-gray-500">
          Rules của chiến dịch sẽ hiển thị tại đây.
        </section>
      ) : (
        <section className="rounded-xl border border-gray-200 bg-white p-8 text-sm text-gray-500">
          Dữ liệu phân tích của chiến dịch sẽ hiển thị tại đây.
        </section>
      )}
    </div>
  );
}
