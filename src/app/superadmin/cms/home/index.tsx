"use client";
import { Edit } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { TypeDataHomeDashboard, HomeDashboardInformation, HomeDashboardPsikolog } from '@/types/typedata';
import { useMemo } from "react";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

interface Props {
    DashboardData: TypeDataHomeDashboard[];
}


export default function CMSHomeClient({ DashboardData }: Props) {
    const router = useRouter();
    const DataDashboard = useMemo(() => {
        return DashboardData
    }, [DashboardData]);
    const BaseUrl = usePathname();
    return (
        <>
            <section className="flex flex-col w-full p-4 overflow-y-auto bg-gray-50">
                <div className="flex justify-between items-center mb-6 p-4 bg-white rounded-lg shadow-sm border">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Dashboard Preview</h1>
                        <p className="text-gray-600 text-sm">Preview tampilan home page untuk pengaturan CMS</p>
                    </div>
                    <button
                        onClick={() => router.push(`${BaseUrl}/dashboard`)}
                        className="flex items-center gap-2 py-2 px-4 text-sm border border-transparent rounded-md shadow-sm font-medium text-white bg-[#fd7903] hover:bg-[#e56d00] transition-colors duration-200"
                    >
                        <Edit size={16} />
                        Edit Content
                    </button>
                </div>

                <div className="mt-8 bg-white rounded-xl shadow-lg border overflow-hidden">
                    <div className="bg-linear-to-r from-slate-800 to-slate-900 p-3 border-b">
                        <h3 className="text-white font-semibold text-sm text-center">Live Preview - Home Section (Miniature)</h3>
                    </div>

                    <div className="p-3 bg-gray-50">

                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden" style={{ maxWidth: '100%' }}>

                            <div className="bg-linear-to-r from-[#A8B095]/10 to-transparent p-2 border-b border-gray-100">
                                <div className="flex items-center gap-1.5">
                                    <div className="w-1.5 h-1.5 bg-[#A8B095] rounded-full"></div>
                                    <div className="w-16 h-2 bg-gray-200 rounded"></div>
                                    <div className="w-8 h-2 bg-gray-200 rounded ml-auto"></div>
                                </div>
                            </div>

                            <div className="p-2">
                                <div className="flex flex-col lg:flex-row gap-2">

                                    <div className="lg:w-1/2">
                                        {DataDashboard.filter(item => item.cms.template === "information" && item.cms.layout === "HomeDashboard").length > 0 ? (
                                            <Swiper
                                                modules={[Pagination]}
                                                spaceBetween={5}
                                                slidesPerView={1}
                                                pagination={{
                                                    clickable: true,
                                                    el: '.info-pagination-mini',
                                                }}
                                                className="info-swiper-mini"
                                                style={{ height: 'auto' }}
                                            >
                                                {DataDashboard.filter(item => item.cms.template === "information" && item.cms.layout === "HomeDashboard")
                                                    .map((item) => {
                                                        const cms = item.cms as HomeDashboardInformation;
                                                        const hasButton1 = cms["button-1"];
                                                        const hasButton2 = cms["button-2"];

                                                        return (
                                                            <SwiperSlide key={item.id}>
                                                                <div className="space-y-1.5 p-1">
                                                                    <div className="flex flex-wrap items-baseline gap-1">
                                                                        <span className="text-[10px] font-bold text-gray-900">
                                                                            {cms.title?.[0]?.substring(0, 25) || "Title"}
                                                                        </span>
                                                                        <span className="text-[10px] font-bold text-[#A8B095]">
                                                                            {cms.title?.[1]?.substring(0, 15) || ""}
                                                                        </span>
                                                                    </div>

                                                                    <div className="space-y-0.5">
                                                                        <p className="text-[8px] text-[#A8B095] font-semibold">
                                                                            {cms.description?.[0]?.substring(0, 35) || "Description"}
                                                                        </p>
                                                                        <p className="text-[7px] text-gray-700">
                                                                            {cms.description?.[1]?.substring(0, 45) || ""}
                                                                        </p>
                                                                    </div>

                                                                    {(hasButton1 || hasButton2) && (
                                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 mt-1.5 max-w-55">
                                                                            {hasButton1 && (
                                                                                <div className="bg-white rounded border border-orange-100 p-1">
                                                                                    <div className="flex items-center justify-between gap-1">
                                                                                        <div className="flex-1 min-w-0">
                                                                                            <h4 className="font-bold text-gray-800 text-[7px] truncate">
                                                                                                {cms["button-1"].text?.substring(0, 15) || "Button"}
                                                                                            </h4>
                                                                                            <p className="text-gray-600 text-[6px] truncate">
                                                                                                {cms["button-1"].subText?.substring(0, 20) || ""}
                                                                                            </p>
                                                                                        </div>
                                                                                        <div className="flex items-center gap-0.5 shrink-0">
                                                                                            <span className="text-[7px]">{cms["button-1"].icon || "🔹"}</span>
                                                                                            <span className="text-[#8A9A7A] text-[5px] font-bold">→</span>
                                                                                        </div>
                                                                                    </div>
                                                                                </div>
                                                                            )}
                                                                            {hasButton2 && (
                                                                                <div className="bg-white rounded border border-orange-100 p-1">
                                                                                    <div className="flex items-center justify-between gap-1">
                                                                                        <div className="flex-1 min-w-0">
                                                                                            <h4 className="font-bold text-gray-800 text-[7px] truncate">
                                                                                                {cms["button-2"].text?.substring(0, 15) || "Button"}
                                                                                            </h4>
                                                                                            <p className="text-gray-600 text-[6px] truncate">
                                                                                                {cms["button-2"].subText?.substring(0, 20) || ""}
                                                                                            </p>
                                                                                        </div>
                                                                                        <div className="flex items-center gap-0.5 shrink-0">
                                                                                            <span className="text-[7px]">{cms["button-2"].icon || "🔹"}</span>
                                                                                            <span className="text-[#8A9A7A] text-[5px] font-bold">→</span>
                                                                                        </div>
                                                                                    </div>
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </SwiperSlide>
                                                        );
                                                    })}
                                            </Swiper>
                                        ) : (
                                            <div className="text-[8px] text-gray-400 p-2 text-center">No information data</div>
                                        )}

                                        {DataDashboard.filter(item => item.cms.template === "information" && item.cms.layout === "HomeDashboard").length > 1 && (
                                            <div className="info-pagination-mini flex justify-center items-center gap-1 mt-1"></div>
                                        )}
                                    </div>

                                    <div className="lg:w-1/2">
                                        {DataDashboard.filter(item => item.cms.template === "psikolog" && item.cms.layout === "HomeDashboard").length > 0 ? (
                                            <Swiper
                                                modules={[Pagination]}
                                                spaceBetween={5}
                                                slidesPerView={1}
                                                pagination={{
                                                    clickable: true,
                                                    el: '.psikolog-pagination-mini',
                                                }}
                                                className="psikolog-swiper-mini"
                                            >
                                                {DataDashboard.filter(item => item.cms.template === "psikolog" && item.cms.layout === "HomeDashboard")
                                                    .map((item) => {
                                                        const cms = item.cms as HomeDashboardPsikolog;
                                                        return (
                                                            <SwiperSlide key={item.id}>
                                                                <div className="relative">
                                                                    {/* Image Placeholder Mini */}
                                                                    <div className="bg-gray-100 rounded h-20 w-full flex items-center justify-center border border-gray-200">
                                                                        {cms.image?.[0] ? (
                                                                            <img
                                                                                src={cms.image[0]}
                                                                                alt="Preview"
                                                                                className="h-16 w-auto object-contain"
                                                                                onError={(e) => {
                                                                                    (e.target as HTMLImageElement).src = 'https://via.placeholder.com/80x50?text=Image';
                                                                                }}
                                                                            />
                                                                        ) : (
                                                                            <span className="text-[7px] text-gray-400">No Image</span>
                                                                        )}
                                                                    </div>

                                                                    {/* Psikolog Info Mini */}
                                                                    <div className="absolute bottom-1 left-1 bg-white/90 px-1.5 py-0.5 rounded text-[6px]">
                                                                        <p className="font-semibold text-gray-800 truncate max-w-12.5">
                                                                            {cms.name?.substring(0, 12) || "Psikolog"}
                                                                        </p>
                                                                        <p className="text-[#8A9A7A] truncate max-w-12.5">
                                                                            {cms.title?.substring(0, 8) || ""}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </SwiperSlide>
                                                        );
                                                    })}
                                            </Swiper>
                                        ) : (
                                            <div className="bg-gray-100 rounded h-20 flex items-center justify-center border border-gray-200">
                                                <span className="text-[8px] text-gray-400">No psikolog data</span>
                                            </div>
                                        )}

                                        {DataDashboard.filter(item => item.cms.template === "psikolog" && item.cms.layout === "HomeDashboard").length > 1 && (
                                            <div className="psikolog-pagination-mini flex justify-center items-center gap-1 mt-1"></div>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-2 flex items-center justify-between border-t border-gray-100 pt-1.5">
                                    <div className="flex items-center gap-1">
                                        <div className="w-1 h-1 bg-[#A8B095]/30 rounded-full"></div>
                                        <div className="w-1 h-1 bg-[#A8B095]/30 rounded-full"></div>
                                        <div className="w-1 h-1 bg-[#A8B095]/30 rounded-full"></div>
                                    </div>
                                    <div className="flex gap-1">
                                        <div className="w-3 h-1 bg-gray-200 rounded-full"></div>
                                        <div className="w-3 h-1 bg-gray-200 rounded-full"></div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-gray-50 p-1 border-t border-gray-100 flex justify-between items-center text-[6px] text-gray-400">
                                <span>Home Section Preview • Geser untuk lihat konten</span>
                                <span>v1.0</span>
                            </div>
                        </div>
                        <div className="mt-2 text-[10px] text-gray-500 text-center">
                            *Miniature preview dengan Swiper mini - dapat digeser
                        </div>
                    </div>
                </div>
            </section>

        </>
    );
}