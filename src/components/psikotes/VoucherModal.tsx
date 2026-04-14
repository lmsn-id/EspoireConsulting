import { Gift, CheckCircle, XCircle, HelpCircle, MessageCircle } from 'lucide-react';

interface VoucherState {
    code: string;
    isValidating: boolean;
    isValid: boolean | null;
    message: string;
    voucherName: string | null;
    claimed: boolean;
}

interface VoucherModalProps {
    voucherState: VoucherState;
    setVoucherState: React.Dispatch<React.SetStateAction<VoucherState>>;
    onValidate: () => void;
    onClaim: () => void;
    csNumber?: string | null;
}

export const VoucherModal = ({
    voucherState,
    setVoucherState,
    onValidate,
    onClaim,
    csNumber
}: VoucherModalProps) => {
    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full mx-auto p-8 shadow-2xl">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 rounded-full" style={{ backgroundColor: '#8A9A7A20' }}>
                        <Gift className="w-6 h-6" style={{ color: '#8A9A7A' }} />
                    </div>
                    <h2 className="text-2xl font-bold" style={{ color: '#4A5B3A' }}>Masukkan Kode Voucher</h2>
                </div>

                <p className="text-gray-600 mb-4">
                    Silakan masukkan kode voucher Anda untuk melanjutkan tes.
                </p>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Kode Voucher
                        </label>
                        <input
                            type="text"
                            value={voucherState.code}
                            onChange={(e) => setVoucherState(prev => ({
                                ...prev,
                                code: e.target.value.toUpperCase(),
                                isValid: null,
                                message: ''
                            }))}
                            placeholder="Contoh: VCH-123-XXX"
                            className="w-full px-4 py-3 border rounded-xl focus:ring-2 outline-none transition-all duration-200"
                            style={{ borderColor: voucherState.isValid === false ? '#EF4444' : '#E5E7EB' }}
                            disabled={voucherState.isValidating || voucherState.isValid === true}
                            autoFocus
                        />
                    </div>

                    {voucherState.message && (
                        <div className={`p-3 rounded-xl flex items-start gap-2 ${voucherState.isValid ? 'bg-green-50 text-green-700' :
                            voucherState.isValid === false ? 'bg-red-50 text-red-700' :
                                'bg-blue-50 text-blue-700'
                            }`}>
                            {voucherState.isValid ? <CheckCircle className="w-5 h-5 shrink-0" /> :
                                voucherState.isValid === false ? <XCircle className="w-5 h-5 shrink-0" /> :
                                    <HelpCircle className="w-5 h-5 shrink-0" />}
                            <p className="text-sm">{voucherState.message}</p>
                        </div>
                    )}

                    {voucherState.voucherName && (
                        <div className="p-4 rounded-xl" style={{ backgroundColor: '#8A9A7A10' }}>
                            <p className="text-sm font-medium" style={{ color: '#4A5B3A' }}>Voucher:</p>
                            <p className="text-lg font-bold mt-1">{voucherState.voucherName}</p>
                        </div>
                    )}

                    <div className="flex flex-col gap-3">
                        {!voucherState.isValid ? (
                            <button
                                onClick={onValidate}
                                disabled={!voucherState.code.trim() || voucherState.isValidating}
                                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                            >
                                {voucherState.isValidating ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        Memvalidasi...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle className="w-5 h-5" />
                                        Validasi & Lanjutkan
                                    </>
                                )}
                            </button>
                        ) : (
                            <button
                                onClick={onClaim}
                                className="w-full text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                                style={{ backgroundColor: '#8A9A7A' }}
                            >
                                <Gift className="w-5 h-5" />
                                Klaim & Lanjutkan
                            </button>
                        )}
                    </div>

                    {csNumber && (
                        <div className="mt-6 pt-4 border-t border-gray-200">
                            <div className="bg-linear-to-r from-green-50 to-emerald-50 rounded-xl p-4">
                                <div className="flex items-start gap-3">
                                    <div className="p-2 rounded-full bg-green-100">
                                        <MessageCircle className="w-4 h-4 text-green-600" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-xs text-gray-500 mb-1">
                                            Belum punya voucher?
                                        </p>
                                        <a
                                            href={`https://wa.me/${csNumber.replace('http://wa.me//', '').replace('https://wa.me//', '')}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 text-sm font-medium text-green-600 hover:text-green-700 transition-colors"
                                        >
                                            Hubungi Customer Service kami
                                        </a>
                                        <p className="text-xs text-gray-400 mt-1">
                                            untuk membeli voucher
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="mt-4 text-center">
                        <p className="text-xs text-gray-400">
                            *Kode voucher bersifat unik dan hanya dapat digunakan sekali
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};