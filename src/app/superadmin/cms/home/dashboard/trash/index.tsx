"use client";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import BackButton from "@/components/backbutton";
import { useMemo, useState, useEffect, useRef } from "react";
import { Trash2, Plus, Eye, RotateCcw } from "lucide-react";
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
    permanentDelete: (formData: FormData) => Promise<{ success: boolean; message: string }>;
    RestoreDataUserinterfaceHomeDasboard: (formData: FormData) => Promise<{ success: boolean; message: string }>;

}

export default function CMSHomeDashboardTrashClient({ initialData, permanentDelete, RestoreDataUserinterfaceHomeDasboard }: Props) {
    const router = useRouter();
    const BaseUrl = usePathname();
    const formRefs = useRef<(HTMLFormElement | null)[]>([]);
    const [loading, setLoading] = useState<{ [key: string]: boolean }>({});
    const RealData = useMemo(() => {
        return initialData
    }, [initialData])

    const handlePermanentDelete = async (id: string) => {
        const confirm = await Swal.fire({
            title: "Yakin ingin menghapus permanen?",
            text: "Data dan semua file terkait akan dihapus selamanya. Tindakan ini tidak dapat dibatalkan!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Ya, hapus permanen",
            cancelButtonText: "Batal",
            reverseButtons: true
        });

        if (confirm.isConfirmed) {
            setLoading(prev => ({ ...prev, [id]: true }));

            const formData = new FormData();
            formData.append("id", id);

            const result = await permanentDelete(formData);

            if (result.success) {
                Swal.fire("Berhasil!", result.message, "success").then(() => {
                    router.refresh();
                });
            } else {
                Swal.fire("Gagal", result.message, "error");
            }

            setLoading(prev => ({ ...prev, [id]: false }));
        }
    };

    const handleRestore = async (id: string) => {
        const confirm = await Swal.fire({
            title: "Kembalikan Data?",
            text: "Data akan dikembalikan ke daftar aktif",
            icon: "question",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Ya, kembalikan",
            cancelButtonText: "Batal"
        });

        if (confirm.isConfirmed) {
            setLoading(prev => ({ ...prev, [id]: true }));

            const formData = new FormData();
            formData.append("id", id);

            const result = await RestoreDataUserinterfaceHomeDasboard(formData);

            if (result.success) {
                Swal.fire("Berhasil!", result.message, "success").then(() => {
                    router.refresh();
                });
            } else {
                Swal.fire("Gagal", result.message, "error");
            }

            setLoading(prev => ({ ...prev, [id]: false }));
        }
    };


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
                                    Trash Dashboard
                                </h1>
                                <p className="text-gray-600 mt-1">
                                    Kelola semua data Trash CMS di sini.
                                </p>
                            </div>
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

                                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                        <div className="flex justify-center space-x-8">
                                            <button
                                                onClick={() => handleRestore(item.id)}
                                                disabled={loading[item.id]}
                                                className="text-green-600 hover:text-green-800 transition-colors disabled:opacity-50"
                                                title="Restore"
                                            >
                                                <RotateCcw className="h-5 w-5" />
                                            </button>
                                            <button
                                                onClick={() => handlePermanentDelete(item.id)}
                                                disabled={loading[item.id]}
                                                className="text-red-600 hover:text-red-800 transition-colors disabled:opacity-50"
                                                title="Delete Permanently"
                                            >
                                                <Trash2 className="h-5 w-5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    )
}