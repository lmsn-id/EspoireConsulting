import { Clock, AlertCircle } from 'lucide-react';
import Webcam from 'react-webcam';

interface IntelligenzHeaderProps {
    sectionTimer?: Record<number, number>;
    timer?: string | number | null;
    timeLeft: number | null;
    oncam?: boolean;
    cameraPermission: boolean | null;
    webcamRef: React.RefObject<Webcam | null>;
    answeredCount: number;
    totalQuestions: number;
    progressPercentage: number;
    currentQuestionIndex: number; // Ini adalah index lokal dalam section (0-19, 0-19, 0-19)
    currentSection?: {
        id: number;
        title: string;
        startQuestionId: number;
        endQuestionId: number;
    } | null;
    storedAnswers: Array<{ questionId: number; answer: string | number | null }>;
    onQuestionClick: (index: number) => void;
    sectionTimerExpired?: boolean;
}

export const IntelligenzHeader = ({
    timer,
    timeLeft,
    oncam,
    cameraPermission,
    webcamRef,
    answeredCount,
    totalQuestions,
    progressPercentage,
    currentQuestionIndex,
    currentSection,
    storedAnswers,
    onQuestionClick,
    sectionTimerExpired,
    sectionTimer
}: IntelligenzHeaderProps) => {
    // Format waktu
    const formatTime = (seconds: number | null): string => {
        if (seconds === null || seconds < 0) return "00:00";
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Hitung progress section
    const sectionStart = currentSection?.startQuestionId || 1;
    const sectionEnd = currentSection?.endQuestionId || totalQuestions;
    const sectionQuestions = sectionEnd - sectionStart + 1;
    const sectionAnswered = storedAnswers.filter(
        a => a.questionId >= sectionStart && a.questionId <= sectionEnd && a.answer !== null && a.answer !== ''
    ).length;

    // Tentukan warna timer berdasarkan status
    const getTimerColor = () => {
        if (sectionTimerExpired) return '#EF4444'; // Merah jika expired
        if (timeLeft !== null && timeLeft < 60) return '#F59E0B'; // Kuning jika kurang dari 1 menit
        return '#8A9A7A'; // Hijau default
    };

    const getTimerBackgroundColor = () => {
        if (sectionTimerExpired) return '#FEE2E2'; // Background merah muda jika expired
        if (timeLeft !== null && timeLeft < 60) return '#FEF3C7'; // Background kuning jika kurang dari 1 menit
        return '#8A9A7A10'; // Background default
    };

    // Hitung nomor soal global berdasarkan section dan index lokal
    const getGlobalQuestionNumber = (localIndex: number): number => {
        if (!currentSection) return localIndex + 1;
        return currentSection.startQuestionId + localIndex;
    };

    // Handler untuk klik navigator - konversi dari nomor global ke index lokal
    const handleNavigatorClick = (globalQuestionNumber: number) => {
        if (!currentSection) return;

        // Hitung index lokal berdasarkan nomor global
        const localIndex = globalQuestionNumber - currentSection.startQuestionId;

        // Pastikan index valid (dalam range section ini)
        if (localIndex >= 0 && localIndex < totalQuestions) {
            onQuestionClick(localIndex);
        }
    };

    return (
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl p-4 md:p-6 mb-4 sticky top-4 z-10 max-h-60 overflow-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                <div className="flex items-center gap-4 w-full md:w-auto">
                    {timer && timeLeft !== null && (
                        <div
                            className="flex items-center gap-2 px-3 py-2 rounded-xl transition-colors duration-300"
                            style={{
                                backgroundColor: getTimerBackgroundColor(),
                                border: sectionTimerExpired ? '1px solid #EF4444' : 'none'
                            }}
                        >
                            <Clock className="w-5 h-5" style={{ color: getTimerColor() }} />
                            <span className="font-mono text-xl font-bold" style={{ color: getTimerColor() }}>
                                {formatTime(timeLeft)}
                            </span>
                        </div>
                    )}

                    {/* Info Section */}
                    {currentSection && (
                        <div className="text-sm text-gray-600">
                            <span className="font-medium">Section {currentSection.id}</span>
                            <span className="mx-2">•</span>
                            <span>Soal {getGlobalQuestionNumber(currentQuestionIndex)}</span>
                        </div>
                    )}
                </div>

                {/* Camera */}
                {oncam && cameraPermission && (
                    <div className="relative">
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                        <div className="w-32 h-24 rounded-xl overflow-hidden border-2" style={{ borderColor: '#8A9A7A' }}>
                            <Webcam
                                ref={webcamRef}
                                audio={false}
                                className="object-cover w-full h-full"
                                mirrored={true}
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* Warning jika waktu habis */}
            {sectionTimerExpired && (
                <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-xs text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        Waktu untuk section ini telah habis. Anda akan segera dilanjutkan ke section berikutnya.
                    </p>
                </div>
            )}

            <div className="space-y-2">
                <div className="flex justify-between text-sm">
                    <span className="font-medium text-gray-600">Progress Section</span>
                    <span className="font-medium" style={{ color: '#8A9A7A' }}>
                        {answeredCount}/{totalQuestions}
                    </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                        className="h-3 rounded-full transition-all duration-300"
                        style={{ width: `${progressPercentage}%`, backgroundColor: '#8A9A7A' }}
                    />
                </div>
            </div>

            {/* Section Progress */}
            {currentSection && (
                <div className="mt-2">
                    <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-gray-600">
                            Soal {currentSection.startQuestionId} - {currentSection.endQuestionId}
                        </span>
                        <span className="font-medium" style={{ color: '#8A9A7A' }}>
                            {sectionAnswered}/{sectionQuestions}
                        </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                            className="h-2 rounded-full transition-all duration-300"
                            style={{ width: `${(sectionAnswered / sectionQuestions) * 100}%`, backgroundColor: '#8A9A7A' }}
                        />
                    </div>
                </div>
            )}

            {/* Question Navigator - Tampilkan hanya soal dalam section ini */}
            <div className="mt-4">
                <p className="text-xs font-medium text-gray-500 mb-2 text-center">
                    Soal Section {currentSection?.id}
                </p>
                <div className="flex flex-wrap gap-2 justify-center max-h-32 overflow-y-auto">
                    {currentSection && Array.from({ length: totalQuestions }).map((_, index) => {
                        // Hitung nomor soal global
                        const globalQuestionNumber = currentSection.startQuestionId + index;

                        // Hanya tampilkan soal dalam section ini
                        if (globalQuestionNumber > currentSection.endQuestionId) return null;

                        const isAnswered = storedAnswers.some(a => a.questionId === globalQuestionNumber && a.answer !== null && a.answer !== '');
                        const isCurrent = currentQuestionIndex === index;

                        return (
                            <button
                                key={globalQuestionNumber}
                                onClick={() => handleNavigatorClick(globalQuestionNumber)}
                                className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-medium transition-all
                                    ${isCurrent ? 'ring-2 ring-offset-2' : ''}
                                `}
                                style={{
                                    backgroundColor: isAnswered ? '#8A9A7A' : 'white',
                                    borderColor: isCurrent ? '#4A5B3A' : (isAnswered ? '#8A9A7A' : '#E5E7EB'),
                                    borderWidth: '2px',
                                    color: isAnswered ? 'white' : '#374151',
                                    opacity: sectionTimerExpired ? 0.7 : 1
                                }}
                            >
                                {globalQuestionNumber}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Info Section */}
            <div className="flex gap-4 mt-3 text-xs text-gray-500 justify-center">
                <div className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#8A9A7A' }}></div>
                    <span>Terjawab</span>
                </div>
                <div className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded-full border-2 border-gray-300 bg-white"></div>
                    <span>Belum</span>
                </div>
            </div>

            {currentSection && (
                <div className="mt-2 text-xs text-gray-400 text-center">
                    <span>
                        Batas waktu: {
                            typeof sectionTimer === "object"
                                ? sectionTimer?.[currentSection.id as keyof typeof sectionTimer]
                                : sectionTimer || 6
                        } menit
                    </span>
                </div>
            )}
        </div>
    );
};

// Tambahkan konstanta SECTION_TIMES di luar komponen atau impor dari file utama
