"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useForm } from "react-hook-form";
import Webcam from "react-webcam";
import { useIntelligenzStrukturTestStore } from "./intelligenzstrukturtestStore";
import {
    intelligenzstrukturtest1,
    intelligenzstrukturtest2,
    intelligenzstrukturtest3,
    intelligenzstrukturtest4,
    intelligenzstrukturtest5,
    intelligenzstrukturtest6,
    intelligenzstrukturtest7,
    intelligenzstrukturtest8,
    intelligenzstrukturtest9,
    questions1,
    questions2,
    questions3,
    questions4,
    questions5,
    questions6,
    questions7,
    questions8,
    questions9,
} from "./question";
import type {
    IntelligenzStrukturTestAnswerItem,
    IntelligenzStrukturTestDeviceInfo,
    IntelligenzStrukturTestProps,
    IntelligenzStrukturTestFormValues,
    IntelligenzStrukturTestVoucherState
} from "@/types/intelligenzstrukturtest";
import { section1Examples, section2Examples, section3Examples, section4Examples, section5Examples, section6Examples, section7Examples, section8Examples, section9Examples } from "./exampletes";
import { VoucherModal } from '@/components/psikotes/VoucherModal';
import { UrlVoucherModal } from '@/components/psikotes/UrlVoucherModal';
import { IntelligenzRulesModal } from '@/components/ist/IntelligenzRulesModal';
import { IntelligenzInstructionsModal } from '@/components/ist/IntelligenzInstructionsModal';
import { IntelligenzExampleModal } from "@/components/ist/IntelligenzExampleModal";
import { IntelligenzHeader } from '@/components/ist/IntelligenzHeader';
import { WarningModal } from '@/components/psikotes/WarningModal';
import { CompletedModal } from '@/components/psikotes/CompletedModal';
import { ChevronLeft, ChevronRight, Clock, BookOpen } from 'lucide-react';
import Image from 'next/image';

const SECTION_TIMES: Record<number, number> = {
    1: 6,
    2: 6,
    3: 7,
    4: 8,
    5: 10,
    6: 10,
    7: 7,
    8: 9,
    9: 5,
};

const sectionQuestions = {
    1: questions1,
    2: questions2,
    3: questions3,
    4: questions4,
    5: questions5,
    6: questions6,
    7: questions7,
    8: questions8,
    9: questions9,
};

const SECTION_QUESTION_TYPES = {
    1: 'multiple-choice',
    2: 'multiple-choice',
    3: 'multiple-choice',
    4: 'text-input',
    5: 'text-input',
    6: 'text-input',
    7: 'image-multiple-choice',
    8: 'image-multiple-choice',
    9: 'multiple-choice',
};

const hasQuestion = (question: any): question is {
    id: number;
    question: string;
    options: Record<string, string>
} => {
    return question && typeof question === 'object' && 'question' in question;
};

type QuestionType = {
    id: number;
    question: string;
    options?: Record<string, string>;
};

// Key untuk localStorage
const STORAGE_KEYS = {
    SECTION_EXAMPLES_COMPLETED: 'intelligenz_section_examples_completed',
    CURRENT_SECTION: 'intelligenz_current_section',
    CURRENT_QUESTION_INDEX: 'intelligenz_current_question_index',
    SECTION_ANSWERS: 'intelligenz_section_answers',
    TEST_STARTED: 'intelligenz_test_started'
};

// Komponen untuk tampilan hafalan
const MemorizationView = ({
    memorizationData,
    onTimeComplete
}: {
    memorizationData: { question: string; timeToMemorize: number };
    onTimeComplete: () => void;
}) => {
    const [timeLeft, setTimeLeft] = useState(memorizationData.timeToMemorize);
    const [isTimeUp, setIsTimeUp] = useState(false);

    useEffect(() => {
        if (timeLeft <= 0) {
            setIsTimeUp(true);
            onTimeComplete();
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft(prev => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft, onTimeComplete]);

    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="h-full w-full flex items-center justify-center p-8">
            <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-10 max-w-4xl w-full mx-auto">
                <div className="text-center mb-8">
                    <div className="inline-flex p-3 rounded-full bg-orange-100 mb-4">
                        <BookOpen className="w-8 h-8 text-orange-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Tahap Menghafal - Section 9</h2>
                    <p className="text-gray-600">Silahkan hafalkan kata-kata di bawah ini dengan seksama sebelum mengerjakan contoh soal</p>
                </div>

                <div className="mb-8 p-6 rounded-xl bg-linear-to-r from-orange-50 to-orange-100 border-2 border-orange-200">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Clock className="w-7 h-7 text-orange-600" />
                            <span className="font-semibold text-orange-800 text-lg">Waktu Menghafal:</span>
                        </div>
                        <div className={`text-3xl font-bold ${timeLeft <= 30 ? 'text-red-600 animate-pulse' : 'text-orange-600'}`}>
                            {formatTime(timeLeft)}
                        </div>
                    </div>
                    <div className="mt-3 text-sm text-orange-700 bg-orange-50 p-2 rounded-lg">
                        ⏰ Anda akan otomatis masuk ke soal setelah waktu habis
                    </div>
                </div>

                {/* Content to Memorize */}
                <div className="mb-8">
                    <div className="prose max-w-none">
                        <div className="whitespace-pre-line text-gray-700 text-base leading-relaxed bg-gray-50 p-6 rounded-xl border border-gray-200">
                            {memorizationData.question}
                        </div>
                    </div>
                </div>

                {/* Progress Bar */}
                {!isTimeUp && (
                    <div className="mt-6">
                        <div className="flex justify-between text-sm mb-2 text-gray-600">
                            <span>Progress Menghafal</span>
                            <span className="font-medium">{formatTime(timeLeft)} tersisa</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                            <div
                                className="h-3 rounded-full transition-all duration-1000"
                                style={{
                                    width: `${(timeLeft / memorizationData.timeToMemorize) * 100}%`,
                                    background: 'linear-gradient(90deg, #f97316, #ea580c)'
                                }}
                            />
                        </div>
                    </div>
                )}

                {/* Tips */}
                <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-sm text-blue-700 text-center">
                        💡 Tips: Fokus pada pengelompokan kata berdasarkan kategorinya (Bunga, Perkakas, Burung, Kesenian, Binatang)
                    </p>
                </div>
            </div>

            <style jsx>{`
                @keyframes pulse {
                    0%, 100% {
                        opacity: 1;
                    }
                    50% {
                        opacity: 0.5;
                    }
                }
                .animate-pulse {
                    animation: pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite;
                }
            `}</style>
        </div>
    );
};

export default function IntelligenzStrukturTestClient({
    rules,
    saveTestResults,
    validateVoucherCode,
    claimVoucher,
    urlVoucherCode,
    psikotesId,
    psikotesName,
    userId,
    sessionId
}: IntelligenzStrukturTestProps) {
    const [showExamples, setShowExamples] = useState(false);
    const [showMemorization, setShowMemorization] = useState(false);
    const [currentSectionExamples, setCurrentSectionExamples] = useState<any[]>(section1Examples);
    const activeRule = rules[0];

    const [voucherCode, setVoucherCode] = useState<string | null>(urlVoucherCode || null);
    const [nextTests, setNextTests] = useState<any[]>([]);
    const [isClient, setIsClient] = useState(false);
    const [showCompletedModal, setShowCompletedModal] = useState(false);

    const [showVoucherModal, setShowVoucherModal] = useState(false);
    const [showUrlVoucherModal, setShowUrlVoucherModal] = useState(false);
    const [showRulesModal, setShowRulesModal] = useState(false);
    const [showGeneralInstructions, setShowGeneralInstructions] = useState(false);
    const [showSectionInstructions, setShowSectionInstructions] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [cameraPermission, setCameraPermission] = useState<boolean | null>(null);
    const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
    const [currentSection, setCurrentSection] = useState(1);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [voucherState, setVoucherState] = useState<IntelligenzStrukturTestVoucherState>({
        code: urlVoucherCode || '',
        isValidating: false,
        isValid: null,
        message: '',
        voucherName: null,
        claimed: false
    });
    const [fullscreenAttempted, setFullscreenAttempted] = useState(false);
    const [urlVoucherValidated, setUrlVoucherValidated] = useState(false);

    const [sectionTimeLeft, setSectionTimeLeft] = useState<number | null>(null);
    const [sectionTimerStartedAt, setSectionTimerStartedAt] = useState<number | null>(null);
    const [currentSectionId, setCurrentSectionId] = useState<number>(1);
    const [isSectionTimerActive, setIsSectionTimerActive] = useState(false);
    const [sectionTimerExpired, setSectionTimerExpired] = useState<boolean[]>([false, false, false, false, false, false, false, false, false]);

    // State untuk progress tracking
    const [sectionExamplesCompleted, setSectionExamplesCompleted] = useState<boolean[]>([false, false, false, false, false, false, false, false, false]);
    const [sectionAnswers, setSectionAnswers] = useState<Record<number, Record<number, string>>>({});

    const webcamRef = useRef<Webcam>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const submitInProgress = useRef(false);

    const {
        testStarted,
        testCompleted,
        showWarning,
        warningMessage,
        startTest,
        completeTest,
        setShowWarning,
        setIsFullscreen,
        answers: storedAnswers,
        setAnswer,
        restoreTimer,
        clearStorage,
    } = useIntelligenzStrukturTestStore();

    // Load saved progress from localStorage
    useEffect(() => {
        if (!isClient) return;

        const savedExamplesCompleted = localStorage.getItem(STORAGE_KEYS.SECTION_EXAMPLES_COMPLETED);
        if (savedExamplesCompleted) {
            try {
                const parsed = JSON.parse(savedExamplesCompleted);
                if (Array.isArray(parsed) && parsed.length === 9) {
                    setSectionExamplesCompleted(parsed);
                }
            } catch (e) {
                console.error('Error loading examples completed:', e);
            }
        }

        const savedSectionAnswers = localStorage.getItem(STORAGE_KEYS.SECTION_ANSWERS);
        if (savedSectionAnswers) {
            try {
                const parsed = JSON.parse(savedSectionAnswers);
                setSectionAnswers(parsed);
                Object.values(parsed).forEach((sectionAnswer: any) => {
                    Object.entries(sectionAnswer).forEach(([questionId, answer]) => {
                        setAnswer(parseInt(questionId), answer as string);
                    });
                });
            } catch (e) {
                console.error('Error loading section answers:', e);
            }
        }

        const savedCurrentSection = localStorage.getItem(STORAGE_KEYS.CURRENT_SECTION);
        const savedCurrentQuestionIndex = localStorage.getItem(STORAGE_KEYS.CURRENT_QUESTION_INDEX);
        const savedTestStarted = localStorage.getItem(STORAGE_KEYS.TEST_STARTED);

        if (savedTestStarted === 'true') {
            if (savedCurrentSection) {
                const section = parseInt(savedCurrentSection);
                setCurrentSection(section);
            }
            if (savedCurrentQuestionIndex) {
                const index = parseInt(savedCurrentQuestionIndex);
                setCurrentQuestionIndex(index);
            }
        }
    }, [isClient, setAnswer]);

    // Save progress to localStorage whenever it changes
    useEffect(() => {
        if (!isClient || !testStarted) return;

        localStorage.setItem(STORAGE_KEYS.SECTION_EXAMPLES_COMPLETED, JSON.stringify(sectionExamplesCompleted));
        localStorage.setItem(STORAGE_KEYS.CURRENT_SECTION, currentSection.toString());
        localStorage.setItem(STORAGE_KEYS.CURRENT_QUESTION_INDEX, currentQuestionIndex.toString());
        localStorage.setItem(STORAGE_KEYS.SECTION_ANSWERS, JSON.stringify(sectionAnswers));
        localStorage.setItem(STORAGE_KEYS.TEST_STARTED, 'true');
    }, [isClient, testStarted, sectionExamplesCompleted, currentSection, currentQuestionIndex, sectionAnswers]);

    const saveAnswerToSection = useCallback((section: number, questionId: number, answer: string) => {
        setSectionAnswers(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [questionId]: answer
            }
        }));
    }, []);

    const markExamplesCompleted = useCallback((section: number) => {
        setSectionExamplesCompleted(prev => {
            const newCompleted = [...prev];
            newCompleted[section - 1] = true;
            localStorage.setItem(STORAGE_KEYS.SECTION_EXAMPLES_COMPLETED, JSON.stringify(newCompleted));
            return newCompleted;
        });
    }, []);

    const isExamplesCompleted = useCallback((section: number) => {
        return sectionExamplesCompleted[section - 1] || false;
    }, [sectionExamplesCompleted]);

    useEffect(() => {
        setIsClient(true);

        const saved = localStorage.getItem('intelligenz_next_tests');
        if (saved) {
            setNextTests(JSON.parse(saved));
        }
    }, []);

    useEffect(() => {
        if (testCompleted) {
            setShowCompletedModal(true);
            setShowVoucherModal(false);
            setShowUrlVoucherModal(false);
            setShowRulesModal(false);
            setShowGeneralInstructions(false);
            setShowSectionInstructions(false);
        } else {
            setShowCompletedModal(false);
        }
    }, [testCompleted]);

    useEffect(() => {
        const validateUrlVoucher = async () => {
            if (urlVoucherCode && !urlVoucherValidated && validateVoucherCode && !testCompleted) {
                setShowUrlVoucherModal(true);

                const result = await validateVoucherCode(urlVoucherCode, userId, sessionId);

                if (result.valid && result.canProceed) {
                    setVoucherState(prev => ({
                        ...prev,
                        isValid: true,
                        message: result.message,
                        voucherName: result.voucherName || null
                    }));

                    if (result.nextTests && result.nextTests.length > 0) {
                        setNextTests(result.nextTests);
                        if (isClient) {
                            localStorage.setItem('intelligenz_next_tests', JSON.stringify(result.nextTests));
                        }
                    }

                    if (result.existingProgress) {
                        const savedAnswers = typeof result.existingProgress.answers === 'string'
                            ? JSON.parse(result.existingProgress.answers)
                            : result.existingProgress.answers;

                        savedAnswers.forEach((answer: any) => {
                            if (answer.answer) {
                                setAnswer(answer.id, answer.answer);
                                const section = Math.ceil(answer.id / 20);
                                saveAnswerToSection(section, answer.id, answer.answer);
                            }
                        });
                    }

                    setUrlVoucherValidated(true);

                    setTimeout(() => {
                        setShowUrlVoucherModal(false);
                        setShowRulesModal(true);
                    }, 2000);
                } else {
                    setVoucherState(prev => ({
                        ...prev,
                        isValid: false,
                        message: result.message
                    }));
                    setUrlVoucherValidated(true);
                }
            }
        };

        validateUrlVoucher();
    }, [urlVoucherCode, userId, sessionId, validateVoucherCode, setAnswer, isClient, testCompleted, saveAnswerToSection]);

    useEffect(() => {
        if (testCompleted) return;

        if (urlVoucherCode && urlVoucherValidated) {
            setShowRulesModal(true);
        } else if (activeRule?.voucher && !urlVoucherCode) {
            setShowVoucherModal(true);
        } else if (!activeRule?.voucher) {
            setShowRulesModal(true);
        }
    }, [activeRule?.voucher, urlVoucherCode, urlVoucherValidated, testCompleted]);

    const currentQuestions = sectionQuestions[currentSection as keyof typeof sectionQuestions] || [];
    const currentQuestion = currentQuestions[currentQuestionIndex] as QuestionType;
    const questionType = SECTION_QUESTION_TYPES[currentSection as keyof typeof SECTION_QUESTION_TYPES];

    useEffect(() => {
        if (currentSection === 1) {
            setCurrentSectionExamples(section1Examples);
        } else if (currentSection === 2) {
            setCurrentSectionExamples(section2Examples);
        } else if (currentSection === 3) {
            setCurrentSectionExamples(section3Examples);
        } else if (currentSection === 4) {
            setCurrentSectionExamples(section4Examples);
        } else if (currentSection === 5) {
            setCurrentSectionExamples(section5Examples);
        } else if (currentSection === 6) {
            setCurrentSectionExamples(section6Examples);
        } else if (currentSection === 7) {
            setCurrentSectionExamples(section7Examples);
        } else if (currentSection === 8) {
            setCurrentSectionExamples(section8Examples);
        } else if (currentSection === 9) {
            setCurrentSectionExamples(section9Examples);
        }
    }, [currentSection]);

    // Check if examples should be shown
    useEffect(() => {
        if (testStarted && !isExamplesCompleted(currentSection)) {
            // Untuk section 9, tampilkan tahap menghafal terlebih dahulu
            if (currentSection === 9) {
                setShowMemorization(true);
                setShowExamples(false);
            } else {
                setShowExamples(true);
                setShowMemorization(false);
            }
        }
    }, [testStarted, currentSection, isExamplesCompleted]);

    useEffect(() => {
        if (timerIntervalRef.current) {
            clearInterval(timerIntervalRef.current);
            timerIntervalRef.current = null;
        }

        if (!isSectionTimerActive || sectionTimeLeft === null || sectionTimeLeft <= 0) {
            return;
        }

        timerIntervalRef.current = setInterval(() => {
            setSectionTimeLeft(prev => {
                if (prev === null || prev <= 1) {
                    if (timerIntervalRef.current) {
                        clearInterval(timerIntervalRef.current);
                        timerIntervalRef.current = null;
                    }

                    setSectionTimerExpired(prev => {
                        const newExpired = [...prev];
                        newExpired[currentSectionId - 1] = true;
                        return newExpired;
                    });

                    alert(`Waktu untuk Section ${currentSectionId} telah habis!`);

                    if (currentSection < 9) {
                        goToNextSection();
                    } else {
                        handleForceSubmit();
                    }

                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            if (timerIntervalRef.current) {
                clearInterval(timerIntervalRef.current);
                timerIntervalRef.current = null;
            }
        };
    }, [isSectionTimerActive, sectionTimeLeft, currentSectionId, currentSection]);

    const startSectionTimer = (sectionId: number) => {
        const minutes = SECTION_TIMES[sectionId as keyof typeof SECTION_TIMES];
        const totalSeconds = minutes * 60;

        setCurrentSectionId(sectionId);
        setSectionTimeLeft(totalSeconds);
        setSectionTimerStartedAt(Date.now());
        setIsSectionTimerActive(true);

        localStorage.setItem('intelligenz_section_timer', JSON.stringify({
            sectionId,
            startTime: Date.now(),
            totalSeconds,
            remainingSeconds: totalSeconds
        }));
    };

    const stopSectionTimer = () => {
        setIsSectionTimerActive(false);
        if (timerIntervalRef.current) {
            clearInterval(timerIntervalRef.current);
            timerIntervalRef.current = null;
        }
        localStorage.removeItem('intelligenz_section_timer');
    };

    useEffect(() => {
        const savedTimer = localStorage.getItem('intelligenz_section_timer');
        if (savedTimer && testStarted) {
            try {
                const { sectionId, startTime, totalSeconds } = JSON.parse(savedTimer);
                const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
                const remaining = Math.max(0, totalSeconds - elapsedSeconds);

                if (remaining > 0) {
                    setCurrentSectionId(sectionId);
                    setSectionTimeLeft(remaining);
                    setSectionTimerStartedAt(startTime);
                    setIsSectionTimerActive(true);
                } else {
                    setSectionTimerExpired(prev => {
                        const newExpired = [...prev];
                        newExpired[sectionId - 1] = true;
                        return newExpired;
                    });
                    localStorage.removeItem('intelligenz_section_timer');

                    if (sectionId < 9) {
                        setTimeout(() => {
                            goToNextSection();
                        }, 1000);
                    }
                }
            } catch (error) {
                console.error('Error restoring timer:', error);
                localStorage.removeItem('intelligenz_section_timer');
            }
        }
    }, [testStarted]);

    const startTestDirectly = () => {
        console.log('🚀 Starting test...');
        startTest();

        const savedCurrentSection = localStorage.getItem(STORAGE_KEYS.CURRENT_SECTION);
        const savedCurrentQuestionIndex = localStorage.getItem(STORAGE_KEYS.CURRENT_QUESTION_INDEX);

        if (savedCurrentSection && savedCurrentQuestionIndex) {
            const section = parseInt(savedCurrentSection);
            const index = parseInt(savedCurrentQuestionIndex);
            setCurrentSection(section);
            setCurrentQuestionIndex(index);
            startSectionTimer(section);
        } else {
            startSectionTimer(1);
        }

        if (activeRule?.lockscreen && containerRef.current) {
            setTimeout(() => {
                handleEnterFullscreen();
            }, 100);
        }
    };

    const handleVoucherClaimed = () => {
        setShowVoucherModal(false);
        setShowRulesModal(true);
    };

    const handleRulesContinue = () => {
        setShowRulesModal(false);
        setShowGeneralInstructions(true);
    };

    const handleGeneralInstructionsContinue = () => {
        setShowGeneralInstructions(false);
        setShowSectionInstructions(true);
    };

    const handleSectionInstructionsContinue = () => {
        setShowSectionInstructions(false);
        if (isExamplesCompleted(currentSection)) {
            startTestDirectly();
        } else {
            // Untuk section 9, tampilkan menghafal, selain itu contoh soal biasa
            if (currentSection === 9) {
                setShowMemorization(true);
            } else {
                setShowExamples(true);
            }
        }
    };

    const handleExamplesComplete = () => {
        setShowExamples(false);
        markExamplesCompleted(currentSection);
        startTestDirectly();
    };

    const handleMemorizationComplete = () => {
        setShowMemorization(false);
        // Setelah menghafal selesai, tampilkan contoh soal
        setShowExamples(true);
    };

    useEffect(() => {
        if (!testStarted || !activeRule?.oncam) return;

        if (!navigator.mediaDevices?.getUserMedia) {
            setCameraPermission(false);
            setShowWarning(true, "Camera is not supported in this browser");
            return;
        }

        navigator.mediaDevices
            .getUserMedia({
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    facingMode: "user"
                }
            })
            .then((stream) => {
                setCameraPermission(true);
                setCameraStream(stream);
            })
            .catch((error) => {
                console.error("Camera error:", error);
                setCameraPermission(false);
                setShowWarning(true, "Failed to access camera. Please check your camera.");
            });

        return () => {
            if (cameraStream) {
                cameraStream.getTracks().forEach(track => track.stop());
            }
        };
    }, [testStarted, activeRule?.oncam]);

    const handleEnterFullscreen = useCallback(async () => {
        if (fullscreenAttempted) return;

        try {
            if (containerRef.current?.requestFullscreen) {
                setFullscreenAttempted(true);
                await containerRef.current.requestFullscreen();
                setIsFullscreen(true);
            }
        } catch (error) {
            console.error("Fullscreen error:", error);
            setShowWarning(true, "Click anywhere to enter fullscreen mode");
            setFullscreenAttempted(false);
        }
    }, [setIsFullscreen, setShowWarning, fullscreenAttempted]);

    useEffect(() => {
        if (!testStarted) return;

        const handleFullscreenChange = () => {
            const isFullscreen = !!document.fullscreenElement;
            setIsFullscreen(isFullscreen);

            if (!isFullscreen) {
                setFullscreenAttempted(false);
                if (testStarted && activeRule?.lockscreen) {
                    setShowWarning(true, "Please return to fullscreen mode");
                }
            }
        };

        document.addEventListener("fullscreenchange", handleFullscreenChange);
        return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
    }, [testStarted, activeRule?.lockscreen, setIsFullscreen, setShowWarning]);

    useEffect(() => {
        if (showWarning) {
            const timer = setTimeout(() => {
                setShowWarning(false);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [showWarning, setShowWarning]);

    const methods = useForm<IntelligenzStrukturTestFormValues>({
        defaultValues: {
            answers: currentQuestions.map(q => ({
                value: storedAnswers.find(a => a.questionId === q.id)?.answer || null
            }))
        }
    });

    const { setValue, getValues, reset } = methods;

    useEffect(() => {
        reset({
            answers: currentQuestions.map(q => ({
                value: storedAnswers.find(a => a.questionId === q.id)?.answer || null
            }))
        });
    }, [currentSection, currentQuestions, storedAnswers, reset]);

    const onAnswerChange = (questionId: number, value: string) => {
        setAnswer(questionId, value);
        saveAnswerToSection(currentSection, questionId, value);
        const index = currentQuestions.findIndex(q => q.id === questionId);
        if (index !== -1) {
            setValue(`answers.${index}.value`, value);
        }
    };

    const goToNextQuestion = () => {
        if (currentQuestionIndex < currentQuestions.length - 1) {
            const newIndex = currentQuestionIndex + 1;
            setCurrentQuestionIndex(newIndex);
            localStorage.setItem(STORAGE_KEYS.CURRENT_QUESTION_INDEX, newIndex.toString());
        }
    };

    const goToPrevQuestion = () => {
        if (currentQuestionIndex > 0) {
            const newIndex = currentQuestionIndex - 1;
            setCurrentQuestionIndex(newIndex);
            localStorage.setItem(STORAGE_KEYS.CURRENT_QUESTION_INDEX, newIndex.toString());
        }
    };

    const goToQuestion = (index: number) => {
        if (index >= 0 && index < currentQuestions.length) {
            setCurrentQuestionIndex(index);
            localStorage.setItem(STORAGE_KEYS.CURRENT_QUESTION_INDEX, index.toString());
        }
    };

    const isAllQuestionsAnsweredInCurrentSection = useCallback(() => {
        const answeredCount = storedAnswers.filter(
            a => a.answer !== null &&
                a.answer !== '' &&
                currentQuestions.some(q => q.id === a.questionId)
        ).length;

        return answeredCount === currentQuestions.length;
    }, [storedAnswers, currentQuestions]);

    const goToNextSection = () => {
        if (!isAllQuestionsAnsweredInCurrentSection() && !sectionTimerExpired[currentSection - 1]) {
            const unansweredCount = currentQuestions.length - storedAnswers.filter(
                a => a.answer !== null && a.answer !== '' && currentQuestions.some(q => q.id === a.questionId)
            ).length;

            alert(`Anda belum menjawab ${unansweredCount} soal di section ini. Harap jawab semua soal terlebih dahulu sebelum melanjutkan ke section berikutnya.`);
            return;
        }

        if (currentSection < 9) {
            stopSectionTimer();
            const nextSection = currentSection + 1;
            setCurrentSection(nextSection);
            setCurrentQuestionIndex(0);
            localStorage.setItem(STORAGE_KEYS.CURRENT_SECTION, nextSection.toString());
            localStorage.setItem(STORAGE_KEYS.CURRENT_QUESTION_INDEX, '0');

            if (isExamplesCompleted(nextSection)) {
                startSectionTimer(nextSection);
                setShowSectionInstructions(true);
            } else {
                setShowSectionInstructions(true);
            }
        }
    };

    const clearAllStorage = (keepNextTests: boolean = false) => {
        if (!isClient) return;

        Object.keys(localStorage).forEach((key) => {
            if (key.startsWith("intelligenz")) {
                if (keepNextTests && key === "intelligenz_next_tests") return;
                localStorage.removeItem(key);
                console.log(`Removed ${key}`);
            }
        });

        Object.values(STORAGE_KEYS).forEach(key => {
            localStorage.removeItem(key);
        });

        localStorage.removeItem('intelligenz-storage');

        if (clearStorage) {
            clearStorage();
        }

        console.log("All storage cleared");
    };

    const handleForceSubmit = async () => {
        if (isSubmitting) return;

        alert("Waktu tes telah habis! Jawaban Anda akan disubmit secara otomatis.");
        await handleCompleteTest();
    };

    const handleCompleteTest = async () => {
        if (isSubmitting || submitInProgress.current) return;

        submitInProgress.current = true;
        setIsSubmitting(true);
        stopSectionTimer();

        try {
            const allAnswers: IntelligenzStrukturTestAnswerItem[] = [];
            const allSections = [questions1, questions2, questions3, questions4, questions5, questions6, questions7, questions8, questions9];
            allSections.forEach(questions => {
                questions.forEach(q => {
                    const answer = storedAnswers.find(a => a.questionId === q.id);
                    if (answer?.answer && answer.answer !== '') {
                        allAnswers.push({
                            id: q.id,
                            answer: answer.answer
                        });
                    }
                });
            });

            const deviceInfo: IntelligenzStrukturTestDeviceInfo = {
                userAgent: navigator.userAgent,
                language: navigator.language,
                platform: navigator.platform,
                screenSize: `${window.screen.width}x${window.screen.height}`,
                timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
            };

            const result = await saveTestResults(
                sessionId,
                userId,
                allAnswers,
                null,
                deviceInfo,
                voucherCode
            );

            if (result.success) {
                let updatedNextTests = [...nextTests];
                if (result.nextTest) {
                    const isDuplicate = nextTests.some(test => test.id === result.nextTest?.id);
                    if (!isDuplicate) {
                        updatedNextTests = [...nextTests, result.nextTest];
                        setNextTests(updatedNextTests);
                        if (isClient) {
                            localStorage.setItem('intelligenz_next_tests', JSON.stringify(updatedNextTests));
                        }
                    }
                }

                completeTest();
                clearAllStorage(true);

                localStorage.removeItem('intelligenz-storage');

                console.log('Test completed successfully - all storage cleared');
                submitInProgress.current = false;
                setIsSubmitting(false);
            } else {
                alert('Failed to submit answers. Please try again.');
                submitInProgress.current = false;
                setIsSubmitting(false);
            }
        } catch (error) {
            console.error('Submit error:', error);
            alert('Failed to submit answers. Please try again.');
            submitInProgress.current = false;
            setIsSubmitting(false);
        }
    };

    const answeredCountInCurrentSection = storedAnswers.filter(
        a => a.answer !== null &&
            a.answer !== '' &&
            currentQuestions.some(q => q.id === a.questionId)
    ).length;

    const progressPercentageInCurrentSection = (answeredCountInCurrentSection / currentQuestions.length) * 100;

    const optionLabels = ['A', 'B', 'C', 'D', 'E'];

    const isLastQuestionInSection = currentQuestionIndex === currentQuestions.length - 1;
    const isLastSection = currentSection === 9;

    const handleValidateVoucher = async () => {
        if (!voucherState.code.trim() || !validateVoucherCode) return;

        setVoucherState(prev => ({ ...prev, isValidating: true, message: '' }));

        const result = await validateVoucherCode(voucherState.code, userId, sessionId);

        if (result.valid && result.canProceed) {
            setVoucherState(prev => ({
                ...prev,
                isValidating: false,
                isValid: true,
                message: result.message,
                voucherName: result.voucherName || null
            }));
        } else {
            setVoucherState(prev => ({
                ...prev,
                isValidating: false,
                isValid: false,
                message: result.message,
                voucherName: null
            }));
        }
    };

    const handleClaimVoucher = async () => {
        if (!voucherState.isValid || !claimVoucher) return;

        const result = await claimVoucher(voucherState.code, userId, sessionId);

        if (result.success) {
            setVoucherCode(voucherState.code);
            if (isClient) {
                localStorage.setItem('intelligenz_voucher_claimed', voucherState.code);
            }
            setVoucherState(prev => ({
                ...prev,
                claimed: true,
                message: "Voucher claimed successfully!"
            }));

            setTimeout(() => {
                handleVoucherClaimed();
            }, 1500);
        } else {
            setVoucherState(prev => ({
                ...prev,
                message: result.message
            }));
        }
    };

    if (showCompletedModal || testCompleted) {
        return (
            <CompletedModal
                voucherClaimed={voucherState.claimed || !!voucherCode}
                onRestart={() => {
                    clearAllStorage(false);
                    if (clearStorage) {
                        clearStorage();
                    }
                    setShowCompletedModal(false);
                    window.location.reload();
                }}
                nextTests={nextTests}
                voucherCode={voucherCode}
            />
        );
    }

    if (showUrlVoucherModal && urlVoucherCode) {
        return (
            <UrlVoucherModal
                voucherState={voucherState}
                onClose={() => {
                    if (voucherState.isValid) {
                        setShowUrlVoucherModal(false);
                        setShowRulesModal(true);
                    }
                }}
            />
        );
    }

    if (showVoucherModal && activeRule?.voucher && !urlVoucherCode) {
        return (
            <VoucherModal
                voucherState={voucherState}
                setVoucherState={setVoucherState}
                onValidate={handleValidateVoucher}
                onClaim={handleClaimVoucher}
                csNumber={activeRule.cs}
            />
        );
    }

    if (showRulesModal) {
        return (
            <IntelligenzRulesModal
                activeRule={{
                    ...activeRule,
                    timer: null
                }}
                timerMinutes={0}
                onContinue={handleRulesContinue}
            />
        );
    }

    if (showGeneralInstructions) {
        return (
            <IntelligenzInstructionsModal
                title="PETUNJUK UMUM TES"
                content={[
                    "Tes ini terdiri dari 9 kelompok soal dengan total soal.",
                    "Setiap kelompok soal memiliki waktu pengerjaan yang berbeda:",
                    "• Kelompok 1: 6 menit - 20 soal Pilihan Ganda (1-20)",
                    "• Kelompok 2: 6 menit - 20 soal Pilihan Ganda (21-40)",
                    "• Kelompok 3: 7 menit - 20 soal Pilihan Ganda (41-60)",
                    "• Kelompok 4: 8 menit - 16 soal Input Text (61-76)",
                    "• Kelompok 5: 10 menit - 20 soal Input Text (77-96)",
                    "• Kelompok 6: 10 menit - 20 soal Input Text (97-116)",
                    "• Kelompok 7: 7 menit - 12 soal Pilihan Ganda Gambar (117-136)",
                    "• Kelompok 8: 9 menit - 20 soal Pilihan Ganda Gambar (137-156)",
                    "• Kelompok 9: 3 menit menghafal + contoh soal + 5 menit mengerjakan - 20 soal Pilihan Ganda (157-176)",
                    "",
                    "Setiap kelompok soal memiliki petunjuk pengerjaan yang berbeda.",
                    "Anda akan diberikan petunjuk khusus sebelum memulai setiap kelompok soal.",
                    "Waktu pengerjaan per kelompok terbatas, perhatikan timer di pojok kiri atas.",
                    "Anda tidak dapat melanjutkan ke kelompok berikutnya jika belum menjawab semua soal pada kelompok saat ini, kecuali waktu telah habis.",
                    "Jika waktu habis, Anda akan otomatis dilanjutkan ke kelompok berikutnya.",
                    "",
                    "⚠️ PROGRES ANDA AKAN TERSIMPAN SECARA OTOMATIS!",
                    "Jika Anda refresh halaman atau keluar, Anda dapat melanjutkan dari section terakhir yang sedang dikerjakan."
                ]}
                onContinue={handleGeneralInstructionsContinue}
            />
        );
    }

    if (showSectionInstructions) {
        const sectionData: Record<number, { title: string; content: string[] }> = {
            1: intelligenzstrukturtest1,
            2: intelligenzstrukturtest2,
            3: intelligenzstrukturtest3,
            4: intelligenzstrukturtest4,
            5: intelligenzstrukturtest5,
            6: intelligenzstrukturtest6,
            7: intelligenzstrukturtest7,
            8: intelligenzstrukturtest8,
            9: intelligenzstrukturtest9,
        };

        return (
            <IntelligenzInstructionsModal
                title={sectionData[currentSection]?.title || "PETUNJUK SOAL"}
                content={sectionData[currentSection]?.content || []}
                onContinue={handleSectionInstructionsContinue}
            />
        );
    }

    // Tampilan untuk menghafal section 9
    if (showMemorization && currentSection === 9) {
        // Cari data menghafal dari section9Examples (item pertama dengan type memorization)
        const memorizationItem = section9Examples.find((item: any) => item.type === 'memorization');
        const memorizationData = {
            question: memorizationItem?.question || "Kata-kata yang perlu dihafalkan:\n\nBunga: Mawar, Melati, Anggrek, Tulip, Kenanga\n\nPerkakas: Palu, Gergaji, Obeng, Tang, Bor\n\nBurung: Elang, Merpati, Gagak, Kenari, Cucakrawa\n\nKesenian: Tari, Lukis, Patung, Musik, Teater\n\nBinatang: Harimau, Gajah, Kucing, Anjing, Kuda",
            timeToMemorize: memorizationItem?.timeToMemorize || 180
        };

        return (
            <section
                ref={containerRef}
                className="h-screen flex flex-col overflow-hidden"
                style={{ background: 'linear-gradient(135deg, #66785f 0%, #4a5c44 100%)' }}
                onClick={() => {
                    if (testStarted && activeRule?.lockscreen && !document.fullscreenElement && !fullscreenAttempted) {
                        handleEnterFullscreen();
                    }
                }}
            >
                {/* Camera overlay jika diperlukan */}
                {activeRule?.oncam && cameraPermission && (
                    <div className="fixed bottom-4 right-4 z-50 w-48 h-36 rounded-lg overflow-hidden shadow-lg border-2 border-white">
                        <Webcam
                            ref={webcamRef}
                            audio={false}
                            screenshotFormat="image/jpeg"
                            videoConstraints={{
                                width: { ideal: 320 },
                                height: { ideal: 240 },
                                facingMode: "user"
                            }}
                            className="w-full h-full object-cover"
                        />
                    </div>
                )}

                <div className="flex-1 overflow-hidden min-h-0">
                    <MemorizationView
                        memorizationData={memorizationData}
                        onTimeComplete={handleMemorizationComplete}
                    />
                </div>
            </section>
        );
    }

    if (showExamples) {
        // Filter contoh soal (tanpa item type memorization)
        const exampleQuestions = currentSection === 9
            ? section9Examples.filter((item: any) => item.type !== 'memorization')
            : currentSectionExamples;

        return (
            <IntelligenzExampleModal
                title={`CONTOH SOAL - ${currentSection === 1 ? intelligenzstrukturtest1.title :
                    currentSection === 2 ? intelligenzstrukturtest2.title :
                        currentSection === 3 ? intelligenzstrukturtest3.title :
                            currentSection === 4 ? intelligenzstrukturtest4.title :
                                currentSection === 5 ? intelligenzstrukturtest5.title :
                                    currentSection === 6 ? intelligenzstrukturtest6.title :
                                        currentSection === 7 ? intelligenzstrukturtest7.title :
                                            currentSection === 8 ? intelligenzstrukturtest8.title :
                                                intelligenzstrukturtest9.title}`}
                examples={exampleQuestions}
                waitTimeSeconds={undefined}
                onComplete={handleExamplesComplete}
            />
        );
    }

    if (showWarning) {
        return <WarningModal message={warningMessage} />;
    }

    const ImageOption = ({ src, label, isSelected, onSelect }: { src: string; label: string; isSelected: boolean; onSelect: () => void }) => (
        <div
            className={`cursor-pointer p-2 rounded-xl border-2 transition-all duration-200 hover:bg-gray-50
                ${isSelected ? 'border-green-600 bg-green-50' : 'border-gray-200'}`}
            onClick={onSelect}
        >
            <div className="flex items-center gap-3">
                <span className="font-semibold text-green-700 min-w-7.5">{label}.</span>
                <div className="relative w-32 h-32">
                    <Image
                        src={src}
                        alt={`Option ${label}`}
                        fill
                        className="object-contain"
                        sizes="(max-width: 128px) 100vw, 128px"
                    />
                </div>
            </div>
        </div>
    );

    return (
        <section
            ref={containerRef}
            className="h-screen flex flex-col overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #66785f 0%, #4a5c44 100%)' }}
            onClick={() => {
                if (testStarted && activeRule?.lockscreen && !document.fullscreenElement && !fullscreenAttempted) {
                    handleEnterFullscreen();
                }
            }}
        >
            <div className="flex-none">
                <div className="max-w-4xl mx-auto px-2 pt-1 w-full">
                    <IntelligenzHeader
                        sectionTimer={SECTION_TIMES}
                        timer={isSectionTimerActive ? String(sectionTimeLeft) : null}
                        timeLeft={sectionTimeLeft}
                        oncam={activeRule?.oncam}
                        cameraPermission={cameraPermission}
                        webcamRef={webcamRef}
                        answeredCount={answeredCountInCurrentSection}
                        totalQuestions={currentQuestions.length}
                        progressPercentage={progressPercentageInCurrentSection}
                        currentQuestionIndex={currentQuestionIndex}
                        currentSection={{
                            id: currentSection,
                            title: `${currentSection === 1 ? intelligenzstrukturtest1.title :
                                currentSection === 2 ? intelligenzstrukturtest2.title :
                                    currentSection === 3 ? intelligenzstrukturtest3.title :
                                        currentSection === 4 ? intelligenzstrukturtest4.title :
                                            currentSection === 5 ? intelligenzstrukturtest5.title :
                                                currentSection === 6 ? intelligenzstrukturtest6.title :
                                                    currentSection === 7 ? intelligenzstrukturtest7.title :
                                                        currentSection === 8 ? intelligenzstrukturtest8.title :
                                                            intelligenzstrukturtest9.title} (${SECTION_TIMES[currentSection as keyof typeof SECTION_TIMES]} menit)`,
                            startQuestionId: currentSection === 1 ? 1 :
                                currentSection === 2 ? 21 :
                                    currentSection === 3 ? 41 :
                                        currentSection === 4 ? 61 :
                                            currentSection === 5 ? 77 :
                                                currentSection === 6 ? 97 :
                                                    currentSection === 7 ? 117 :
                                                        currentSection === 8 ? 137 :
                                                            157,
                            endQuestionId: currentSection === 1 ? 20 :
                                currentSection === 2 ? 40 :
                                    currentSection === 3 ? 60 :
                                        currentSection === 4 ? 76 :
                                            currentSection === 5 ? 96 :
                                                currentSection === 6 ? 116 :
                                                    currentSection === 7 ? 136 :
                                                        currentSection === 8 ? 156 :
                                                            176
                        }}
                        storedAnswers={storedAnswers.map(a => ({
                            questionId: a.questionId,
                            answer: a.answer
                        }))}
                        onQuestionClick={goToQuestion}
                        sectionTimerExpired={sectionTimerExpired[currentSection - 1]}
                    />
                </div>
            </div>

            <div className="flex-1 overflow-hidden min-h-0">
                <div className="h-full max-w-4xl mx-auto px-4 w-full">
                    <div className="bg-white rounded-2xl shadow-xl p-4 md:p-6 h-full overflow-y-auto">
                        <div className="flex flex-col md:flex-row items-start gap-3">
                            <span className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg sticky top-0"
                                style={{ backgroundColor: '#4a5c44' }}>
                                {String(currentQuestion?.id)}
                            </span>

                            <div className="flex-1 w-full">
                                {(questionType === 'image-multiple-choice') && (
                                    <div className="mb-6">
                                        <div className="relative w-full h-64 mb-6 bg-gray-100 rounded-lg flex items-center justify-center">
                                            {currentQuestion?.question && (
                                                <Image
                                                    src={currentQuestion.question}
                                                    alt={`Soal ${currentQuestion?.id}`}
                                                    fill
                                                    className="object-contain"
                                                    sizes="(max-width: 768px) 100vw, 600px"
                                                />
                                            )}
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 pb-3">
                                            {currentQuestion?.options && Object.entries(currentQuestion.options).map(([key, value], idx) => (
                                                <ImageOption
                                                    key={key}
                                                    src={value}
                                                    label={optionLabels[idx]}
                                                    isSelected={getValues(`answers.${currentQuestionIndex}.value`) === key}
                                                    onSelect={() => onAnswerChange(currentQuestion?.id, key)}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {hasQuestion(currentQuestion) && questionType === 'multiple-choice' && (
                                    <div className="mb-4">
                                        <p className="text-gray-800 text-base">{currentQuestion.question}</p>
                                    </div>
                                )}

                                {!hasQuestion(currentQuestion) && questionType === 'multiple-choice' && (
                                    <div className="mb-3 p-2 bg-blue-50 rounded-lg border border-blue-200">
                                        <p className="text-sm text-blue-700">
                                            Pilihlah satu kata yang TIDAK memiliki kesamaan dengan keempat kata lainnya:
                                        </p>
                                    </div>
                                )}

                                {questionType === 'text-input' && (
                                    <div className="mb-4">
                                        <p className="text-gray-800 text-base font-medium mb-2">
                                            {currentQuestion?.question || `Soal nomor ${currentQuestion?.id}`}
                                        </p>
                                        <div className="mt-3">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Jawaban Anda:
                                            </label>
                                            <input
                                                type="text"
                                                value={getValues(`answers.${currentQuestionIndex}.value`) || ''}
                                                onChange={(e) => onAnswerChange(currentQuestion?.id, e.target.value)}
                                                disabled={sectionTimeLeft === 0}
                                                placeholder="Ketik jawaban Anda di sini..."
                                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all text-gray-700"
                                            />
                                            <p className="text-xs text-gray-500 mt-2">
                                                Tuliskan jawaban Anda dengan benar berdasarkan kata-kata yang telah dihafalkan
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {questionType === 'multiple-choice' && currentQuestion?.options && !currentQuestion.question?.startsWith('/assets') && (
                                    <div className="space-y-2 pb-3">
                                        {Object.entries(currentQuestion.options).map(([key, value], idx) => (
                                            <label key={key} className="block cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name={`question-${currentQuestion?.id}`}
                                                    value={key}
                                                    checked={getValues(`answers.${currentQuestionIndex}.value`) === key}
                                                    onChange={() => onAnswerChange(currentQuestion?.id, key)}
                                                    disabled={sectionTimeLeft === 0}
                                                    className="hidden"
                                                />
                                                <div className={`p-2 rounded-xl border-2 transition-all duration-200 hover:bg-gray-50 text-sm
                                                    ${getValues(`answers.${currentQuestionIndex}.value`) === key
                                                        ? 'border-green-600 bg-green-50'
                                                        : 'border-gray-200'}`}>
                                                    <span className="font-semibold text-green-700 mr-2">
                                                        {optionLabels[idx]}.
                                                    </span>
                                                    <span className="text-gray-700">{String(value)}</span>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex-none border-t bg-white/95 backdrop-blur-sm">
                <div className="max-w-4xl mx-auto px-4 py-3">
                    <div className="flex justify-between items-center">
                        <button
                            onClick={goToPrevQuestion}
                            disabled={currentQuestionIndex === 0}
                            className={`px-4 py-2 rounded-lg font-medium transition-all text-sm flex items-center gap-1 ${currentQuestionIndex === 0
                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                                }`}
                        >
                            <ChevronLeft className="w-4 h-4" />
                            Sebelumnya
                        </button>

                        <div className="text-sm font-medium text-gray-600">
                            Soal {currentQuestionIndex + 1} dari {currentQuestions.length} • Section {currentSection}/9
                        </div>

                        {isLastQuestionInSection ? (
                            isLastSection ? (
                                <button
                                    onClick={handleCompleteTest}
                                    disabled={isSubmitting}
                                    className="px-6 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-all text-sm flex items-center gap-1"
                                >
                                    {isSubmitting ? 'Menyimpan...' : 'Selesaikan Tes'}
                                </button>
                            ) : (
                                <button
                                    onClick={goToNextSection}
                                    className="px-6 py-2 bg-[#8A9A7A] text-white font-semibold rounded-lg hover:bg-[#7A8A6A] transition-all text-sm flex items-center gap-1"
                                >
                                    Lanjut ke Section {currentSection + 1}
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            )
                        ) : (
                            <button
                                onClick={goToNextQuestion}
                                className="px-4 py-2 bg-[#8A9A7A] text-white font-semibold rounded-lg hover:bg-[#7A8A6A] transition-all text-sm flex items-center gap-1"
                            >
                                Selanjutnya
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        )}
                    </div>

                    {!isAllQuestionsAnsweredInCurrentSection() && !sectionTimerExpired[currentSection - 1] && (
                        <div className="mt-2 text-center">
                            <p className="text-xs text-orange-600">
                                ⚠️ Harap jawab semua soal di section ini sebelum melanjutkan ke section berikutnya
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}