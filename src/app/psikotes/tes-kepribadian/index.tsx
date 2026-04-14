"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useForm } from "react-hook-form";
import Webcam from "react-webcam";
import { usePapiKostickStore } from "./papikostickStore";
import { papiKostickQuestions, papiKostickInstructions } from "./question";
import type {
    PapiKostickAnswerItem,
    PapiKostickDeviceInfo,
    PapiKostickProps,
    PapiKostickFormValues,
    PapiKostickVoucherState
} from "@/types/papikostick";
import { VoucherModal } from '@/components/psikotes/VoucherModal';
import { RulesModal } from '@/components/psikotes/RulesModal';
import { InstructionsModal } from '@/components/psikotes/InstructionsModal';
import { WarningModal } from '@/components/psikotes/WarningModal';
import { CompletedModal } from '@/components/psikotes/CompletedModal';
import { HeaderPsikotes } from "@/components/psikotes/HeaderPsikotes";
import { ButtonNext } from "@/components/psikotes/ButtonNext";
import { UrlVoucherModal } from '@/components/psikotes/UrlVoucherModal';

export default function PapiKostickClient({
    rules,
    saveTestResults,
    validateVoucherCode,
    claimVoucher,
    urlVoucherCode,
    psikotesId,
    psikotesName,
    userId,
    sessionId
}: PapiKostickProps & {
    urlVoucherCode?: string;
    psikotesId?: string;
    psikotesName?: string;
    userId: string;
    sessionId: string;
}) {
    const activeRule = rules[0];

    const [voucherCode, setVoucherCode] = useState<string | null>(urlVoucherCode || null);
    const [nextTests, setNextTests] = useState<any[]>([]);
    const [isClient, setIsClient] = useState(false);
    const [showCompletedModal, setShowCompletedModal] = useState(false); // State baru untuk modal

    const [showVoucherModal, setShowVoucherModal] = useState(false);
    const [showUrlVoucherModal, setShowUrlVoucherModal] = useState(false);
    const [showRulesModal, setShowRulesModal] = useState(false);
    const [showInstructionsModal, setShowInstructionsModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [cameraPermission, setCameraPermission] = useState<boolean | null>(null);
    const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [voucherState, setVoucherState] = useState<PapiKostickVoucherState>({
        code: urlVoucherCode || '',
        isValidating: false,
        isValid: null,
        message: '',
        voucherName: null,
        claimed: false
    });
    const [fullscreenAttempted, setFullscreenAttempted] = useState(false);
    const [urlVoucherValidated, setUrlVoucherValidated] = useState(false);

    const webcamRef = useRef<Webcam>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const submitInProgress = useRef(false); // Ref untuk mencegah multiple submit

    // Set isClient to true after mount
    useEffect(() => {
        setIsClient(true);

        // Load nextTests dari localStorage hanya di client
        const saved = localStorage.getItem('papiKostick_next_tests');
        if (saved) {
            setNextTests(JSON.parse(saved));
        }
    }, []);

    const getTimerMinutes = () => {
        if (!activeRule?.timer) return 0;
        if (typeof activeRule.timer === 'string') {
            return parseInt(activeRule.timer, 10);
        }
        return Number(activeRule.timer);
    };

    const timerMinutes = getTimerMinutes();

    const {
        testStarted,
        testCompleted,
        timeLeft,
        showWarning,
        warningMessage,
        timerStartedAt,
        totalTestTime,
        startTest,
        completeTest,
        setTimeLeft,
        setShowWarning,
        setIsFullscreen,
        answers: storedAnswers,
        setAnswer,
        restoreTimer,
        clearStorage,
    } = usePapiKostickStore();

    // Effect untuk menampilkan modal saat testCompleted berubah
    useEffect(() => {
        if (testCompleted) {
            setShowCompletedModal(true);
            // Sembunyikan modal lainnya
            setShowVoucherModal(false);
            setShowUrlVoucherModal(false);
            setShowRulesModal(false);
            setShowInstructionsModal(false);
        } else {
            setShowCompletedModal(false);
        }
    }, [testCompleted]);

    // Validasi voucher dari URL saat komponen dimuat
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

                    // Simpan tes lain yang tersedia
                    if (result.nextTests && result.nextTests.length > 0) {
                        setNextTests(result.nextTests);
                        if (isClient) {
                            localStorage.setItem('papiKostick_next_tests', JSON.stringify(result.nextTests));
                        }
                    }

                    // Jika ada progress yang belum selesai, restore
                    if (result.existingProgress) {
                        // Restore answers dari existing progress
                        const savedAnswers = typeof result.existingProgress.answers === 'string'
                            ? JSON.parse(result.existingProgress.answers)
                            : result.existingProgress.answers;

                        savedAnswers.forEach((answer: any) => {
                            if (answer.answer) {
                                setAnswer(answer.id, answer.answer);
                            }
                        });

                        // Restore timer
                        if (result.existingProgress.startedAt) {
                            const startTime = new Date(result.existingProgress.startedAt).getTime();
                            const totalMinutes = getTimerMinutes();
                            const totalSeconds = totalMinutes * 60;
                            const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
                            const remainingSeconds = Math.max(0, totalSeconds - elapsedSeconds);

                            if (remainingSeconds > 0) {
                                startTest(totalMinutes);
                                setTimeLeft(remainingSeconds);

                                if (isClient) {
                                    localStorage.setItem('papiKostick_timer', JSON.stringify({
                                        startTime: startTime,
                                        totalMinutes: totalMinutes,
                                        remainingSeconds: remainingSeconds
                                    }));
                                }
                            }
                        }
                    }

                    setUrlVoucherValidated(true);

                    // Auto proceed setelah 2 detik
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
    }, [urlVoucherCode, userId, sessionId, validateVoucherCode, setAnswer, startTest, setTimeLeft, getTimerMinutes, isClient, testCompleted]);

    // Log untuk debugging
    useEffect(() => {
        console.log('User Info:', { userId, sessionId, voucherCode, urlVoucherCode, psikotesId, psikotesName });
        console.log('Store State:', { testStarted, testCompleted, answers: storedAnswers });
    }, [userId, sessionId, voucherCode, urlVoucherCode, psikotesId, psikotesName, testStarted, testCompleted, storedAnswers]);

    // Inisialisasi modal sesuai urutan
    useEffect(() => {
        // Jika test sudah selesai, jangan tampilkan modal apapun
        if (testCompleted) {
            return;
        }

        // Jika ada voucher dari URL dan sudah divalidasi, langsung ke rules
        if (urlVoucherCode && urlVoucherValidated) {
            setShowRulesModal(true);
        }
        // Jika tidak ada voucher dari URL dan rule memerlukan voucher
        else if (activeRule?.voucher && !urlVoucherCode) {
            setShowVoucherModal(true);
        }
        // Jika tidak perlu voucher
        else if (!activeRule?.voucher) {
            setShowRulesModal(true);
        }
    }, [activeRule?.voucher, urlVoucherCode, urlVoucherValidated, testCompleted]);

    // Cek saved timer saat mount
    useEffect(() => {
        const checkSavedTimer = async () => {
            if (!testStarted && activeRule?.timer && !testCompleted) {
                const restored = restoreTimer();
                if (restored) {
                    setShowVoucherModal(false);
                    setShowUrlVoucherModal(false);
                    setShowRulesModal(false);
                    setShowInstructionsModal(false);
                }
            }
        };
        checkSavedTimer();
    }, [testStarted, activeRule?.timer, restoreTimer, testCompleted]);

    // Fungsi untuk memulai test langsung
    const startTestDirectly = () => {
        if (activeRule?.timer) {
            const totalMinutes = getTimerMinutes();
            const totalSeconds = totalMinutes * 60;
            const now = Date.now();

            console.log('Starting test:', { totalMinutes, totalSeconds, now });

            startTest(totalMinutes);

            if (isClient) {
                localStorage.setItem('papiKostick_timer', JSON.stringify({
                    startTime: now,
                    totalMinutes: totalMinutes,
                    remainingSeconds: totalSeconds
                }));
            }
        } else {
            startTest();
        }

        if (activeRule?.lockscreen && containerRef.current) {
            setTimeout(() => {
                handleEnterFullscreen();
            }, 100);
        }
    };

    // Handler untuk setelah claim voucher sukses
    const handleVoucherClaimed = () => {
        setShowVoucherModal(false);
        setShowRulesModal(true);
    };

    // Handler untuk tombol di modal rules
    const handleRulesContinue = () => {
        setShowRulesModal(false);
        setShowInstructionsModal(true);
    };

    // Handler untuk tombol di modal instruksi
    const handleInstructionsContinue = () => {
        setShowInstructionsModal(false);
        startTestDirectly();
    };

    // Timer effect
    useEffect(() => {
        if (timerIntervalRef.current) {
            clearInterval(timerIntervalRef.current);
            timerIntervalRef.current = null;
        }

        if (!testStarted || !activeRule?.timer || !timerStartedAt || !totalTestTime || testCompleted) {
            return;
        }

        const calculateRemaining = () => {
            const now = Date.now();
            const elapsedSeconds = Math.floor((now - timerStartedAt) / 1000);
            return Math.max(0, totalTestTime - elapsedSeconds);
        };

        const initialRemaining = calculateRemaining();
        setTimeLeft(initialRemaining);

        if (isClient) {
            localStorage.setItem('papiKostick_timer', JSON.stringify({
                startTime: timerStartedAt,
                totalMinutes: Math.floor(totalTestTime / 60),
                remainingSeconds: initialRemaining
            }));
        }

        if (initialRemaining <= 0) {
            handleTimerComplete();
            return;
        }

        timerIntervalRef.current = setInterval(() => {
            const remaining = calculateRemaining();

            setTimeLeft(remaining);
            if (isClient) {
                localStorage.setItem('papiKostick_timer', JSON.stringify({
                    startTime: timerStartedAt,
                    totalMinutes: Math.floor(totalTestTime / 60),
                    remainingSeconds: remaining
                }));
            }

            if (remaining <= 0) {
                if (timerIntervalRef.current) {
                    clearInterval(timerIntervalRef.current);
                    timerIntervalRef.current = null;
                }
                if (isClient) {
                    localStorage.removeItem('papiKostick_timer');
                }
                handleTimerComplete();
            }
        }, 1000);

        return () => {
            if (timerIntervalRef.current) {
                clearInterval(timerIntervalRef.current);
                timerIntervalRef.current = null;
            }
        };
    }, [testStarted, activeRule?.timer, timerStartedAt, totalTestTime, isClient, testCompleted]);

    const handleEnterFullscreen = useCallback(async () => {
        if (fullscreenAttempted) return;

        try {
            if (containerRef.current?.requestFullscreen) {
                setFullscreenAttempted(true);
                await containerRef.current.requestFullscreen();
                setIsFullscreen(true);
                console.log('Fullscreen enabled');
            }
        } catch (error) {
            console.error("Fullscreen error:", error);
            setShowWarning(true, "Click anywhere to enter fullscreen mode");
            setFullscreenAttempted(false);
        }
    }, [setIsFullscreen, setShowWarning, fullscreenAttempted]);

    // Fullscreen change handler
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

    // Camera effect
    useEffect(() => {
        if (!testStarted || !activeRule?.oncam) return;

        if (!navigator.mediaDevices?.getUserMedia) {
            setCameraPermission(false);
            setShowWarning(true, "Camera is not supported in this browser");
            return;
        }

        navigator.mediaDevices
            .getUserMedia({ video: true })
            .then((stream) => {
                setCameraPermission(true);
                setCameraStream(stream);
            })
            .catch((error) => {
                console.error("Camera error:", error);
                setCameraPermission(false);

                if (error.name === 'NotAllowedError') {
                    setShowWarning(true, "Camera access denied. Please allow camera access.");
                } else if (error.name === 'NotFoundError') {
                    setShowWarning(true, "No camera found on this device.");
                } else {
                    setShowWarning(true, "Failed to access camera.");
                }
            });

        return () => {
            if (cameraStream) {
                cameraStream.getTracks().forEach(track => track.stop());
            }
        };
    }, [testStarted, activeRule?.oncam]);

    // Page visibility effect
    useEffect(() => {
        if (!testStarted) return;

        const handleVisibilityChange = () => {
            if (document.hidden && activeRule?.leavingpage !== "0") {
                setShowWarning(true, "You are not allowed to leave the test page!");
            }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);
        return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
    }, [testStarted, activeRule?.leavingpage, setShowWarning]);

    // Keyboard shortcuts effect
    useEffect(() => {
        if (!testStarted || !activeRule?.lockscreen) return;

        const preventKeyDown = (e: KeyboardEvent) => {
            if (
                (e.ctrlKey && (e.key === 'c' || e.key === 'v' || e.key === 'x' || e.key === 's')) ||
                e.key === 'F12' ||
                (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J')) ||
                (e.ctrlKey && e.key === 'u')
            ) {
                e.preventDefault();
                setShowWarning(true, "Keyboard shortcuts are disabled!");
            }
        };

        const preventContextMenu = (e: MouseEvent) => {
            e.preventDefault();
            setShowWarning(true, "Right click is disabled!");
        };

        window.addEventListener("keydown", preventKeyDown, { capture: true });
        window.addEventListener("contextmenu", preventContextMenu, { capture: true });

        return () => {
            window.removeEventListener("keydown", preventKeyDown, { capture: true });
            window.removeEventListener("contextmenu", preventContextMenu, { capture: true });
        };
    }, [testStarted, activeRule?.lockscreen, setShowWarning]);

    // Auto hide warning
    useEffect(() => {
        if (showWarning) {
            const timer = setTimeout(() => {
                setShowWarning(false);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [showWarning, setShowWarning]);

    const methods = useForm<PapiKostickFormValues>({
        defaultValues: {
            answers: papiKostickQuestions.map(q => ({
                value: storedAnswers.find(a => a.questionId === q.id)?.answer || null
            }))
        }
    });

    const { handleSubmit, setValue, getValues } = methods;

    useEffect(() => {
        storedAnswers.forEach(answer => {
            if (answer.answer) {
                setValue(`answers.${answer.questionId - 1}.value`, answer.answer);
            }
        });
    }, [storedAnswers, setValue]);

    const onAnswerChange = (questionId: number, value: 'a' | 'b') => {
        setAnswer(questionId, value);
        setValue(`answers.${questionId - 1}.value`, value);
    };

    const goToNextQuestion = () => {
        if (currentQuestionIndex < papiKostickQuestions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        }
    };

    const goToPrevQuestion = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(prev => prev - 1);
        }
    };

    const goToQuestion = (index: number) => {
        setCurrentQuestionIndex(index);
    };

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
                localStorage.setItem('papiKostick_voucher_claimed', voucherState.code);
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

    const handleTimerComplete = () => {
        console.log('Timer completed');
        setTimeLeft(0);
        if (isClient) {
            localStorage.removeItem('papiKostick_timer');
        }
        if (!testCompleted && !submitInProgress.current) {
            alert("Time is up! Your test will be submitted automatically.");
            handleSubmit(onSubmit)();
        }
    };

    const clearAllStorage = (keepNextTests: boolean = false) => {
        if (!isClient) return;

        Object.keys(localStorage).forEach((key) => {
            if (key.startsWith("papiKostick")) {
                if (keepNextTests && key === "papiKostick_next_tests") return;
                localStorage.removeItem(key);
                console.log(`Removed ${key}`);
            }
        });

        if (clearStorage) {
            clearStorage();
        }

        console.log("All storage cleared");
    };

    const onSubmit = async (data: PapiKostickFormValues) => {
        // Prevent multiple submissions
        if (isSubmitting || timeLeft === 0 || submitInProgress.current || testCompleted) return;

        submitInProgress.current = true;
        setIsSubmitting(true);

        try {
            const answers: PapiKostickAnswerItem[] = data.answers
                .map((answer, index) => ({
                    id: index + 1,
                    answer: answer.value
                }))
                .filter((a): a is PapiKostickAnswerItem => a.answer !== null);

            const timeSpent = activeRule?.timer && timerStartedAt
                ? Math.floor((Date.now() - timerStartedAt) / 1000)
                : null;

            const deviceInfo: PapiKostickDeviceInfo = {
                userAgent: navigator.userAgent,
                language: navigator.language,
                platform: navigator.platform,
                screenSize: `${window.screen.width}x${window.screen.height}`,
                timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
            };

            const result = await saveTestResults(
                userId,
                sessionId,
                answers,
                timeSpent,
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
                            localStorage.setItem('papiKostick_next_tests', JSON.stringify(updatedNextTests));
                        }
                    }
                }
                completeTest();
                clearAllStorage(true);

                console.log('Test completed successfully');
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

    const currentQuestion = papiKostickQuestions[currentQuestionIndex];
    const answeredCount = storedAnswers.filter(a => a.answer !== null).length;
    const progressPercentage = (answeredCount / papiKostickQuestions.length) * 100;

    // Render modal berdasarkan state
    if (showCompletedModal || testCompleted) {
        return (
            <CompletedModal
                voucherClaimed={voucherState.claimed || !!voucherCode}
                onRestart={() => {
                    clearAllStorage(false); // Hapus semua termasuk nextTests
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
            <RulesModal
                activeRule={activeRule}
                timerMinutes={timerMinutes}
                onContinue={handleRulesContinue}
            />
        );
    }

    if (showInstructionsModal) {
        return (
            <InstructionsModal
                content={papiKostickInstructions.content.join('\n\n')}
                onContinue={handleInstructionsContinue}
            />
        );
    }

    if (showWarning) {
        return <WarningModal message={warningMessage} />;
    }

    return (
        <section
            ref={containerRef}
            className="min-h-screen flex flex-col"
            style={{ background: 'linear-gradient(135deg, #A8B095 0%, #8A9A7A 100%)' }}
            onClick={() => {
                if (testStarted && activeRule?.lockscreen && !document.fullscreenElement && !fullscreenAttempted) {
                    handleEnterFullscreen();
                }
            }}
        >
            <div className="flex-1 max-w-4xl mx-auto px-4 py-6 w-full">
                <HeaderPsikotes
                    timer={activeRule?.timer}
                    timeLeft={timeLeft}
                    oncam={activeRule?.oncam}
                    cameraPermission={cameraPermission}
                    webcamRef={webcamRef as React.RefObject<Webcam>}
                    answeredCount={answeredCount}
                    totalQuestions={papiKostickQuestions.length}
                    progressPercentage={progressPercentage}
                    currentQuestionIndex={currentQuestionIndex}
                    storedAnswers={storedAnswers.map(a => ({
                        questionId: a.questionId,
                        answer: a.answer
                    }))}
                    onQuestionClick={goToQuestion}
                />

                <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 mb-4">
                    <div className="flex flex-col md:flex-row items-start gap-4">
                        <span className="shrink-0 w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg"
                            style={{ backgroundColor: '#8A9A7A' }}>
                            {currentQuestionIndex + 1}
                        </span>
                        <div className="flex-1 w-full">
                            <div className="space-y-6 mb-8">
                                <label className="block cursor-pointer">
                                    <input
                                        type="radio"
                                        name={`question-${currentQuestion.id}`}
                                        value="a"
                                        checked={getValues(`answers.${currentQuestionIndex}.value`) === 'a'}
                                        onChange={() => onAnswerChange(currentQuestion.id, 'a')}
                                        disabled={timeLeft === 0}
                                        className="hidden"
                                    />
                                    <div className={`p-4 rounded-xl border-2 transition-all duration-200
                                        ${getValues(`answers.${currentQuestionIndex}.value`) === 'a'
                                            ? 'border-blue-500 bg-blue-50'
                                            : 'border-gray-200 hover:border-gray-300'}`}>
                                        <span className="font-semibold text-blue-600 mr-2">A.</span>
                                        <span className="text-gray-700">{currentQuestion.options.a}</span>
                                    </div>
                                </label>

                                <label className="block cursor-pointer">
                                    <input
                                        type="radio"
                                        name={`question-${currentQuestion.id}`}
                                        value="b"
                                        checked={getValues(`answers.${currentQuestionIndex}.value`) === 'b'}
                                        onChange={() => onAnswerChange(currentQuestion.id, 'b')}
                                        disabled={timeLeft === 0}
                                        className="hidden"
                                    />
                                    <div className={`p-4 rounded-xl border-2 transition-all duration-200
                                        ${getValues(`answers.${currentQuestionIndex}.value`) === 'b'
                                            ? 'border-purple-500 bg-purple-50'
                                            : 'border-gray-200 hover:border-gray-300'}`}>
                                        <span className="font-semibold text-purple-600 mr-2">B.</span>
                                        <span className="text-gray-700">{currentQuestion.options.b}</span>
                                    </div>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <ButtonNext
                currentQuestionIndex={currentQuestionIndex}
                totalQuestions={papiKostickQuestions.length}
                onPrev={goToPrevQuestion}
                onNext={goToNextQuestion}
                onSubmit={handleSubmit(onSubmit)}
                isSubmitting={isSubmitting}
                timeLeft={timeLeft}
                disabled={timeLeft === 0 || isSubmitting}
            />
        </section>
    );
}