"use client";
import { useRouter } from "next/navigation";
import BackButton from "@/components/backbutton";
import { useState } from "react";
import { Trash2, RotateCcw, XCircle, UserCircle, Calendar, Mail, User, AlertTriangle, Users } from "lucide-react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

interface TypeDataTrash {
    id: string;
    name: string;
    email: string;
    image: string;
    isVerified: boolean;
    username?: string;
    updatedAt?: Date;
}

interface Props {
    initialData: TypeDataTrash[];
    hardDeleteAction: (formData: FormData) => Promise<{ success: boolean; message: string }>;
    softDeleteAction: (formData: FormData) => Promise<{ success: boolean; message: string }>;
    restoreAction: (formData: FormData) => Promise<{ success: boolean; message: string }>;
}

export default function UserTrashClient({
    initialData,
    hardDeleteAction,
    softDeleteAction,
    restoreAction
}: Props) {
    const router = useRouter();
    const [loading, setLoading] = useState<{ [key: string]: boolean }>({});
    const [localData, setLocalData] = useState(initialData);

    const handleRestore = async (userId: string) => {
        const result = await Swal.fire({
            title: 'Restore Akun User?',
            text: "Akun akan dikembalikan ke daftar aktif",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#fd7903',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Ya, Restore!',
            cancelButtonText: 'Batal',
            background: 'white',
            backdrop: `rgba(0,0,0,0.4)`
        });

        if (result.isConfirmed) {
            setLoading(prev => ({ ...prev, [userId]: true }));

            const formData = new FormData();
            formData.append("id", userId);

            const res = await restoreAction(formData);

            if (res.success) {
                toast.success(res.message);
                setLocalData(prev => prev.filter(item => item.id !== userId));
            } else {
                toast.error(res.message);
            }

            setLoading(prev => ({ ...prev, [userId]: false }));
        }
    };

    const handleSoftDelete = async (userId: string, userName: string) => {
        const result = await Swal.fire({
            title: 'Pindahkan ke Trash?',
            html: `
                <div class="text-left">
                    <p>Akun <strong>${userName}</strong> akan dipindahkan ke trash.</p>
                    <p class="mt-2 text-sm text-gray-600">Data masih dapat direstore kembali.</p>
                </div>
            `,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#f59e0b',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Ya, Pindahkan!',
            cancelButtonText: 'Batal',
            background: 'white',
            backdrop: `rgba(0,0,0,0.4)`
        });

        if (result.isConfirmed) {
            setLoading(prev => ({ ...prev, [userId]: true }));

            const formData = new FormData();
            formData.append("id", userId);

            const res = await softDeleteAction(formData);

            if (res.success) {
                toast.success(res.message);
                setLocalData(prev => prev.filter(item => item.id !== userId));
            } else {
                toast.error(res.message);
            }

            setLoading(prev => ({ ...prev, [userId]: false }));
        }
    };

    const handleHardDelete = async (userId: string, userName: string, userEmail: string) => {
        const result = await Swal.fire({
            title: 'Hapus Permanen?',
            html: `
                <div class="text-left" style="font-family: inherit;">
                    <p class="mb-4">Anda akan menghapus secara permanen akun user:</p>
                    <div class="bg-red-50 p-4 rounded-lg mb-4 border border-red-200">
                        <p><strong>Nama:</strong> ${userName}</p>
                        <p><strong>Email:</strong> ${userEmail}</p>
                    </div>
                    <p class="mb-3 font-semibold">Data yang akan dihapus:</p>
                    <ul class="list-disc pl-5 mb-4 space-y-1 text-red-700">
                        <li>Data profil dan identitas</li>
                        <li>Foto profil</li>
                        <li>Semua file di folder storage</li>
                        <li>Riwayat dan data terkait</li>
                    </ul>
                    <p class="font-bold text-red-600 text-center text-lg mt-4">
                        ⚠️ Tindakan ini tidak dapat dibatalkan!
                    </p>
                </div>
            `,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Ya, Hapus Permanen!',
            cancelButtonText: 'Batal',
            background: 'white',
            backdrop: `rgba(0,0,0,0.4)`
        });

        if (result.isConfirmed) {
            setLoading(prev => ({ ...prev, [userId]: true }));

            const formData = new FormData();
            formData.append("id", userId);

            const res = await hardDeleteAction(formData);

            if (res.success) {
                toast.success(res.message);
                setLocalData(prev => prev.filter(item => item.id !== userId));
            } else {
                toast.error(res.message);
            }

            setLoading(prev => ({ ...prev, [userId]: false }));
        }
    };

    const formatDate = (date?: Date) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <section className="min-h-screen bg-gray-50 p-4 sm:p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="bg-white rounded-2xl shadow-lg border-2 border-red-100 p-6 mb-8 transform hover:scale-[1.02] transition-all duration-300">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="bg-red-500 w-10 h-10 rounded-full flex items-center justify-center shadow-md">
                                <BackButton className="text-white" steps={1} />
                            </div>
                            <div>
                                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2">
                                    <Trash2 className="text-red-500" />
                                    Trash Account User
                                </h1>
                                <p className="text-gray-600 mt-1">
                                    Kelola akun user yang telah dihapus sementara
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => router.push('/superadmin/account/user')}
                                className="flex items-center justify-center gap-2 bg-gray-500 text-white px-4 py-3 rounded-lg hover:bg-gray-600 transition-all duration-200 shadow-sm hover:shadow-md"
                            >
                                <XCircle className="h-4 w-4" />
                                <span className="text-sm font-medium">Kembali</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Info Card */}
                {localData.length > 0 && (
                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 rounded-r-lg">
                        <div className="flex items-center">
                            <AlertTriangle className="h-5 w-5 text-yellow-400 mr-3" />
                            <p className="text-sm text-yellow-700">
                                Terdapat <span className="font-bold">{localData.length}</span> akun user di trash.
                                Akun akan otomatis dihapus permanen setelah 30 hari.
                            </p>
                        </div>
                    </div>
                )}

                {/* Table */}
                <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-200">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-linear-to-r from-red-50 to-orange-50">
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
                                            <Mail size={14} />
                                            Email
                                        </div>
                                    </th>
                                    <th scope="col" className="px-4 py-4 text-xs text-center font-bold text-gray-700 uppercase tracking-wider border-b">
                                        <div className="flex items-center justify-center gap-1">
                                            <Calendar size={14} />
                                            Tanggal Dihapus
                                        </div>
                                    </th>
                                    <th scope="col" className="px-4 py-4 text-xs text-center font-bold text-gray-700 uppercase tracking-wider border-b">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {localData.length > 0 ? (
                                    localData.map((item, index) => (
                                        <tr key={item.id} className="hover:bg-red-50/50 transition-colors">
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-center text-gray-900 font-medium">
                                                {index + 1}
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    {item.image ? (
                                                        <img
                                                            src={item.image}
                                                            alt={item.name}
                                                            className="w-8 h-8 rounded-full object-cover border-2 border-gray-200"
                                                            onError={(e) => {
                                                                (e.target as HTMLImageElement).src = "/assets/image/defaultuser.png";
                                                            }}
                                                        />
                                                    ) : (
                                                        <UserCircle className="w-8 h-8 text-gray-400" />
                                                    )}
                                                    <span className="font-medium text-gray-900">{item.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-center text-gray-900">
                                                {item.email}
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-center text-gray-500">
                                                {formatDate(item.updatedAt)}
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-center">
                                                <div className="flex justify-center space-x-2">
                                                    <button
                                                        onClick={() => handleRestore(item.id)}
                                                        disabled={loading[item.id]}
                                                        className="text-green-600 hover:text-green-800 transition-colors p-2 hover:bg-green-100 rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
                                                        title="Restore akun"
                                                    >
                                                        <RotateCcw className={`h-4 w-4 ${loading[item.id] ? 'animate-spin' : ''}`} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleHardDelete(item.id, item.name, item.email)}
                                                        disabled={loading[item.id]}
                                                        className="text-red-600 hover:text-red-800 transition-colors p-2 hover:bg-red-100 rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
                                                        title="Hapus permanen"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center text-gray-500">
                                                <div className="bg-gray-100 p-4 rounded-full mb-3">
                                                    <Trash2 className="h-12 w-12 text-gray-400" />
                                                </div>
                                                <p className="text-lg font-medium text-gray-700">Trash Kosong</p>
                                                <p className="text-sm text-gray-400 mb-4">Tidak ada akun user yang dihapus</p>
                                                <button
                                                    onClick={() => router.push('/superadmin/account/user')}
                                                    className="inline-flex items-center gap-2 bg-[#fd7903] text-white px-4 py-2 rounded-lg hover:bg-[#e56d00] transition-colors"
                                                >
                                                    <Users className="h-4 w-4" />
                                                    <span>Lihat User Aktif</span>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Footer Info */}
                {localData.length > 0 && (
                    <div className="mt-4 text-sm text-gray-500 text-center">
                        Total {localData.length} akun user di trash
                    </div>
                )}
            </div>
        </section>
    );
}