import { AlertCircle, Clock, Lock, Eye, Phone, MessageCircle, ChevronRight, Shield, Zap } from 'lucide-react';

interface IntelligenzRulesModalProps {
    activeRule: any;
    timerMinutes: number;
    onContinue: () => void;
}

export const IntelligenzRulesModal = ({ activeRule, timerMinutes, onContinue }: IntelligenzRulesModalProps) => {
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl max-w-2xl w-full mx-auto shadow-2xl flex flex-col max-h-[90vh] border" style={{ borderColor: '#8A9A7A20' }}>
                <div className="p-8 pb-4 border-b rounded-t-3xl" style={{ backgroundColor: '#8A9A7A10', borderColor: '#8A9A7A20' }}>
                    <div className="flex items-center gap-4">
                        <div className="p-3 rounded-2xl shadow-lg" style={{ backgroundColor: '#8A9A7A' }}>
                            <Shield className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold" style={{ color: '#4A5B3A' }}>
                                Aturan Pengerjaan Tes
                            </h2>
                            <p className="text-sm mt-1" style={{ color: '#6B8A9A' }}>Intelligenz Struktur Test</p>
                        </div>
                    </div>
                </div>

                <div className="p-8 pt-6 overflow-y-auto flex-1 space-y-4">
                    {activeRule?.timer && (
                        <div className="rounded-2xl p-5 border" style={{ backgroundColor: '#8A9A7A10', borderColor: '#8A9A7A40' }}>
                            <div className="flex items-start gap-4">
                                <div className="p-3 rounded-xl" style={{ backgroundColor: '#8A9A7A20' }}>
                                    <Clock className="w-6 h-6" style={{ color: '#8A9A7A' }} />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#8A9A7A' }}></span>
                                        Waktu Pengerjaan
                                    </h3>
                                    <div className="bg-white rounded-xl p-3 border" style={{ borderColor: '#8A9A7A40' }}>
                                        <p className="text-gray-700">
                                            Durasi: <span className="text-2xl font-bold ml-2" style={{ color: '#8A9A7A' }}>{timerMinutes} menit</span>
                                        </p>
                                    </div>
                                    <p className="text-xs mt-2 flex items-center gap-1" style={{ color: '#6B8A9A' }}>
                                        <AlertCircle className="w-3 h-3" />
                                        Timer akan berjalan mundur dan tes akan otomatis tersubmit saat waktu habis
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {activeRule?.lockscreen && (
                            <div className="rounded-2xl p-5 border" style={{ backgroundColor: '#8A9A7A10', borderColor: '#8A9A7A40' }}>
                                <div className="flex items-start gap-3">
                                    <div className="p-2.5 rounded-xl" style={{ backgroundColor: '#8A9A7A20' }}>
                                        <Lock className="w-5 h-5" style={{ color: '#8A9A7A' }} />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-bold text-gray-800 mb-2">Mode Layar Kunci</h3>
                                        <ul className="space-y-1.5 text-sm">
                                            <li className="flex items-center gap-2 text-gray-600">
                                                <span className="w-1 h-1 rounded-full" style={{ backgroundColor: '#8A9A7A' }}></span>
                                                Tidak bisa keluar halaman
                                            </li>
                                            <li className="flex items-center gap-2 text-gray-600">
                                                <span className="w-1 h-1 rounded-full" style={{ backgroundColor: '#8A9A7A' }}></span>
                                                Screenshot diblokir
                                            </li>
                                            <li className="flex items-center gap-2 text-gray-600">
                                                <span className="w-1 h-1 rounded-full" style={{ backgroundColor: '#8A9A7A' }}></span>
                                                Copy-paste dinonaktifkan
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeRule?.oncam && (
                            <div className="rounded-2xl p-5 border" style={{ backgroundColor: '#8A9A7A10', borderColor: '#8A9A7A40' }}>
                                <div className="flex items-start gap-3">
                                    <div className="p-2.5 rounded-xl" style={{ backgroundColor: '#8A9A7A20' }}>
                                        <Eye className="w-5 h-5" style={{ color: '#8A9A7A' }} />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-bold text-gray-800 mb-2">Pengawasan Kamera</h3>
                                        <p className="text-sm text-gray-600">Kamera akan aktif selama tes berlangsung untuk memastikan integritas tes.</p>
                                        <p className="text-xs mt-2 flex items-center gap-1" style={{ color: '#8A9A7A' }}>
                                            <Zap className="w-3 h-3" />
                                            Pastikan kamera Anda berfungsi dengan baik
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeRule?.leavingpage !== "0" && activeRule?.leavingpage && (
                            <div className="rounded-2xl p-5 border" style={{ backgroundColor: '#8A9A7A10', borderColor: '#8A9A7A40' }}>
                                <div className="flex items-start gap-3">
                                    <div className="p-2.5 rounded-xl" style={{ backgroundColor: '#8A9A7A20' }}>
                                        <AlertCircle className="w-5 h-5" style={{ color: '#8A9A7A' }} />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-bold text-gray-800 mb-2">Batas Perpindahan</h3>
                                        <p className="text-sm text-gray-600">
                                            Maksimal <span className="font-bold" style={{ color: '#8A9A7A' }}>{activeRule.leavingpage}x</span> berpindah tab
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Contact Card */}
                    {activeRule?.cs && (
                        <div className="rounded-2xl p-5 border mt-2" style={{ backgroundColor: '#8A9A7A10', borderColor: '#8A9A7A40' }}>
                            <div className="flex items-start gap-3">
                                <div className="p-2.5 rounded-xl" style={{ backgroundColor: '#8A9A7A20' }}>
                                    <Phone className="w-5 h-5" style={{ color: '#8A9A7A' }} />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-bold text-gray-800 mb-2">Butuh Bantuan?</h3>
                                    <a
                                        href={`https://wa.me/${activeRule.cs.replace('http://wa.me//', '').replace('https://wa.me//', '')}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 text-white px-4 py-2 rounded-xl hover:shadow-lg transition-all"
                                        style={{ backgroundColor: '#8A9A7A' }}
                                    >
                                        <MessageCircle className="w-4 h-4" />
                                        Hubungi Customer Service
                                    </a>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-8 pt-4 border-t rounded-b-3xl" style={{ backgroundColor: '#F9FAFB', borderColor: '#8A9A7A20' }}>
                    <div className="flex justify-between items-center">
                        <p className="text-sm" style={{ color: '#6B8A9A' }}>Dengan melanjutkan, Anda menyetujui aturan yang berlaku</p>
                        <button
                            onClick={onContinue}
                            className="px-8 py-3 text-white font-semibold rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200 flex items-center gap-2"
                            style={{ backgroundColor: '#8A9A7A' }}
                        >
                            Lanjut ke Petunjuk
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};