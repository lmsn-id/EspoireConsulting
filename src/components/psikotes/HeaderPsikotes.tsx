import { Clock } from 'lucide-react';
import Webcam from 'react-webcam';

interface Props {
    timer?: string | number | null;
    timeLeft: number | null;
    oncam?: boolean;
    cameraPermission: boolean | null;
    webcamRef: React.RefObject<Webcam | null>;
    answeredCount: number;
    totalQuestions: number;
    progressPercentage: number;
    currentQuestionIndex: number;
    storedAnswers: Array<{ questionId: number; answer: string | null }>;
    onQuestionClick: (index: number) => void;
}

export const HeaderPsikotes = ({
    timer,
    timeLeft,
    oncam,
    cameraPermission,
    webcamRef,
    answeredCount,
    totalQuestions,
    progressPercentage,
    currentQuestionIndex,
    storedAnswers,
    onQuestionClick
}: Props) => {
    return (
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl p-4 md:p-6 mb-4 sticky top-4 z-10 max-h-60 overflow-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                <div className="flex items-center gap-4 w-full md:w-auto">
                    {timer && timeLeft !== null && (
                        <div className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{ backgroundColor: '#8A9A7A10' }}>
                            <Clock className="w-5 h-5" style={{ color: '#8A9A7A' }} />
                            <span className="font-mono text-xl font-bold">
                                {Math.floor(timeLeft / 60).toString().padStart(2, '0')}:
                                {(timeLeft % 60).toString().padStart(2, '0')}
                            </span>
                        </div>
                    )}
                </div>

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

            <div className="space-y-2">
                <div className="flex justify-between text-sm">
                    <span className="font-medium text-gray-600">Progress</span>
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

            <div className="flex flex-wrap gap-2 mt-4 justify-center">
                {Array.from({ length: totalQuestions }).map((_, index) => {
                    const isAnswered = storedAnswers.some(a => a.questionId === index + 1 && a.answer !== null);
                    return (
                        <button
                            key={index}
                            onClick={() => onQuestionClick(index)}
                            className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-medium
                                ${currentQuestionIndex === index ? 'ring-2 ring-offset-2' : ''}
                                ${isAnswered ? 'text-white' : 'text-gray-700 border-2 bg-white'}`}
                            style={{
                                backgroundColor: isAnswered ? '#8A9A7A' : 'white',
                                borderColor: currentQuestionIndex === index ? '#4A5B3A' : '#E5E7EB'
                            }}
                        >
                            {index + 1}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};