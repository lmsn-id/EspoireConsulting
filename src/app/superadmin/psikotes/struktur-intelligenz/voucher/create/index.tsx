"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "react-toastify";
import { Save, ChevronLeft, Info, Check, X } from "lucide-react";
import Link from "next/link";
import BackButton from "@/components/backbutton";

interface Psikotes {
    id: string;
    name: string;
    description: string;
    route: string;
}

interface CreateVoucherClientProps {
    createVoucherAction: (formData: FormData) => Promise<{
        success: boolean;
        message: string;
        redirect?: string;
        data?: {
            code: string;
            expiresAt: string;
            psikotesCount: number;
            psikotesNames: string;
        };
    }>;
    psikotesList: Psikotes[];
}

export default function CreateVoucherClient({
    createVoucherAction,
    psikotesList
}: CreateVoucherClientProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [previewData, setPreviewData] = useState<{
        code: string;
        expiresAt: string;
        psikotesCount: number;
        psikotesNames: string;
    } | null>(null);

    const togglePsikotes = (id: string) => {
        setSelectedIds(prev => {
            if (prev.includes(id)) {
                if (prev.length === 1) {
                    toast.warning("Minimal satu psikotes harus dipilih");
                    return prev;
                }
                return prev.filter(item => item !== id);
            } else {
                return [...prev, id];
            }
        });
    };

    const selectAll = () => {
        setSelectedIds(psikotesList.map(p => p.id));
    };

    const clearAll = () => {
        toast.warning("Minimal satu psikotes harus dipilih");
        if (psikotesList.length > 0) {
            setSelectedIds([psikotesList[0].id]);
        }
    };

    const handleSubmit = async () => {
        if (selectedIds.length === 0) {
            toast.error("Pilih minimal satu psikotes");
            return;
        }

        const formData = new FormData();
        formData.append("selectedPsikotes", JSON.stringify(selectedIds));

        startTransition(() => {
            createVoucherAction(formData).then((result) => {
                if (!result.success) {
                    toast.error(result.message);
                    return;
                }

                toast.success(result.message);
                if (result.data) {
                    toast.info(
                        <div className="space-y-1">
                            <p><strong>Kode:</strong> {result.data.code}</p>
                            <p><strong>Untuk:</strong> {result.data.psikotesNames}</p>
                            <p><strong>Expired:</strong> {result.data.expiresAt}</p>
                        </div>,
                        { autoClose: false }
                    );
                }

                setTimeout(() => {
                    router.push(result.redirect || "/superadmin/psikotes/struktur-intelligenz/voucher");
                }, 2000);
            });
        });
    };

    // Hitung preview expired
    const getExpiryPreview = () => {
        const expiry = new Date();
        expiry.setDate(expiry.getDate() + 1);
        return expiry.toLocaleString('id-ID', {
            timeZone: 'Asia/Jakarta',
            dateStyle: 'full',
            timeStyle: 'long'
        });
    };

    const selectedPsikotes = psikotesList.filter(p => selectedIds.includes(p.id));

    return (
        <div className="container mx-auto p-4 max-w-4xl">
            {/* Header */}
            <div className="bg-white rounded-lg shadow mb-4">
                <div className="flex items-center gap-4 p-4 border-b">
                    <div className="bg-[#fd7903] w-8 h-8 rounded-full flex items-center justify-center">
                        <BackButton className="text-white" steps={1} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-[#fd7903]">Buat Voucher Baru</h1>
                        <p className="text-sm text-gray-500">Pilih psikotes untuk voucher ini</p>
                    </div>
                </div>

                {/* Info Card */}
                <div className="p-4 bg-blue-50 border-b border-blue-200">
                    <div className="flex gap-3">
                        <Info className="w-5 h-5 text-blue-600 shrink-0" />
                        <div className="text-sm text-blue-800">
                            <p>Voucher akan berlaku <span className="font-semibold">24 jam</span> setelah dibuat.</p>
                            <p className="mt-1">Setiap psikotes memiliki status penggunaan terpisah.</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Form */}
            <div className="bg-white rounded-lg shadow p-6">
                {/* Selection Controls */}
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold">Pilih Psikotes</h2>
                    <div className="space-x-2">
                        <button
                            type="button"
                            onClick={selectAll}
                            className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded"
                        >
                            Pilih Semua
                        </button>
                        <button
                            type="button"
                            onClick={clearAll}
                            className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded"
                        >
                            Reset
                        </button>
                    </div>
                </div>

                {/* Psikotes List */}
                <div className="space-y-2 mb-6 max-h-96 overflow-y-auto border rounded-lg p-2">
                    {psikotesList.map((psikotes) => {
                        const isSelected = selectedIds.includes(psikotes.id);
                        return (
                            <div
                                key={psikotes.id}
                                onClick={() => togglePsikotes(psikotes.id)}
                                className={`p-3 border rounded-lg cursor-pointer transition flex items-start gap-3 ${isSelected
                                    ? 'border-[#fd7903] bg-orange-50'
                                    : 'border-gray-200 hover:border-gray-300'
                                    }`}
                            >
                                <div className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 mt-0.5 ${isSelected
                                    ? 'bg-[#fd7903] border-[#fd7903]'
                                    : 'border-gray-300'
                                    }`}>
                                    {isSelected && <Check className="w-3 h-3 text-white" />}
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-medium">{psikotes.name}</h3>
                                    <p className="text-sm text-gray-500">{psikotes.description}</p>
                                    <p className="text-xs text-gray-400 mt-1">ID: {psikotes.id}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {selectedPsikotes.length > 0 && (
                    <div className="mb-6 p-3 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-sm text-green-800">
                            <span className="font-semibold">{selectedPsikotes.length}</span> psikotes dipilih:
                        </p>
                        <ul className="mt-1 text-sm text-green-700 list-disc list-inside">
                            {selectedPsikotes.map(p => (
                                <li key={p.id}>{p.name}</li>
                            ))}
                        </ul>
                    </div>
                )}

                <div className="mb-6 p-4 bg-linear-to-r from-orange-50 to-yellow-50 rounded-lg border">
                    <h3 className="font-semibold mb-3">Preview Masa Berlaku</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-white p-3 rounded shadow-sm">
                            <p className="text-xs text-gray-500">Dibuat</p>
                            <p className="font-medium">
                                {new Date().toLocaleString('id-ID', {
                                    dateStyle: 'full',
                                    timeStyle: 'medium'
                                })}
                            </p>
                        </div>
                        <div className="bg-white p-3 rounded shadow-sm border-l-4 border-[#fd7903]">
                            <p className="text-xs text-gray-500">Expired</p>
                            <p className="font-medium text-[#fd7903]">{getExpiryPreview()}</p>
                        </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">* Berlaku 24 jam (Harian)</p>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                    <Link
                        href="/superadmin/psikotes/minat-bakat/voucher"
                        className="px-6 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                    >
                        Batal
                    </Link>
                    <button
                        onClick={handleSubmit}
                        disabled={isPending || selectedIds.length === 0}
                        className={`px-6 py-2 bg-[#fd7903] text-white rounded hover:bg-[#e76d02] flex items-center gap-2 ${isPending || selectedIds.length === 0 ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                    >
                        <Save className="w-4 h-4" />
                        {isPending ? "Membuat..." : "Buat Voucher"}
                    </button>
                </div>
            </div>

            {/* Success Modal */}
            {previewData && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-xl font-bold text-[#fd7903]">✓ Voucher Dibuat</h3>
                            <button onClick={() => setPreviewData(null)}>
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="bg-orange-50 p-4 rounded-lg">
                                <p className="text-sm text-gray-500 mb-1">Kode Voucher</p>
                                <p className="text-2xl font-mono font-bold text-center">
                                    {previewData.code}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500 mb-1">Untuk {previewData.psikotesCount} Psikotes</p>
                                <p className="font-medium">{previewData.psikotesNames}</p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500 mb-1">Berlaku Sampai</p>
                                <p className="font-medium text-[#fd7903]">{previewData.expiresAt}</p>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end">
                            <button
                                onClick={() => {
                                    setPreviewData(null);
                                    router.push("/superadmin/psikotes/struktur-intelligenz/voucher/");
                                }}
                                className="px-4 py-2 bg-[#fd7903] text-white rounded hover:bg-[#e76d02]"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}