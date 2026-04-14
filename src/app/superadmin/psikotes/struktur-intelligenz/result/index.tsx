"use client";
import { useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import BackButton from "@/components/backbutton";
import { useMemo, useState, useEffect, useRef } from "react";
import { Plus, Trash2, Edit, Lock, ArrowLeftRight, ReceiptText, Ticket, Camera, Eye, Calendar, Clock, User, BookCopy } from "lucide-react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";


export interface StrukturIntelligenzResultRow {
    id: string;
    userId: string | null;
    name: string;
    status: string | null;
    voucherCode: string | null;
    createdAt: Date;
}

interface Props {
    data: StrukturIntelligenzResultRow[];
    UpdateStatusAction: (formData: FormData) => Promise<{
        success: boolean;
        message: string;
    }>;
}

export default function StrukturIntelligenzResultsClient({ data, UpdateStatusAction }: Props) {
    const [pending, startTransition] = useTransition();
    const router = useRouter();
    const BaseUrl = usePathname();

    const Data = useMemo(() => {
        return data;
    }, [data]);


    const handleSubmit = (formData: FormData) => {
        startTransition(async () => {
            const res = await UpdateStatusAction(formData);

            if (res.success) {
                toast.success(res.message);
            } else {
                toast.error(res.message);
            }
        });
    };

    const getStatusColor = (status: string | null) => {
        if (status === "correct") return "bg-yellow-500 text-yellow-700";
        if (status === "success") return "bg-green-500 text-green-700";
        return "bg-gray-500 text-gray-700";
    };

    const getVoucherColor = (voucher: string | null) => {
        if (!voucher || voucher.includes("nonVoucher"))
            return "bg-red-500 text-red-700";

        return "bg-green-500 text-green-700";
    };

    return (
        <section className="min-h-screen bg-gray-50 p-4 sm:p-6">
            <div className="max-w-7xl mx-auto">
                <div className="bg-white rounded-2xl shadow-lg border-2 border-orange-100 p-6 mb-8 transform hover:scale-[1.02] transition-all duration-300">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="bg-[#fd7903] w-10 h-10 rounded-full flex items-center justify-center shadow-md">
                                <BackButton className="text-white" steps={1} />
                            </div>
                            <div>
                                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2">
                                    Hasil Tes Intelegensi
                                </h1>
                                <p className="text-gray-600 mt-1">
                                    Kelola semua Hasil Tes Intelegensi di sini.
                                </p>
                            </div>
                        </div>

                    </div>
                </div>
                <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-200">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-linear-to-r from-orange-50 to-yellow-50">
                                <tr>
                                    <th scope="col" className="px-4 py-4 text-xs text-center font-bold text-gray-700 uppercase tracking-wider border-b">
                                        No
                                    </th>
                                    <th scope="col" className="px-4 py-4 text-xs text-center font-bold text-gray-700 uppercase tracking-wider border-b">
                                        <div className="flex items-center justify-center gap-1">
                                            <User size={14} />
                                            Nama
                                        </div>
                                    </th>
                                    <th scope="col" className="px-4 py-4 text-xs text-center font-bold text-gray-700 uppercase tracking-wider border-b">
                                        <div className="flex items-center justify-center gap-1">
                                            <Ticket size={14} />
                                            Voucher
                                        </div>
                                    </th>
                                    <th scope="col" className="px-4 py-4 text-xs text-center font-bold text-gray-700 uppercase tracking-wider border-b">
                                        Status
                                    </th>
                                    <th scope="col" className="px-4 py-4 text-xs text-center font-bold text-gray-700 uppercase tracking-wider border-b">
                                        Action
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {Data.length > 0 ? (
                                    Data.map((item, index) => (
                                        <tr key={item.id}>
                                            <td className="px-4 py-4 text-xs text-center font-medium text-gray-900 whitespace-nowrap border-b">
                                                {index + 1}
                                            </td>
                                            <td className="px-4 py-4 text-xs text-center font-medium text-gray-900 whitespace-nowrap border-b">
                                                {item.name}
                                            </td>
                                            <td className="px-4 py-4 text-xs text-center font-medium text-gray-900 whitespace-nowrap border-b">
                                                <span className={`inline-flex items-center p-2 rounded-full text-xs font-medium ${getVoucherColor(item.voucherCode)}`}></span>
                                            </td>
                                            <td className="px-4 py-4 text-xs text-center font-medium text-gray-900 whitespace-nowrap border-b">
                                                <span className={`inline-flex items-center p-2 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}></span>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-center text-sm font-medium">
                                                <div className="flex justify-center space-x-3">
                                                    <button
                                                        onClick={() => router.push(`${BaseUrl}/details/${item.id}`)}
                                                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 hover:bg-gray-200"
                                                    >
                                                        <Eye size={14} />
                                                        <span className="ml-2">Detail</span>
                                                    </button>
                                                    <form action={handleSubmit}>
                                                        <input type="hidden" name="id" value={item.id} />

                                                        {item.status === "correct" && (
                                                            <button
                                                                type="submit"
                                                                className="inline-flex items-center bg-green-500 text-white px-3 py-1 rounded-lg text-xs hover:bg-green-600"
                                                            >
                                                                <ReceiptText size={14} />
                                                                <span className="ml-2">Tandai Selesai</span>
                                                            </button>
                                                        )}
                                                    </form>
                                                </div>

                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={9} className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center text-gray-500">
                                                <BookCopy className="h-12 w-12 mb-3 text-gray-400" />
                                                <p className="text-lg font-medium">Belum Ada Data</p>

                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </section>
    );
}