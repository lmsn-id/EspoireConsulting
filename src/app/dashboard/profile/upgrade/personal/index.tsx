// app/dashboard/profile/upgrade/personal/index.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    ArrowLeft,
    User,
    Mail,
    Calendar,
    Phone,
    Save,
    X,
    CheckCircle,
    AlertCircle,
    Loader2
} from "lucide-react";

interface PersonalData {
    userId?: string;
    fullname: string;
    username: string;
    email: string;
    gender: string;
    phone: string;
    birthdate: string;
}

interface PersonalUpgradeClientProps {
    initialData: PersonalData;
    userId: string;
    updatePersonalData: (
        userId: string,
        data: {
            fullname: string;
            username: string;
            email: string;
            gender: string;
            phone: string;
            birthdate: string;
        }
    ) => Promise<{ success: boolean; message: string }>;
    validateField: (
        userId: string,
        field: "username" | "email",
        value: string
    ) => Promise<{ valid: boolean; message: string }>;
}

export default function PersonalUpgradeClient({
    initialData,
    userId,
    updatePersonalData,
    validateField
}: PersonalUpgradeClientProps) {
    const router = useRouter();
    const [formData, setFormData] = useState<PersonalData>(initialData);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
    const [validating, setValidating] = useState<Record<string, boolean>>({});

    // Validasi realtime untuk username dan email
    const validateRealtime = useCallback(async (field: "username" | "email", value: string) => {
        if (!value || value.trim() === "") {
            setErrors(prev => ({ ...prev, [field]: `${field} tidak boleh kosong` }));
            return;
        }

        setValidating(prev => ({ ...prev, [field]: true }));

        const result = await validateField(userId, field, value);

        if (!result.valid) {
            setErrors(prev => ({ ...prev, [field]: result.message }));
        } else {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }

        setValidating(prev => ({ ...prev, [field]: false }));
    }, [userId, validateField]);

    // Handle field change dengan debounce untuk validasi
    useEffect(() => {
        const timeouts: Record<string, NodeJS.Timeout> = {};

        if (touched.username && formData.username) {
            if (timeouts.username) clearTimeout(timeouts.username);
            timeouts.username = setTimeout(() => {
                validateRealtime("username", formData.username);
            }, 500);
        }

        if (touched.email && formData.email) {
            if (timeouts.email) clearTimeout(timeouts.email);
            timeouts.email = setTimeout(() => {
                validateRealtime("email", formData.email);
            }, 500);
        }

        return () => {
            Object.values(timeouts).forEach(clearTimeout);
        };
    }, [formData.username, formData.email, touched, validateRealtime]);

    // Handle input change
    const handleChange = (field: keyof PersonalData, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));

        // Clear error untuk field yang diubah
        if (errors[field]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }
    };

    // Handle blur untuk validasi
    const handleBlur = (field: keyof PersonalData) => {
        setTouched(prev => ({ ...prev, [field]: true }));

        if (field === "username" && formData.username) {
            validateRealtime("username", formData.username);
        }
        if (field === "email" && formData.email) {
            validateRealtime("email", formData.email);
        }
    };

    // Validasi form sebelum submit
    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!formData.username || formData.username.trim() === "") {
            newErrors.username = "Username tidak boleh kosong";
        }
        if (!formData.email || formData.email.trim() === "") {
            newErrors.email = "Email tidak boleh kosong";
        }
        if (!formData.fullname || formData.fullname.trim() === "") {
            newErrors.fullname = "Nama lengkap tidak boleh kosong";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle submit
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            setMessage({ type: "error", text: "Mohon lengkapi data yang diperlukan" });
            return;
        }

        // Validasi ulang username dan email sebelum submit
        const usernameCheck = await validateField(userId, "username", formData.username);
        const emailCheck = await validateField(userId, "email", formData.email);

        if (!usernameCheck.valid) {
            setErrors(prev => ({ ...prev, username: usernameCheck.message }));
            setMessage({ type: "error", text: usernameCheck.message });
            return;
        }
        if (!emailCheck.valid) {
            setErrors(prev => ({ ...prev, email: emailCheck.message }));
            setMessage({ type: "error", text: emailCheck.message });
            return;
        }

        setIsLoading(true);
        setMessage(null);

        const result = await updatePersonalData(userId, {
            fullname: formData.fullname,
            username: formData.username,
            email: formData.email,
            gender: formData.gender,
            phone: formData.phone,
            birthdate: formData.birthdate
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

    // Format date untuk input date
    const formatDateForInput = (date: string) => {
        if (!date) return "";
        // Jika format sudah YYYY-MM-DD, return as is
        if (date.match(/^\d{4}-\d{2}-\d{2}$/)) return date;
        // Coba parse dari berbagai format
        try {
            const d = new Date(date);
            if (!isNaN(d.getTime())) {
                return d.toISOString().split('T')[0];
            }
        } catch (e) {
            return "";
        }
        return "";
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            {/* Header */}
            <div className="bg-linear-to-r from-[#042C49] to-[#0A4B6D] rounded-2xl p-6 text-white mb-6">
                <div className="flex items-center space-x-4">
                    <Link href="/dashboard/profile">
                        <button className="p-2 hover:bg-white/10 rounded-lg transition">
                            <ArrowLeft size={20} />
                        </button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold">Edit Informasi Pribadi</h1>
                        <p className="text-cyan-100 text-sm mt-1">
                            Perbarui data diri dan informasi akun Anda
                        </p>
                    </div>
                </div>
            </div>

            {/* Message Alert */}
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
                    <h3 className="text-lg font-semibold text-gray-800">Data Pribadi</h3>
                    <p className="text-sm text-gray-500 mt-1">
                        Isi data diri Anda dengan lengkap dan benar
                    </p>
                </div>

                <div className="p-6 space-y-6">
                    {/* Nama Lengkap */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Nama Lengkap <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                value={formData.fullname}
                                onChange={(e) => handleChange("fullname", e.target.value)}
                                onBlur={() => handleBlur("fullname")}
                                className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#042C49] focus:border-transparent ${errors.fullname ? "border-red-500" : "border-gray-300"
                                    }`}
                                placeholder="Masukkan nama lengkap"
                                disabled={isLoading}
                            />
                        </div>
                        {errors.fullname && (
                            <p className="text-xs text-red-500 mt-1">{errors.fullname}</p>
                        )}
                    </div>

                    {/* Username */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Username <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                value={formData.username}
                                onChange={(e) => handleChange("username", e.target.value)}
                                onBlur={() => handleBlur("username")}
                                className={`w-full pl-10 pr-12 py-2 border rounded-lg focus:ring-2 focus:ring-[#042C49] focus:border-transparent ${errors.username ? "border-red-500" : "border-gray-300"
                                    }`}
                                placeholder="Masukkan username"
                                disabled={isLoading}
                            />
                            {validating.username && (
                                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                    <Loader2 size={18} className="animate-spin text-gray-400" />
                                </div>
                            )}
                            {!validating.username && touched.username && !errors.username && formData.username && (
                                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                    <CheckCircle size={18} className="text-green-500" />
                                </div>
                            )}
                        </div>
                        {errors.username && (
                            <p className="text-xs text-red-500 mt-1">{errors.username}</p>
                        )}
                        {!errors.username && touched.username && formData.username && (
                            <p className="text-xs text-green-500 mt-1">Username tersedia</p>
                        )}
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Email <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => handleChange("email", e.target.value)}
                                onBlur={() => handleBlur("email")}
                                className={`w-full pl-10 pr-12 py-2 border rounded-lg focus:ring-2 focus:ring-[#042C49] focus:border-transparent ${errors.email ? "border-red-500" : "border-gray-300"
                                    }`}
                                placeholder="Masukkan email"
                                disabled={isLoading}
                            />
                            {validating.email && (
                                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                    <Loader2 size={18} className="animate-spin text-gray-400" />
                                </div>
                            )}
                            {!validating.email && touched.email && !errors.email && formData.email && (
                                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                    <CheckCircle size={18} className="text-green-500" />
                                </div>
                            )}
                        </div>
                        {errors.email && (
                            <p className="text-xs text-red-500 mt-1">{errors.email}</p>
                        )}
                        {!errors.email && touched.email && formData.email && (
                            <p className="text-xs text-green-500 mt-1">Email tersedia</p>
                        )}
                    </div>

                    {/* Jenis Kelamin */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Jenis Kelamin
                        </label>
                        <select
                            value={formData.gender}
                            onChange={(e) => handleChange("gender", e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#042C49] focus:border-transparent"
                            disabled={isLoading}
                        >
                            <option value="">Pilih jenis kelamin</option>
                            <option value="male">Laki-laki</option>
                            <option value="female">Perempuan</option>
                        </select>
                    </div>

                    {/* Nomor Telepon */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Nomor Telepon
                        </label>
                        <div className="relative">
                            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="tel"
                                value={formData.phone}
                                onChange={(e) => handleChange("phone", e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#042C49] focus:border-transparent"
                                placeholder="Masukkan nomor telepon"
                                disabled={isLoading}
                            />
                        </div>
                    </div>

                    {/* Tanggal Lahir */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Tanggal Lahir
                        </label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="date"
                                value={formatDateForInput(formData.birthdate)}
                                onChange={(e) => handleChange("birthdate", e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#042C49] focus:border-transparent"
                                disabled={isLoading}
                            />
                        </div>
                    </div>
                </div>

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
                        disabled={isLoading || Object.keys(errors).length > 0}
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