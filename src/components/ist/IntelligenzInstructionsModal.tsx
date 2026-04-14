import { BookOpen, ChevronRight, FileText } from 'lucide-react';

interface IntelligenzInstructionsModalProps {
    title: string;
    content: string[];
    sectionNumber?: number;
    onContinue: () => void;
}

const formatIntelligenzText = (text: string) => {
    const lines = text.split('\n');

    return lines.map((line, index) => {
        // Skip jika line berisi kata "Contoh" (buang info contoh soal)
        if (line.includes('Contoh')) {
            return null;
        }

        const questionMatch = line.match(/^(\d{2})\)\s*(.*)/);
        if (questionMatch) {
            const [, number, content] = questionMatch;
            return (
                <div key={index} className="flex items-start gap-3 mt-2 pl-4 border-l-4" style={{ borderColor: '#8A9A7A40' }}>
                    <span className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                        style={{ backgroundColor: '#8A9A7A' }}>
                        {number}
                    </span>
                    <p className="text-gray-700 flex-1">{content}</p>
                </div>
            );
        }

        const optionMatch = line.match(/^([a-e])\)\s*(.*)/);
        if (optionMatch) {
            const [, letter, content] = optionMatch;
            return (
                <div key={index} className="flex items-center gap-3 ml-8 mt-1">
                    <span className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-white font-bold text-xs"
                        style={{ backgroundColor: '#6B8A9A' }}>
                        {letter.toUpperCase()}
                    </span>
                    <span className="text-gray-600">{content}</span>
                </div>
            );
        }

        // Skip line yang berisi info jawaban (karena itu bagian dari contoh)
        if (line.includes('Jawaban yang benar') || line.includes('Jawabannya ialah')) {
            return null;
        }

        // Skip garis pemisah contoh
        if (line.includes('\\n') || line.match(/^\d{2}\)/)) {
            return null;
        }

        if (line.trim() === '') {
            return <div key={index} className="h-3" />;
        }

        return (
            <p key={index} className="text-gray-700 leading-relaxed">
                {line}
            </p>
        );
    }).filter(Boolean);
};

export const IntelligenzInstructionsModal = ({ title, content, sectionNumber, onContinue }: IntelligenzInstructionsModalProps) => {
    // Filter content untuk menghilangkan bagian contoh soal
    const filteredContent = content.map(paragraph => {
        // Hanya ambil paragraf yang tidak mengandung kata "Contoh"
        if (paragraph.includes('Contoh')) {
            return paragraph.split('\n').filter(line => !line.includes('Contoh')).join('\n');
        }
        return paragraph;
    });

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl max-w-4xl w-full mx-auto shadow-2xl flex flex-col max-h-[85vh] border" style={{ borderColor: '#8A9A7A20' }}>
                <div className="p-8 pb-4 border-b rounded-t-3xl" style={{ backgroundColor: '#8A9A7A10', borderColor: '#8A9A7A20' }}>
                    <div className="flex items-center gap-4">
                        <div className="p-3 rounded-2xl shadow-lg" style={{ backgroundColor: '#8A9A7A' }}>
                            <FileText className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold" style={{ color: '#4A5B3A' }}>
                                {title}
                            </h2>
                            <p className="text-sm mt-1 flex items-center gap-2" style={{ color: '#6B8A9A' }}>
                                <BookOpen className="w-4 h-4" />
                                {sectionNumber ? `Section ${sectionNumber} - ` : ''}Bacalah petunjuk dengan seksama sebelum memulai
                            </p>
                        </div>
                    </div>
                </div>

                <div className="p-8 pt-6 overflow-y-auto flex-1">
                    <div className="space-y-3 font-['Inter']">
                        {filteredContent.map((paragraph, idx) => (
                            <div key={idx} className="instruction-block">
                                {formatIntelligenzText(paragraph)}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="p-8 pt-4 border-t rounded-b-3xl" style={{ backgroundColor: '#F9FAFB', borderColor: '#8A9A7A20' }}>
                    <div className="flex justify-end">
                        <button
                            onClick={onContinue}
                            className="px-10 py-3 text-white font-semibold rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200 flex items-center gap-2"
                            style={{ backgroundColor: '#8A9A7A' }}
                        >
                            {sectionNumber ? `Mulai Section ${sectionNumber}` : 'Lanjut ke Petunjuk Section'}
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};