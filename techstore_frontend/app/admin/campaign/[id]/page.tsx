"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import RuleForm from "@/components/rule/ruleForm";
import RuleCampaign from "@/components/rule/ruleCampaign";
import useCampaign from "@/hooks/useCampaign";
import { CampaignStatus } from "@/services/campaignService";
import useRule from "@/hooks/useRule";
import { RuleStatus, updateStatus as updateRuleStatus, type RuleResponse } from "@/services/ruleService";
import { toast } from "sonner";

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

  const { rules, fetchRules } = useRule();
  const { campaign, fetchCampaignById, isLoadingCampaign, campaignError } = useCampaign();

  const [activeTab, setActiveTab] = useState<CampaignTab>("information");

  const [isRuleFormOpen, setIsRuleFormOpen] = useState(false);
  const [ruleToEdit, setRuleToEdit] = useState<RuleResponse | null>(null);


  useEffect(() => {
    fetchCampaignById(Number(id));
    fetchRules(Number(id));
  }, [fetchCampaignById, fetchRules, id]);

  const handleRuleStatusChange = async (ruleId: number, status: RuleStatus) => {
    try {
      await updateRuleStatus(ruleId, status);
      await fetchRules(Number(id));
      toast.success("Cập nhật trạng thái rule thành công");
    } catch (error) {
      console.error("Không thể cập nhật trạng thái rule:", error);
      toast.error("Không thể cập nhật trạng thái rule");
    }
  };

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
                  className={`rounded-full px-4 py-2 text-sm font-semibold ${campaign.status === CampaignStatus.ACTIVE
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
        <section className="space-y-5">
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200 bg-white p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Rules của chiến dịch</h2>
              <p className="mt-1 text-sm text-slate-500">
                Tạo quy tắc ưu đãi và chọn nhóm khách hàng được áp dụng.
              </p>
            </div>
            <Button type="button" onClick={() => {
              setRuleToEdit(null);
              setIsRuleFormOpen(true);
            }}>
              <Plus className="mr-2 h-4 w-4" />
              Thêm rule
            </Button>
          </div>

          <RuleCampaign rules={rules} onStatusChange={handleRuleStatusChange} onEdit={(rule) => {
            setRuleToEdit(rule);
            setIsRuleFormOpen(true);
          }} />
        </section>
      ) : (
        <section className="rounded-xl border border-gray-200 bg-white p-8 text-sm text-gray-500">
          Dữ liệu phân tích của chiến dịch sẽ hiển thị tại đây.
        </section>
      )}

      {campaign && (
        <Dialog open={isRuleFormOpen} onOpenChange={(open) => {
          setIsRuleFormOpen(open);
          if (!open) setRuleToEdit(null);
        }}>
          <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] overflow-y-auto p-5 sm:max-w-3xl sm:p-8">
            <DialogHeader>
              <DialogTitle className="text-center">
                {ruleToEdit ? "Cập nhật rule" : "Thêm rule cho chiến dịch"}
              </DialogTitle>
            </DialogHeader>
            <RuleForm
              campaign={campaign}
              rule={ruleToEdit}
              onSubmit={() => {
                setIsRuleFormOpen(false);
                fetchRules(Number(id))
              }}
              onUpdate={() => {
                setIsRuleFormOpen(false);
                setRuleToEdit(null);
                fetchRules(Number(id));
              }}
              onCancel={() => setIsRuleFormOpen(false)}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
