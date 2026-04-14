import { Shield, Timer, Lock, Globe, Video, Phone, MessageCircle, CheckCircle, ChevronRight } from 'lucide-react';

interface RulesModalProps {
    activeRule: any;
    timerMinutes: number;
    onContinue: () => void;
}

export const RulesModal = ({ activeRule, timerMinutes, onContinue }: RulesModalProps) => {
    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full mx-auto shadow-2xl flex flex-col max-h-[90vh]">
                <div className="p-8 pb-4 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-full" style={{ backgroundColor: '#8A9A7A20' }}>
                            <Shield className="w-6 h-6" style={{ color: '#8A9A7A' }} />
                        </div>
                        <h2 className="text-2xl font-bold" style={{ color: '#4A5B3A' }}>Aturan Pengerjaan Tes</h2>
                    </div>
                </div>

                <div className="p-8 pt-4 overflow-y-auto flex-1">
                    <div className="space-y-6">
                        {activeRule?.timer && (
                            <div className="border rounded-xl p-4">
                                <div className="flex items-start gap-3">
                                    <Timer className="w-5 h-5 text-gray-600 mt-0.5 shrink-0" />
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-800 mb-2">Timer Pengerjaan</h3>
                                        <p className="text-gray-600">
                                            Durasi Pengerjaan: <span className="font-bold" style={{ color: '#8A9A7A' }}>{timerMinutes} menit</span>
                                        </p>
                                        <p className="text-sm text-gray-500 mt-1">
                                            *Waktu pengerjaan tes akan dihitung mundur dari durasi yang ditentukan
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeRule?.lockscreen && (
                            <div className="border rounded-xl p-4">
                                <div className="flex items-start gap-3">
                                    <Lock className="w-5 h-5 text-gray-600 mt-0.5 shrink-0" />
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-800 mb-2">Lockscreen (Layar Terkunci)</h3>
                                        <p className="text-gray-600 mb-2">Aktifkan untuk mengunci layar peserta. Peserta tidak dapat:</p>
                                        <ul className="space-y-2 text-gray-600">
                                            <li className="flex items-start gap-2">
                                                <span className="w-1.5 h-1.5 rounded-full mt-2 shrink-0" style={{ backgroundColor: '#8A9A7A' }}></span>
                                                <span>Berpindah ke halaman lain</span>
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <span className="w-1.5 h-1.5 rounded-full mt-2 shrink-0" style={{ backgroundColor: '#8A9A7A' }}></span>
                                                <span>Melakukan screenshot</span>
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <span className="w-1.5 h-1.5 rounded-full mt-2 shrink-0" style={{ backgroundColor: '#8A9A7A' }}></span>
                                                <span>Copy paste teks</span>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeRule?.leavingpage !== "0" && activeRule?.leavingpage && (
                            <div className="border rounded-xl p-4">
                                <div className="flex items-start gap-3">
                                    <Globe className="w-5 h-5 text-gray-600 mt-0.5 shrink-0" />
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-800 mb-2">Batasi Berpindah Halaman</h3>
                                        <p className="text-gray-600">
                                            Maksimal perpindahan halaman: <span className="font-bold" style={{ color: '#8A9A7A' }}>{activeRule.leavingpage} kali</span>
                                        </p>
                                        <p className="text-sm text-gray-500 mt-1">
                                            *Batasi jumlah maksimal peserta dapat berpindah halaman selama mengerjakan psikotes
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeRule?.oncam && (
                            <div className="border rounded-xl p-4">
                                <div className="flex items-start gap-3">
                                    <Video className="w-5 h-5 text-gray-600 mt-0.5 shrink-0" />
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-800 mb-2">On Camera</h3>
                                        <p className="text-gray-600">
                                            Aktifkan untuk mewajibkan peserta menyalakan kamera selama mengerjakan psikotes
                                        </p>
                                        <p className="text-sm text-gray-500 mt-1">
                                            *Rekaman akan digunakan untuk pengawasan
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeRule?.cs && (
                            <div className="border rounded-xl p-4 bg-blue-50">
                                <div className="flex items-start gap-3">
                                    <Phone className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-blue-800 mb-2">Kontak Customer Service</h3>
                                        <p className="text-sm text-blue-700 mb-1">Jika mengalami kendala, hubungi:</p>
                                        <a
                                            href={`https://wa.me/${activeRule.cs.replace('http://wa.me//', '').replace('https://wa.me//', '')}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 text-green-600 hover:text-green-700 font-medium"
                                        >
                                            <MessageCircle className="w-4 h-4" />
                                            {activeRule.cs.replace('http://wa.me//', '').replace('https://wa.me//', '')}
                                        </a>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="p-8 pt-4 border-t border-gray-200">
                    <div className="flex justify-end">
                        <button
                            onClick={onContinue}
                            className="px-8 py-3 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-200 flex items-center gap-2"
                            style={{ backgroundColor: '#8A9A7A' }}
                        >
                            Lanjutkan ke Petunjuk
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};