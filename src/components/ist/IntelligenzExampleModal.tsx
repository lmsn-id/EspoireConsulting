"use client";

import { useState, useEffect, useRef } from 'react';
import { BookOpen, Lightbulb, ChevronRight, GraduationCap, FileText, CheckCircle, XCircle, Type, ListChecks, Image as ImageIcon, Clock } from 'lucide-react';
import Image from 'next/image';

interface Example {
    question: string;
    options: Record<string, string>;
    correctAnswer: string;
    explanation: string;
}

interface IntelligenzExampleModalProps {
    title: string;
    examples: Example[];
    waitTimeSeconds?: number; // Waktu tunggu dalam detik sebelum bisa lanjut
    onComplete: () => void;
}

export const IntelligenzExampleModal = ({ title, examples, waitTimeSeconds, onComplete }: IntelligenzExampleModalProps) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [textAnswer, setTextAnswer] = useState<string>('');
    const [showResult, setShowResult] = useState(false);
    const [timer, setTimer] = useState<NodeJS.Timeout | null>(null);
    const [isTextInput, setIsTextInput] = useState(false);
    const [isImageQuestion, setIsImageQuestion] = useState(false);
    const [waitTimeLeft, setWaitTimeLeft] = useState<number | null>(waitTimeSeconds || null);
    const [canProceed, setCanProceed] = useState(waitTimeSeconds === 0 || !waitTimeSeconds);
    const textInputRef = useRef<HTMLInputElement>(null);

    const currentExample = examples[currentIndex];
    const isLastExample = currentIndex === examples.length - 1;

    // Timer untuk wait time (3 menit menghafal)
    useEffect(() => {
        if (!waitTimeSeconds || waitTimeSeconds <= 0 || waitTimeLeft === null) return;
        if (waitTimeLeft <= 0) {
            setCanProceed(true);
            return;
        }

        const waitTimer = setInterval(() => {
            setWaitTimeLeft(prev => {
                if (prev === null || prev <= 1) {
                    clearInterval(waitTimer);
                    setCanProceed(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(waitTimer);
    }, [waitTimeSeconds, waitTimeLeft]);

    // Format waktu
    const formatWaitTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Check if current example is text input or image-based
    useEffect(() => {
        if (!currentExample) return;

        const hasOptions = currentExample.options && Object.keys(currentExample.options).length > 0;

        const isImage = Boolean(
            currentExample.question && (
                currentExample.question.match(/\.(png|jpg|jpeg|gif|webp|svg)$/i) !== null ||
                currentExample.question.includes('/assets/')
            )
        );
        setIsImageQuestion(isImage && hasOptions);
        setIsTextInput(!hasOptions);
        setSelectedAnswer(null);
        setTextAnswer('');
        setShowResult(false);

        if (!hasOptions && textInputRef.current) {
            setTimeout(() => textInputRef.current?.focus(), 100);
        }
    }, [currentIndex, currentExample]);

    // Cleanup timer on unmount
    useEffect(() => {
        return () => {
            if (timer) clearTimeout(timer);
        };
    }, [timer]);

    const handleSelectAnswer = (answer: string) => {
        if (showResult || !canProceed) return;
        setSelectedAnswer(answer);
        evaluateAnswer(answer);
    };

    const handleTextInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (showResult || !canProceed) return;
        setTextAnswer(e.target.value);
    };

    const handleTextInputSubmit = () => {
        if (showResult || !canProceed || !textAnswer.trim()) return;
        evaluateAnswer(textAnswer.trim());
    };

    const handleTextInputKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && textAnswer.trim() && canProceed) {
            handleTextInputSubmit();
        }
    };

    const evaluateAnswer = (answer: string) => {
        setShowResult(true);

        let isAnswerCorrect = false;

        if (isTextInput) {
            const userAnswer = answer.toLowerCase().trim();
            const correctAnswer = currentExample.correctAnswer.toLowerCase().trim();
            isAnswerCorrect = userAnswer === correctAnswer;
        } else {
            isAnswerCorrect = answer === currentExample.correctAnswer;
        }

        const newTimer = setTimeout(() => {
            if (isLastExample) {
                onComplete();
            } else {
                setCurrentIndex(prev => prev + 1);
                setSelectedAnswer(null);
                setTextAnswer('');
                setShowResult(false);
            }
        }, 3000);

        setTimer(newTimer);
    };

    const handleSkip = () => {
        if (timer) clearTimeout(timer);

        if (isLastExample) {
            onComplete();
        } else {
            setCurrentIndex(prev => prev + 1);
            setSelectedAnswer(null);
            setTextAnswer('');
            setShowResult(false);
        }
    };

    const isCorrect = () => {
        if (isTextInput) {
            const userAnswer = textAnswer.toLowerCase().trim();
            const correctAnswer = currentExample.correctAnswer.toLowerCase().trim();
            return userAnswer === correctAnswer;
        } else {
            return selectedAnswer === currentExample.correctAnswer;
        }
    };

    const getCorrectAnswerDisplay = () => {
        if (isTextInput) {
            return currentExample.correctAnswer;
        } else {
            const correctOption = currentExample.options[currentExample.correctAnswer];
            return `${currentExample.correctAnswer.toUpperCase()}. ${correctOption || currentExample.correctAnswer}`;
        }
    };

    const getExplanation = () => {
        return currentExample.explanation;
    };

    const hasAnswer = () => {
        if (isTextInput) {
            return textAnswer.trim().length > 0;
        } else {
            return selectedAnswer !== null;
        }
    };

    const correct = isCorrect();
    const hasAnswered = hasAnswer();
    const optionLabels = ['A', 'B', 'C', 'D', 'E'];

    if (!currentExample) {
        return (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-2xl max-w-4xl w-full mx-auto shadow-2xl p-8 text-center">
                    <p className="text-red-500">Error: Data contoh tidak lengkap</p>
                    <button
                        onClick={onComplete}
                        className="mt-4 px-6 py-2 bg-green-600 text-white rounded-lg"
                    >
                        Lanjutkan
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-4xl w-full mx-auto shadow-2xl flex flex-col max-h-[85vh]">
                {/* Header */}
                <div className="p-8 pb-4 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-full" style={{ backgroundColor: '#4a5c4420' }}>
                            <BookOpen className="w-6 h-6" style={{ color: '#4a5c44' }} />
                        </div>
                        <div className="flex-1">
                            <h2 className="text-2xl font-bold" style={{ color: '#4a5c44' }}>
                                {title}
                            </h2>
                            <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                                {isTextInput ? (
                                    <Type className="w-4 h-4" />
                                ) : isImageQuestion ? (
                                    <ImageIcon className="w-4 h-4" />
                                ) : (
                                    <ListChecks className="w-4 h-4" />
                                )}
                                {isTextInput ? 'Soal Input Teks' : isImageQuestion ? 'Soal Pilihan Ganda Gambar' : 'Soal Pilihan Ganda'} - Contoh {currentIndex + 1} dari {examples.length}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            {waitTimeLeft !== null && !canProceed && (
                                <div className="px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-700 flex items-center gap-1">
                                    <Clock className="w-4 h-4" />
                                    {formatWaitTime(waitTimeLeft)}
                                </div>
                            )}
                            <div className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100" style={{ color: '#4a5c44' }}>
                                {currentIndex + 1}/{examples.length}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="p-8 pt-6 overflow-y-auto flex-1">
                    {/* Question - Text based */}
                    {!isImageQuestion && !isTextInput && (
                        <div className="mb-8">
                            <h3 className="text-lg font-semibold mb-4" style={{ color: '#4a5c44' }}>
                                Soal:
                            </h3>
                            <div className="p-6 rounded-xl bg-gray-50 border border-gray-200">
                                <p className="text-gray-700 text-lg">{currentExample.question}</p>
                            </div>
                        </div>
                    )}

                    {/* Question - Image based */}
                    {isImageQuestion && (
                        <div className="mb-8">
                            <h3 className="text-lg font-semibold mb-4" style={{ color: '#4a5c44' }}>
                                Soal:
                            </h3>
                            <div className="p-6 rounded-xl bg-gray-50 border border-gray-200 flex justify-center">
                                <div className="relative w-full max-w-md h-64">
                                    <Image
                                        src={currentExample.question}
                                        alt="Soal gambar"
                                        fill
                                        className="object-contain"
                                        unoptimized
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                    {/* Question - Text Input */}
                    {isTextInput && (
                        <div className="mb-8">
                            <h3 className="text-lg font-semibold mb-4" style={{ color: '#4a5c44' }}>
                                Soal:
                            </h3>
                            <div className="p-6 rounded-xl bg-gray-50 border border-gray-200">
                                <div
                                    className="text-gray-700 text-lg"
                                    style={{ whiteSpace: 'pre-line' }}
                                >
                                    {currentExample.question}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Options - Multiple Choice Text */}
                    {!isTextInput && !isImageQuestion && (
                        <div className="mb-8">
                            <h3 className="text-lg font-semibold mb-4" style={{ color: '#4a5c44' }}>
                                Pilihan Jawaban:
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {Object.entries(currentExample.options).map(([key, value]) => {
                                    const isSelected = selectedAnswer === key;
                                    const isCorrectAnswer = key === currentExample.correctAnswer;
                                    const showFeedback = showResult && hasAnswered;

                                    let buttonStyle = {};
                                    let borderStyle = {};

                                    if (showFeedback) {
                                        if (isCorrectAnswer) {
                                            buttonStyle = { backgroundColor: '#4a5c4420' };
                                            borderStyle = { borderColor: '#4a5c44' };
                                        } else if (isSelected && !isCorrectAnswer) {
                                            buttonStyle = { backgroundColor: '#FEE2E2' };
                                            borderStyle = { borderColor: '#EF4444' };
                                        } else {
                                            buttonStyle = { backgroundColor: 'white' };
                                            borderStyle = { borderColor: '#E5E7EB' };
                                        }
                                    } else {
                                        buttonStyle = isSelected ? { backgroundColor: '#4a5c4420' } : { backgroundColor: 'white' };
                                        borderStyle = isSelected ? { borderColor: '#4a5c44' } : { borderColor: '#E5E7EB' };
                                    }

                                    return (
                                        <button
                                            key={key}
                                            onClick={() => handleSelectAnswer(key)}
                                            disabled={showResult || !canProceed}
                                            className="p-4 rounded-xl border-2 flex items-center gap-3 transition-all disabled:cursor-not-allowed hover:shadow-md"
                                            style={{ ...buttonStyle, ...borderStyle }}
                                        >
                                            <span
                                                className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white font-bold"
                                                style={{
                                                    backgroundColor: showFeedback && isCorrectAnswer ? '#4a5c44' :
                                                        (showFeedback && isSelected && !isCorrectAnswer ? '#EF4444' : '#66785f')
                                                }}
                                            >
                                                {key.toUpperCase()}
                                            </span>
                                            <span className="flex-1 text-left text-gray-700">{value}</span>
                                            {showFeedback && isCorrectAnswer && (
                                                <CheckCircle className="w-5 h-5" style={{ color: '#4a5c44' }} />
                                            )}
                                            {showFeedback && isSelected && !isCorrectAnswer && (
                                                <XCircle className="w-5 h-5 text-red-500" />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Options - Multiple Choice Image */}
                    {!isTextInput && isImageQuestion && (
                        <div className="mb-8">
                            <h3 className="text-lg font-semibold mb-4" style={{ color: '#4a5c44' }}>
                                Pilihan Jawaban:
                            </h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                                {Object.entries(currentExample.options).map(([key, value], idx) => {
                                    const isSelected = selectedAnswer === key;
                                    const isCorrectAnswer = key === currentExample.correctAnswer;
                                    const showFeedback = showResult && hasAnswered;

                                    let buttonStyle = {};
                                    let borderStyle = {};

                                    if (showFeedback) {
                                        if (isCorrectAnswer) {
                                            buttonStyle = { backgroundColor: '#4a5c4420' };
                                            borderStyle = { borderColor: '#4a5c44' };
                                        } else if (isSelected && !isCorrectAnswer) {
                                            buttonStyle = { backgroundColor: '#FEE2E2' };
                                            borderStyle = { borderColor: '#EF4444' };
                                        } else {
                                            buttonStyle = { backgroundColor: 'white' };
                                            borderStyle = { borderColor: '#E5E7EB' };
                                        }
                                    } else {
                                        buttonStyle = isSelected ? { backgroundColor: '#4a5c4420' } : { backgroundColor: 'white' };
                                        borderStyle = isSelected ? { borderColor: '#4a5c44', borderWidth: '3px' } : { borderColor: '#E5E7EB' };
                                    }

                                    return (
                                        <button
                                            key={key}
                                            onClick={() => handleSelectAnswer(key)}
                                            disabled={showFeedback || !canProceed}
                                            className="p-3 rounded-xl border-2 transition-all disabled:cursor-not-allowed hover:shadow-md text-center"
                                            style={{ ...buttonStyle, ...borderStyle }}
                                        >
                                            <span
                                                className="inline-flex w-8 h-8 rounded-full items-center justify-center text-white font-bold text-sm mb-2"
                                                style={{
                                                    backgroundColor: showFeedback && isCorrectAnswer ? '#4a5c44' :
                                                        (showFeedback && isSelected && !isCorrectAnswer ? '#EF4444' : '#66785f')
                                                }}
                                            >
                                                {optionLabels[idx]}
                                            </span>
                                            <div className="relative w-full h-32 bg-gray-50 rounded-lg overflow-hidden">
                                                <Image
                                                    src={String(value)}
                                                    alt={`Opsi ${optionLabels[idx]}`}
                                                    fill
                                                    className="object-contain p-2"
                                                    unoptimized
                                                />
                                            </div>
                                            {showFeedback && isCorrectAnswer && (
                                                <CheckCircle className="w-5 h-5 mx-auto mt-2" style={{ color: '#4a5c44' }} />
                                            )}
                                            {showFeedback && isSelected && !isCorrectAnswer && (
                                                <XCircle className="w-5 h-5 mx-auto mt-2 text-red-500" />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Input Text untuk Jawaban */}
                    {isTextInput && (
                        <div className="mb-8">
                            <h3 className="text-lg font-semibold mb-4" style={{ color: '#4a5c44' }}>
                                Jawaban Anda:
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <input
                                        ref={textInputRef}
                                        type="text"
                                        value={textAnswer}
                                        onChange={handleTextInputChange}
                                        onKeyPress={handleTextInputKeyPress}
                                        disabled={showResult || !canProceed}
                                        placeholder="Ketik jawaban Anda di sini..."
                                        className="w-full px-4 py-3 text-base border-2 border-gray-300 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
                                    />
                                    <p className="text-xs text-gray-500 mt-2">
                                        Masukkan jawaban Anda (bisa berupa kata, frasa, atau kalimat singkat)
                                    </p>
                                </div>

                                {!showResult && canProceed && (
                                    <button
                                        onClick={handleTextInputSubmit}
                                        disabled={!textAnswer.trim()}
                                        className="px-6 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Submit Jawaban
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Wait Time Information */}
                    {waitTimeLeft !== null && !canProceed && (
                        <div className="mb-6 p-4 rounded-lg bg-orange-50 border border-orange-200">
                            <div className="flex items-start gap-2">
                                <Clock className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                                <div className="text-sm text-orange-700">
                                    <p className="font-semibold mb-1">⏳ Waktu Menghafal:</p>
                                    <p>Silahkan hafalkan kata-kata di atas selama {formatWaitTime(waitTimeLeft)}. Setelah waktu habis, Anda akan bisa melanjutkan ke soal.</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Result */}
                    {showResult && hasAnswered && (
                        <div className="mb-6 p-6 rounded-xl border-2" style={{
                            backgroundColor: correct ? '#4a5c4420' : '#FEE2E2',
                            borderColor: correct ? '#4a5c44' : '#EF4444'
                        }}>
                            <div className="flex items-start gap-3">
                                {correct ? (
                                    <CheckCircle className="w-6 h-6" style={{ color: '#4a5c44' }} />
                                ) : (
                                    <XCircle className="w-6 h-6 text-red-500" />
                                )}
                                <div className="flex-1">
                                    <h4 className="font-bold mb-2" style={{ color: correct ? '#4a5c44' : '#991B1B' }}>
                                        {correct ? 'Jawaban Benar!' : 'Jawaban Kurang Tepat'}
                                    </h4>
                                    <p className="text-gray-700 mb-3 whitespace-pre-line">
                                        {getExplanation()}
                                    </p>
                                    <div className="flex items-center gap-2 text-sm">
                                        <GraduationCap className="w-4 h-4" style={{ color: '#4a5c44' }} />
                                        <span>
                                            <span className="font-semibold">Jawaban yang benar: </span>
                                            <span className="font-bold" style={{ color: '#4a5c44' }}>
                                                {getCorrectAnswerDisplay()}
                                            </span>
                                        </span>
                                    </div>
                                    {!correct && !isTextInput && selectedAnswer && !isImageQuestion && (
                                        <div className="mt-2 text-sm text-gray-500">
                                            <span className="font-semibold">Jawaban Anda: </span>
                                            {selectedAnswer.toUpperCase()}. {currentExample.options[selectedAnswer]}
                                        </div>
                                    )}
                                    {!correct && !isTextInput && selectedAnswer && isImageQuestion && (
                                        <div className="mt-2 text-sm text-gray-500">
                                            <span className="font-semibold">Jawaban Anda: </span>
                                            {selectedAnswer.toUpperCase()}
                                        </div>
                                    )}
                                    {!correct && isTextInput && textAnswer && (
                                        <div className="mt-2 text-sm text-gray-500">
                                            <span className="font-semibold">Jawaban Anda: </span>
                                            "{textAnswer}"
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Information for text input */}
                    {isTextInput && !showResult && canProceed && (
                        <div className="mb-6 p-4 rounded-lg bg-blue-50 border border-blue-200">
                            <div className="flex items-start gap-2">
                                <Lightbulb className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                                <div className="text-sm text-blue-700">
                                    <p className="font-semibold mb-1">Petunjuk:</p>
                                    <p>Baca soal dengan teliti, lalu ketik jawaban Anda pada kolom di atas. Klik "Submit Jawaban" atau tekan Enter untuk melihat pembahasan.</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Information for image multiple choice */}
                    {isImageQuestion && !showResult && canProceed && (
                        <div className="mb-6 p-4 rounded-lg bg-purple-50 border border-purple-200">
                            <div className="flex items-start gap-2">
                                <ImageIcon className="w-5 h-5 text-purple-500 shrink-0 mt-0.5" />
                                <div className="text-sm text-purple-700">
                                    <p className="font-semibold mb-1">Petunjuk:</p>
                                    <p>Klik pada salah satu gambar pilihan yang menurut Anda merupakan susunan yang tepat dari potongan-potongan gambar di atas.</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Progress Bar */}
                    {showResult && hasAnswered && (
                        <div className="mt-4">
                            <div className="flex justify-between text-xs mb-1 text-gray-500">
                                <span>Lanjut ke contoh berikutnya dalam 3 detik...</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-1.5">
                                <div
                                    className="h-1.5 rounded-full transition-all duration-300"
                                    style={{
                                        width: '100%',
                                        backgroundColor: '#4a5c44',
                                        animation: 'shrink 3s linear forwards'
                                    }}
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-8 pt-4 border-t border-gray-200">
                    <div className="flex justify-between items-center">
                        <p className="text-sm text-gray-500">
                            <Lightbulb className="w-4 h-4 inline mr-1" />
                            {!canProceed ? 'Harap tunggu waktu menghafal selesai' : (isTextInput ? 'Baca soal, ketik jawaban, lalu klik Submit' : isImageQuestion ? 'Klik pada gambar pilihan yang benar' : 'Pilih jawaban untuk melihat pembahasan')}
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={handleSkip}
                                disabled={!canProceed}
                                className={`px-6 py-2 font-medium rounded-xl transition-all ${canProceed ? 'text-gray-600 hover:bg-gray-100' : 'text-gray-400 cursor-not-allowed'}`}
                            >
                                {isLastExample ? 'Selesai' : 'Skip'}
                            </button>
                            {showResult && hasAnswered && canProceed && (
                                <button
                                    onClick={handleSkip}
                                    className="px-8 py-2 text-white font-semibold rounded-xl hover:shadow-lg transition-all flex items-center gap-2"
                                    style={{ backgroundColor: '#4a5c44' }}
                                >
                                    {isLastExample ? 'Mulai Tes' : 'Lanjut'}
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes shrink {
                    from {
                        width: 100%;
                    }
                    to {
                        width: 0%;
                    }
                }
            `}</style>
        </div>
    );
};