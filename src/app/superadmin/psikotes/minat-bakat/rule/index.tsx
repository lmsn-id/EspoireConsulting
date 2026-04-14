"use client";

import { useRouter, usePathname } from "next/navigation";
import BackButton from "@/components/backbutton";
import { useMemo, useState, useEffect, useRef } from "react";
import { Plus, Trash2, Edit, Lock, ArrowLeftRight, Ticket, Camera, Eye, Calendar, Clock } from "lucide-react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

interface TypeData {
    id: string;
    status: boolean | null;
    lockscreen: boolean;
    leavingpage: string;
    voucher: boolean;
    cs?: string | null;
    oncam: boolean;
    timer?: string | null;
}

interface MinatBakatRuleClientProps {
    initialData: TypeData[];
    UpdateStatusAction: (formData: FormData) => Promise<{ success: boolean; message: string }>;
    DeleteAction: (formData: FormData) => Promise<{ success: boolean; message: string }>;
}

export default function MinatBakatRuleClient({ initialData, UpdateStatusAction, DeleteAction }: MinatBakatRuleClientProps) {
    const router = useRouter();
    const BaseUrl = usePathname();
    const formRefs = useRef<(HTMLFormElement | null)[]>([]);
    const [loading, setLoading] = useState<{ [key: string]: boolean }>({});

    const RealData = useMemo(() => {
        return initialData
    }, [initialData])

    const [localStatus, setLocalStatus] = useState<Record<string, boolean | null>>(
        Object.fromEntries(RealData.map((i) => [i.id, i.status]))
    );

    useEffect(() => {
        setLocalStatus(Object.fromEntries(RealData.map((i) => [i.id, i.status])));
    }, [RealData]);


    const StatusBadge = ({ value, label }: { value: boolean; label: string }) => (
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${value ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
            }`}>
            {label}
        </span>
    );

    return (
        <>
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
                                        Aturan Test Minat Bakat
                                    </h1>
                                    <p className="text-gray-600 mt-1">
                                        Kelola semua Aturan Test Minat Bakat di sini.
                                    </p>
                                </div>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-3">
                                <button
                                    onClick={() => router.push(`${BaseUrl}/trash`)}
                                    className="flex items-center justify-center gap-2 bg-red-500 text-white px-4 py-3 rounded-lg hover:bg-red-600 transition-all duration-200 shadow-sm hover:shadow-md"
                                >
                                    <Trash2 className="h-4 w-4 sm:h-5 sm:w-5" />
                                    <span className="text-sm font-medium">Trash</span>
                                </button>

                                <button
                                    onClick={() => router.push(`${BaseUrl}/create`)}
                                    className="flex items-center justify-center gap-2 bg-[#fd7903] text-white px-6 py-3 rounded-lg hover:bg-[#e56d00] transition-all duration-200 shadow-sm hover:shadow-md font-medium"
                                >
                                    <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
                                    <span> Create</span>
                                </button>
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
                                                <Lock size={14} />
                                                Lockscreen
                                            </div>
                                        </th>
                                        <th scope="col" className="px-4 py-4 text-xs text-center font-bold text-gray-700 uppercase tracking-wider border-b">
                                            <div className="flex items-center justify-center gap-1">
                                                <ArrowLeftRight size={14} />
                                                Leaving Page
                                            </div>
                                        </th>
                                        <th scope="col" className="px-4 py-4 text-xs text-center font-bold text-gray-700 uppercase tracking-wider border-b">
                                            <div className="flex items-center justify-center gap-1">
                                                <Ticket size={14} />
                                                Voucher
                                            </div>
                                        </th>
                                        <th scope="col" className="px-4 py-4 text-xs text-center font-bold text-gray-700 uppercase tracking-wider border-b">
                                            CS Contact
                                        </th>
                                        <th scope="col" className="px-4 py-4 text-xs text-center font-bold text-gray-700 uppercase tracking-wider border-b">
                                            <div className="flex items-center justify-center gap-1">
                                                <Camera size={14} />
                                                On Cam
                                            </div>
                                        </th>

                                        <th scope="col" className="px-4 py-4 text-xs text-center font-bold text-gray-700 uppercase tracking-wider border-b">
                                            <div className="flex items-center justify-center gap-1">
                                                <Clock size={14} />
                                                Timer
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
                                    {RealData.length > 0 ? (
                                        RealData.map((item, index) => (
                                            <tr key={item.id} className="hover:bg-orange-50/50 transition-colors">
                                                <td className="px-4 py-4 whitespace-nowrap text-sm text-center text-gray-900 font-medium">
                                                    {index + 1}
                                                </td>

                                                <td className="px-4 py-4 whitespace-nowrap text-sm text-center">
                                                    <StatusBadge value={item.lockscreen} label={item.lockscreen ? "Aktif" : "Nonaktif"} />
                                                </td>

                                                <td className="px-4 py-4 whitespace-nowrap text-sm text-center">
                                                    <span className="inline-flex items-center px-2.5 py-1.5 rounded-full bg-blue-100 text-blue-800 font-semibold">
                                                        {item.leavingpage}x
                                                    </span>
                                                </td>

                                                <td className="px-4 py-4 whitespace-nowrap text-sm text-center">
                                                    <StatusBadge value={item.voucher} label={item.voucher ? "Ya" : "Tidak"} />
                                                </td>

                                                <td className="px-4 py-4 whitespace-nowrap text-sm text-center">
                                                    {item.cs ? (
                                                        <a
                                                            href={item.cs}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-blue-600 hover:text-blue-800 hover:underline font-medium"
                                                        >
                                                            {item.cs.length > 30 ? item.cs.substring(0, 30) + '...' : item.cs}
                                                        </a>
                                                    ) : (
                                                        <span className="text-gray-400">-</span>
                                                    )}
                                                </td>

                                                <td className="px-4 py-4 whitespace-nowrap text-sm text-center">
                                                    <StatusBadge value={item.oncam} label={item.oncam ? "Aktif" : "Nonaktif"} />
                                                </td>


                                                <td className="px-4 py-4 whitespace-nowrap text-sm text-center">
                                                    <span className="inline-flex items-center px-2.5 py-1.5 rounded-full bg-blue-100 text-blue-800 font-semibold">
                                                        {item.timer || 0} Menit
                                                    </span>
                                                </td>

                                                <td className="px-4 py-4 whitespace-nowrap text-sm text-center">
                                                    <form
                                                        ref={(el) => {
                                                            formRefs.current[index] = el;
                                                        }}
                                                        onSubmit={async (e) => {
                                                            e.preventDefault();
                                                            setLocalStatus((prev) => ({
                                                                ...prev,
                                                                [item.id]: !prev[item.id],
                                                            }));

                                                            setLoading((prev) => ({ ...prev, [item.id]: true }));

                                                            const formData = new FormData(e.currentTarget);
                                                            const res = await UpdateStatusAction(formData);

                                                            if (!res.success) {
                                                                toast.error(res.message);
                                                                setLocalStatus((prev) => ({
                                                                    ...prev,
                                                                    [item.id]: item.status,
                                                                }));
                                                            } else {
                                                                toast.success(res.message);
                                                            }

                                                            setLoading((prev) => ({ ...prev, [item.id]: false }));
                                                        }}
                                                    >
                                                        <input type="hidden" name="id" value={item.id} />
                                                        <input
                                                            type="hidden"
                                                            name="status"
                                                            value={(!localStatus[item.id]).toString()}
                                                        />

                                                        <button
                                                            type="submit"
                                                            disabled={loading[item.id]}
                                                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#fd7903] focus:ring-offset-2 ${localStatus[item.id] ? 'bg-[#fd7903]' : 'bg-gray-200'
                                                                }`}
                                                        >
                                                            <span
                                                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 ease-in-out ${localStatus[item.id] ? 'translate-x-6' : 'translate-x-1'
                                                                    }`}
                                                            />
                                                        </button>
                                                    </form>
                                                </td>

                                                <td className="px-4 py-4 whitespace-nowrap text-center text-sm font-medium">
                                                    <div className="flex justify-center space-x-3">
                                                        <button
                                                            onClick={() => router.push(`${BaseUrl}/update/${item.id}`)}
                                                            className="text-[#fd7903] hover:text-[#e56d00] transition-colors p-2 hover:bg-orange-100 rounded-full"
                                                            title="Edit"
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </button>

                                                        <button
                                                            onClick={() => {
                                                                Swal.fire({
                                                                    title: 'Detail Aturan',
                                                                    html: `<pre style="text-align: left; background: #1a1a1a; color: #00ff00; padding: 1rem; border-radius: 0.5rem; overflow-x: auto;">${JSON.stringify({
                                                                        lockscreen: item.lockscreen,
                                                                        leavingpage: item.leavingpage,
                                                                        voucher: item.voucher,
                                                                        cs: item.cs,
                                                                        oncam: item.oncam,
                                                                        timer: item.timer
                                                                    }, null, 2)}</pre>`,
                                                                    icon: 'info',
                                                                    confirmButtonColor: '#fd7903',
                                                                });
                                                            }}
                                                            className="text-blue-500 hover:text-blue-700 transition-colors p-2 hover:bg-blue-100 rounded-full"
                                                            title="Detail"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </button>

                                                        <form
                                                            ref={(el) => {
                                                                formRefs.current[index] = el;
                                                            }}
                                                        >
                                                            <input type="hidden" name="id" value={item.id} />
                                                            <button
                                                                type="button"
                                                                className="text-red-500 hover:text-red-700 transition-colors p-2 hover:bg-red-100 rounded-full"
                                                                title="Delete"
                                                                onClick={async () => {
                                                                    const confirm = await Swal.fire({
                                                                        title: "Yakin ingin menghapus?",
                                                                        text: "Data akan dinonaktifkan dan tidak ditampilkan.",
                                                                        icon: "warning",
                                                                        showCancelButton: true,
                                                                        confirmButtonColor: "#d33",
                                                                        cancelButtonColor: "#3085d6",
                                                                        confirmButtonText: "Ya, hapus",
                                                                        cancelButtonText: "Batal",
                                                                    });

                                                                    if (confirm.isConfirmed) {
                                                                        const form = formRefs.current[index];
                                                                        if (!form) return;

                                                                        const formData = new FormData(form);
                                                                        const result = await DeleteAction(formData);

                                                                        if (result.success) {
                                                                            Swal.fire("Berhasil!", result.message, "success").then(() => {
                                                                                router.refresh();
                                                                            });
                                                                        } else {
                                                                            Swal.fire("Gagal", result.message, "error");
                                                                        }
                                                                    }
                                                                }}
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </button>
                                                        </form>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={9} className="px-6 py-12 text-center">
                                                <div className="flex flex-col items-center justify-center text-gray-500">
                                                    <Lock className="h-12 w-12 mb-3 text-gray-400" />
                                                    <p className="text-lg font-medium">Belum ada aturan</p>
                                                    <p className="text-sm text-gray-400 mb-4">Buat aturan baru untuk test ini</p>
                                                    <button
                                                        onClick={() => router.push(`${BaseUrl}/create`)}
                                                        className="inline-flex items-center gap-2 bg-[#fd7903] text-white px-4 py-2 rounded-lg hover:bg-[#e56d00] transition-colors"
                                                    >
                                                        <Plus className="h-4 w-4" />
                                                        <span>Buat Aturan</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {RealData.length > 0 && (
                            <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
                                <p className="text-sm text-gray-600">
                                    Total Aturan: <span className="font-semibold">{RealData.length}</span>
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </>
    )
}