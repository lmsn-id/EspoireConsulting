"use client";
import { useRouter } from "next/navigation";
import BackButton from "@/components/backbutton";
import {
    User, Mail, Phone, Calendar, Briefcase,
    MapPin, UserCircle, BadgeCheck, Clock,
    CalendarDays, ChevronLeft, Home, VenusAndMars,
    Cake, Award, CheckCircle, XCircle, AlertCircle,
    Users, AtSign, FileText, Image as ImageIcon
} from "lucide-react";
import { useState } from "react";

interface UserDetail {
    user: {
        id: string;
        name: string | null;
        username: string | null;
        email: string | null;
        image: string | null;
        isVerified: boolean;
        role: string | null;
        createdAt: Date | null;
        updatedAt: Date | null;
    };
    usersdata: {
        fullname: string | null;
        gender: string | null;
        phone: string | null;
        birthdate: string | null;
        address: string | null;
        work: string | null;
        storage: any;
        createdAt: Date | null;
        updatedAt: Date | null;
    };
}

interface Props {
    userId: string;
    detailData: UserDetail;
}

export default function UserShowClient({ userId, detailData }: Props) {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<"biodata" | "dokumen">("biodata");

    // Format tanggal
    const formatDate = (date: Date | null | undefined) => {
        if (!date) return "-";
        return new Date(date).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatTanggalLahir = (tgl: string | null) => {
        if (!tgl) return "-";
        try {
            return new Date(tgl).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
        } catch {
            return tgl;
        }
    };

    // Hitung umur dari tanggal lahir
    const hitungUmur = (tgl: string | null) => {
        if (!tgl) return "-";
        try {
            const today = new Date();
            const birthDate = new Date(tgl);
            let age = today.getFullYear() - birthDate.getFullYear();
            const m = today.getMonth() - birthDate.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }
            return `${age} tahun`;
        } catch {
            return "-";
        }
    };

    // Render dokumen storage
    const renderDokumen = () => {
        const storage = detailData.usersdata.storage;

        if (!storage || Object.keys(storage).length === 0) {
            return (
                <div className="text-center py-8 text-gray-500">
                    <FileText className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                    <p>Tidak ada dokumen</p>
                </div>
            );
        }

        return (
            <div className="space-y-4">
                {Object.entries(storage).map(([key, value]) => (
                    <div key={key} className="border rounded-lg p-4 hover:bg-orange-50 transition-colors">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <FileText className="h-5 w-5 text-[#fd7903]" />
                                <div>
                                    <p className="font-medium text-gray-900 capitalize">{key}</p>
                                    <p className="text-sm text-gray-600 break-all">{value as string}</p>
                                </div>
                            </div>
                            <a
                                href={value as string}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 text-[#fd7903] hover:bg-orange-100 rounded-full transition-colors"
                                title="Lihat Dokumen"
                            >
                                <FileText className="h-5 w-5" />
                            </a>
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <section className="min-h-screen bg-gray-50 p-4 sm:p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="bg-white rounded-2xl shadow-lg border-2 border-orange-100 p-6 mb-8">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="bg-[#fd7903] w-10 h-10 rounded-full flex items-center justify-center shadow-md">
                                <BackButton className="text-white" steps={2} />
                            </div>
                            <div>
                                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                                    Detail User
                                </h1>
                                <p className="text-gray-600 mt-1">
                                    Informasi lengkap user: {detailData.user.name}
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => router.push("/superadmin/account/user")}
                                className="flex items-center justify-center gap-2 bg-gray-500 text-white px-4 py-3 rounded-lg hover:bg-gray-600 transition-all duration-200"
                            >
                                <ChevronLeft className="h-4 w-4" />
                                <span>Kembali</span>
                            </button>
                            <button
                                onClick={() => router.push(`/superadmin/account/user/update/${userId}`)}
                                className="flex items-center justify-center gap-2 bg-[#fd7903] text-white px-4 py-3 rounded-lg hover:bg-[#e56d00] transition-all duration-200"
                            >
                                <User className="h-4 w-4" />
                                <span>Edit</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Status Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className="bg-white rounded-lg shadow p-6 border-l-4 border-[#fd7903]">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Status Akun</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {detailData.user.isVerified ? "Terverifikasi" : "Belum Verifikasi"}
                                </p>
                            </div>
                            <div className={`p-3 rounded-full ${detailData.user.isVerified ? 'bg-green-100' : 'bg-yellow-100'}`}>
                                {detailData.user.isVerified ? (
                                    <CheckCircle className="h-6 w-6 text-green-600" />
                                ) : (
                                    <AlertCircle className="h-6 w-6 text-yellow-600" />
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Role</p>
                                <p className="text-2xl font-bold text-gray-900 capitalize">
                                    {detailData.user.role || "User"}
                                </p>
                            </div>
                            <div className="p-3 rounded-full bg-blue-100">
                                <Users className="h-6 w-6 text-blue-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Username</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {detailData.user.username || "-"}
                                </p>
                            </div>
                            <div className="p-3 rounded-full bg-purple-100">
                                <AtSign className="h-6 w-6 text-purple-600" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
                    {/* Profile Header */}
                    <div className="bg-linear-to-r from-orange-500 to-yellow-500 p-8 text-white">
                        <div className="flex flex-col md:flex-row items-center gap-6">
                            <div className="relative">
                                {detailData.user.image ? (
                                    <img
                                        src={detailData.user.image}
                                        alt={detailData.user.name || "Foto Profil"}
                                        className="w-32 h-32 rounded-full border-4 border-white object-cover"
                                    />
                                ) : (
                                    <div className="w-32 h-32 rounded-full border-4 border-white bg-orange-300 flex items-center justify-center">
                                        <UserCircle className="w-20 h-20 text-white" />
                                    </div>
                                )}
                                {detailData.user.isVerified && (
                                    <div className="absolute -bottom-2 -right-2 bg-green-500 rounded-full p-1 border-2 border-white">
                                        <BadgeCheck className="h-5 w-5 text-white" />
                                    </div>
                                )}
                            </div>
                            <div className="text-center md:text-left">
                                <h2 className="text-3xl font-bold">{detailData.user.name}</h2>
                                <p className="text-orange-100 text-lg">User</p>
                                <div className="flex flex-wrap gap-4 mt-3 justify-center md:justify-start">
                                    <span className="flex items-center gap-1 text-sm bg-white/20 rounded-full px-3 py-1">
                                        <AtSign className="h-4 w-4" />
                                        {detailData.user.username}
                                    </span>
                                    <span className="flex items-center gap-1 text-sm bg-white/20 rounded-full px-3 py-1">
                                        <Mail className="h-4 w-4" />
                                        {detailData.user.email}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="border-b border-gray-200">
                        <nav className="flex -mb-px">
                            <button
                                onClick={() => setActiveTab("biodata")}
                                className={`py-4 px-6 text-sm font-medium border-b-2 transition-colors ${activeTab === "biodata"
                                    ? "border-[#fd7903] text-[#fd7903]"
                                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                                    }`}
                            >
                                <User className="h-5 w-5 inline mr-2" />
                                Biodata
                            </button>
                            <button
                                onClick={() => setActiveTab("dokumen")}
                                className={`py-4 px-6 text-sm font-medium border-b-2 transition-colors ${activeTab === "dokumen"
                                    ? "border-[#fd7903] text-[#fd7903]"
                                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                                    }`}
                            >
                                <FileText className="h-5 w-5 inline mr-2" />
                                Dokumen
                            </button>
                        </nav>
                    </div>

                    {/* Tab Content */}
                    <div className="p-6">
                        {/* Tab Biodata */}
                        {activeTab === "biodata" && (
                            <div className="space-y-6">
                                {/* Informasi Pribadi */}
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                        <User className="h-5 w-5 text-[#fd7903]" />
                                        Informasi Pribadi
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm text-gray-600">Nama Lengkap</p>
                                            <p className="font-medium text-gray-900">{detailData.usersdata.fullname || "-"}</p>
                                        </div>
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm text-gray-600">Jenis Kelamin</p>
                                            <p className="font-medium text-gray-900 capitalize">{detailData.usersdata.gender || "-"}</p>
                                        </div>
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm text-gray-600">Tanggal Lahir</p>
                                            <p className="font-medium text-gray-900">{formatTanggalLahir(detailData.usersdata.birthdate)}</p>
                                            {detailData.usersdata.birthdate && (
                                                <p className="text-xs text-gray-500 mt-1">Usia: {hitungUmur(detailData.usersdata.birthdate)}</p>
                                            )}
                                        </div>
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm text-gray-600">No. Telepon</p>
                                            <p className="font-medium text-gray-900">{detailData.usersdata.phone || "-"}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Informasi Pekerjaan & Alamat */}
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                        <Briefcase className="h-5 w-5 text-[#fd7903]" />
                                        Pekerjaan & Alamat
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm text-gray-600">Pekerjaan</p>
                                            <p className="font-medium text-gray-900">{detailData.usersdata.work || "-"}</p>
                                        </div>
                                        <div className="bg-gray-50 p-4 rounded-lg md:col-span-2">
                                            <p className="text-sm text-gray-600">Alamat</p>
                                            <p className="font-medium text-gray-900">{detailData.usersdata.address || "-"}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Informasi Tambahan */}
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                        <Award className="h-5 w-5 text-[#fd7903]" />
                                        Informasi Sistem
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm text-gray-600">User ID</p>
                                            <p className="font-medium text-gray-900 text-sm break-all">{detailData.user.id}</p>
                                        </div>
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm text-gray-600">Role</p>
                                            <p className="font-medium text-gray-900 capitalize">{detailData.user.role || "user"}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Timestamps */}
                                <div className="border-t border-gray-200 pt-4 mt-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-500">
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-4 w-4" />
                                            <span>Akun dibuat: {formatDate(detailData.user.createdAt)}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-4 w-4" />
                                            <span>Akun diupdate: {formatDate(detailData.user.updatedAt)}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <CalendarDays className="h-4 w-4" />
                                            <span>Data user dibuat: {formatDate(detailData.usersdata.createdAt)}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <CalendarDays className="h-4 w-4" />
                                            <span>Data user diupdate: {formatDate(detailData.usersdata.updatedAt)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Tab Dokumen */}
                        {activeTab === "dokumen" && (
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <FileText className="h-5 w-5 text-[#fd7903]" />
                                    Dokumen User
                                </h3>
                                {renderDokumen()}
                            </div>
                        )}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex justify-end gap-3">
                    <button
                        onClick={() => router.push(`/superadmin/account/user/update/${userId}`)}
                        className="px-6 py-2 bg-[#fd7903] text-white rounded-lg hover:bg-[#e56d00] transition-colors flex items-center gap-2"
                    >
                        <User className="h-4 w-4" />
                        Edit Data
                    </button>
                </div>
            </div>
        </section>
    );
}