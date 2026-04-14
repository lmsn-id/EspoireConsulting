"use client";

import { useState, useEffect } from "react";
import {
    Ticket,
    Users,
    UserPlus,
    ClipboardList,
    CheckCircle,
    Clock,
    AlertCircle,
    TrendingUp,
    Calendar,
    Activity,
    Award,
    BarChart3,
    RefreshCw
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

interface DashboardStats {
    totalVouchers: number;
    todayVouchers: number;
    activeVouchers: number;
    expiredVouchers: number;
    totalTestCompleted: number;
    todayTestCompleted: number;
    woodworthCompleted: number;
    papikostickCompleted: number;
    intelligenzCompleted: number;
    totalUsers: number;
    todayUsers: number;
    verifiedUsers: number;
    totalPsikolog: number;
    todayPsikolog: number;
    activePsikolog: number;
    testWithVoucher: number;
    testWithoutVoucher: number;
}

interface SuperAdminClientProps {
    stats: DashboardStats;
}

export default function SuperAdminClient({ stats }: SuperAdminClientProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const handleRefresh = () => {
        setLoading(true);
        router.refresh();
        toast.success("Data berhasil diperbarui");
        setTimeout(() => setLoading(false), 500);
    };

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="bg-white rounded-2xl shadow-lg border-2 border-orange-100 p-6 mb-8">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                                Dashboard Superadmin
                            </h1>
                            <p className="text-gray-600 mt-1">
                                {formatDate(currentTime)}
                            </p>
                        </div>
                        <button
                            onClick={handleRefresh}
                            disabled={loading}
                            className="flex items-center gap-2 px-4 py-2 bg-[#fd7903] text-white rounded-lg hover:bg-[#e56d00] transition-colors disabled:opacity-50"
                        >
                            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                            <span>Refresh Data</span>
                        </button>
                    </div>
                </div>

                {/* Voucher Statistics */}
                <div className="mb-8">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <Ticket className="w-5 h-5 text-[#fd7903]" />
                        Statistik Voucher
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500 hover:shadow-xl transition-shadow">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">Total Voucher</p>
                                    <p className="text-3xl font-bold text-gray-900">{stats.totalVouchers}</p>
                                    <p className="text-xs text-green-600 mt-2">+{stats.todayVouchers} hari ini</p>
                                </div>
                                <div className="bg-blue-100 p-3 rounded-lg">
                                    <Ticket className="w-6 h-6 text-blue-600" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500 hover:shadow-xl transition-shadow">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">Voucher Aktif</p>
                                    <p className="text-3xl font-bold text-green-600">{stats.activeVouchers}</p>
                                    <p className="text-xs text-gray-500 mt-2">Belum expired</p>
                                </div>
                                <div className="bg-green-100 p-3 rounded-lg">
                                    <CheckCircle className="w-6 h-6 text-green-600" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-red-500 hover:shadow-xl transition-shadow">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">Voucher Expired</p>
                                    <p className="text-3xl font-bold text-red-600">{stats.expiredVouchers}</p>
                                    <p className="text-xs text-gray-500 mt-2">Perlu diperbarui</p>
                                </div>
                                <div className="bg-red-100 p-3 rounded-lg">
                                    <AlertCircle className="w-6 h-6 text-red-600" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500 hover:shadow-xl transition-shadow">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">Tingkat Penggunaan</p>
                                    <p className="text-3xl font-bold text-purple-600">
                                        {stats.totalVouchers > 0
                                            ? Math.round(((stats.totalVouchers - stats.expiredVouchers) / stats.totalVouchers) * 100)
                                            : 0}%
                                    </p>
                                    <p className="text-xs text-gray-500 mt-2">Voucher aktif</p>
                                </div>
                                <div className="bg-purple-100 p-3 rounded-lg">
                                    <TrendingUp className="w-6 h-6 text-purple-600" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Test Results Statistics */}
                <div className="mb-8">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <ClipboardList className="w-5 h-5 text-[#fd7903]" />
                        Statistik Hasil Tes
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">Total Tes Selesai</p>
                                    <p className="text-3xl font-bold text-gray-900">{stats.totalTestCompleted}</p>
                                    <p className="text-xs text-green-600 mt-2">+{stats.todayTestCompleted} hari ini</p>
                                </div>
                                <div className="bg-indigo-100 p-3 rounded-lg">
                                    <Activity className="w-6 h-6 text-indigo-600" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">Woodworth</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.woodworthCompleted}</p>
                                    <p className="text-xs text-gray-500 mt-2">Kesehatan Mental</p>
                                </div>
                                <div className="bg-green-100 p-3 rounded-lg">
                                    <ClipboardList className="w-6 h-6 text-green-600" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">Papi Kostick</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.papikostickCompleted}</p>
                                    <p className="text-xs text-gray-500 mt-2">Tes Kepribadian</p>
                                </div>
                                <div className="bg-blue-100 p-3 rounded-lg">
                                    <ClipboardList className="w-6 h-6 text-blue-600" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">Intelligenz</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.intelligenzCompleted}</p>
                                    <p className="text-xs text-gray-500 mt-2">Tes Kecerdasan</p>
                                </div>
                                <div className="bg-purple-100 p-3 rounded-lg">
                                    <ClipboardList className="w-6 h-6 text-purple-600" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Voucher Usage */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                        <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">Tes dengan Voucher</p>
                                    <p className="text-3xl font-bold text-green-600">{stats.testWithVoucher}</p>
                                    <p className="text-xs text-gray-500 mt-2">
                                        {stats.totalTestCompleted > 0
                                            ? Math.round((stats.testWithVoucher / stats.totalTestCompleted) * 100)
                                            : 0}% dari total
                                    </p>
                                </div>
                                <div className="bg-green-100 p-3 rounded-lg">
                                    <Award className="w-6 h-6 text-green-600" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">Tes tanpa Voucher</p>
                                    <p className="text-3xl font-bold text-orange-600">{stats.testWithoutVoucher}</p>
                                    <p className="text-xs text-gray-500 mt-2">
                                        {stats.totalTestCompleted > 0
                                            ? Math.round((stats.testWithoutVoucher / stats.totalTestCompleted) * 100)
                                            : 0}% dari total
                                    </p>
                                </div>
                                <div className="bg-orange-100 p-3 rounded-lg">
                                    <BarChart3 className="w-6 h-6 text-orange-600" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Users and Psikolog Statistics */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Users Statistics */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <Users className="w-5 h-5 text-[#fd7903]" />
                            Statistik User
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-sm text-gray-600 mb-1">Total User</p>
                                        <p className="text-3xl font-bold text-gray-900">{stats.totalUsers}</p>
                                        <p className="text-xs text-green-600 mt-2">+{stats.todayUsers} hari ini</p>
                                    </div>
                                    <div className="bg-blue-100 p-3 rounded-lg">
                                        <Users className="w-6 h-6 text-blue-600" />
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-sm text-gray-600 mb-1">User Terverifikasi</p>
                                        <p className="text-3xl font-bold text-green-600">{stats.verifiedUsers}</p>
                                        <p className="text-xs text-gray-500 mt-2">
                                            {stats.totalUsers > 0
                                                ? Math.round((stats.verifiedUsers / stats.totalUsers) * 100)
                                                : 0}% terverifikasi
                                        </p>
                                    </div>
                                    <div className="bg-green-100 p-3 rounded-lg">
                                        <CheckCircle className="w-6 h-6 text-green-600" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Psikolog Statistics */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <UserPlus className="w-5 h-5 text-[#fd7903]" />
                            Statistik Psikolog
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-sm text-gray-600 mb-1">Total Psikolog</p>
                                        <p className="text-3xl font-bold text-gray-900">{stats.totalPsikolog}</p>
                                        <p className="text-xs text-green-600 mt-2">+{stats.todayPsikolog} hari ini</p>
                                    </div>
                                    <div className="bg-purple-100 p-3 rounded-lg">
                                        <UserPlus className="w-6 h-6 text-purple-600" />
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-sm text-gray-600 mb-1">Psikolog Aktif</p>
                                        <p className="text-3xl font-bold text-green-600">{stats.activePsikolog}</p>
                                        <p className="text-xs text-gray-500 mt-2">
                                            {stats.totalPsikolog > 0
                                                ? Math.round((stats.activePsikolog / stats.totalPsikolog) * 100)
                                                : 0}% aktif
                                        </p>
                                    </div>
                                    <div className="bg-green-100 p-3 rounded-lg">
                                        <CheckCircle className="w-6 h-6 text-green-600" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
                    <div className="bg-linear-to-r from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
                        <div className="flex items-center gap-3">
                            <Calendar className="w-8 h-8 opacity-80" />
                            <div>
                                <p className="text-sm opacity-90">Aktivitas Hari Ini</p>
                                <p className="text-2xl font-bold">
                                    {stats.todayVouchers + stats.todayTestCompleted + stats.todayUsers + stats.todayPsikolog}
                                </p>
                                <p className="text-xs opacity-75">Total aktivitas</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-linear-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
                        <div className="flex items-center gap-3">
                            <Activity className="w-8 h-8 opacity-80" />
                            <div>
                                <p className="text-sm opacity-90">Tes Selesai</p>
                                <p className="text-2xl font-bold">{stats.totalTestCompleted}</p>
                                <p className="text-xs opacity-75">Semua waktu</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-linear-to-r from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
                        <div className="flex items-center gap-3">
                            <Users className="w-8 h-8 opacity-80" />
                            <div>
                                <p className="text-sm opacity-90">Total Pengguna</p>
                                <p className="text-2xl font-bold">{stats.totalUsers + stats.totalPsikolog}</p>
                                <p className="text-xs opacity-75">User + Psikolog</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}