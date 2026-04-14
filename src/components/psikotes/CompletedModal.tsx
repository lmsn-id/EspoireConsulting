import { CheckCircle, Award, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface NextTest {
    id: string;
    name: string;
    route: string;
    message?: string;
}

interface CompletedModalProps {
    voucherClaimed: boolean;
    onRestart: () => void;
    nextTests?: NextTest[];
    voucherCode?: string | null;
}

export const CompletedModal = ({
    voucherClaimed,
    onRestart,
    nextTests,
    voucherCode
}: CompletedModalProps) => {
    const router = useRouter();

    const handleTakeNextTest = (route: string) => {
        if (voucherCode) {
            // Tambahkan kode voucher ke URL tes selanjutnya
            router.push(`${route}?code=${voucherCode}`);
        } else {
            router.push(route);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'linear-gradient(135deg, #A8B095 0%, #8A9A7A 100%)' }}>
            <div className="bg-white rounded-2xl max-w-md w-full mx-auto p-8 text-center shadow-2xl">
                <div className="flex justify-center mb-6">
                    <div className="p-4 rounded-full bg-green-100">
                        <CheckCircle className="w-12 h-12 text-green-600" />
                    </div>
                </div>

                <h2 className="text-3xl font-bold mb-4" style={{ color: '#4A5B3A' }}>Test Completed!</h2>
                <p className="text-gray-600 mb-8">Thank you for your participation.</p>

                {voucherClaimed && (
                    <div className="mb-8 p-4 rounded-xl" style={{ backgroundColor: '#8A9A7A10' }}>
                        <div className="flex items-center gap-2 justify-center mb-2">
                            <Award className="w-5 h-5" style={{ color: '#8A9A7A' }} />
                            <p className="font-semibold" style={{ color: '#4A5B3A' }}>Voucher Claimed!</p>
                        </div>
                    </div>
                )}

                {/* Next Tests Section */}
                {nextTests && nextTests.length > 0 && (
                    <div className="mb-8">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">
                            Tes Lainnya Tersedia
                        </h3>
                        <div className="space-y-3">
                            {nextTests.map((test, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleTakeNextTest(test.route)}
                                    className="w-full flex items-center justify-between p-4 rounded-xl border-2 border-[#A8B095] hover:bg-[#A8B09510] transition-all group"
                                >
                                    <span className="font-medium text-gray-700">{test.name}</span>
                                    <ArrowRight className="w-5 h-5 text-[#A8B095] group-hover:translate-x-1 transition-transform" />
                                </button>
                            ))}
                        </div>
                        <p className="text-sm text-gray-500 mt-3">
                            Anda masih memiliki akses ke tes lain dengan voucher yang sama
                        </p>
                    </div>
                )}

                <button
                    onClick={() => router.push('/')}
                    className="w-full px-6 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
                >
                    Finish
                </button>
            </div>
        </div>
    );
};