"use client";

import { useState, useEffect } from "react";
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import {
    questions1,
    questions2,
    questions3,
    questions4,
    questions5,
    questions6,
    questions7,
    questions8,
    questions9,
    intelligenzstrukturtest1,
    intelligenzstrukturtest2,
    intelligenzstrukturtest3,
    intelligenzstrukturtest4,
    intelligenzstrukturtest5,
    intelligenzstrukturtest6,
    intelligenzstrukturtest7,
    intelligenzstrukturtest8,
    intelligenzstrukturtest9
} from "@/app/psikotes/tes-inteligensi/question";

type BaseQuestion = {
    id: number;
    options: Record<string, string>;
};

type QuestionWithText = BaseQuestion & {
    question: string;
};

type QuestionWithoutText = BaseQuestion & {};

type Question = QuestionWithText | QuestionWithoutText;

interface AnswerItem {
    id: number;
    answer: string;
}

interface UserData {
    id: string;
    name: string | null;
    username: string | null;
    email: string | null;
}

interface UserDetailData {
    fullname: string;
    gender: string;
    phone: string;
    birthdate: string;
    address: string;
    work: string;
    is_married: string;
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
    user: UserData | null;
    userDetail: UserDetailData;
}

interface IntelligenzResultsDetailsClientProps {
    resultData: ResultData | null;
}

const getAllQuestions = (): Question[] => {
    try {
        return [
            ...(questions1 || []), ...(questions2 || []), ...(questions3 || []), ...(questions4 || []),
            ...(questions5 || []), ...(questions6 || []), ...(questions7 || []), ...(questions8 || []),
            ...(questions9 || [])
        ] as Question[];
    } catch (e) {
        console.error("Error loading questions:", e);
        return [];
    }
};

const getQuestionById = (id: number): Question | undefined => {
    const allQuestions = getAllQuestions();
    return allQuestions.find(q => q && q.id === id);
};

const getSectionByQuestionId = (id: number): number => {
    if (id >= 1 && id <= 20) return 1;
    if (id >= 21 && id <= 40) return 2;
    if (id >= 41 && id <= 60) return 3;
    if (id >= 61 && id <= 76) return 4;
    if (id >= 77 && id <= 96) return 5;
    if (id >= 97 && id <= 116) return 6;
    if (id >= 117 && id <= 128) return 7;
    if (id >= 137 && id <= 156) return 8;
    if (id >= 157 && id <= 176) return 9;
    return 0;
};

const getSectionTitle = (section: number): string => {
    switch (section) {
        case 1: return intelligenzstrukturtest1?.title || "Section 1";
        case 2: return intelligenzstrukturtest2?.title || "Section 2";
        case 3: return intelligenzstrukturtest3?.title || "Section 3";
        case 4: return intelligenzstrukturtest4?.title || "Section 4";
        case 5: return intelligenzstrukturtest5?.title || "Section 5";
        case 6: return intelligenzstrukturtest6?.title || "Section 6";
        case 7: return intelligenzstrukturtest7?.title || "Section 7";
        case 8: return intelligenzstrukturtest8?.title || "Section 8";
        case 9: return intelligenzstrukturtest9?.title || "Section 9";
        default: return "Unknown Section";
    }
};

const getTotalQuestionsInSection = (section: number): number => {
    switch (section) {
        case 1: return 20;
        case 2: return 20;
        case 3: return 20;
        case 4: return 16;
        case 5: return 20;
        case 6: return 20;
        case 7: return 12;
        case 8: return 20;
        case 9: return 20;
        default: return 0;
    }
};

const getQuestionText = (question: Question | undefined): string => {
    if (!question) return '-';
    if ('question' in question && question.question) {
        return question.question;
    }
    return 'Soal Gambar';
};

const getDisplayAnswer = (item: AnswerItem, question: Question | undefined, section: number): string => {
    if (section <= 3 || section === 9) {
        const options = question?.options;
        if (options && item.answer in options) {
            const selectedOption = options[item.answer];
            return `${item.answer.toUpperCase()}. ${selectedOption || '-'}`;
        }
        return `${item.answer.toUpperCase()}. -`;
    } else if (section >= 7 && section <= 8) {
        return `${item.answer.toUpperCase()}. (Gambar)`;
    } else {
        return item.answer;
    }
};

const getSimpleAnswer = (item: AnswerItem, question: Question | undefined, section: number): string => {
    if (section <= 3 || section === 9) {
        const options = question?.options;
        if (options && item.answer in options) {
            return options[item.answer];
        }
        return item.answer || '-';
    } else if (section >= 7 && section <= 8) {
        return `Opsi ${item.answer.toUpperCase()}`;
    } else {
        return item.answer;
    }
};

const formatMaritalStatus = (status: string): string => {
    if (!status || status === '-') return '-';
    const statusMap: Record<string, string> = {
        'Belum Kawin': 'Belum Kawin',
        'Kawin': 'Kawin',
        'Cerai Hidup': 'Cerai Hidup',
        'Cerai Mati': 'Cerai Mati'
    };
    return statusMap[status] || status;
};

const formatField = (value: string | null | undefined): string => {
    if (!value || value === '-' || value.trim() === '') return '-';
    return value;
};

export default function IntelligenzResultsDetailsClient({
    resultData
}: IntelligenzResultsDetailsClientProps) {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<ResultData | null>(null);
    const [answers, setAnswers] = useState<AnswerItem[]>([]);
    const [selectedSection, setSelectedSection] = useState<number>(0);

    useEffect(() => {
        console.log("Client received resultData:", resultData);

        if (resultData) {
            let validAnswers: AnswerItem[] = [];

            if (resultData.answers && Array.isArray(resultData.answers)) {
                validAnswers = resultData.answers;
            } else if (resultData.answers && typeof resultData.answers === 'string') {
                try {
                    const parsed = JSON.parse(resultData.answers);
                    validAnswers = Array.isArray(parsed) ? parsed : [];
                } catch (e) {
                    console.error("Error parsing in client:", e);
                }
            }

            console.log("Valid answers in client:", validAnswers);
            console.log("Valid answers count:", validAnswers.length);

            setData({
                ...resultData,
                answers: validAnswers,
                userDetail: resultData.userDetail || {
                    fullname: '-',
                    gender: '-',
                    phone: '-',
                    birthdate: '-',
                    address: '-',
                    work: '-',
                    is_married: '-'
                }
            });
            setAnswers(validAnswers);
            setLoading(false);
        } else {
            console.log("No resultData received");
            setLoading(false);
        }
    }, [resultData]);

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

    const formatTimeSpent = (seconds: number | null): string => {
        if (!seconds) return '-';
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes} menit ${remainingSeconds} detik`;
    };

    const getFilteredAnswers = (): AnswerItem[] => {
        if (!answers || !Array.isArray(answers)) return [];
        if (selectedSection === 0) return answers;
        return answers.filter(a => a && a.id && getSectionByQuestionId(a.id) === selectedSection);
    };

    const getAnswersBySection = (): { [key: number]: AnswerItem[] } => {
        const sections: { [key: number]: AnswerItem[] } = {
            1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [], 8: [], 9: []
        };

        if (!answers || !Array.isArray(answers)) return sections;

        answers.forEach(answer => {
            if (answer && answer.id) {
                const section = getSectionByQuestionId(answer.id);
                if (section >= 1 && section <= 9) {
                    sections[section].push(answer);
                }
            }
        });

        return sections;
    };

    // Download Excel Lengkap dengan Data User
    const downloadExcelComplete = (): void => {
        if (!answers || !answers.length || !data) return;

        const sortedAnswers = [...answers].sort((a, b) => a.id - b.id);
        const answersBySection = getAnswersBySection();

        const excelData: any[][] = [
            ['LAPORAN HASIL TES INTELLIGENZ STRUKTUR TEST'],
            [],
            ['A. DATA PESERTA'],
            ['ID Hasil', data.id],
            ['ID User', data.userId || '-'],
            ['Nama Lengkap', formatField(data.userDetail?.fullname) || formatField(data.user?.name)],
            ['Username', formatField(data.user?.username)],
            ['Email', formatField(data.user?.email)],
            ['Jenis Kelamin', formatField(data.userDetail?.gender)],
            ['Status Pernikahan', formatMaritalStatus(data.userDetail?.is_married || '-')],
            ['No. Telepon', formatField(data.userDetail?.phone)],
            ['Tanggal Lahir', formatField(data.userDetail?.birthdate)],
            ['Alamat', formatField(data.userDetail?.address)],
            ['Pekerjaan', formatField(data.userDetail?.work)],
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
            ['C. RINGKASAN JAWABAN PER SECTION'],
            ['Section', 'Judul Section', 'Jumlah Soal', 'Terjawab', 'Belum Terjawab', 'Persentase'],
        ];

        for (let i = 1; i <= 9; i++) {
            const sectionAnswers = answersBySection[i] || [];
            const totalQuestions = getTotalQuestionsInSection(i);
            const percentage = totalQuestions > 0 ? (sectionAnswers.length / totalQuestions) * 100 : 0;
            excelData.push([
                `Section ${i}`,
                getSectionTitle(i),
                totalQuestions,
                sectionAnswers.length,
                totalQuestions - sectionAnswers.length,
                `${percentage.toFixed(1)}%`
            ]);
        }

        excelData.push([], ['D. DETAIL JAWABAN PER SECTION']);

        for (let section = 1; section <= 9; section++) {
            const sectionAnswers = answersBySection[section] || [];
            const sortedSectionAnswers = [...sectionAnswers].sort((a, b) => a.id - b.id);

            if (sortedSectionAnswers.length > 0) {
                excelData.push(
                    [`SECTION ${section} - ${getSectionTitle(section)}`],
                    ['No. Soal', 'Jawaban (Label)', 'Jawaban (Teks)', 'Soal', 'Tipe Soal']
                );

                sortedSectionAnswers.forEach(answer => {
                    const question = getQuestionById(answer.id);
                    const simpleAnswer = getSimpleAnswer(answer, question, section);
                    const questionText = getQuestionText(question);
                    const questionType = (section <= 3 || section === 9) ? 'Pilihan Ganda' :
                        (section >= 7 && section <= 8) ? 'Pilihan Ganda Gambar' : 'Input Teks';

                    excelData.push([
                        answer.id,
                        answer.answer.toUpperCase(),
                        simpleAnswer,
                        questionText,
                        questionType
                    ]);
                });
                excelData.push([]);
            }
        }

        // Hitung total soal keseluruhan (9 sections)
        const totalQuestionsAll = [20, 20, 20, 16, 20, 20, 12, 20, 20].reduce((a, b) => a + b, 0);

        excelData.push(['E. STATISTIK KESELURUHAN']);
        excelData.push(['Total Soal Keseluruhan', totalQuestionsAll.toString()]);
        excelData.push(['Total Soal Terjawab', answers.length]);
        excelData.push(['Persentase Penyelesaian', `${((answers.length / totalQuestionsAll) * 100).toFixed(1)}%`]);

        const ws = XLSX.utils.aoa_to_sheet(excelData);
        ws['!cols'] = [{ wch: 20 }, { wch: 50 }, { wch: 30 }, { wch: 40 }, { wch: 20 }];

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'IST Results');

        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        const fileName = `IST_${data.userDetail?.fullname !== '-' ? data.userDetail?.fullname : data.user?.username || 'User'}_${new Date().toISOString().split('T')[0]}.xlsx`;
        saveAs(blob, fileName);
    };

    const downloadExcelSimple = (): void => {
        if (!answers || !answers.length) return;

        const filteredAnswers = getFilteredAnswers();
        const sortedAnswers = [...filteredAnswers].sort((a, b) => a.id - b.id);

        const excelData: any[][] = [
            ['No. Soal', 'Section', 'Jawaban', 'Teks Jawaban', 'Tipe Soal'],
            ...sortedAnswers.map(item => {
                const section = getSectionByQuestionId(item.id);
                const question = getQuestionById(item.id);
                const answerText = getSimpleAnswer(item, question, section);
                const questionType = (section <= 3 || section === 9) ? 'Pilihan Ganda' :
                    (section >= 7 && section <= 8) ? 'Pilihan Ganda Gambar' : 'Input Teks';
                return [item.id, `Section ${section}`, item.answer.toUpperCase(), answerText, questionType];
            })
        ];

        const ws = XLSX.utils.aoa_to_sheet(excelData);
        ws['!cols'] = [{ wch: 10 }, { wch: 12 }, { wch: 15 }, { wch: 40 }, { wch: 20 }];

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'IST Answers');

        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        const fileName = `IST_Answers_${data?.id || 'results'}_${new Date().toISOString().split('T')[0]}.xlsx`;
        saveAs(blob, fileName);
    };

    const downloadCSV = (): void => {
        if (!answers || !answers.length) return;

        const filteredAnswers = getFilteredAnswers();
        const sortedAnswers = [...filteredAnswers].sort((a, b) => a.id - b.id);

        let csvContent = "No. Soal,Section,Jawaban,Teks Jawaban,Tipe Soal\n";

        sortedAnswers.forEach(item => {
            const section = getSectionByQuestionId(item.id);
            const question = getQuestionById(item.id);
            const answerText = getSimpleAnswer(item, question, section);
            const questionType = (section <= 3 || section === 9) ? 'Pilihan Ganda' :
                (section >= 7 && section <= 8) ? 'Pilihan Ganda Gambar' : 'Input Teks';
            csvContent += `${item.id},Section ${section},${item.answer.toUpperCase()},"${answerText}",${questionType}\n`;
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const fileName = `IST_Answers_${data?.id || 'results'}_${new Date().toISOString().split('T')[0]}.csv`;
        saveAs(blob, fileName);
    };

    const filteredAnswers = getFilteredAnswers();
    const sortedAnswers = [...filteredAnswers].sort((a, b) => a.id - b.id);
    const answersBySection = getAnswersBySection();

    // Hitung total soal keseluruhan
    const totalQuestionsAll = [20, 20, 20, 16, 20, 20, 12, 20, 20].reduce((a, b) => a + b, 0);

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Memuat data hasil tes...</p>
                </div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-center">
                    <p className="text-red-600 text-xl">Data tidak ditemukan</p>
                    <p className="text-gray-500 text-sm mt-2">Silakan periksa kembali data tes</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
                    <h1 className="text-2xl font-bold text-gray-800">
                        Detail Hasil Tes Intelligenz Struktur Test
                    </h1>
                    <div className="flex flex-wrap gap-3">
                        <button
                            onClick={downloadExcelSimple}
                            disabled={!answers.length}
                            className={`font-medium py-2 px-4 rounded-lg transition duration-200 flex items-center gap-2 ${answers.length ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                            Excel (Jawaban)
                        </button>
                        <button
                            onClick={downloadCSV}
                            disabled={!answers.length}
                            className={`font-medium py-2 px-4 rounded-lg transition duration-200 flex items-center gap-2 ${answers.length ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                            CSV
                        </button>
                        <button
                            onClick={downloadExcelComplete}
                            disabled={!answers.length}
                            className={`font-medium py-2 px-4 rounded-lg transition duration-200 flex items-center gap-2 ${answers.length ? 'bg-purple-600 hover:bg-purple-700 text-white' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                            Excel Lengkap + Data User
                        </button>
                    </div>
                </div>

                {/* Data Peserta Section */}
                <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h2 className="text-lg font-semibold text-blue-800 mb-3">👤 Data Peserta</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                            <p className="text-sm text-gray-500">ID Hasil</p>
                            <p className="font-medium text-gray-900">{data.id}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Nama Lengkap</p>
                            <p className="font-medium text-gray-900">{formatField(data.userDetail?.fullname) || formatField(data.user?.name)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Username</p>
                            <p className="font-medium text-gray-900">{formatField(data.user?.username)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Email</p>
                            <p className="font-medium text-gray-900">{formatField(data.user?.email)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Jenis Kelamin</p>
                            <p className="font-medium text-gray-900">{formatField(data.userDetail?.gender)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Status Pernikahan</p>
                            <p className="font-medium text-gray-900">{formatMaritalStatus(data.userDetail?.is_married || '-')}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">No. Telepon</p>
                            <p className="font-medium text-gray-900">{formatField(data.userDetail?.phone)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Tanggal Lahir</p>
                            <p className="font-medium text-gray-900">{formatField(data.userDetail?.birthdate)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Alamat</p>
                            <p className="font-medium text-gray-900">{formatField(data.userDetail?.address)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Pekerjaan</p>
                            <p className="font-medium text-gray-900">{formatField(data.userDetail?.work)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Status Tes</p>
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${data.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                {data.status === 'completed' ? 'Selesai' : 'Dalam Proses'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Metadata Section */}
                <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-800 mb-3">📋 Metadata Tes</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm text-gray-500">Session ID</p>
                            <p className="font-mono text-sm text-gray-900">{data.sessionId}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">ID Psikotes</p>
                            <p className="font-mono text-sm text-gray-900">{data.psikotesId}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Dimulai</p>
                            <p className="text-sm text-gray-900">{formatDate(data.startedAt)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Selesai</p>
                            <p className="text-sm text-gray-900">{formatDate(data.completedAt)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Waktu Pengerjaan</p>
                            <p className="text-sm text-gray-900">{formatTimeSpent(data.timeSpent)}</p>
                        </div>
                        {data.voucherCode && (
                            <div>
                                <p className="text-sm text-gray-500">Voucher Code</p>
                                <p className="text-sm text-gray-900">{data.voucherCode}</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Jawaban Section */}
                <div className="mb-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-3">📝 Jawaban Peserta</h2>

                    {answers.length === 0 ? (
                        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <p className="text-yellow-800">Belum ada jawaban yang tersimpan atau data jawaban sedang diproses.</p>
                            <p className="text-yellow-600 text-sm mt-1">Total soal terjawab: {answers.length} dari {totalQuestionsAll} soal</p>
                        </div>
                    ) : (
                        <>
                            <p className="text-sm text-gray-600 mb-3">Total soal terjawab: {answers.length} dari {totalQuestionsAll} soal ({((answers.length / totalQuestionsAll) * 100).toFixed(1)}%)</p>

                            {/* Section Statistics */}
                            <div className="grid grid-cols-2 md:grid-cols-5 lg:grid-cols-9 gap-2 mb-6">
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(section => {
                                    const sectionAnswers = answersBySection[section] || [];
                                    const totalQuestions = getTotalQuestionsInSection(section);
                                    const percentage = totalQuestions > 0 ? (sectionAnswers.length / totalQuestions) * 100 : 0;

                                    return (
                                        <div key={section}
                                            onClick={() => setSelectedSection(section)}
                                            className={`p-2 rounded-lg border text-center cursor-pointer transition ${selectedSection === section ? 'bg-green-100 border-green-500' : 'bg-gray-50 hover:bg-gray-100'}`}
                                        >
                                            <p className="text-xs font-bold">Section {section}</p>
                                            <p className="text-sm font-bold">{sectionAnswers.length}/{totalQuestions}</p>
                                            <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                                                <div className="bg-green-500 rounded-full h-1" style={{ width: `${percentage}%` }} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Filter Section */}
                            <div className="mb-6 flex gap-2 flex-wrap">
                                <button
                                    onClick={() => setSelectedSection(0)}
                                    className={`px-4 py-2 rounded-lg font-medium transition ${selectedSection === 0 ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                                >
                                    Semua Section
                                </button>
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(section => (
                                    <button
                                        key={section}
                                        onClick={() => setSelectedSection(section)}
                                        className={`px-4 py-2 rounded-lg font-medium transition ${selectedSection === section ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                                    >
                                        Section {section}
                                    </button>
                                ))}
                            </div>

                            {/* Answers Table */}
                            <div className="overflow-x-auto">
                                <table className="min-w-full bg-white border border-gray-200">
                                    <thead className="bg-gray-100">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider border-b">No. Soal</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider border-b">Section</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider border-b">Jawaban</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider border-b">Teks Jawaban</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {sortedAnswers.map((item) => {
                                            const section = getSectionByQuestionId(item.id);
                                            const question = getQuestionById(item.id);
                                            const answerText = getSimpleAnswer(item, question, section);
                                            return (
                                                <tr key={item.id} className="hover:bg-gray-50">
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.id}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                                                            Section {section}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-900">
                                                        <span className="font-mono font-bold">{item.answer.toUpperCase()}</span>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-600">
                                                        {answerText}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </div>

                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800">
                        <span className="font-semibold">Informasi:</span> Data jawaban tes Intelligenz Struktur Test terdiri dari 9 section dengan total {totalQuestionsAll} soal.
                        {answers.length > 0 && ` Saat ini terlihat ${answers.length} jawaban yang terekam (${((answers.length / totalQuestionsAll) * 100).toFixed(1)}% dari total soal).`}
                        {answers.length === 0 && " Belum ada jawaban yang terekam untuk tes ini."}
                    </p>
                </div>
            </div>
        </div>
    );
}