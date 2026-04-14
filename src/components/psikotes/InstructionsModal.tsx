import { BookOpen, ChevronRight } from 'lucide-react';

interface InstructionsModalProps {
    content: string | string[];
    onContinue: () => void;
}

// Fungsi untuk memformat teks berdasarkan aturan
const formatInstructionText = (text: string) => {
    const lines = text.split('\n');

    return lines.map((line, index) => {
        // Deteksi jika line dimulai dengan angka diikuti titik (1., 2., dst)
        const numberMatch = line.match(/^(\d+)\.\s*(.*)/);
        if (numberMatch) {
            const [, number, content] = numberMatch;
            return (
                <div key={index} className="flex items-start gap-3 mt-2 first:mt-0">
                    <span className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-white text-sm font-medium"
                        style={{ backgroundColor: '#8A9A7A' }}>
                        {number}
                    </span>
                    <p className="text-gray-700 text-base leading-relaxed flex-1">
                        {content}
                    </p>
                </div>
            );
        }

        // Deteksi jika line dimulai dengan huruf diikuti titik (a., b., dst)
        const letterMatch = line.match(/^([a-zA-Z])\.\s*(.*)/);
        if (letterMatch) {
            const [, letter, content] = letterMatch;
            return (
                <div key={index} className="flex items-start gap-3 ml-8 mt-2">
                    <span className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-white text-sm font-medium"
                        style={{ backgroundColor: '#6B8A9A' }}>
                        {letter.toUpperCase()}
                    </span>
                    <p className="text-gray-700 text-base leading-relaxed flex-1">
                        {content}
                    </p>
                </div>
            );
        }

        // Deteksi jika line dimulai dengan tab (indentasi) lalu huruf
        const tabLetterMatch = line.match(/^\s+([a-zA-Z])\.\s*(.*)/);
        if (tabLetterMatch) {
            const [, letter, content] = tabLetterMatch;
            return (
                <div key={index} className="flex items-start gap-3 ml-12 mt-2">
                    <span className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-medium"
                        style={{ backgroundColor: '#9AB0C0' }}>
                        {letter.toUpperCase()}
                    </span>
                    <p className="text-gray-600 text-sm leading-relaxed flex-1">
                        {content}
                    </p>
                </div>
            );
        }

        // Jika line kosong, return null (skip)
        if (line.trim() === '') {
            return null;
        }

        // Untuk teks biasa (tanpa format khusus)
        return (
            <p key={index} className="text-gray-700 text-base leading-relaxed ml-8 mt-2">
                {line}
            </p>
        );
    }).filter(Boolean);
};

export const InstructionsModal = ({ content, onContinue }: InstructionsModalProps) => {
    const instructions = Array.isArray(content) ? content : [content];

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-3xl w-full mx-auto shadow-2xl flex flex-col max-h-[85vh]">
                {/* Header - Fixed */}
                <div className="p-8 pb-4 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-full" style={{ backgroundColor: '#8A9A7A20' }}>
                            <BookOpen className="w-6 h-6" style={{ color: '#8A9A7A' }} />
                        </div>
                        <h2 className="text-2xl font-bold" style={{ color: '#4A5B3A' }}>
                            Petunjuk Pengisian
                        </h2>
                    </div>
                </div>

                <div className="p-8 pt-4 overflow-y-auto flex-1">
                    <div className="space-y-4">
                        {instructions.map((instruction, index) => {
                            if (instruction.includes('Sebagai contoh ;')) {
                                return (
                                    <div key={index} className="p-4 rounded-xl bg-amber-50 border border-amber-200 mt-4">
                                        <div className="space-y-2">
                                            {formatInstructionText(instruction)}
                                        </div>
                                    </div>
                                );
                            }

                            return (
                                <div key={index} className="space-y-2">
                                    {formatInstructionText(instruction)}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="p-8 pt-4 border-t border-gray-200">
                    <div className="flex justify-end">
                        <button
                            onClick={onContinue}
                            className="px-8 py-3 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-200 flex items-center gap-2"
                            style={{ backgroundColor: '#8A9A7A' }}
                        >
                            Mulai Tes
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};