// app/dashboard/profile/upgrade/account/index.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    ArrowLeft,
    User,
    Mail,
    Key,
    Save,
    X,
    CheckCircle,
    AlertCircle,
    Loader2,
    Trash2,
    LogOut
} from "lucide-react";

interface AccountData {
    id: string;
    username: string;
    email: string;
}

interface AccountUpgradeClientProps {
    initialData: AccountData;
    userId: string;
    updateAccount: (
        userId: string,
        data: {
            username: string;
            email: string;
            currentPassword: string;
            newPassword?: string;
        }
    ) => Promise<{ success: boolean; message: string }>;
    deleteAccount: (
        userId: string,
        password: string
    ) => Promise<{ success: boolean; message: string }>;
}

export default function AccountUpgradeClient({
    initialData,
    userId,
    updateAccount,
    deleteAccount
}: AccountUpgradeClientProps) {
    const router = useRouter();
    const [formData, setFormData] = useState({
        username: initialData.username,
        email: initialData.email,
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [deletePassword, setDeletePassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

    const handleChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (message) setMessage(null);
    };

    const validateForm = (): boolean => {
        if (!formData.username.trim()) {
            setMessage({ type: "error", text: "Username tidak boleh kosong" });
            return false;
        }
        if (!formData.email.trim()) {
            setMessage({ type: "error", text: "Email tidak boleh kosong" });
            return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            setMessage({ type: "error", text: "Format email tidak valid" });
            return false;
        }
        if (formData.newPassword && formData.newPassword.length < 6) {
            setMessage({ type: "error", text: "Password minimal 6 karakter" });
            return false;
        }
        if (formData.newPassword !== formData.confirmPassword) {
            setMessage({ type: "error", text: "Konfirmasi password tidak cocok" });
            return false;
        }
        if ((formData.newPassword || formData.confirmPassword) && !formData.currentPassword) {
            setMessage({ type: "error", text: "Masukkan password saat ini untuk mengubah password" });
            return false;
        }
        return true;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        setIsLoading(true);
        setMessage(null);

        const result = await updateAccount(userId, {
            username: formData.username,
            email: formData.email,
            currentPassword: formData.currentPassword,
            newPassword: formData.newPassword || undefined
        });

        if (result.success) {
            setMessage({ type: "success", text: result.message });
            setFormData(prev => ({
                ...prev,
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            }));
            setTimeout(() => {
                router.refresh();
            }, 1500);
        } else {
            setMessage({ type: "error", text: result.message });
        }

        setIsLoading(false);
    };

    const handleDeleteAccount = async () => {
        if (!deletePassword) {
            setMessage({ type: "error", text: "Masukkan password untuk konfirmasi" });
            return;
        }

        setIsLoading(true);
        setMessage(null);

        const result = await deleteAccount(userId, deletePassword);

        if (result.success) {
            setMessage({ type: "success", text: result.message });
            setTimeout(() => {
                router.push("/auth/logout");
            }, 1500);
        } else {
            setMessage({ type: "error", text: result.message });
        }

        setIsLoading(false);
        setShowDeleteConfirm(false);
        setDeletePassword("");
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
                        <h1 className="text-2xl font-bold">Pengaturan Akun</h1>
                        <p className="text-cyan-100 text-sm mt-1">
                            Kelola username, email, dan keamanan akun Anda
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
                    <button onClick={() => setMessage(null)} className="hover:opacity-70">
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="p-6 border-b border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-800">Informasi Akun</h3>
                    <p className="text-sm text-gray-500 mt-1">
                        Perbarui username dan email Anda
                    </p>
                </div>

                <div className="p-6 space-y-6">
                    {/* Username */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Username
                        </label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                value={formData.username}
                                onChange={(e) => handleChange("username", e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#042C49] focus:border-transparent"
                                placeholder="Masukkan username"
                                disabled={isLoading}
                            />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                            Username akan terlihat publik dan dapat diubah
                        </p>
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Email
                        </label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => handleChange("email", e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#042C49] focus:border-transparent"
                                placeholder="Masukkan email"
                                disabled={isLoading}
                            />
                        </div>
                    </div>

                    {/* Change Password Section */}
                    <div className="border-t border-gray-100 pt-6">
                        <h4 className="text-md font-semibold text-gray-800 mb-4 flex items-center space-x-2">
                            <Key size={18} />
                            <span>Ubah Password</span>
                        </h4>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Password Saat Ini
                                </label>
                                <input
                                    type="password"
                                    value={formData.currentPassword}
                                    onChange={(e) => handleChange("currentPassword", e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#042C49] focus:border-transparent"
                                    placeholder="Masukkan password saat ini"
                                    disabled={isLoading}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Password Baru
                                </label>
                                <input
                                    type="password"
                                    value={formData.newPassword}
                                    onChange={(e) => handleChange("newPassword", e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#042C49] focus:border-transparent"
                                    placeholder="Masukkan password baru (minimal 6 karakter)"
                                    disabled={isLoading}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Konfirmasi Password Baru
                                </label>
                                <input
                                    type="password"
                                    value={formData.confirmPassword}
                                    onChange={(e) => handleChange("confirmPassword", e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#042C49] focus:border-transparent"
                                    placeholder="Konfirmasi password baru"
                                    disabled={isLoading}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Buttons */}
                <div className="p-6 border-t border-gray-100 flex justify-between">
                    <button
                        type="button"
                        onClick={() => setShowDeleteConfirm(true)}
                        className="flex items-center space-x-2 px-4 py-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition"
                        disabled={isLoading}
                    >
                        <Trash2 size={18} />
                        <span>Hapus Akun</span>
                    </button>

                    <div className="flex space-x-3">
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
                            {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                            <span>{isLoading ? "Menyimpan..." : "Simpan Perubahan"}</span>
                        </button>
                    </div>
                </div>
            </form>

            {/* Delete Account Confirmation Modal */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full">
                        <div className="p-6">
                            <div className="flex items-center space-x-3 mb-4">
                                <div className="p-2 bg-red-100 rounded-full">
                                    <Trash2 size={24} className="text-red-600" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-800">Hapus Akun</h3>
                            </div>

                            <p className="text-gray-600 mb-4">
                                Apakah Anda yakin ingin menghapus akun ini? Tindakan ini tidak dapat dibatalkan.
                                Semua data Anda akan dihapus secara permanen.
                            </p>

                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Masukkan Password untuk Konfirmasi
                                </label>
                                <input
                                    type="password"
                                    value={deletePassword}
                                    onChange={(e) => setDeletePassword(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                    placeholder="Masukkan password Anda"
                                    autoFocus
                                />
                            </div>

                            <div className="flex space-x-3">
                                <button
                                    onClick={() => {
                                        setShowDeleteConfirm(false);
                                        setDeletePassword("");
                                    }}
                                    className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                                >
                                    Batal
                                </button>
                                <button
                                    onClick={handleDeleteAccount}
                                    disabled={isLoading}
                                    className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50"
                                >
                                    {isLoading ? <Loader2 size={18} className="animate-spin" /> : <LogOut size={18} />}
                                    <span>Hapus Akun</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}