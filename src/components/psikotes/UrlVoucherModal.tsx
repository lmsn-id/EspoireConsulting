// components/psikotes/UrlVoucherModal.tsx
"use client"

import { motion, AnimatePresence } from 'framer-motion';
import { PapiKostickVoucherState } from '@/types/papikostick';

interface UrlVoucherModalProps {
    voucherState: PapiKostickVoucherState;
    onClose: () => void;
}

export function UrlVoucherModal({ voucherState, onClose }: UrlVoucherModalProps) {
    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full"
                >
                    <div className="text-center">
                        {/* Icon */}
                        <div className={`w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center
                            ${voucherState.isValid === true
                                ? 'bg-green-100'
                                : voucherState.isValid === false
                                    ? 'bg-red-100'
                                    : 'bg-blue-100'}`}
                        >
                            {voucherState.isValid === true ? (
                                <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            ) : voucherState.isValid === false ? (
                                <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            ) : (
                                <svg className="w-10 h-10 text-blue-600 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                            )}
                        </div>

                        {/* Title */}
                        <h3 className="text-2xl font-bold text-gray-800 mb-3">
                            {voucherState.isValid === true
                                ? 'Voucher Valid!'
                                : voucherState.isValid === false
                                    ? 'Voucher Tidak Valid'
                                    : 'Memvalidasi Voucher...'}
                        </h3>

                        {/* Message */}
                        <p className="text-gray-600 mb-4">
                            {voucherState.message}
                        </p>

                        {/* Voucher Name (if valid) */}
                        {voucherState.isValid === true && voucherState.voucherName && (
                            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                                <p className="text-green-800 font-semibold">
                                    {voucherState.voucherName}
                                </p>
                            </div>
                        )}

                        {/* Close button (only if valid) */}
                        {voucherState.isValid === true && (
                            <button
                                onClick={onClose}
                                className="w-full bg-linear-to-r from-[#A8B095] to-[#8A9A7A] text-white font-semibold py-3 px-6 rounded-xl hover:opacity-90 transition-opacity"
                            >
                                Lanjutkan ke Tes
                            </button>
                        )}
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}