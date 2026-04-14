import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
    currentQuestionIndex: number;
    totalQuestions: number;
    onPrev: () => void;
    onNext: () => void;
    onSubmit: () => void;
    isSubmitting: boolean;
    timeLeft: number | null;
    disabled?: boolean;
}

export const ButtonNext = ({
    currentQuestionIndex,
    totalQuestions,
    onPrev,
    onNext,
    onSubmit,
    isSubmitting,
    timeLeft,
    disabled
}: Props) => {
    const isLastQuestion = currentQuestionIndex === totalQuestions - 1;

    return (
        <div className="sticky bottom-0 bg-white/95 backdrop-blur-sm border-t shadow-lg">
            <div className="max-w-4xl mx-auto px-4 py-3">
                <div className="flex justify-between items-center gap-4">
                    <button
                        onClick={onPrev}
                        disabled={currentQuestionIndex === 0}
                        className={`flex-1 md:flex-none px-6 py-3 rounded-xl font-semibold flex items-center justify-center gap-2
                            ${currentQuestionIndex === 0
                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                : 'text-white hover:shadow-lg'}`}
                        style={currentQuestionIndex !== 0 ? { backgroundColor: '#8A9A7A' } : {}}
                    >
                        <ChevronLeft className="w-5 h-5" />
                        Previous
                    </button>

                    {isLastQuestion ? (
                        <button
                            onClick={onSubmit}
                            disabled={timeLeft === 0 || isSubmitting || disabled}
                            className="flex-1 md:flex-none px-8 py-3 text-white font-semibold rounded-xl bg-green-500 hover:bg-green-600"
                        >
                            {isSubmitting ? 'Submitting...' : 'Submit'}
                        </button>
                    ) : (
                        <button
                            onClick={onNext}
                            className="flex-1 md:flex-none px-6 py-3 text-white font-semibold rounded-xl flex items-center justify-center gap-2"
                            style={{ backgroundColor: '#8A9A7A' }}
                        >
                            Next
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};