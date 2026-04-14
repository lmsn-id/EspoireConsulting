"use client";

import { useRouter, usePathname } from "next/navigation";
import { useState } from "react";
import {
    Copy,
    Check,
    RefreshCw,
    Search,
    Calendar,
    Clock,
    Tag,
    Users,
    AlertCircle,
    ExternalLink,
    Plus,
    Trash2,
    Filter
} from "lucide-react";
import Link from "next/link";
import BackButton from "@/components/backbutton";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

interface VoucherStatus {
    id: string;
    name: string;
    used: boolean;
    usedAt: string | null;
}

interface Voucher {
    id: string;
    code: string;
    psikotesId: string[];
    category: string;
    timeline: string;
    status: VoucherStatus[];
    expiresAt: Date;
    createdAt: Date;
}

interface Psikotes {
    id: string;
    name: string;
    description: string;
    route: string;
}

interface VoucherListClientProps {
    vouchers: Voucher[];
    psikotesList: Psikotes[];
    HardDeleteAction: (formData: FormData) => Promise<{
        success: boolean;
        message: string;
    }>;
}

export default function MinatBakatVoucherClient({
    vouchers,
    psikotesList,
    HardDeleteAction
}: VoucherListClientProps) {
    const router = useRouter();
    const BaseUrl = usePathname();
    const [searchTerm, setSearchTerm] = useState("");
    const [copiedCode, setCopiedCode] = useState<string | null>(null);
    const [filter, setFilter] = useState<"all" | "active" | "expired">("all");
    const [selectedCategory, setSelectedCategory] = useState<string>("all");
    const [loading, setLoading] = useState<{ [key: string]: boolean }>({});

    const baseUrl = process.env.NEXT_PUBLIC_URL || "http://localhost:3000";
    const categories = ["all", ...new Set(vouchers.map(v => v.category))];

    const filteredVouchers = vouchers.filter(voucher => {
        const matchesSearch = voucher.code.toLowerCase().includes(searchTerm.toLowerCase());

        const now = new Date();
        const isExpired = new Date(voucher.expiresAt) < now;

        let matchesFilter = true;
        if (filter === "active") matchesFilter = !isExpired;
        if (filter === "expired") matchesFilter = isExpired;

        const matchesCategory = selectedCategory === "all" || voucher.category === selectedCategory;

        return matchesSearch && matchesFilter && matchesCategory;
    });

    const handleRefresh = () => {
        setLoading({ ...loading, refresh: true });
        router.refresh();
        toast.success("Data berhasil diperbarui");
        setTimeout(() => {
            setLoading({ ...loading, refresh: false });
        }, 500);
    };

    const handleDelete = async (code: string) => {
        const result = await Swal.fire({
            title: 'Hapus Voucher?',
            text: `Voucher ${code} akan dihapus permanen!`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Ya, Hapus!',
            cancelButtonText: 'Batal'
        });

        if (result.isConfirmed) {
            setLoading({ ...loading, [`delete-${code}`]: true });

            const formData = new FormData();
            formData.append("code", code);

            try {
                const response = await HardDeleteAction(formData);

                if (response.success) {
                    toast.success(response.message);
                    router.refresh();
                } else {
                    toast.error(response.message);
                }
            } catch (error) {
                toast.error("Gagal menghapus voucher");
            } finally {
                setLoading({ ...loading, [`delete-${code}`]: false });
            }
        }
    };

    const handleCopy = async (voucher: Voucher) => {
        setLoading({ ...loading, [`copy-${voucher.code}`]: true });

        const voucherPsikotesDetails = voucher.psikotesId
            .map(id => psikotesList.find(p => p.id === id))
            .filter((p): p is Psikotes => p !== undefined);

        const psikotesList_text = voucherPsikotesDetails
            .map(p => `├─ ${p.name}`)
            .join('\n');

        const statusList_text = voucher.status
            .map(s => {
                const psikotes = psikotesList.find(p => p.id === s.id);
                const name = psikotes?.name || s.name;
                const status = s.used ? '✓' : '○';
                const usedInfo = s.usedAt ? ` (${new Date(s.usedAt).toLocaleString('id-ID')})` : '';
                return `├─ ${status} ${name}${usedInfo}`;
            })
            .join('\n');

        const usedCount = voucher.status.filter(s => s.used).length;
        const totalCount = voucher.status.length;

        const links_text = voucherPsikotesDetails
            .map(p => `├─ ${p.name}: ${baseUrl}${p.route}?code=${voucher.code}`)
            .join('\n');

        const createdDate = new Date(voucher.createdAt).toLocaleString('id-ID', {
            timeZone: 'Asia/Jakarta',
            dateStyle: 'full',
            timeStyle: 'long'
        });

        const expiredDate = new Date(voucher.expiresAt).toLocaleString('id-ID', {
            timeZone: 'Asia/Jakarta',
            dateStyle: 'full',
            timeStyle: 'long'
        });

        const copyText = `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
                 ESPOIRE CONSULTING
              "Solusi Psikotes Terpercaya"
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🎫 KODE VOUCHER
└─ ${voucher.code}

📋 INFORMASI VOUCHER
├─ Kategori: ${voucher.category}
├─ Timeline: ${voucher.timeline}
├─ Berlaku: ${expiredDate}
└─ Status Penggunaan: ${usedCount}/${totalCount} Digunakan

📝 DAFTAR TES YANG TERSEDIA
${psikotesList_text}

📊 STATUS PENGGUNAAN
${statusList_text}

🔗 LINK AKSES PER TES
${links_text}

📅 INFORMASI PEMBUATAN
├─ Dibuat pada: ${createdDate}
└─ Kode Unik: ${voucher.code.split('-').pop()}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
        © ${new Date().getFullYear()} Espoire Consulting
     Website: ${baseUrl} | All Rights Reserved
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
        `.trim();

        try {
            await navigator.clipboard.writeText(copyText);
            setCopiedCode(voucher.code);
            toast.success("Informasi voucher berhasil di-copy!");

            setTimeout(() => {
                setCopiedCode(null);
                setLoading({ ...loading, [`copy-${voucher.code}`]: false });
            }, 2000);
        } catch (err) {
            toast.error("Gagal meng-copy teks");
            setLoading({ ...loading, [`copy-${voucher.code}`]: false });
        }
    };

    const getStatusBadge = (voucher: Voucher) => {
        const now = new Date();
        const isExpired = new Date(voucher.expiresAt) < now;
        const usedCount = voucher.status.filter(s => s.used).length;
        const totalCount = voucher.status.length;

        if (isExpired) {
            return {
                label: "Expired",
                className: "bg-red-100 text-red-800 border-red-200"
            };
        }

        if (usedCount === totalCount) {
            return {
                label: "Semua Digunakan",
                className: "bg-gray-100 text-gray-800 border-gray-200"
            };
        }

        if (usedCount > 0) {
            return {
                label: `${usedCount}/${totalCount} Digunakan`,
                className: "bg-yellow-100 text-yellow-800 border-yellow-200"
            };
        }

        return {
            label: "Aktif",
            className: "bg-green-100 text-green-800 border-green-200"
        };
    };

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const totalVouchers = vouchers.length;
    const activeVouchers = vouchers.filter(v =>
        new Date(v.expiresAt) >= new Date() &&
        v.status.some(s => !s.used)
    ).length;
    const usedVouchers = vouchers.filter(v =>
        v.status.every(s => s.used)
    ).length;
    const expiredVouchers = vouchers.filter(v =>
        new Date(v.expiresAt) < new Date()
    ).length;

    return (
        <section className="min-h-screen bg-gray-50 p-4 sm:p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header dengan animasi */}
                <div className="bg-white rounded-2xl shadow-lg border-2 border-orange-100 p-6 mb-8 transform hover:scale-[1.02] transition-all duration-300">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="bg-[#fd7903] w-10 h-10 rounded-full flex items-center justify-center shadow-md">
                                <BackButton className="text-white" steps={1} />
                            </div>
                            <div>
                                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2">
                                    Voucher Test Minat Bakat
                                </h1>
                                <p className="text-gray-600 mt-1">
                                    Kelola semua Voucher untuk memulai Test.
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3">
                            <button
                                onClick={() => router.push(`${BaseUrl}/create`)}
                                className="flex items-center justify-center gap-2 bg-[#fd7903] text-white px-6 py-3 rounded-lg hover:bg-[#e56d00] transition-all duration-200 shadow-sm hover:shadow-md font-medium"
                            >
                                <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
                                <span> Create</span>
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                        <div className="bg-blue-50 rounded-lg p-4 hover:shadow-md transition-shadow">
                            <p className="text-sm text-blue-600 font-medium">Total Voucher</p>
                            <p className="text-2xl font-bold text-blue-800">{totalVouchers}</p>
                        </div>
                        <div className="bg-green-50 rounded-lg p-4 hover:shadow-md transition-shadow">
                            <p className="text-sm text-green-600 font-medium">Aktif</p>
                            <p className="text-2xl font-bold text-green-800">{activeVouchers}</p>
                        </div>
                        <div className="bg-yellow-50 rounded-lg p-4 hover:shadow-md transition-shadow">
                            <p className="text-sm text-yellow-600 font-medium">Partial Used</p>
                            <p className="text-2xl font-bold text-yellow-800">
                                {vouchers.filter(v => {
                                    const used = v.status.filter(s => s.used).length;
                                    return used > 0 && used < v.status.length && new Date(v.expiresAt) >= new Date();
                                }).length}
                            </p>
                        </div>
                        <div className="bg-red-50 rounded-lg p-4 hover:shadow-md transition-shadow">
                            <p className="text-sm text-red-600 font-medium">Expired</p>
                            <p className="text-2xl font-bold text-red-800">{expiredVouchers}</p>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 mt-6">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Cari kode voucher..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-9 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fd7903]"
                            />
                        </div>

                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="px-4 py-3 border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#fd7903]"
                        >
                            {categories.map(cat => (
                                <option key={cat} value={cat}>
                                    {cat === "all" ? "Semua Kategori" : cat}
                                </option>
                            ))}
                        </select>

                        <div className="flex gap-2">
                            <button
                                onClick={() => setFilter("all")}
                                className={`px-4 py-3 rounded-lg border transition-colors ${filter === "all"
                                    ? "bg-[#fd7903] text-white border-[#fd7903]"
                                    : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                                    }`}
                            >
                                Semua
                            </button>
                            <button
                                onClick={() => setFilter("active")}
                                className={`px-4 py-3 rounded-lg border transition-colors ${filter === "active"
                                    ? "bg-green-600 text-white border-green-600"
                                    : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                                    }`}
                            >
                                Aktif
                            </button>
                            <button
                                onClick={() => setFilter("expired")}
                                className={`px-4 py-3 rounded-lg border transition-colors ${filter === "expired"
                                    ? "bg-red-600 text-white border-red-600"
                                    : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                                    }`}
                            >
                                Expired
                            </button>
                            <button
                                onClick={handleRefresh}
                                disabled={loading.refresh}
                                className="px-4 py-3 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
                            >
                                <RefreshCw className={`w-4 h-4 ${loading.refresh ? 'animate-spin' : ''}`} />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="space-y-3">
                    {filteredVouchers.length === 0 ? (
                        <div className="bg-white rounded-2xl shadow-lg border-2 border-orange-100 p-12 text-center">
                            <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                            <p className="text-gray-500 text-lg">Tidak ada voucher ditemukan</p>
                            <p className="text-sm text-gray-400 mt-2">
                                {searchTerm ? "Coba ubah kata kunci pencarian" : "Belum ada voucher yang dibuat"}
                            </p>
                            {!searchTerm && (
                                <button
                                    onClick={() => router.push(`${BaseUrl}/create`)}
                                    className="mt-6 inline-flex items-center gap-2 bg-[#fd7903] text-white px-6 py-3 rounded-lg hover:bg-[#e56d00] transition-colors"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>Buat Voucher Baru</span>
                                </button>
                            )}
                        </div>
                    ) : (
                        filteredVouchers.map((voucher) => {
                            const status = getStatusBadge(voucher);
                            const usedCount = voucher.status.filter(s => s.used).length;
                            const totalCount = voucher.status.length;

                            const voucherPsikotes = voucher.psikotesId
                                .map(id => psikotesList.find(p => p.id === id))
                                .filter((p): p is Psikotes => p !== undefined);

                            return (
                                <div
                                    key={voucher.code}
                                    className="bg-white rounded-2xl shadow-lg border-2 border-orange-100 hover:shadow-xl transition-all duration-300 overflow-hidden"
                                >
                                    <div className="p-6">
                                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                                            {/* Left Section - Voucher Info */}
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-4">
                                                    <Tag className="w-5 h-5 text-[#fd7903]" />
                                                    <span className="font-mono font-bold text-xl">
                                                        {voucher.code}
                                                    </span>
                                                    <span className={`px-3 py-1 text-xs rounded-full border ${status.className}`}>
                                                        {status.label}
                                                    </span>
                                                    <button
                                                        onClick={() => handleDelete(voucher.code)}
                                                        disabled={loading[`delete-${voucher.code}`]}
                                                        className="ml-auto p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Hapus voucher"
                                                    >
                                                        <Trash2 className={`w-4 h-4 ${loading[`delete-${voucher.code}`] ? 'animate-pulse' : ''}`} />
                                                    </button>
                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm mb-4">
                                                    <div className="flex items-center gap-2 text-gray-600">
                                                        <Calendar className="w-4 h-4" />
                                                        <span>Dibuat: {formatDate(voucher.createdAt)}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-gray-600">
                                                        <Clock className="w-4 h-4" />
                                                        <span>Exp: {formatDate(voucher.expiresAt)}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-gray-600">
                                                        <Users className="w-4 h-4" />
                                                        <span>Kategori: {voucher.category}</span>
                                                    </div>
                                                </div>

                                                {/* Psikotes List dengan Status */}
                                                <div className="bg-orange-50 rounded-xl p-4">
                                                    <p className="text-xs font-semibold text-[#fd7903] mb-3">
                                                        DAFTAR TES ({usedCount}/{totalCount} Digunakan)
                                                    </p>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                        {voucher.status.map((s) => {
                                                            const psikotes = psikotesList.find(p => p.id === s.id);
                                                            return (
                                                                <div key={s.id} className="flex items-center gap-2 text-sm bg-white rounded-lg p-2">
                                                                    <span className={`w-2 h-2 rounded-full ${s.used ? 'bg-yellow-500' : 'bg-green-500'
                                                                        }`} />
                                                                    <span className="text-gray-700 font-medium">{psikotes?.name || s.name}</span>
                                                                    {s.used && s.usedAt && (
                                                                        <span className="text-xs text-gray-400 ml-auto">
                                                                            {new Date(s.usedAt).toLocaleDateString('id-ID')}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-3 min-w-62.5">
                                                <button
                                                    onClick={() => handleCopy(voucher)}
                                                    disabled={loading[`copy-${voucher.code}`]}
                                                    className="px-4 py-3 bg-[#fd7903] text-white rounded-xl hover:bg-[#e76d02] transition-colors flex items-center justify-center gap-2 font-medium disabled:opacity-50"
                                                >
                                                    {loading[`copy-${voucher.code}`] ? (
                                                        <RefreshCw className="w-4 h-4 animate-spin" />
                                                    ) : copiedCode === voucher.code ? (
                                                        <>
                                                            <Check className="w-4 h-4" />
                                                            <span>Copied!</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Copy className="w-4 h-4" />
                                                            <span>Copy Info Voucher</span>
                                                        </>
                                                    )}
                                                </button>

                                                {/* Link untuk setiap psikotes */}
                                                <div className="space-y-2">
                                                    <p className="text-xs font-semibold text-gray-500 px-1">LINK AKSES PER TES:</p>
                                                    {voucherPsikotes.map((psikotes) => (
                                                        <Link
                                                            key={psikotes.id}
                                                            href={`${baseUrl}${psikotes.route}?code=${voucher.code}`}
                                                            target="_blank"
                                                            className="px-4 py-2.5 bg-gray-50 text-gray-700 rounded-xl hover:bg-gray-100 transition-colors flex items-center justify-between gap-2 text-sm w-full border border-gray-200"
                                                        >
                                                            <span className="font-medium">{psikotes.name}</span>
                                                            <ExternalLink className="w-4 h-4" />
                                                        </Link>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </section>
    );
}