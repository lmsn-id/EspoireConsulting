"use client";
import { useRouter } from "next/navigation";
import BackButton from "@/components/backbutton";
import {
    User, Mail, Phone, Calendar, BookOpen, GraduationCap,
    Briefcase, Camera, FileText, UserCircle, BadgeCheck,
    Clock, MapPin, Award, CalendarDays, ChevronLeft,
    Download, Eye, Star, CheckCircle, XCircle,
    AlertCircle, Users, Hash, AtSign, Key
} from "lucide-react";
import { useState } from "react";
import Image from "next/image";

interface PsikologDetail {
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
    psikolog: {
        fullname: string | null;
        gender: string | null;
        email: string | null;
        telepone: string | null;
        tanggal_lahir: string | null;
        pendidikan: string | null;
        jurusan: string | null;
        keahlian_lain: any;
        bidang: string | null;
        profesi: string | null;
        jadwal: any;
        storage: any;
        status: boolean;
        createdAt: Date | null;
        updatedAt: Date | null;
    };
}

interface Props {
    userId: string;
    detailData: PsikologDetail;
}

export default function AccountPsikologShowClient({ userId, detailData }: Props) {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<"biodata" | "dokumen" | "jadwal">("biodata");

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

    // Render jadwal
    const renderJadwal = () => {
        const jadwal = detailData.psikolog.jadwal;

        if (!jadwal || (Array.isArray(jadwal) && jadwal.length === 0)) {
            return (
                <div className="text-center py-8 text-gray-500">
                    <CalendarDays className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                    <p>Belum ada jadwal yang diatur</p>
                </div>
            );
        }

        // Jika jadwal adalah array
        if (Array.isArray(jadwal)) {
            return (
                <div className="space-y-4">
                    {jadwal.map((item, index) => (
                        <div key={index} className="border rounded-lg p-4 hover:bg-orange-50 transition-colors">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Clock className="h-5 w-5 text-[#fd7903]" />
                                    <div>
                                        <p className="font-medium text-gray-900">{item.hari || item.day || `Hari ${index + 1}`}</p>
                                        <p className="text-sm text-gray-600">
                                            {item.jam_mulai || item.start} - {item.jam_selesai || item.end}
                                        </p>
                                    </div>
                                </div>
                                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                                    {item.status || "Tersedia"}
                                </span>
                            </div>
                            {item.catatan && (
                                <p className="mt-2 text-sm text-gray-600 ml-8">{item.catatan}</p>
                            )}
                        </div>
                    ))}
                </div>
            );
        }

        // Jika jadwal adalah object
        return (
            <pre className="bg-gray-50 p-4 rounded-lg overflow-auto text-sm">
                {JSON.stringify(jadwal, null, 2)}
            </pre>
        );
    };

    // Render dokumen storage
    const renderDokumen = () => {
        const storage = detailData.psikolog.storage;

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
                                <Eye className="h-5 w-5" />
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
                <div className="bg-white rounded-2xl shadow-lg border-2 border-orange-100 p-6 mb-8">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="bg-[#fd7903] w-10 h-10 rounded-full flex items-center justify-center shadow-md">
                                <BackButton className="text-white" steps={2} />
                            </div>
                            <div>
                                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                                    Detail Psikolog
                                </h1>
                                <p className="text-gray-600 mt-1">
                                    Informasi lengkap psikolog: {detailData.user.name}
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => router.push("/superadmin/account/psikolog")}
                                className="flex items-center justify-center gap-2 bg-gray-500 text-white px-4 py-3 rounded-lg hover:bg-gray-600 transition-all duration-200"
                            >
                                <ChevronLeft className="h-4 w-4" />
                                <span>Kembali</span>
                            </button>
                            <button
                                onClick={() => router.push(`/superadmin/account/psikolog/update/${userId}`)}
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
                                <p className="text-sm text-gray-600">Status Operasional</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {detailData.user.isVerified ? "Aktif" : "Non-Aktif"}
                                </p>
                            </div>
                            <div className={`p-3 rounded-full ${detailData.user.isVerified ? 'bg-green-100' : 'bg-gray-100'}`}>
                                {detailData.user.isVerified ? (
                                    <CheckCircle className="h-6 w-6 text-green-600" />
                                ) : (
                                    <XCircle className="h-6 w-6 text-gray-600" />
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Role</p>
                                <p className="text-2xl font-bold text-gray-900 capitalize">
                                    {detailData.user.role || "Psikolog"}
                                </p>
                            </div>
                            <div className="p-3 rounded-full bg-purple-100">
                                <Users className="h-6 w-6 text-purple-600" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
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
                                <p className="text-orange-100 text-lg">{detailData.psikolog.profesi || "Psikolog"}</p>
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
                            <button
                                onClick={() => setActiveTab("jadwal")}
                                className={`py-4 px-6 text-sm font-medium border-b-2 transition-colors ${activeTab === "jadwal"
                                    ? "border-[#fd7903] text-[#fd7903]"
                                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                                    }`}
                            >
                                <Calendar className="h-5 w-5 inline mr-2" />
                                Jadwal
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
                                            <p className="font-medium text-gray-900">{detailData.psikolog.fullname || "-"}</p>
                                        </div>
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm text-gray-600">Jenis Kelamin</p>
                                            <p className="font-medium text-gray-900 capitalize">{detailData.psikolog.gender || "-"}</p>
                                        </div>
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm text-gray-600">Tanggal Lahir</p>
                                            <p className="font-medium text-gray-900">{formatTanggalLahir(detailData.psikolog.tanggal_lahir)}</p>
                                            {detailData.psikolog.tanggal_lahir && (
                                                <p className="text-xs text-gray-500 mt-1">Usia: {hitungUmur(detailData.psikolog.tanggal_lahir)}</p>
                                            )}
                                        </div>
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm text-gray-600">No. Telepon</p>
                                            <p className="font-medium text-gray-900">{detailData.psikolog.telepone || "-"}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Informasi Pendidikan */}
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                        <GraduationCap className="h-5 w-5 text-[#fd7903]" />
                                        Pendidikan & Keahlian
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm text-gray-600">Pendidikan Terakhir</p>
                                            <p className="font-medium text-gray-900">{detailData.psikolog.pendidikan || "-"}</p>
                                        </div>
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm text-gray-600">Jurusan</p>
                                            <p className="font-medium text-gray-900">{detailData.psikolog.jurusan || "-"}</p>
                                        </div>
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm text-gray-600">Bidang Keahlian</p>
                                            <p className="font-medium text-gray-900">{detailData.psikolog.bidang || "-"}</p>
                                        </div>
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm text-gray-600">Profesi</p>
                                            <p className="font-medium text-gray-900">{detailData.psikolog.profesi || "-"}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Keahlian Lain */}
                                {detailData.psikolog.keahlian_lain && (
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                            <Award className="h-5 w-5 text-[#fd7903]" />
                                            Keahlian Lain
                                        </h3>
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            {Array.isArray(detailData.psikolog.keahlian_lain) ? (
                                                <div className="flex flex-wrap gap-2">
                                                    {detailData.psikolog.keahlian_lain.map((item: string, index: number) => (
                                                        <span key={index} className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm">
                                                            {item}
                                                        </span>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-gray-900">{JSON.stringify(detailData.psikolog.keahlian_lain)}</p>
                                            )}
                                        </div>
                                    </div>
                                )}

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
                                            <span>Data psikolog dibuat: {formatDate(detailData.psikolog.createdAt)}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <CalendarDays className="h-4 w-4" />
                                            <span>Data psikolog diupdate: {formatDate(detailData.psikolog.updatedAt)}</span>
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
                                    Dokumen Psikolog
                                </h3>
                                {renderDokumen()}
                            </div>
                        )}

                        {/* Tab Jadwal */}
                        {activeTab === "jadwal" && (
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <Calendar className="h-5 w-5 text-[#fd7903]" />
                                    Jadwal Praktik
                                </h3>
                                {renderJadwal()}
                            </div>
                        )}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex justify-end gap-3">
                    <button
                        onClick={() => router.push(`/superadmin/account/psikolog/update/${userId}`)}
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