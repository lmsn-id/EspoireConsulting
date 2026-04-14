"use client";

import { useState, useEffect } from "react";
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

interface AnswerItem {
    id: number;
    answer: 'yes' | 'no';
}

interface UserData {
    id: string;
    name: string | null;
    username: string | null;
    email: string | null;
}

interface UserDetailData {
    fullname: string | null;
    gender: string | null;
    phone: string | null;
    birthdate: string | null;
    address: string | null;
    work: string | null;
    is_married: string | null; // Tambahan
}

interface ResultData {
    id: string;
    userId: string | null;
    sessionId: string;
    psikotesId: string;
    answers: AnswerItem[];
    startedAt: Date;
    completedAt: Date | null;
    timeSpent: number | null;
    status: string;
    deviceInfo: any;
    voucherClaimed: boolean | null;
    voucherCode: string | null;
    createdAt: Date;
    updatedAt: Date;
    user?: UserData | null;
    userDetail?: UserDetailData | null;
}

interface MinatBakatResultsDetailsClientProps {
    resultData: ResultData | null;
}

export default function MinatBakatResultsDetailsClient({
    resultData
}: MinatBakatResultsDetailsClientProps) {
    const [loading, setLoading] = useState(!resultData);
    const [data, setData] = useState<ResultData | null>(resultData || null);
    const [answers, setAnswers] = useState<AnswerItem[]>(resultData?.answers || []);

    useEffect(() => {
        if (resultData) {
            setData(resultData);
            setAnswers(resultData.answers);
            setLoading(false);
        }
    }, [resultData]);

    // Format tanggal ke string lokal
    const formatDate = (date: Date | null | undefined): string => {
        if (!date) return '-';
        return new Date(date).toLocaleString('id-ID', {
            dateStyle: 'full',
            timeStyle: 'medium'
        });
    };

    // Format waktu pengerjaan
    const formatTimeSpent = (seconds: number | null): string => {
        if (!seconds) return '-';
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes} menit ${remainingSeconds} detik`;
    };

    // Konversi yes/no ke skor
    const convertAnswerToScore = (answer: 'yes' | 'no'): number => {
        return answer === 'yes' ? 1 : 0;
    };

    // Fungsi untuk konversi yes/no ke format yang diinginkan untuk Excel
    const getAnswerSymbol = (answer: 'yes' | 'no', column: 'ya' | 'tidak'): string => {
        if (column === 'ya' && answer === 'yes') return '✓';
        if (column === 'tidak' && answer === 'no') return '✓';
        return '';
    };

    // Format status pernikahan untuk ditampilkan
    const formatMaritalStatus = (status: string | null): string => {
        if (!status) return '-';
        const statusMap: Record<string, string> = {
            'Belum Kawin': 'Belum Kawin',
            'Kawin': 'Kawin',
            'Cerai Hidup': 'Cerai Hidup',
            'Cerai Mati': 'Cerai Mati'
        };
        return statusMap[status] || status;
    };

    // Download Excel Lengkap dengan Data User
    const downloadExcelComplete = () => {
        if (!answers.length || !data) return;

        const sortedAnswers = [...answers].sort((a, b) => a.id - b.id);
        const yesCount = sortedAnswers.filter(a => a.answer === 'yes').length;
        const noCount = sortedAnswers.filter(a => a.answer === 'no').length;
        const totalScore = yesCount;
        const percentage = (totalScore / sortedAnswers.length) * 100;

        // Interpretasi skor (sesuaikan dengan kebutuhan Minat Bakat)
        let interpretation = '';
        let recommendation = '';
        if (totalScore <= 30) {
            interpretation = 'Minat Rendah';
            recommendation = 'Perlu pengembangan minat dan eksplorasi bakat lebih lanjut.';
        } else if (totalScore <= 60) {
            interpretation = 'Minat Sedang';
            recommendation = 'Memiliki minat yang cukup baik, terus kembangkan potensi.';
        } else {
            interpretation = 'Minat Tinggi';
            recommendation = 'Minat yang sangat baik, fokus pada pengembangan bakat.';
        }

        const excelData: any[][] = [
            ['LAPORAN HASIL TES MINAT DAN BAKAT'],
            [],
            ['A. DATA PESERTA'],
            ['ID Hasil', data.id],
            ['ID User', data.userId || '-'],
            ['Nama Lengkap', data.userDetail?.fullname || data.user?.name || '-'],
            ['Username', data.user?.username || '-'],
            ['Email', data.user?.email || '-'],
            ['Jenis Kelamin', data.userDetail?.gender || '-'],
            ['Status Pernikahan', formatMaritalStatus(data.userDetail?.is_married || null)], // Tambahan
            ['No. Telepon', data.userDetail?.phone || '-'],
            ['Tanggal Lahir', data.userDetail?.birthdate || '-'],
            ['Alamat', data.userDetail?.address || '-'],
            ['Pekerjaan', data.userDetail?.work || '-'],
            [],
            ['B. METADATA TES'],
            ['Session ID', data.sessionId],
            ['ID Psikotes', data.psikotesId],
            ['Dimulai', formatDate(data.startedAt)],
            ['Selesai', formatDate(data.completedAt)],
            ['Waktu Pengerjaan', formatTimeSpent(data.timeSpent)],
            ['Status', data.status === 'completed' ? 'Selesai' : 'Dalam Proses'],
            ['Voucher Claimed', data.voucherClaimed ? 'Ya' : 'Tidak'],
            ['Voucher Code', data.voucherCode || '-'],
            ['Dibuat', formatDate(data.createdAt)],
            ['Diupdate', formatDate(data.updatedAt)],
            [],
            ['C. RINGKASAN HASIL'],
            ['Total Soal', sortedAnswers.length],
            ['Jawaban Ya', yesCount],
            ['Jawaban Tidak', noCount],
            ['Total Skor', totalScore],
            ['Persentase Minat', `${percentage.toFixed(2)}%`],
            ['Interpretasi', interpretation],
            ['Rekomendasi', recommendation],
            [],
            ['D. DETAIL JAWABAN'],
            ['No. Soal', 'Jawaban (Ya/Tidak)', 'Skor (1/0)', 'Ya', 'Tidak'],
        ];

        sortedAnswers.forEach(item => {
            excelData.push([
                item.id,
                item.answer === 'yes' ? 'Ya' : 'Tidak',
                convertAnswerToScore(item.answer),
                getAnswerSymbol(item.answer, 'ya'),
                getAnswerSymbol(item.answer, 'tidak')
            ]);
        });

        const ws = XLSX.utils.aoa_to_sheet(excelData);
        ws['!cols'] = [{ wch: 20 }, { wch: 25 }, { wch: 12 }, { wch: 8 }, { wch: 8 }];

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'MinatBakat Results');

        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        const fileName = `MinatBakat_${data.userDetail?.fullname || data.user?.username || 'User'}_${new Date().toISOString().split('T')[0]}.xlsx`;
        saveAs(blob, fileName);
    };

    // Download Excel format Ya/Tidak (dengan ✓)
    const downloadExcelYesNo = () => {
        if (!answers.length) return;

        const sortedAnswers = [...answers].sort((a, b) => a.id - b.id);

        const excelData = [
            ['No', 'Ya', 'Tidak'],
            ...sortedAnswers.map(item => [
                item.id,
                getAnswerSymbol(item.answer, 'ya'),
                getAnswerSymbol(item.answer, 'tidak')
            ])
        ];

        const ws = XLSX.utils.aoa_to_sheet(excelData);
        ws['!cols'] = [{ wch: 10 }, { wch: 10 }, { wch: 10 }];

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Minat Bakat');

        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        const fileName = `MinatBakat_YesNo_${data?.id || 'results'}_${new Date().toISOString().split('T')[0]}.xlsx`;
        saveAs(blob, fileName);
    };

    // Download Excel dengan skor (1/0)
    const downloadExcelWithScore = () => {
        if (!answers.length) return;

        const sortedAnswers = [...answers].sort((a, b) => a.id - b.id);

        const excelData = [
            ['No', 'Jawaban (Ya/Tidak)', 'Skor (1/0)'],
            ...sortedAnswers.map(item => [
                item.id,
                item.answer === 'yes' ? 'Ya' : 'Tidak',
                convertAnswerToScore(item.answer)
            ])
        ];

        const ws = XLSX.utils.aoa_to_sheet(excelData);
        ws['!cols'] = [{ wch: 10 }, { wch: 20 }, { wch: 15 }];

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Minat Bakat Score');

        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        const fileName = `MinatBakat_Score_${data?.id || 'results'}_${new Date().toISOString().split('T')[0]}.xlsx`;
        saveAs(blob, fileName);
    };

    // Download CSV
    const downloadCSV = () => {
        if (!answers.length) return;

        const sortedAnswers = [...answers].sort((a, b) => a.id - b.id);
        let csvContent = "No,Ya,Tidak\n";
        sortedAnswers.forEach(item => {
            csvContent += `${item.id},${getAnswerSymbol(item.answer, 'ya')},${getAnswerSymbol(item.answer, 'tidak')}\n`;
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const fileName = `MinatBakat_${data?.id || 'results'}_${new Date().toISOString().split('T')[0]}.csv`;
        saveAs(blob, fileName);
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-linear-to-br from-emerald-50 to-teal-100">
                <div className="text-center bg-white p-8 rounded-2xl shadow-xl">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-emerald-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600 font-medium">Memuat data hasil tes...</p>
                </div>
            </div>
        );
    }

    if (!data || !answers.length) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-linear-to-br from-emerald-50 to-teal-100">
                <div className="text-center bg-white p-8 rounded-2xl shadow-xl">
                    <div className="text-red-500 text-6xl mb-4">⚠️</div>
                    <p className="text-red-600 text-xl font-semibold">Data tidak ditemukan</p>
                    <p className="text-gray-500 mt-2">Silahkan periksa kembali ID hasil tes</p>
                </div>
            </div>
        );
    }

    const sortedAnswers = [...answers].sort((a, b) => a.id - b.id);
    const yesCount = sortedAnswers.filter(a => a.answer === 'yes').length;
    const noCount = sortedAnswers.filter(a => a.answer === 'no').length;
    const totalQuestions = sortedAnswers.length;
    const percentageYes = (yesCount / totalQuestions) * 100;

    return (
        <div className="min-h-screen bg-linear-to-br from-emerald-50 via-teal-50 to-cyan-50 py-8">
            <div className="container mx-auto px-4 max-w-6xl">
                {/* Header Card */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-6">
                    <div className="bg-linear-to-r from-emerald-600 to-teal-600 px-6 py-4">
                        <div className="flex justify-between items-center flex-wrap gap-4">
                            <div>
                                <h1 className="text-2xl font-bold text-white">
                                    Minat dan Bakat
                                </h1>
                                <p className="text-emerald-100 mt-1">Hasil Tes Minat dan Bakat</p>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                <button
                                    onClick={downloadExcelYesNo}
                                    className="bg-white hover:bg-gray-100 text-emerald-600 font-medium py-2 px-4 rounded-lg transition duration-200 flex items-center gap-2 shadow-md"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                    </svg>
                                    Excel (Ya/Tidak)
                                </button>
                                <button
                                    onClick={downloadExcelWithScore}
                                    className="bg-white hover:bg-gray-100 text-emerald-600 font-medium py-2 px-4 rounded-lg transition duration-200 flex items-center gap-2 shadow-md"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                    </svg>
                                    Excel + Skor
                                </button>
                                <button
                                    onClick={downloadCSV}
                                    className="bg-white hover:bg-gray-100 text-emerald-600 font-medium py-2 px-4 rounded-lg transition duration-200 flex items-center gap-2 shadow-md"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                    </svg>
                                    CSV
                                </button>
                                <button
                                    onClick={downloadExcelComplete}
                                    className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition duration-200 flex items-center gap-2 shadow-md"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                    </svg>
                                    Excel Lengkap + Data User
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Data Peserta Section */}
                    <div className="p-6 border-b border-gray-200 bg-linear-to-r from-emerald-50 to-teal-50">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                            </div>
                            <h2 className="text-xl font-semibold text-gray-800">Data Peserta</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div className="bg-white rounded-lg p-3 shadow-sm">
                                <p className="text-xs text-gray-500">Nama Lengkap</p>
                                <p className="font-medium text-gray-800">{data.userDetail?.fullname || data.user?.name || '-'}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 shadow-sm">
                                <p className="text-xs text-gray-500">Username</p>
                                <p className="font-medium text-gray-800">{data.user?.username || '-'}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 shadow-sm">
                                <p className="text-xs text-gray-500">Email</p>
                                <p className="font-medium text-gray-800">{data.user?.email || '-'}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 shadow-sm">
                                <p className="text-xs text-gray-500">Jenis Kelamin</p>
                                <p className="font-medium text-gray-800">{data.userDetail?.gender || '-'}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 shadow-sm">
                                <p className="text-xs text-gray-500">Status Pernikahan</p>
                                <p className="font-medium text-gray-800">{formatMaritalStatus(data.userDetail?.is_married || null)}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 shadow-sm">
                                <p className="text-xs text-gray-500">No. Telepon</p>
                                <p className="font-medium text-gray-800">{data.userDetail?.phone || '-'}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 shadow-sm">
                                <p className="text-xs text-gray-500">Tanggal Lahir</p>
                                <p className="font-medium text-gray-800">{data.userDetail?.birthdate || '-'}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 shadow-sm">
                                <p className="text-xs text-gray-500">Pekerjaan</p>
                                <p className="font-medium text-gray-800">{data.userDetail?.work || '-'}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 shadow-sm md:col-span-2 lg:col-span-3">
                                <p className="text-xs text-gray-500">Alamat</p>
                                <p className="font-medium text-gray-800">{data.userDetail?.address || '-'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Metadata Section */}
                    <div className="p-6 border-b border-gray-200 bg-gray-50">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-full bg-gray-500 flex items-center justify-center">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                </svg>
                            </div>
                            <h2 className="text-xl font-semibold text-gray-800">Informasi Tes</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div className="bg-white rounded-lg p-3 shadow-sm">
                                <p className="text-xs text-gray-500">ID Hasil</p>
                                <p className="font-mono text-sm text-gray-800">{data.id}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 shadow-sm">
                                <p className="text-xs text-gray-500">Session ID</p>
                                <p className="font-mono text-sm text-gray-800">{data.sessionId}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 shadow-sm">
                                <p className="text-xs text-gray-500">Status</p>
                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${data.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                    {data.status === 'completed' ? '✓ Selesai' : '⏳ Dalam Proses'}
                                </span>
                            </div>
                            <div className="bg-white rounded-lg p-3 shadow-sm">
                                <p className="text-xs text-gray-500">Dimulai</p>
                                <p className="text-sm text-gray-800">{formatDate(data.startedAt)}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 shadow-sm">
                                <p className="text-xs text-gray-500">Selesai</p>
                                <p className="text-sm text-gray-800">{formatDate(data.completedAt)}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 shadow-sm">
                                <p className="text-xs text-gray-500">Waktu Pengerjaan</p>
                                <p className="text-sm text-gray-800">{formatTimeSpent(data.timeSpent)}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 shadow-sm">
                                <p className="text-xs text-gray-500">Voucher</p>
                                <p className="text-sm text-gray-800">
                                    {data.voucherClaimed ? '✓ Terklaim' : '✗ Tidak ada'}
                                    {data.voucherCode && <span className="text-xs text-gray-500 ml-2">({data.voucherCode})</span>}
                                </p>
                            </div>
                            <div className="bg-white rounded-lg p-3 shadow-sm">
                                <p className="text-xs text-gray-500">Total Soal</p>
                                <p className="text-sm text-gray-800">{totalQuestions} soal</p>
                            </div>
                        </div>
                    </div>

                    {/* Statistik Ringkas */}
                    <div className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                            <div className="bg-emerald-50 rounded-xl p-4 text-center border border-emerald-200">
                                <p className="text-3xl font-bold text-emerald-600">{yesCount}</p>
                                <p className="text-sm text-emerald-700 font-medium">Jawaban Ya</p>
                            </div>
                            <div className="bg-red-50 rounded-xl p-4 text-center border border-red-200">
                                <p className="text-3xl font-bold text-red-600">{noCount}</p>
                                <p className="text-sm text-red-700 font-medium">Jawaban Tidak</p>
                            </div>
                        </div>

                        {/* Tabel Jawaban dengan format Ya/Tidak */}
                        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                            <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
                                <h3 className="font-semibold text-gray-700">Detail Jawaban</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full">
                                    <thead className="bg-gray-100">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">No</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Ya</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Tidak</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Jawaban Asli</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {sortedAnswers.map((item) => (
                                            <tr key={item.id} className="hover:bg-gray-50 transition">
                                                <td className="px-6 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{item.id}</td>
                                                <td className="px-6 py-3 whitespace-nowrap">
                                                    {item.answer === 'yes' ? (
                                                        <span className="text-emerald-600 font-bold text-xl">✓</span>
                                                    ) : ''}
                                                </td>
                                                <td className="px-6 py-3 whitespace-nowrap">
                                                    {item.answer === 'no' ? (
                                                        <span className="text-red-600 font-bold text-xl">✓</span>
                                                    ) : ''}
                                                </td>
                                                <td className="px-6 py-3 whitespace-nowrap">
                                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${item.answer === 'yes'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : 'bg-red-100 text-red-800'
                                                        }`}>
                                                        {item.answer === 'yes' ? 'Ya' : 'Tidak'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Preview Excel */}
                        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                            <h3 className="text-sm font-medium text-gray-700 mb-2">Preview Excel (Format Ya/Tidak):</h3>
                            <div className="bg-white border border-gray-200 rounded p-3 font-mono text-sm">
                                <div className="grid grid-cols-3 gap-4 border-b border-gray-200 pb-2 mb-2 font-bold">
                                    <div>No</div>
                                    <div>Ya</div>
                                    <div>Tidak</div>
                                </div>
                                {sortedAnswers.slice(0, 5).map(item => (
                                    <div key={item.id} className="grid grid-cols-3 gap-4 py-1">
                                        <div>{item.id}</div>
                                        <div className="text-emerald-600">{item.answer === 'yes' ? '✓' : ''}</div>
                                        <div className="text-red-600">{item.answer === 'no' ? '✓' : ''}</div>
                                    </div>
                                ))}
                                {sortedAnswers.length > 5 && (
                                    <div className="text-gray-500 text-center mt-2">
                                        ... dan {sortedAnswers.length - 5} jawaban lainnya
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Informasi */}
                        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                            <div className="flex items-start gap-3">
                                <svg className="w-5 h-5 text-blue-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <div className="text-sm text-blue-800">
                                    <p className="font-semibold mb-1">Informasi:</p>
                                    <p>File Excel lengkap berisi data peserta lengkap (termasuk Status Pernikahan), metadata tes, ringkasan hasil, dan detail jawaban.
                                        Format Ya/Tidak menggunakan tanda ✓ untuk jawaban yang dipilih. File Excel + Skor menampilkan konversi 1 untuk Ya dan 0 untuk Tidak.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}