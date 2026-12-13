
"use client";

import useAddress from "@/hooks/useAddress";
import { infoSchema } from "@/lib/validations/info";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
type InfoFormValues = z.infer<typeof infoSchema>
interface InfoRecieverProps {
    onSubmit: () => void;
}
export default function InfoReciever({ onSubmit }: InfoRecieverProps) {
    const { province, fetchProvince, ward, fetchWard, setWard } = useAddress();

    const { register, handleSubmit, control, setValue, formState: { errors } } = useForm<InfoFormValues>({
        resolver: zodResolver(infoSchema),
        defaultValues: {
            receiverName: "",
            street: "",
            province: "",
            ward: ""
        }
    });

    // Theo dõi tỉnh được chọn
    const provinceCode = useWatch({
        control,
        name: "province"
    });

    // Lấy danh sách tỉnh khi component được khởi tạo
    useEffect(() => {
        fetchProvince();
    }, [fetchProvince]);

    // Khi chọn tỉnh thì lấy danh sách phường/xã
    useEffect(() => {
        if (provinceCode) {
            fetchWard(Number(provinceCode));
        } else {
            setWard([]);
        }

        // Reset phường/xã khi thay đổi tỉnh
        setValue("ward", "");
    }, [provinceCode, fetchWard, setWard, setValue]);

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <h2 className="mb-5 border-b border-slate-200 pb-4 text-lg font-bold text-slate-900">
                Thông tin giao hàng
            </h2>

            <form id="receiver-info-form" onSubmit={handleSubmit(onSubmit)}>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                    {/* Họ tên người nhận */}
                    <div className="sm:col-span-2">
                        <label
                            htmlFor="receiverName"
                            className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                            Họ và tên người nhận <span className="text-red-500">*</span>
                        </label>

                        <input
                            id="receiverName"
                            type="text"
                            placeholder="Nhập họ và tên người nhận"
                            {...register("receiverName")}
                            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                        />

                        {errors.receiverName && (
                            <p className="mt-1 text-sm text-red-500">
                                {errors.receiverName.message}
                            </p>
                        )}
                    </div>

                    {/* Tên đường */}
                    <div className="sm:col-span-2">
                        <label
                            htmlFor="street"
                            className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                            Tên đường <span className="text-red-500">*</span>
                        </label>

                        <input
                            id="street"
                            type="text"
                            placeholder="Nhập tên đường"
                            {...register("street")}
                            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                        />

                        {errors.street && (
                            <p className="mt-1 text-sm text-red-500">
                                {errors.street.message}
                            </p>
                        )}
                    </div>

                    {/* Tỉnh / Thành phố */}
                    <div>
                        <label
                            htmlFor="province"
                            className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                            Tỉnh / Thành phố <span className="text-red-500">*</span>
                        </label>

                        <select
                            id="province"
                            {...register("province")}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                        >
                            <option value="">
                                -- Chọn tỉnh / thành phố --
                            </option>

                            {province.map((item) => (
                                <option key={item.code} value={item.code}>
                                    {item.name}
                                </option>
                            ))}
                        </select>

                        {errors.province && (
                            <p className="mt-1 text-sm text-red-500">
                                {errors.province.message}
                            </p>
                        )}
                    </div>

                    {/* Xã / Phường */}
                    <div>
                        <label
                            htmlFor="ward"
                            className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                            Xã / Phường <span className="text-red-500">*</span>
                        </label>

                        <select
                            id="ward"
                            {...register("ward")}
                            disabled={!provinceCode}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-slate-100"
                        >
                            <option value="">
                                -- Chọn xã / phường --
                            </option>

                            {ward.map((item) => (
                                <option key={item.code} value={item.code}>
                                    {item.name}
                                </option>
                            ))}
                        </select>

                        {errors.ward && (
                            <p className="mt-1 text-sm text-red-500">
                                {errors.ward.message}
                            </p>
                        )}
                    </div>
                </div>

            </form>
        </section>
    );
}
