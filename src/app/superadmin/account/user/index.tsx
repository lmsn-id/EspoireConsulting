"use client";
import { useRouter, usePathname } from "next/navigation";
import BackButton from "@/components/backbutton";
import { useMemo, useState, useEffect, useRef } from "react";
import { Plus, Trash2, Edit, Lock, ArrowLeftRight, Ticket, Camera, Eye, Calendar, Clock, User, MessageCircle, UserCircle2, UserCircle, BookUser } from "lucide-react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

interface TypeData {
    id: string;
    name: string;
    email: string;
    image: string;
    isVerified: boolean;
}

interface Props {
    initialData: TypeData[];
    isVerifiedAction: (formData: FormData) => Promise<{ success: boolean; message: string }>;
    deleteAction: (formData: FormData) => Promise<{ success: boolean; message: string }>;
}

export default function AccountUserClient({ initialData, isVerifiedAction, deleteAction }: Props) {
    const router = useRouter();
    const BaseUrl = usePathname();
    const formRefs = useRef<(HTMLFormElement | null)[]>([]);
    const [loading, setLoading] = useState<{ [key: string]: boolean }>({});
    const [deleteLoading, setDeleteLoading] = useState<{ [key: string]: boolean }>({});

    const RealData = useMemo(() => {
        return initialData
    }, [initialData])

    const [localStatus, setLocalStatus] = useState<Record<string, boolean | null>>(
        Object.fromEntries(RealData.map((i) => [i.id, i.isVerified]))
    );

    useEffect(() => {
        setLocalStatus(Object.fromEntries(RealData.map((i) => [i.id, i.isVerified])));
    }, [RealData]);

    const handleDelete = async (id: string, name: string) => {
        const result = await Swal.fire({
            title: 'Apakah Anda yakin?',
            text: `User "${name}" akan dipindahkan ke trash`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#fd7903',
            cancelButtonColor: '#6B7280',
            confirmButtonText: 'Ya, pindahkan!',
            cancelButtonText: 'Batal',
            background: '#ffffff',
            backdrop: `rgba(0,0,0,0.6)`
        });

        if (result.isConfirmed) {
            setDeleteLoading((prev) => ({ ...prev, [id]: true }));

            const formData = new FormData();
            formData.append("id", id);

            try {
                const res = await deleteAction(formData);

                if (res.success) {
                    toast.success(res.message);
                    // Refresh data atau redirect
                    router.refresh();
                } else {
                    toast.error(res.message);
                }
            } catch (error) {
                console.error("Error deleting user:", error);
                toast.error("Terjadi kesalahan saat menghapus user");
            } finally {
                setDeleteLoading((prev) => ({ ...prev, [id]: false }));
            }
        }
    };

    return (
        <section className="min-h-screen bg-gray-50 p-4 sm:p-6">
            <div className="max-w-7xl mx-auto">
                <div className="bg-white rounded-2xl shadow-lg border-2 border-orange-100 p-6 mb-8 transform hover:scale-[1.02] transition-all duration-300">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="bg-[#fd7903] w-10 h-10 rounded-full flex items-center justify-center shadow-md">
                                <BackButton className="text-white" steps={2} />
                            </div>
                            <div>
                                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2">
                                    Account User
                                </h1>
                                <p className="text-gray-600 mt-1">
                                    Kelola semua Account User di sini.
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
                                            <User size={14} />
                                            Name
                                        </div>
                                    </th>
                                    <th scope="col" className="px-4 py-4 text-xs text-center font-bold text-gray-700 uppercase tracking-wider border-b">
                                        <div className="flex items-center justify-center gap-1">
                                            <MessageCircle size={14} />
                                            Email
                                        </div>
                                    </th>
                                    <th scope="col" className="px-4 py-4 text-xs text-center font-bold text-gray-700 uppercase tracking-wider border-b">
                                        <div className="flex items-center justify-center gap-1">
                                            <UserCircle2 size={14} />
                                            Profile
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
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-center text-gray-900 font-medium">
                                                {item.name}
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-center text-gray-900 font-medium">
                                                {item.email}
                                            </td>

                                            <td className="px-4 py-4 whitespace-nowrap text-sm flex justify-center items-center text-center text-gray-900 font-medium">
                                                <img
                                                    className="w-16 h-16 object-contain rounded-full"
                                                    src={item.image || "/assets/image/defaultuser.png"}
                                                    alt={item.name}
                                                />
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
                                                        const res = await isVerifiedAction(formData);

                                                        if (!res.success) {
                                                            toast.error(res.message);
                                                            setLocalStatus((prev) => ({
                                                                ...prev,
                                                                [item.id]: item.isVerified,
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
                                                        name="isVerified"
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
                                                        onClick={() => router.push(`${BaseUrl}/show/${item.id}`)}
                                                        className="text-green-500 hover:text-green-600 transition-colors p-2 hover:bg-green-100 rounded-full"
                                                        title="Details"
                                                    >
                                                        <BookUser className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(item.id, item.name)}
                                                        disabled={deleteLoading[item.id]}
                                                        className="text-red-500 hover:text-red-600 transition-colors p-2 hover:bg-red-50 rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
                                                        title="Hapus"
                                                    >
                                                        {deleteLoading[item.id] ? (
                                                            <div className="h-4 w-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                                                        ) : (
                                                            <Trash2 className="h-4 w-4" />
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center text-gray-500">
                                                <UserCircle className="h-12 w-12 mb-3 text-gray-400" />
                                                <p className="text-lg font-medium">Belum ada User Terdaftar</p>
                                                <p className="text-sm text-gray-400 mb-4">Buat user baru</p>
                                                <button
                                                    onClick={() => router.push(`${BaseUrl}/create`)}
                                                    className="inline-flex items-center gap-2 bg-[#fd7903] text-white px-4 py-2 rounded-lg hover:bg-[#e56d00] transition-colors"
                                                >
                                                    <Plus className="h-4 w-4" />
                                                    <span>Buat User</span>
                                                </button>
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
    )
}