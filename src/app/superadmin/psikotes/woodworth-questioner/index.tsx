"use client";
import BackButton from "@/components/backbutton";
import { ShoppingCart, FileText, ClipboardList, ArrowRight } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { useMemo } from "react";

interface Props {
    TotalTest: number;
}

export default function WoodworthQuestionerClient({ TotalTest }: Props) {
    const router = useRouter();
    const BaseUrl = usePathname();

    const DataTotalTest = useMemo(() => {
        return TotalTest
    }, [TotalTest]);
    return (
        <>
            <section className="min-h-screen  p-4 sm:p-6">
                <div className="max-w-7xl mx-auto">
                    <div className="bg-white rounded-2xl shadow-lg border-2 border-orange-100 p-6 mb-8 transform hover:scale-[1.02] transition-all duration-300">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                            <div className="flex items-center gap-4">
                                <div className="bg-[#fd7903] w-10 h-10 rounded-full flex items-center justify-center shadow-md">
                                    <BackButton className="text-white" steps={1} />
                                </div>
                                <div>
                                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2">
                                        Tes Kesehatan Mental
                                    </h1>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                        <div onClick={() => router.push(`${BaseUrl}/rule`)} className="bg-white rounded-xl border-2 border-orange-100 p-4 hover:shadow-lg transition-all duration-300 group cursor-pointer">
                            <div className="flex items-center gap-3">
                                <div className="bg-orange-100 rounded-lg p-2 group-hover:scale-110 transition-transform duration-300">
                                    <ClipboardList className="h-5 w-5 text-[#fd7903]" />
                                </div>
                                <div className="flex-1" >
                                    <h3 className="font-semibold text-gray-800">Aturan</h3>
                                    <p className="text-xs text-gray-500">aturan untuk test</p>
                                </div>
                                <div className="bg-gray-100 rounded-lg p-3 group-hover:rotate-12 transition-transform duration-300 hover:cursor-pointer">
                                    <ArrowRight className="h-6 w-6" />
                                </div>
                            </div>
                        </div>

                        <div onClick={() => router.push(`${BaseUrl}/voucher`)} className="bg-white rounded-xl border-2 border-orange-100 p-4 hover:shadow-lg transition-all duration-300 group cursor-pointer">
                            <div className="flex items-center gap-3">
                                <div className="bg-orange-100 rounded-lg p-2 group-hover:scale-110 transition-transform duration-300">
                                    <ShoppingCart className="h-5 w-5 text-[#fd7903]" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-semibold text-gray-800">Voucher</h3>
                                    <p className="text-xs text-gray-500">Voucer Aksess Test</p>
                                </div>
                                <div className="bg-gray-100 rounded-lg p-3 group-hover:rotate-12 transition-transform duration-300 hover:cursor-pointer">
                                    <ArrowRight className="h-6 w-6" />
                                </div>

                            </div>
                        </div>

                        <div className="bg-linear-to-r from-[#fd7903] to-orange-400 rounded-xl p-4 text-white flex items-center justify-between group cursor-pointer hover:shadow-xl transition-all duration-300"
                            onClick={() => router.push(`${BaseUrl}/results`)}>
                            <div>
                                <p className="text-sm opacity-90">Lihat semua hasil</p>
                                <p className="text-2xl font-bold">{DataTotalTest} Tes</p>
                            </div>
                            <div className="bg-white/20 rounded-lg p-3 group-hover:rotate-12 transition-transform duration-300">
                                <ArrowRight className="h-6 w-6" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
} 