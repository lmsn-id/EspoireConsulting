import { AlertCircle } from 'lucide-react';

interface WarningModalProps {
    message: string;
}

export const WarningModal = ({ message }: WarningModalProps) => {
    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full mx-auto p-8 shadow-2xl">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-full bg-red-100">
                        <AlertCircle className="w-6 h-6 text-red-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-red-600">Warning!</h2>
                </div>
                <p className="text-gray-700 mb-6">{message}</p>
                <div className="w-full bg-gray-200 h-1 rounded-full overflow-hidden">
                    <div className="h-full bg-red-600 animate-shrink" />
                </div>
            </div>
        </div>
    );
};