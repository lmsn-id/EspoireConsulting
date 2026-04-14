// app/dashboard/results/index.tsx
"use client";

import { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import {
    FileText,
    CheckCircle,
    Clock,
    AlertCircle,
    TrendingUp,
    Brain,
    Target,
    Award,
    Search,
    Filter,
    Calendar,
    Download,
    Eye
} from "lucide-react";
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

// ✅ Updated interface dengan kategori
interface TestResult {
    id: string;
    type: string;
    name: string;
    category: string;      // 👈 Kategori tes
    categoryIcon: string;  // 👈 Icon kategori
    status: string;
    completedAt: Date | null;
    startedAt: Date;
    score?: number;
    totalQuestions?: number;
    percentage?: number;
}

interface ResultsClientProps {
    initialResults: TestResult[];
    userId: string;
}

// ✅ Mapping warna untuk setiap kategori
const CATEGORY_COLORS: Record<string, string> = {
    "Kesehatan Mental": "text-blue-500 bg-blue-50",
    "Kepribadian": "text-purple-500 bg-purple-50",
    "Inteligensi": "text-green-500 bg-green-50",
    "Minat & Bakat": "text-orange-500 bg-orange-50"
};

export default function ResultsClient({ initialResults, userId }: ResultsClientProps) {
    const [results, setResults] = useState<TestResult[]>(initialResults);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterStatus, setFilterStatus] = useState<string>("all");
    const [filterType, setFilterType] = useState<string>("all");
    const [filterCategory, setFilterCategory] = useState<string>("all"); // 👈 Filter berdasarkan kategori

    // Get unique test types for filter
    const testTypes = useMemo(() => {
        const types = new Set(results.map(r => r.type));
        return Array.from(types);
    }, [results]);

    // ✅ Get unique categories for filter
    const categories = useMemo(() => {
        const cats = new Set(results.map(r => r.category));
        return Array.from(cats);
    }, [results]);

    // Filter results based on search and filters
    const filteredResults = useMemo(() => {
        let filtered = results;

        // Filter by search term
        if (searchTerm) {
            filtered = filtered.filter(result =>
                result.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                result.category.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Filter by status
        if (filterStatus !== "all") {
            filtered = filtered.filter(result => result.status === filterStatus);
        }

        // Filter by type
        if (filterType !== "all") {
            filtered = filtered.filter(result => result.type === filterType);
        }

        // ✅ Filter by category
        if (filterCategory !== "all") {
            filtered = filtered.filter(result => result.category === filterCategory);
        }

        return filtered;
    }, [results, searchTerm, filterStatus, filterType, filterCategory]);

    // Statistics
    const stats = useMemo(() => {
        const completed = results.filter(r => r.status === "completed").length;
        const inProgress = results.filter(r => r.status === "in_progress").length;
        const total = results.length;
        const completionRate = total > 0 ? (completed / total) * 100 : 0;

        // ✅ Statistics per category
        const categoryStats = results.reduce((acc, result) => {
            if (!acc[result.category]) {
                acc[result.category] = { completed: 0, total: 0 };
            }
            acc[result.category].total++;
            if (result.status === "completed") {
                acc[result.category].completed++;
            }
            return acc;
        }, {} as Record<string, { completed: number; total: number }>);

        return { completed, inProgress, total, completionRate, categoryStats };
    }, [results]);

    // Download all results as Excel (dengan kategori)
    const downloadAllResults = useCallback(() => {
        const excelData = [
            ['LAPORAN HASIL TES PSIKOTES'],
            ['User ID', userId],
            ['Tanggal Export', new Date().toLocaleString('id-ID')],
            [],
            ['RINGKASAN'],
            ['Total Tes', stats.total],
            ['Tes Selesai', stats.completed],
            ['Tes Dalam Proses', stats.inProgress],
            ['Tingkat Penyelesaian', `${stats.completionRate.toFixed(2)}%`],
            [],
            ['RINCIAN PER KATEGORI'],
            ...Object.entries(stats.categoryStats).map(([category, data]) => [
                category, `${data.completed} / ${data.total}`, `${((data.completed / data.total) * 100).toFixed(2)}%`
            ]),
            [],
            ['DETAIL HASIL TES'],
            ['No', 'Kategori', 'Nama Tes', 'Status', 'Skor', 'Total Soal', 'Persentase', 'Tanggal Mulai', 'Tanggal Selesai']
        ];

        filteredResults.forEach((result, index) => {
            excelData.push([
                index + 1,
                result.category,
                result.name,
                result.status === 'completed' ? 'Selesai' : 'Dalam Proses',
                result.score || '-',
                result.totalQuestions || '-',
                result.percentage ? `${result.percentage.toFixed(2)}%` : '-',
                new Date(result.startedAt).toLocaleDateString('id-ID'),
                result.completedAt ? new Date(result.completedAt).toLocaleDateString('id-ID') : '-'
            ]);
        });

        const ws = XLSX.utils.aoa_to_sheet(excelData);
        ws['!cols'] = [{ wch: 5 }, { wch: 15 }, { wch: 25 }, { wch: 15 }, { wch: 10 }, { wch: 10 }, { wch: 12 }, { wch: 15 }, { wch: 15 }];

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Hasil Tes');

        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        const fileName = `Hasil_Tes_${userId}_${new Date().toISOString().split('T')[0]}.xlsx`;
        saveAs(blob, fileName);
    }, [filteredResults, stats, userId]);

    // Get icon based on test category (lebih informatif)
    const getTestIcon = (category: string) => {
        switch (category) {
            case "Kesehatan Mental":
                return <Target className="text-blue-500" size={24} />;
            case "Kepribadian":
                return <Brain className="text-purple-500" size={24} />;
            case "Inteligensi":
                return <TrendingUp className="text-green-500" size={24} />;
            case "Minat & Bakat":
                return <Award className="text-orange-500" size={24} />;
            default:
                return <FileText className="text-gray-500" size={24} />;
        }
    };

    // Get category badge
    const getCategoryBadge = (category: string) => {
        const colorClass = CATEGORY_COLORS[category] || "text-gray-500 bg-gray-50";
        return colorClass;
    };

    // Get status badge
    const getStatusBadge = (status: string) => {
        if (status === "completed") {
            return {
                icon: <CheckCircle size={14} />,
                text: "Selesai",
                className: "bg-green-100 text-green-700"
            };
        }
        return {
            icon: <Clock size={14} />,
            text: "Dalam Proses",
            className: "bg-yellow-100 text-yellow-700"
        };
    };

    // Get score color based on percentage
    const getScoreColor = (percentage?: number) => {
        if (!percentage) return "text-gray-400";
        if (percentage >= 80) return "text-green-600";
        if (percentage >= 60) return "text-blue-600";
        if (percentage >= 40) return "text-yellow-600";
        return "text-red-600";
    };

    if (results.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-100 text-center">
                <div className="bg-gray-100 rounded-full p-6 mb-4">
                    <FileText size={48} className="text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Belum Ada Hasil Tes</h3>
                <p className="text-sm text-gray-500 max-w-md">
                    Anda belum mengerjakan tes psikotes apapun. Silakan mulai tes untuk melihat hasil di sini.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-20">
            {/* Header */}
            <div className="bg-linear-to-r from-[#042C49] to-[#0A4B6D] rounded-2xl p-6 text-white">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold">Hasil Tes Psikotes</h1>
                        <p className="text-cyan-100 text-sm mt-1">
                            Berikut adalah riwayat hasil tes yang telah Anda kerjakan
                        </p>
                    </div>
                    {filteredResults.length > 0 && (
                        <button
                            onClick={downloadAllResults}
                            className="flex items-center space-x-2 bg-white/20 px-4 py-2 rounded-lg hover:bg-white/30 transition"
                        >
                            <Download size={18} />
                            <span>Export Excel</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                    <p className="text-xs text-gray-500 mb-1">Total Tes</p>
                    <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                    <p className="text-xs text-gray-500 mb-1">Selesai</p>
                    <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                    <p className="text-xs text-gray-500 mb-1">Dalam Proses</p>
                    <p className="text-2xl font-bold text-yellow-600">{stats.inProgress}</p>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                    <p className="text-xs text-gray-500 mb-1">Tingkat Penyelesaian</p>
                    <p className="text-2xl font-bold text-blue-600">{stats.completionRate.toFixed(0)}%</p>
                </div>
            </div>

            {/* ✅ Category Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {Object.entries(stats.categoryStats).map(([category, data]) => (
                    <div key={category} className="bg-white rounded-xl p-3 shadow-sm border border-gray-100">
                        <div className="flex items-center space-x-2 mb-1">
                            <span className="text-lg">{category === "Kesehatan Mental" ? "🫀" :
                                category === "Kepribadian" ? "🧠" :
                                    category === "Inteligensi" ? "⚡" : "🎯"}</span>
                            <p className="text-xs text-gray-500">{category}</p>
                        </div>
                        <p className="text-lg font-semibold text-gray-800">
                            {data.completed}/{data.total}
                        </p>
                        <p className="text-xs text-gray-400">
                            {((data.completed / data.total) * 100).toFixed(0)}% selesai
                        </p>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <div className="flex flex-col md:flex-row gap-4">
                    {/* Search */}
                    <div className="flex-1 relative">
                        <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Cari tes atau kategori..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#042C49] focus:border-transparent"
                        />
                    </div>

                    {/* Status Filter */}
                    <div className="flex items-center space-x-2">
                        <Filter size={18} className="text-gray-400" />
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#042C49] focus:border-transparent"
                        >
                            <option value="all">Semua Status</option>
                            <option value="completed">Selesai</option>
                            <option value="in_progress">Dalam Proses</option>
                        </select>
                    </div>

                    {/* ✅ Category Filter (Baru) */}
                    <div className="flex items-center space-x-2">
                        <Calendar size={18} className="text-gray-400" />
                        <select
                            value={filterCategory}
                            onChange={(e) => setFilterCategory(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#042C49] focus:border-transparent"
                        >
                            <option value="all">Semua Kategori</option>
                            {categories.map(category => (
                                <option key={category} value={category}>{category}</option>
                            ))}
                        </select>
                    </div>

                    {/* Type Filter */}
                    <div className="flex items-center space-x-2">
                        <FileText size={18} className="text-gray-400" />
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#042C49] focus:border-transparent"
                        >
                            <option value="all">Semua Jenis Tes</option>
                            {testTypes.map(type => (
                                <option key={type} value={type}>
                                    {type === "woodworth" && "Woodworth Questionnaire"}
                                    {type === "papikostick" && "PAPI Kostick"}
                                    {type === "intelligenz" && "Intelligenz Struktur Test"}
                                    {type === "minatbakat" && "Minat & Bakat"}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Results List */}
            <div className="space-y-4">
                {filteredResults.map((result) => {
                    const statusBadge = getStatusBadge(result.status);
                    const scoreColor = getScoreColor(result.percentage);
                    const isCompleted = result.status === "completed";
                    const categoryColor = getCategoryBadge(result.category);

                    return (
                        <div
                            key={`${result.type}-${result.id}`}
                            className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
                        >
                            <div className="p-4">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start space-x-3">
                                        <div className={`p-2 rounded-lg ${categoryColor}`}>
                                            {getTestIcon(result.category)}
                                        </div>
                                        <div>
                                            {/* ✅ Menampilkan kategori */}
                                            <div className="flex items-center space-x-2 mb-1">
                                                <span className="text-xs text-gray-500">{result.categoryIcon}</span>
                                                <span className="text-xs text-gray-500">{result.category}</span>
                                            </div>
                                            <h3 className="font-semibold text-gray-800">{result.name}</h3>
                                            <div className="flex items-center space-x-2 mt-1">
                                                <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs font-medium ${statusBadge.className}`}>
                                                    {statusBadge.icon}
                                                    <span>{statusBadge.text}</span>
                                                </span>
                                                {result.completedAt && (
                                                    <span className="text-xs text-gray-400">
                                                        {new Date(result.completedAt).toLocaleDateString('id-ID')}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {isCompleted && (
                                        <Link href={`/dashboard/results/${result.type}/${result.id}`}>
                                            <button className="flex items-center space-x-1 text-sm text-[#042C49] hover:text-[#0A4B6D] font-medium">
                                                <Eye size={16} />
                                                <span>Detail</span>
                                            </button>
                                        </Link>
                                    )}
                                </div>

                                {/* Score Section */}
                                {isCompleted && result.score !== undefined && (
                                    <div className="mt-4 pt-4 border-t border-gray-100">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-sm text-gray-600">Skor</span>
                                            <span className={`text-lg font-bold ${scoreColor}`}>
                                                {result.score} / {result.totalQuestions}
                                            </span>
                                        </div>
                                        {result.percentage !== undefined && (
                                            <>
                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                    <div
                                                        className={`h-2 rounded-full transition-all duration-300 ${result.percentage >= 80 ? "bg-green-500" :
                                                            result.percentage >= 60 ? "bg-blue-500" :
                                                                result.percentage >= 40 ? "bg-yellow-500" :
                                                                    "bg-red-500"
                                                            }`}
                                                        style={{ width: `${result.percentage}%` }}
                                                    />
                                                </div>
                                                <p className="text-xs text-gray-500 mt-2">
                                                    Persentase: {result.percentage.toFixed(2)}%
                                                </p>
                                            </>
                                        )}
                                    </div>
                                )}

                                {/* Progress Section for incomplete tests */}
                                {!isCompleted && (
                                    <div className="mt-4 pt-4 border-t border-gray-100">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600">Progress</span>
                                            <span className="text-sm text-yellow-600">Belum selesai</span>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-2">
                                            Dimulai: {new Date(result.startedAt).toLocaleDateString('id-ID')}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}

                {/* No results message */}
                {filteredResults.length === 0 && (
                    <div className="text-center py-12 bg-white rounded-xl">
                        <AlertCircle size={48} className="text-gray-400 mx-auto mb-3" />
                        <p className="text-gray-500">Tidak ada hasil tes yang sesuai dengan filter</p>
                    </div>
                )}
            </div>
        </div>
    );
}