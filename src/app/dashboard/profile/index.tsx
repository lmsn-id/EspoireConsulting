// app/dashboard/profile/index.tsx
"use client";

import { useState, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
    User,
    Mail,
    Calendar,
    Phone,
    MapPin,
    Briefcase,
    Shield,
    CheckCircle,
    XCircle,
    Edit,
    Camera,
    Crown,
    Clock,
    Award,
    TrendingUp,
    FileText,
    X,
    Upload,
    Loader2,
    Trash2,
    Key,
    LogOut
} from "lucide-react";

interface ProfileData {
    id: string;
    name: string | null;
    username: string | null;
    email: string | null;
    image: string | null;
    role: string | null;
    isVerified: boolean;
    createdAt: Date | null;
    fullname: string | null;
    gender: string | null;
    phone: string | null;
    birthdate: string | null;
    address: string | null;
    work: string | null;
    storage: any;
}

interface ProfileClientProps {
    profile: ProfileData;
    userId: string;
    updateProfileImage: (userId: string, formData: FormData) => Promise<{ success: boolean; message: string; imageUrl?: string }>;
}

export default function ProfileClient({ profile, userId, updateProfileImage }: ProfileClientProps) {
    const [isHovering, setIsHovering] = useState(false);
    const [showImageModal, setShowImageModal] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadMessage, setUploadMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const router = useRouter();
    const pathname = usePathname();

    const formatDate = (date: Date | null | string) => {
        if (!date) return "-";
        const d = new Date(date);
        return d.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    const getRoleBadge = (role: string | null) => {
        if (role === "admin") {
            return {
                text: "Administrator",
                icon: <Shield size={14} />,
                className: "bg-purple-100 text-purple-700"
            };
        } else if (role === "premium") {
            return {
                text: "Premium Member",
                icon: <Crown size={14} />,
                className: "bg-yellow-100 text-yellow-700"
            };
        }
        return {
            text: "Member Biasa",
            icon: <User size={14} />,
            className: "bg-gray-100 text-gray-700"
        };
    };

    const roleBadge = getRoleBadge(profile.role);

    const stats = [
        { label: "Tes Selesai", value: "0", icon: <CheckCircle size={20} />, color: "text-green-600" },
        { label: "Tes Dalam Proses", value: "0", icon: <Clock size={20} />, color: "text-yellow-600" },
        { label: "Rata-rata Skor", value: "0%", icon: <TrendingUp size={20} />, color: "text-blue-600" },
        { label: "Total Tes", value: "0", icon: <FileText size={20} />, color: "text-purple-600" }
    ];

    // Handle file selection
    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            setUploadMessage({ type: "error", text: "Hanya file gambar yang diperbolehkan" });
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            setUploadMessage({ type: "error", text: "Ukuran file maksimal 5MB" });
            return;
        }

        setSelectedImage(file);
        setPreviewUrl(URL.createObjectURL(file));
        setUploadMessage(null);
    };

    // Handle upload
    const handleUpload = async () => {
        if (!selectedImage) return;

        setIsUploading(true);
        setUploadMessage(null);

        const formData = new FormData();
        formData.append("image", selectedImage);

        const result = await updateProfileImage(userId, formData);

        if (result.success) {
            setUploadMessage({ type: "success", text: result.message });
            setTimeout(() => {
                setShowImageModal(false);
                setSelectedImage(null);
                setPreviewUrl(null);
                router.refresh();
            }, 1500);
        } else {
            setUploadMessage({ type: "error", text: result.message });
        }

        setIsUploading(false);
    };

    // Handle delete photo
    const handleDeletePhoto = async () => {
        if (!profile.image) return;

        setIsUploading(true);
        setUploadMessage(null);

        const formData = new FormData();
        formData.append("hapusFoto", "true");

        const result = await updateProfileImage(userId, formData);

        if (result.success) {
            setUploadMessage({ type: "success", text: result.message });
            setTimeout(() => {
                setShowImageModal(false);
                router.refresh();
            }, 1500);
        } else {
            setUploadMessage({ type: "error", text: result.message });
        }

        setIsUploading(false);
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            {/* Header */}
            <div className="bg-linear-to-r from-[#042C49] to-[#0A4B6D] rounded-2xl p-6 text-white mb-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold">Profil Saya</h1>
                        <p className="text-cyan-100 text-sm mt-1">
                            Kelola informasi akun dan data pribadi Anda
                        </p>
                    </div>
                    <Link href="/dashboard/profile/upgrade">
                        <button className="flex items-center space-x-2 bg-white/20 px-4 py-2 rounded-lg hover:bg-white/30 transition">
                            <Crown size={18} />
                            <span>Upgrade Account</span>
                        </button>
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Profile */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="relative bg-linear-to-b from-[#042C49] to-[#0A4B6D] p-6 flex flex-col items-center">
                            <div
                                className="relative"
                                onMouseEnter={() => setIsHovering(true)}
                                onMouseLeave={() => setIsHovering(false)}
                            >
                                <div
                                    className="w-32 h-32 rounded-full bg-white/10 flex items-center justify-center overflow-hidden border-4 border-white/20 cursor-pointer"
                                    onClick={() => setShowImageModal(true)}
                                >
                                    {profile.image ? (
                                        <img
                                            src={profile.image}
                                            alt={profile.fullname || "Profile"}
                                            className="object-cover w-full h-full"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-blue-500 flex items-center justify-center">
                                            <span className="text-white text-4xl font-bold">
                                                {profile.fullname?.charAt(0) || profile.name?.charAt(0) || "U"}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {isHovering && (
                                    <div
                                        onClick={() => setShowImageModal(true)}
                                        className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center cursor-pointer transition"
                                    >
                                        <Camera size={32} className="text-white" />
                                    </div>
                                )}
                            </div>

                            <h2 className="text-white text-xl font-semibold mt-4">
                                {profile.fullname || profile.name || "Pengguna"}
                            </h2>
                            <p className="text-cyan-100 text-sm">@{profile.username}</p>

                            <div className={`mt-3 inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-medium ${roleBadge.className}`}>
                                {roleBadge.icon}
                                <span>{roleBadge.text}</span>
                            </div>

                            <div className="mt-3 flex items-center space-x-1">
                                {profile.isVerified ? (
                                    <>
                                        <CheckCircle size={14} className="text-green-400" />
                                        <span className="text-xs text-cyan-100">Email Terverifikasi</span>
                                    </>
                                ) : (
                                    <>
                                        <XCircle size={14} className="text-yellow-400" />
                                        <span className="text-xs text-cyan-100">Email Belum Diverifikasi</span>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="p-4 border-t border-gray-100 space-y-2">
                            <Link href="/dashboard/profile/upgrade/account">
                                <button className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition">
                                    <Key size={16} />
                                    <span>Pengaturan Akun</span>
                                </button>
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2 space-y-6">
                    {/* Personal Information */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between p-6 border-b border-gray-100">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-800">Informasi Pribadi</h3>
                                <p className="text-sm text-gray-500 mt-1">Data diri lengkap Anda</p>
                            </div>
                            <Link href={`${pathname}/upgrade/personal`}>
                                <button className="flex items-center space-x-1 text-sm text-[#042C49] hover:text-[#0A4B6D]">
                                    <Edit size={16} />
                                    <span>Edit</span>
                                </button>
                            </Link>
                        </div>
                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="flex items-start space-x-3">
                                    <User size={20} className="text-gray-400 mt-0.5" />
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">Nama Lengkap</p>
                                        <p className="text-gray-800 font-medium">{profile.fullname || "-"}</p>
                                    </div>
                                </div>
                                <div className="flex items-start space-x-3">
                                    <User size={20} className="text-gray-400 mt-0.5" />
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">Username</p>
                                        <p className="text-gray-800 font-medium">@{profile.username || "-"}</p>
                                    </div>
                                </div>
                                <div className="flex items-start space-x-3">
                                    <Mail size={20} className="text-gray-400 mt-0.5" />
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">Email</p>
                                        <p className="text-gray-800 font-medium">{profile.email || "-"}</p>
                                    </div>
                                </div>
                                <div className="flex items-start space-x-3">
                                    <User size={20} className="text-gray-400 mt-0.5" />
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">Jenis Kelamin</p>
                                        <p className="text-gray-800 font-medium">
                                            {profile.gender === "male" ? "Laki-laki" :
                                                profile.gender === "female" ? "Perempuan" :
                                                    profile.gender || "-"}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-start space-x-3">
                                    <Calendar size={20} className="text-gray-400 mt-0.5" />
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">Tanggal Lahir</p>
                                        <p className="text-gray-800 font-medium">{formatDate(profile.birthdate)}</p>
                                    </div>
                                </div>
                                <div className="flex items-start space-x-3">
                                    <Phone size={20} className="text-gray-400 mt-0.5" />
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">Nomor Telepon</p>
                                        <p className="text-gray-800 font-medium">{profile.phone || "-"}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Additional Information */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between p-6 border-b border-gray-100">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-800">Informasi Tambahan</h3>
                                <p className="text-sm text-gray-500 mt-1">Alamat dan pekerjaan</p>
                            </div>
                            <Link href={`${pathname}/upgrade/additional`}>
                                <button className="flex items-center space-x-1 text-sm text-[#042C49] hover:text-[#0A4B6D]">
                                    <Edit size={16} />
                                    <span>Edit</span>
                                </button>
                            </Link>
                        </div>
                        <div className="p-6">
                            <div className="space-y-6">
                                <div className="flex items-start space-x-3">
                                    <Briefcase size={20} className="text-gray-400 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">Pekerjaan</p>
                                        <p className="text-gray-800">{profile.work || "-"}</p>
                                    </div>
                                </div>
                                <div className="flex items-start space-x-3">
                                    <MapPin size={20} className="text-gray-400 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">Alamat</p>
                                        <p className="text-gray-800 whitespace-pre-line">{profile.address || "-"}</p>
                                    </div>
                                </div>
                                <div className="flex items-start space-x-3">
                                    <Award size={20} className="text-gray-400 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">Bergabung Sejak</p>
                                        <p className="text-gray-800">{formatDate(profile.createdAt)}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Image Upload Modal */}
            {showImageModal && (
                <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden">
                        <div className="flex items-center justify-between p-4 border-b border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800">Update Foto Profile</h3>
                            <button
                                onClick={() => {
                                    setShowImageModal(false);
                                    setSelectedImage(null);
                                    setPreviewUrl(null);
                                    setUploadMessage(null);
                                }}
                                className="p-1 hover:bg-gray-100 rounded-lg transition"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-4">
                            {/* Current Photo */}
                            <div className="flex flex-col items-center mb-4">
                                <div className="w-32 h-32 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden mb-2">
                                    {previewUrl ? (
                                        <img src={previewUrl} alt="Preview" className="object-cover w-full h-full" />
                                    ) : profile.image ? (
                                        <img src={profile.image} alt="Profile" className="object-cover w-full h-full" />
                                    ) : (
                                        <div className="w-full h-full bg-blue-500 flex items-center justify-center">
                                            <span className="text-white text-3xl font-bold">
                                                {profile.fullname?.charAt(0) || profile.name?.charAt(0) || "U"}
                                            </span>
                                        </div>
                                    )}
                                </div>
                                <p className="text-sm text-gray-500">Foto Profile Saat Ini</p>
                            </div>

                            {/* Upload Message */}
                            {uploadMessage && (
                                <div className={`mb-4 p-3 rounded-lg text-sm ${uploadMessage.type === "success"
                                    ? "bg-green-50 text-green-800"
                                    : "bg-red-50 text-red-800"
                                    }`}>
                                    {uploadMessage.text}
                                </div>
                            )}

                            {/* File Input */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Pilih Foto Baru
                                </label>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileSelect}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg file:mr-3 file:py-1 file:px-3 file:border-0 file:text-sm file:bg-gray-50 hover:file:bg-gray-100"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    Format: JPG, PNG, WebP. Maksimal 5MB
                                </p>
                            </div>

                            {/* Buttons */}
                            <div className="flex flex-col space-y-2">
                                {selectedImage && (
                                    <button
                                        onClick={handleUpload}
                                        disabled={isUploading}
                                        className="flex items-center justify-center space-x-2 px-4 py-2 bg-[#042C49] text-white rounded-lg hover:bg-[#0A4B6D] transition disabled:opacity-50"
                                    >
                                        {isUploading ? (
                                            <Loader2 size={18} className="animate-spin" />
                                        ) : (
                                            <Upload size={18} />
                                        )}
                                        <span>{isUploading ? "Mengupload..." : "Upload Foto"}</span>
                                    </button>
                                )}

                                {profile.image && !selectedImage && (
                                    <button
                                        onClick={handleDeletePhoto}
                                        disabled={isUploading}
                                        className="flex items-center justify-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition disabled:opacity-50"
                                    >
                                        <Trash2 size={18} />
                                        <span>Hapus Foto</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}