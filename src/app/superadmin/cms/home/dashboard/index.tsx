"use client";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import BackButton from "@/components/backbutton";
import { useMemo, useState, useEffect, useRef } from "react";
import { Trash2, Search, Edit, MoreVertical, Plus, Eye } from "lucide-react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import Image from "next/image";

interface TypeData {
    id: string;
    template: string;
    image: string[];
    title: string[];
    status: boolean;
}

interface Props {
    initialData: TypeData[];
    UpdateStatusAction: (formData: FormData) => Promise<{ success: boolean; message: string }>;
    DeleteAction: (formData: FormData) => Promise<{ success: boolean; message: string }>;
}

export default function CMSHomeDashboardClient({ initialData, UpdateStatusAction, DeleteAction }: Props) {
    const router = useRouter();
    const BaseUrl = usePathname();
    const formRefs = useRef<(HTMLFormElement | null)[]>([]);
    const [loading, setLoading] = useState<{ [key: string]: boolean }>({});
    const RealData = useMemo(() => {
        return initialData
    }, [initialData])

    const [localStatus, setLocalStatus] = useState<Record<string, boolean>>(
        Object.fromEntries(RealData.map((i) => [i.id, i.status]))
    );

    useEffect(() => {
        setLocalStatus(Object.fromEntries(RealData.map((i) => [i.id, i.status])));
    }, [RealData]);




    return (
        <section className="min-h-screen bg-gray-50 p-4 sm:p-6">
            <div className="max-w-7xl mx-auto">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="bg-[#fd7903] w-10 h-10 rounded-full flex items-center justify-center shadow-md">
                                <BackButton className="text-white" steps={1} />
                            </div>
                            <div>
                                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                                    CMS Dashboard
                                </h1>
                                <p className="text-gray-600 mt-1">
                                    Kelola semua data CMS di sini.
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
                <div className="bg-white rounded-lg shadow overflow-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-xs text-center font-medium text-gray-500 uppercase tracking-wider">
                                    No
                                </th>
                                <th scope="col" className="px-6 py-3 text-xs text-center font-medium text-gray-500 uppercase tracking-wider">
                                    Template
                                </th>
                                <th scope="col" className="px-6 py-3 text-xs text-center font-medium text-gray-500 uppercase tracking-wider">
                                    Title
                                </th>
                                <th scope="col" className="px-6 py-3 text-xs text-center font-medium text-gray-500 uppercase tracking-wider">
                                    Images
                                </th>

                                <th scope="col" className="px-6 py-3 text-xs text-center font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th scope="col" className="px-6 py-3 text-xs text-center font-medium text-gray-500 uppercase tracking-wider">
                                    Action
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {RealData.map((item, index) => (
                                <tr key={item.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-900">
                                        {index + 1}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-900">
                                        {item.template}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-900">
                                        {item.title}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-900">
                                        <div className="flex justify-center">
                                            {item.image.length > 0 ? (
                                                <div className="flex items-center gap-1">
                                                    <div className="relative w-full h-full rounded overflow-hidden">
                                                        <img
                                                            src={item.image[0]}
                                                            alt="Preview"

                                                            className="object-cover w-20 h-20"
                                                        />
                                                    </div>
                                                    {item.image.length > 1 && (
                                                        <span className="text-xs bg-gray-200 rounded-full px-2 py-1">
                                                            +{item.image.length - 1}
                                                        </span>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-gray-400 text-xs">No images</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-900">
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
                                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#f9a16a] focus:ring-offset-2 ${localStatus[item.id] ? 'bg-[#fd7903]' : 'bg-gray-200'}`}
                                            >
                                                <span
                                                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 ease-in-out ${localStatus[item.id] ? 'translate-x-6' : 'translate-x-1'}`}
                                                />
                                            </button>
                                        </form>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                        <div className="flex justify-center space-x-8">
                                            <button
                                                onClick={() => router.push(`${BaseUrl}/update/${item.id}`)}
                                                className="text-[#fd7903] hover:text-[#e56d00] transition-colors"
                                                title="Edit"
                                            >
                                                <Edit className="h-5 w-5" />
                                            </button>
                                            <form
                                                ref={(el) => {
                                                    formRefs.current[index] = el;
                                                }}>
                                                <input type="hidden" name="id" value={item.id} />
                                                <button
                                                    type="button"
                                                    className="text-red-500 hover:text-red-700 transition-colors"
                                                    title="Delete"
                                                    onClick={async () => {
                                                        const confirm = await Swal.fire({
                                                            title: "Yakin ingin menghapus?",
                                                            text: "Data tidak akan ditampilkan lagi.",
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
                                                    <Trash2 className="h-5 w-5" />
                                                </button>
                                            </form>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}