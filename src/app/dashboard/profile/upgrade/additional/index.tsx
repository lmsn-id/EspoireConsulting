// app/dashboard/profile/upgrade/additional/index.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    ArrowLeft,
    Briefcase,
    MapPin,
    Save,
    X,
    CheckCircle,
    AlertCircle,
    Loader2
} from "lucide-react";

interface AdditionalData {
    userId: string;
    work: string;
    address: string;
}

interface AdditionalUpgradeClientProps {
    initialData: AdditionalData;
    userId: string;
    updateAdditionalData: (
        userId: string,
        data: {
            work: string;
            address: string;
        }
    ) => Promise<{ success: boolean; message: string }>;
}

export default function AdditionalUpgradeClient({
    initialData,
    userId,
    updateAdditionalData
}: AdditionalUpgradeClientProps) {
    const router = useRouter();
    const [formData, setFormData] = useState({
        work: initialData.work || "",
        address: initialData.address || ""
    });
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

    // Handle input change
    const handleChange = (field: "work" | "address", value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));

        // Clear message when user starts typing
        if (message) {
            setMessage(null);
        }
    };

    // Handle submit
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        setIsLoading(true);
        setMessage(null);

        const result = await updateAdditionalData(userId, {
            work: formData.work,
            address: formData.address
        });

        if (result.success) {
            setMessage({ type: "success", text: result.message });
            setTimeout(() => {
                router.push("/dashboard/profile");
                router.refresh();
            }, 1500);
        } else {
            setMessage({ type: "error", text: result.message });
        }

        setIsLoading(false);
    };

    const addressLength = formData.address.length;
    const maxAddressLength = 500;

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <div className="bg-linear-to-r from-[#042C49] to-[#0A4B6D] rounded-2xl p-6 text-white mb-6">
                <div className="flex items-center space-x-4">
                    <Link href="/dashboard/profile">
                        <button className="p-2 hover:bg-white/10 rounded-lg transition">
                            <ArrowLeft size={20} />
                        </button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold">Edit Informasi Tambahan</h1>
                        <p className="text-cyan-100 text-sm mt-1">
                            Perbarui alamat dan informasi pekerjaan Anda
                        </p>
                    </div>
                </div>
            </div>

            {message && (
                <div className={`mb-6 p-4 rounded-lg flex items-center justify-between ${message.type === "success" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
                    }`}>
                    <div className="flex items-center space-x-2">
                        {message.type === "success" ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                        <span>{message.text}</span>
                    </div>
                    <button
                        onClick={() => setMessage(null)}
                        className="hover:opacity-70"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="p-6 border-b border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-800">Informasi Tambahan</h3>
                    <p className="text-sm text-gray-500 mt-1">
                        Lengkapi data alamat dan pekerjaan Anda
                    </p>
                </div>

                <div className="p-6 space-y-6">
                    {/* Pekerjaan */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <div className="flex items-center space-x-2">
                                <Briefcase size={16} className="text-gray-500" />
                                <span>Pekerjaan</span>
                            </div>
                        </label>
                        <input
                            type="text"
                            value={formData.work}
                            onChange={(e) => handleChange("work", e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#042C49] focus:border-transparent"
                            placeholder="Contoh: Software Engineer, Guru, Mahasiswa, dll."
                            disabled={isLoading}
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            Masukkan pekerjaan atau profesi Anda saat ini
                        </p>
                    </div>

                    {/* Alamat */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <div className="flex items-center space-x-2">
                                <MapPin size={16} className="text-gray-500" />
                                <span>Alamat Lengkap</span>
                            </div>
                        </label>
                        <textarea
                            value={formData.address}
                            onChange={(e) => handleChange("address", e.target.value)}
                            rows={5}
                            maxLength={maxAddressLength}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#042C49] focus:border-transparent resize-none"
                            placeholder="Masukkan alamat lengkap Anda&#10;&#10;Contoh:&#10;Jl. Contoh No. 123&#10;RT 01/RW 02&#10;Kelurahan Contoh&#10;Kecamatan Contoh&#10;Kota Contoh&#10;Provinsi Contoh&#10;Kode Pos 12345"
                            disabled={isLoading}
                        />
                        <div className="flex justify-between items-center mt-1">
                            <p className="text-xs text-gray-500">
                                Masukkan alamat lengkap termasuk kode pos
                            </p>
                            <p className={`text-xs ${addressLength > maxAddressLength * 0.9
                                ? "text-orange-500"
                                : "text-gray-400"
                                }`}>
                                {addressLength}/{maxAddressLength} karakter
                            </p>
                        </div>
                    </div>

                    {/* Informasi Tambahan */}
                    <div className="bg-blue-50 rounded-lg p-4">
                        <h4 className="text-sm font-semibold text-blue-800 mb-2">💡 Informasi</h4>
                        <ul className="text-xs text-blue-700 space-y-1">
                            <li>• Data alamat akan digunakan untuk pengiriman sertifikat fisik (jika ada)</li>
                            <li>• Informasi pekerjaan membantu kami memberikan rekomendasi tes yang sesuai</li>
                            <li>• Data Anda aman dan tidak akan dibagikan kepada pihak ketiga</li>
                        </ul>
                    </div>
                </div>

                {/* Preview Section (Optional) */}
                {(formData.work || formData.address) && (
                    <div className="px-6 pb-6">
                        <div className="bg-gray-50 rounded-lg p-4">
                            <h4 className="text-sm font-semibold text-gray-700 mb-3">Preview</h4>
                            <div className="space-y-3">
                                {formData.work && (
                                    <div className="flex items-start space-x-2">
                                        <Briefcase size={16} className="text-gray-400 mt-0.5" />
                                        <div>
                                            <p className="text-xs text-gray-500">Pekerjaan</p>
                                            <p className="text-sm text-gray-800">{formData.work}</p>
                                        </div>
                                    </div>
                                )}
                                {formData.address && (
                                    <div className="flex items-start space-x-2">
                                        <MapPin size={16} className="text-gray-400 mt-0.5" />
                                        <div className="flex-1">
                                            <p className="text-xs text-gray-500">Alamat</p>
                                            <p className="text-sm text-gray-800 whitespace-pre-line">{formData.address}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Buttons */}
                <div className="p-6 border-t border-gray-100 flex justify-end space-x-3">
                    <Link href="/dashboard/profile">
                        <button
                            type="button"
                            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                            disabled={isLoading}
                        >
                            Batal
                        </button>
                    </Link>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="flex items-center space-x-2 px-4 py-2 bg-[#042C49] text-white rounded-lg hover:bg-[#0A4B6D] transition disabled:opacity-50"
                    >
                        {isLoading ? (
                            <Loader2 size={18} className="animate-spin" />
                        ) : (
                            <Save size={18} />
                        )}
                        <span>{isLoading ? "Menyimpan..." : "Simpan Perubahan"}</span>
                    </button>
                </div>
            </form>
        </div>
    );
}