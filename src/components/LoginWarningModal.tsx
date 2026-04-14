"use client"

import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

interface LoginWarningModalProps {
    isOpen: boolean;
    onClose: () => void;
    message?: string;
}

export default function LoginWarningModal({ isOpen, onClose, message = "Silakan login terlebih dahulu untuk mengakses psikotes" }: LoginWarningModalProps) {
    const router = useRouter();
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }

        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 z-50"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md"
                    >
                        <div className="bg-white rounded-2xl shadow-2xl p-8 mx-4">
                            <div className="w-20 h-20 mx-auto mb-6 bg-orange-100 rounded-full flex items-center justify-center">
                                <svg
                                    className="w-10 h-10 text-orange-500"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                                    />
                                </svg>
                            </div>

                            <h3 className="text-2xl font-bold text-center text-gray-800 mb-3">
                                Login Diperlukan
                            </h3>

                            <p className="text-gray-600 text-center mb-8">
                                {message}
                            </p>

                            <div className="space-y-3">
                                <button
                                    onClick={() => {
                                        router.push('/auth/login');
                                        onClose();
                                    }}
                                    className="w-full bg-linear-to-r from-[#A8B095] to-[#8A9A7A] text-white font-semibold py-3 px-6 rounded-xl hover:opacity-90 transition-opacity"
                                >
                                    Login Sekarang
                                </button>
                                <button
                                    onClick={onClose}
                                    className="w-full bg-gray-100 text-gray-700 font-semibold py-3 px-6 rounded-xl hover:bg-gray-200 transition-colors"
                                >
                                    Nanti Saja
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}