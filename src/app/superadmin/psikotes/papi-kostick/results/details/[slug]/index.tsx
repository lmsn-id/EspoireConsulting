"use client";

import { useState, useEffect } from "react";
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

interface AnswerItem {
    id: number;
    answer: 'a' | 'b';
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
    is_married: string | null;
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

interface PapiKostickResultsDetailsClientProps {
    resultData: ResultData | null;
}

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

export default function PapiKostickResultsDetailsClient({
    resultData
}: PapiKostickResultsDetailsClientProps) {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<ResultData | null>(null);
    const [answerData, setAnswerData] = useState<AnswerItem[]>([]);

    useEffect(() => {

        if (resultData) {
            let validAnswers: AnswerItem[] = [];

            if (resultData.answers && Array.isArray(resultData.answers)) {
                validAnswers = resultData.answers;
            } else if (resultData.answers && typeof resultData.answers === 'string') {
                try {
                    const parsed = JSON.parse(resultData.answers);
                    validAnswers = Array.isArray(parsed) ? parsed : [];
                } catch (e) {
                    console.error("Error parsing answers:", e);
                }
            }

            const validatedAnswers = validAnswers.filter(a => a && typeof a.id === 'number' && (a.answer === 'a' || a.answer === 'b'));
            setData(resultData);
            setAnswerData(validatedAnswers);
            setLoading(false);
        } else {

            setLoading(false);
        }
    }, [resultData]);

    // Format tanggal ke string lokal
    const formatDate = (date: Date | null | undefined): string => {
        if (!date) return '-';
        try {
            return new Date(date).toLocaleString('id-ID', {
                dateStyle: 'full',
                timeStyle: 'medium'
            });
        } catch (e) {
            return '-';
        }
    };

    // Format waktu pengerjaan
    const formatTimeSpent = (seconds: number | null): string => {
        if (!seconds) return '-';
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes} menit ${remainingSeconds} detik`;
    };

    // Konversi a/b ke skor
    const convertAnswerToScore = (answer: 'a' | 'b'): number => {
        return answer === 'a' ? 1 : 0;
    };

    // Download Excel Lengkap dengan Data User
    const downloadExcelComplete = () => {
        if (!answerData.length || !data) {
            console.log("Cannot download: no data", { answerLength: answerData.length, hasData: !!data });
            return;
        }

        const sortedAnswers = [...answerData].sort((a, b) => a.id - b.id);
        const aCount = sortedAnswers.filter(a => a.answer === 'a').length;
        const bCount = sortedAnswers.filter(a => a.answer === 'b').length;

        const excelData: any[][] = [
            ['LAPORAN HASIL TES PAPI KOSTICK'],
            [],
            ['A. DATA PESERTA'],
            ['ID Hasil', data.id],
            ['ID User', data.userId || '-'],
            ['Nama Lengkap', data.userDetail?.fullname || data.user?.name || '-'],
            ['Username', data.user?.username || '-'],
            ['Email', data.user?.email || '-'],
            ['Jenis Kelamin', data.userDetail?.gender || '-'],
            ['Status Pernikahan', formatMaritalStatus(data.userDetail?.is_married || null)],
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
            ['Jawaban A', aCount],
            ['Jawaban B', bCount],
            ['Total Skor', aCount],
            [],
            ['D. DETAIL JAWABAN'],
            ['No. Soal', 'Jawaban (A/B)', 'Skor'],
        ];

        sortedAnswers.forEach(item => {
            excelData.push([
                item.id,
                item.answer === 'a' ? 'A' : 'B',
                convertAnswerToScore(item.answer)
            ]);
        });

        const ws = XLSX.utils.aoa_to_sheet(excelData);
        ws['!cols'] = [{ wch: 20 }, { wch: 25 }, { wch: 15 }];

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'PapiKostick Results');

        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        const fileName = `PapiKostick_${data.userDetail?.fullname || data.user?.username || 'User'}_${new Date().toISOString().split('T')[0]}.xlsx`;
        saveAs(blob, fileName);
    };

    // Download Excel Sederhana (hanya jawaban)
    const downloadExcelSimple = () => {
        if (!answerData.length) return;

        const sortedAnswers = [...answerData].sort((a, b) => a.id - b.id);

        const excelData = [
            ['No. Soal', 'Jawaban'],
            ...sortedAnswers.map(item => [
                item.id,
                item.answer === 'a' ? 'A' : 'B'
            ])
        ];

        const ws = XLSX.utils.aoa_to_sheet(excelData);
        ws['!cols'] = [{ wch: 10 }, { wch: 15 }];

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'PapiKostick Answers');

        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        const fileName = `PapiKostick_Answers_${data?.id || 'results'}_${new Date().toISOString().split('T')[0]}.xlsx`;
        saveAs(blob, fileName);
    };

    // Download Excel dengan skor
    const downloadExcelWithScore = () => {
        if (!answerData.length) return;

        const sortedAnswers = [...answerData].sort((a, b) => a.id - b.id);

        const excelData = [
            ['No. Soal', 'Jawaban (A/B)', 'Skor (1/0)'],
            ...sortedAnswers.map(item => [
                item.id,
                item.answer === 'a' ? 'A' : 'B',
                convertAnswerToScore(item.answer)
            ])
        ];

        const ws = XLSX.utils.aoa_to_sheet(excelData);
        ws['!cols'] = [{ wch: 10 }, { wch: 15 }, { wch: 15 }];

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'PapiKostick Answers');

        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        const fileName = `PapiKostick_Answers_WithScore_${data?.id || 'results'}_${new Date().toISOString().split('T')[0]}.xlsx`;
        saveAs(blob, fileName);
    };

    // Download CSV
    const downloadCSV = () => {
        if (!answerData.length) return;

        const sortedAnswers = [...answerData].sort((a, b) => a.id - b.id);
        let csvContent = "No. Soal,Jawaban\n";
        sortedAnswers.forEach(item => {
            csvContent += `${item.id},${item.answer === 'a' ? 'A' : 'B'}\n`;
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const fileName = `PapiKostick_Answers_${data?.id || 'results'}_${new Date().toISOString().split('T')[0]}.csv`;
        saveAs(blob, fileName);
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-linear-to-br from-purple-50 to-pink-100">
                <div className="text-center bg-white p-8 rounded-2xl shadow-xl">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600 font-medium">Memuat data hasil tes...</p>
                </div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-linear-to-br from-purple-50 to-pink-100">
                <div className="text-center bg-white p-8 rounded-2xl shadow-xl">
                    <div className="text-red-500 text-6xl mb-4">⚠️</div>
                    <p className="text-red-600 text-xl font-semibold">Data tidak ditemukan</p>
                    <p className="text-gray-500 mt-2">Silahkan periksa kembali ID hasil tes</p>
                </div>
            </div>
        );
    }

    // Sort answers by id
    const sortedAnswers = [...answerData].sort((a, b) => a.id - b.id);
    const aCount = sortedAnswers.filter(a => a.answer === 'a').length;
    const bCount = sortedAnswers.filter(a => a.answer === 'b').length;
    const totalQuestions = sortedAnswers.length;


    return (
        <div className="min-h-screen bg-linear-to-br from-purple-50 via-pink-50 to-rose-50 py-8">
            <div className="container mx-auto px-4 max-w-6xl">
                {/* Header Card */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-6">
                    <div className="bg-linear-to-r from-purple-600 to-pink-600 px-6 py-4">
                        <div className="flex justify-between items-center flex-wrap gap-4">
                            <div>
                                <h1 className="text-2xl font-bold text-white">
                                    PAPI Kostick
                                </h1>
                                <p className="text-purple-100 mt-1">Hasil Tes Kepribadian</p>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                <button
                                    onClick={downloadExcelSimple}
                                    disabled={!answerData.length}
                                    className={`font-medium py-2 px-4 rounded-lg transition duration-200 flex items-center gap-2 shadow-md ${answerData.length ? 'bg-white hover:bg-gray-100 text-purple-600' : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                    </svg>
                                    Excel (A/B)
                                </button>
                                <button
                                    onClick={downloadExcelWithScore}
                                    disabled={!answerData.length}
                                    className={`font-medium py-2 px-4 rounded-lg transition duration-200 flex items-center gap-2 shadow-md ${answerData.length ? 'bg-white hover:bg-gray-100 text-purple-600' : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                    </svg>
                                    Excel + Skor
                                </button>
                                <button
                                    onClick={downloadCSV}
                                    disabled={!answerData.length}
                                    className={`font-medium py-2 px-4 rounded-lg transition duration-200 flex items-center gap-2 shadow-md ${answerData.length ? 'bg-white hover:bg-gray-100 text-purple-600' : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                    </svg>
                                    CSV
                                </button>
                                <button
                                    onClick={downloadExcelComplete}
                                    disabled={!answerData.length}
                                    className={`font-medium py-2 px-4 rounded-lg transition duration-200 flex items-center gap-2 shadow-md ${answerData.length ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-gray-400 text-gray-600 cursor-not-allowed'}`}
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
                    <div className="p-6 border-b border-gray-200 bg-linear-to-r from-purple-50 to-pink-50">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center">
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
                                <p className="text-xs text-gray-500">Total Soal Terjawab</p>
                                <p className="text-sm text-gray-800">{totalQuestions} soal</p>
                            </div>
                        </div>
                    </div>

                    {/* Statistik Ringkas */}
                    <div className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            <div className="bg-purple-50 rounded-xl p-4 text-center border border-purple-200">
                                <p className="text-3xl font-bold text-purple-600">{aCount}</p>
                                <p className="text-sm text-purple-700 font-medium">Jawaban A</p>
                                <div className="w-full bg-purple-200 rounded-full h-2 mt-2">
                                    <div className="bg-purple-600 rounded-full h-2" style={{ width: `${totalQuestions ? (aCount / totalQuestions) * 100 : 0}%` }} />
                                </div>
                            </div>
                            <div className="bg-pink-50 rounded-xl p-4 text-center border border-pink-200">
                                <p className="text-3xl font-bold text-pink-600">{bCount}</p>
                                <p className="text-sm text-pink-700 font-medium">Jawaban B</p>
                                <div className="w-full bg-pink-200 rounded-full h-2 mt-2">
                                    <div className="bg-pink-600 rounded-full h-2" style={{ width: `${totalQuestions ? (bCount / totalQuestions) * 100 : 0}%` }} />
                                </div>
                            </div>
                        </div>

                        {/* Tabel Jawaban */}
                        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                            <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
                                <h3 className="font-semibold text-gray-700">Detail Jawaban</h3>
                                <p className="text-xs text-gray-500 mt-1">Menampilkan {sortedAnswers.length} dari {totalQuestions} jawaban</p>
                            </div>
                            <div className="overflow-x-auto max-h-125 overflow-y-auto">
                                <table className="min-w-full">
                                    <thead className="bg-gray-100 sticky top-0">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">No. Soal</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Jawaban</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {sortedAnswers.length === 0 ? (
                                            <tr>
                                                <td colSpan={2} className="px-6 py-8 text-center text-gray-500">
                                                    Belum ada data jawaban
                                                </td>
                                            </tr>
                                        ) : (
                                            sortedAnswers.map((item) => (
                                                <tr key={item.id} className="hover:bg-gray-50 transition">
                                                    <td className="px-6 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                                                        {item.id}
                                                    </td>
                                                    <td className="px-6 py-3 whitespace-nowrap">
                                                        <span className={`px-3 py-1 text-sm font-semibold rounded-full ${item.answer === 'a'
                                                            ? 'bg-purple-100 text-purple-800'
                                                            : 'bg-pink-100 text-pink-800'
                                                            }`}>
                                                            {item.answer === 'a' ? 'A' : 'B'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Informasi */}
                        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                            <div className="flex items-start gap-3">
                                <svg className="w-5 h-5 text-blue-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <div className="text-sm text-blue-800">
                                    <p className="font-semibold mb-1">Informasi:</p>
                                    <p>Total soal yang terjawab: <strong>{totalQuestions}</strong> soal. File Excel lengkap berisi data peserta, metadata tes, ringkasan hasil, dan detail jawaban.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}