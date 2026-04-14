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

interface WoodworthQuestionerResultsDetailsClientProps {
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

export default function WoodworthQuestionerResultsDetailsClient({
    resultData
}: WoodworthQuestionerResultsDetailsClientProps) {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<ResultData | null>(null);
    const [answerData, setAnswerData] = useState<AnswerItem[]>([]);

    useEffect(() => {
        console.log("=== CLIENT RECEIVED DATA ===");
        console.log("resultData:", resultData);

        if (resultData) {
            // Pastikan answers adalah array
            let validAnswers: AnswerItem[] = [];

            if (resultData.answers && Array.isArray(resultData.answers)) {
                validAnswers = resultData.answers;
                console.log("Answers is array, length:", validAnswers.length);
            } else if (resultData.answers && typeof resultData.answers === 'string') {
                try {
                    let parsed = JSON.parse(resultData.answers);
                    // Handle double string JSON
                    if (typeof parsed === 'string') {
                        parsed = JSON.parse(parsed);
                    }
                    validAnswers = Array.isArray(parsed) ? parsed : [];
                    console.log("Parsed from string, length:", validAnswers.length);
                } catch (e) {
                    console.error("Error parsing answers:", e);
                }
            }

            // Validasi setiap answer memiliki id dan answer yang valid
            const validatedAnswers = validAnswers.filter(a => a && typeof a.id === 'number' && (a.answer === 'yes' || a.answer === 'no'));
            console.log("Validated answers length:", validatedAnswers.length);
            console.log("First 5 answers:", validatedAnswers.slice(0, 5));

            setData(resultData);
            setAnswerData(validatedAnswers);
            setLoading(false);
        } else {
            console.log("No resultData received");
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

    // Konversi yes/no ke 1/0
    const convertAnswerToNumber = (answer: 'yes' | 'no'): number => {
        return answer === 'yes' ? 1 : 0;
    };

    // Download Excel Lengkap dengan Data User
    const downloadExcelComplete = () => {
        if (!answerData.length || !data) {
            console.log("Cannot download: no data", { answerLength: answerData.length, hasData: !!data });
            return;
        }

        const sortedAnswers = [...answerData].sort((a, b) => a.id - b.id);
        const yesCount = sortedAnswers.filter(a => a.answer === 'yes').length;
        const noCount = sortedAnswers.filter(a => a.answer === 'no').length;
        const totalScore = yesCount;

        // Interpretasi skor
        let interpretation = '';
        let recommendation = '';
        if (totalScore <= 5) {
            interpretation = 'Sangat Rendah';
            recommendation = 'Individu cenderung sangat stabil secara emosional.';
        } else if (totalScore <= 10) {
            interpretation = 'Rendah';
            recommendation = 'Individu cenderung stabil secara emosional.';
        } else if (totalScore <= 15) {
            interpretation = 'Sedang';
            recommendation = 'Individu memiliki kestabilan emosional yang cukup baik.';
        } else if (totalScore <= 20) {
            interpretation = 'Tinggi';
            recommendation = 'Individu cenderung memiliki kecenderungan masalah emosional.';
        } else {
            interpretation = 'Sangat Tinggi';
            recommendation = 'Individu memiliki kecenderungan kuat terhadap masalah emosional. Perlu perhatian khusus.';
        }

        const excelData: any[][] = [
            ['LAPORAN HASIL TES WOODWORTH QUESTIONNAIRE'],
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
            ['Jawaban Yes (1)', yesCount],
            ['Jawaban No (0)', noCount],
            ['Total Skor', totalScore],
            ['Interpretasi', interpretation],
            ['Rekomendasi', recommendation],
            [],
            ['D. DETAIL JAWABAN'],
            ['No. Soal', 'Jawaban (Yes/No)', 'Jawaban (1/0)'],
        ];

        sortedAnswers.forEach(item => {
            excelData.push([
                item.id,
                item.answer === 'yes' ? 'Yes' : 'No',
                convertAnswerToNumber(item.answer)
            ]);
        });

        const ws = XLSX.utils.aoa_to_sheet(excelData);
        ws['!cols'] = [{ wch: 20 }, { wch: 25 }, { wch: 15 }];

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Woodworth Results');

        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        const fileName = `Woodworth_${data.userDetail?.fullname || data.user?.username || 'User'}_${new Date().toISOString().split('T')[0]}.xlsx`;
        saveAs(blob, fileName);
    };

    // Download Excel Sederhana (hanya jawaban 1/0)
    const downloadExcelSimple = () => {
        if (!answerData.length) return;

        const sortedAnswers = [...answerData].sort((a, b) => a.id - b.id);

        const excelData = [
            ['No. Soal', 'Jawaban (1=Yes, 0=No)'],
            ...sortedAnswers.map(item => [
                item.id,
                convertAnswerToNumber(item.answer)
            ])
        ];

        const ws = XLSX.utils.aoa_to_sheet(excelData);
        ws['!cols'] = [{ wch: 10 }, { wch: 25 }];

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Woodworth Answers');

        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        const fileName = `Woodworth_Answers_${data?.id || 'results'}_${new Date().toISOString().split('T')[0]}.xlsx`;
        saveAs(blob, fileName);
    };

    // Download CSV
    const downloadCSV = () => {
        if (!answerData.length) return;

        const sortedAnswers = [...answerData].sort((a, b) => a.id - b.id);
        let csvContent = "No. Soal,Jawaban (1=Yes, 0=No)\n";
        sortedAnswers.forEach(item => {
            csvContent += `${item.id},${convertAnswerToNumber(item.answer)}\n`;
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const fileName = `Woodworth_Answers_${data?.id || 'results'}_${new Date().toISOString().split('T')[0]}.csv`;
        saveAs(blob, fileName);
    };

    // Download Excel dengan kedua format
    const downloadExcelBoth = () => {
        if (!answerData.length) return;

        const sortedAnswers = [...answerData].sort((a, b) => a.id - b.id);

        const excelData = [
            ['No. Soal', 'Jawaban (Yes/No)', 'Jawaban (1/0)'],
            ...sortedAnswers.map(item => [
                item.id,
                item.answer === 'yes' ? 'Yes' : 'No',
                convertAnswerToNumber(item.answer)
            ])
        ];

        const ws = XLSX.utils.aoa_to_sheet(excelData);
        ws['!cols'] = [{ wch: 10 }, { wch: 15 }, { wch: 15 }];

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Woodworth Answers');

        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        const fileName = `Woodworth_Answers_Both_${data?.id || 'results'}_${new Date().toISOString().split('T')[0]}.xlsx`;
        saveAs(blob, fileName);
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-linear-to-br from-blue-50 to-indigo-100">
                <div className="text-center bg-white p-8 rounded-2xl shadow-xl">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600 font-medium">Memuat data hasil tes...</p>
                </div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-linear-to-br from-blue-50 to-indigo-100">
                <div className="text-center bg-white p-8 rounded-2xl shadow-xl">
                    <div className="text-red-500 text-6xl mb-4">⚠️</div>
                    <p className="text-red-600 text-xl font-semibold">Data tidak ditemukan</p>
                    <p className="text-gray-500 mt-2">Silahkan periksa kembali ID hasil tes</p>
                </div>
            </div>
        );
    }

    if (answerData.length === 0) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-linear-to-br from-blue-50 to-indigo-100">
                <div className="text-center bg-white p-8 rounded-2xl shadow-xl">
                    <div className="text-yellow-500 text-6xl mb-4">⚠️</div>
                    <p className="text-yellow-600 text-xl font-semibold">Belum Ada Jawaban</p>
                    <p className="text-gray-500 mt-2">Data jawaban belum tersedia untuk tes ini</p>
                </div>
            </div>
        );
    }

    const sortedAnswers = [...answerData].sort((a, b) => a.id - b.id);
    const yesCount = sortedAnswers.filter(a => a.answer === 'yes').length;
    const noCount = sortedAnswers.filter(a => a.answer === 'no').length;
    const totalScore = yesCount;
    const percentage = (totalScore / sortedAnswers.length) * 100;

    console.log("Rendering with answers:", {
        totalQuestions: sortedAnswers.length,
        yesCount,
        noCount,
        sampleAnswers: sortedAnswers.slice(0, 3)
    });

    // Interpretasi skor
    let interpretationColor = '';
    let interpretationText = '';
    let interpretationDesc = '';
    if (totalScore <= 5) {
        interpretationColor = 'text-green-600 bg-green-100';
        interpretationText = 'Sangat Rendah';
        interpretationDesc = 'Individu cenderung sangat stabil secara emosional.';
    } else if (totalScore <= 10) {
        interpretationColor = 'text-emerald-600 bg-emerald-100';
        interpretationText = 'Rendah';
        interpretationDesc = 'Individu cenderung stabil secara emosional.';
    } else if (totalScore <= 15) {
        interpretationColor = 'text-yellow-600 bg-yellow-100';
        interpretationText = 'Sedang';
        interpretationDesc = 'Individu memiliki kestabilan emosional yang cukup baik.';
    } else if (totalScore <= 20) {
        interpretationColor = 'text-orange-600 bg-orange-100';
        interpretationText = 'Tinggi';
        interpretationDesc = 'Individu cenderung memiliki kecenderungan masalah emosional.';
    } else {
        interpretationColor = 'text-red-600 bg-red-100';
        interpretationText = 'Sangat Tinggi';
        interpretationDesc = 'Individu memiliki kecenderungan kuat terhadap masalah emosional. Perlu perhatian khusus.';
    }

    return (
        <div className="min-h-screen bg-linear-to-br from-blue-50 via-indigo-50 to-purple-50 py-8">
            <div className="container mx-auto px-4 max-w-6xl">
                {/* Header Card */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-6">
                    <div className="bg-linear-to-r from-blue-600 to-indigo-600 px-6 py-4">
                        <div className="flex justify-between items-center flex-wrap gap-4">
                            <div>
                                <h1 className="text-2xl font-bold text-white">
                                    Woodworth Questionnaire
                                </h1>
                                <p className="text-blue-100 mt-1">Hasil Tes Kestabilan Emosional</p>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                <button
                                    onClick={downloadExcelSimple}
                                    disabled={!answerData.length}
                                    className={`font-medium py-2 px-4 rounded-lg transition duration-200 flex items-center gap-2 shadow-md ${answerData.length ? 'bg-white hover:bg-gray-100 text-blue-600' : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                    </svg>
                                    Excel (1/0)
                                </button>
                                <button
                                    onClick={downloadCSV}
                                    disabled={!answerData.length}
                                    className={`font-medium py-2 px-4 rounded-lg transition duration-200 flex items-center gap-2 shadow-md ${answerData.length ? 'bg-white hover:bg-gray-100 text-blue-600' : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                    </svg>
                                    CSV
                                </button>
                                <button
                                    onClick={downloadExcelBoth}
                                    disabled={!answerData.length}
                                    className={`font-medium py-2 px-4 rounded-lg transition duration-200 flex items-center gap-2 shadow-md ${answerData.length ? 'bg-white hover:bg-gray-100 text-purple-600' : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                    </svg>
                                    Excel (Both)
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
                    <div className="p-6 border-b border-gray-200 bg-linear-to-r from-blue-50 to-indigo-50">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center">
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
                                <p className="text-sm text-gray-800">{sortedAnswers.length} soal</p>
                            </div>
                        </div>
                    </div>

                    {/* Skor Card */}
                    <div className="p-6">
                        {/* Interpretasi Card */}
                        <div className="mb-6">
                            <div className={`p-6 rounded-xl border ${interpretationColor.replace('text-', 'border-').replace('bg-', '')}`}>
                                <h3 className="text-lg font-semibold mb-2">Interpretasi Hasil Tes</h3>
                                <div className="flex items-center gap-3 mb-3 flex-wrap">
                                    <span className={`px-3 py-1 text-sm font-bold rounded-full ${interpretationColor}`}>
                                        {interpretationText}
                                    </span>
                                    <span className="text-2xl font-bold">Skor: {totalScore}</span>
                                    <span className="text-sm text-gray-600">dari {sortedAnswers.length} soal</span>
                                </div>
                                <p className="text-gray-700">{interpretationDesc}</p>
                                <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
                                    <div className="bg-blue-600 rounded-full h-2" style={{ width: `${percentage}%` }} />
                                </div>
                            </div>
                        </div>

                        {/* Statistik Ringkas */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            <div className="bg-green-50 rounded-xl p-4 text-center border border-green-200">
                                <p className="text-3xl font-bold text-green-600">{yesCount}</p>
                                <p className="text-sm text-green-700 font-medium">Jawaban Yes (1)</p>
                                <div className="w-full bg-green-200 rounded-full h-2 mt-2">
                                    <div className="bg-green-600 rounded-full h-2" style={{ width: `${(yesCount / sortedAnswers.length) * 100}%` }} />
                                </div>
                            </div>
                            <div className="bg-red-50 rounded-xl p-4 text-center border border-red-200">
                                <p className="text-3xl font-bold text-red-600">{noCount}</p>
                                <p className="text-sm text-red-700 font-medium">Jawaban No (0)</p>
                                <div className="w-full bg-red-200 rounded-full h-2 mt-2">
                                    <div className="bg-red-600 rounded-full h-2" style={{ width: `${(noCount / sortedAnswers.length) * 100}%` }} />
                                </div>
                            </div>
                        </div>

                        {/* Tabel Jawaban */}
                        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                            <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
                                <h3 className="font-semibold text-gray-700">Detail Jawaban</h3>
                                <p className="text-xs text-gray-500 mt-1">Menampilkan {sortedAnswers.length} jawaban</p>
                            </div>
                            <div className="overflow-x-auto max-h-125 overflow-y-auto">
                                <table className="min-w-full">
                                    <thead className="bg-gray-100 sticky top-0">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">No. Soal</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Jawaban (Yes/No)</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Jawaban (1/0)</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {sortedAnswers.map((item) => (
                                            <tr key={item.id} className="hover:bg-gray-50 transition">
                                                <td className="px-6 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                                                    {item.id}
                                                </td>
                                                <td className="px-6 py-3 whitespace-nowrap">
                                                    <span className={`px-3 py-1 text-sm font-semibold rounded-full ${item.answer === 'yes' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                        {item.answer === 'yes' ? 'Yes' : 'No'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-3 whitespace-nowrap">
                                                    <span className={`px-3 py-1 text-sm font-semibold rounded-full ${item.answer === 'yes' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                        {item.answer === 'yes' ? '1' : '0'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Informasi */}
                        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                            <div className="flex items-start gap-3">
                                <svg className="w-5 h-5 text-yellow-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <div className="text-sm text-yellow-800">
                                    <p className="font-semibold mb-1">Informasi:</p>
                                    <p>Total soal yang terjawab: <strong>{sortedAnswers.length}</strong> soal. File Excel dan CSV yang diunduh akan menggunakan format <strong>1 untuk Yes</strong> dan <strong>0 untuk No</strong> sesuai standar analisis data. Data peserta lengkap termasuk Status Pernikahan tersedia di file Excel Lengkap.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}