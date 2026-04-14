"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import BackButton from "@/components/backbutton";
import { User, Mail, Lock, Phone, Calendar, BookOpen, GraduationCap, Briefcase, Camera, FileText, UserCircle, AlertCircle, Eye, EyeOff } from "lucide-react";
import { toast } from "react-toastify";

interface CreateResult {
    success: boolean;
    message: string;
    errors?: Record<string, string>;
}

interface Props {
    createAction: (formData: FormData) => Promise<CreateResult>;
}

export default function PsikologCreateClient({ createAction }: Props) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [showPassword, setShowPassword] = useState(false);
    const [fotoProfilPreview, setFotoProfilPreview] = useState<string | null>(null);
    const [fotoSIPPName, setFotoSIPPName] = useState<string>("");

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        const formData = new FormData(e.currentTarget);
        const result = await createAction(formData);

        if (result.success) {
            toast.success(result.message);
            router.push("/superadmin/account/psikolog");
            router.refresh();
        } else {
            if (result.errors) {
                setErrors(result.errors);
            }
            toast.error(result.message);
        }

        setLoading(false);
    };

    const handleFotoProfilChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFotoProfilPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        } else {
            setFotoProfilPreview(null);
        }
    };

    const handleFotoSIPPChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setFotoSIPPName(file.name);
        } else {
            setFotoSIPPName("");
        }
    };

    return (
        <section className="min-h-screen bg-gray-50 p-4 sm:p-6">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="bg-white rounded-2xl shadow-lg border-2 border-orange-100 p-6 mb-8">
                    <div className="flex items-center gap-4">
                        <div className="bg-[#fd7903] w-10 h-10 rounded-full flex items-center justify-center shadow-md">
                            <BackButton className="text-white" steps={2} />
                        </div>
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                                Buat Akun Psikolog Baru
                            </h1>
                            <p className="text-gray-600 mt-1">
                                Isi form berikut untuk menambahkan akun psikolog baru
                            </p>
                        </div>
                    </div>
                </div>

                {/* Form */}
                <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6 md:p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Alert Info */}
                        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
                            <div className="flex">
                                <AlertCircle className="h-5 w-5 text-blue-400 mr-3" />
                                <p className="text-sm text-blue-700">
                                    Field dengan tanda <span className="text-red-500">*</span> wajib diisi.
                                    Field lainnya bersifat optional.
                                </p>
                            </div>
                        </div>

                        {/* Data Users - Wajib */}
                        <div className="border-b border-gray-200 pb-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                <UserCircle className="h-5 w-5 text-[#fd7903]" />
                                Data Akun <span className="text-red-500 text-sm">*Wajib</span>
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Nama Lengkap */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Nama Lengkap <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <User className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            type="text"
                                            name="name"
                                            className={`block w-full pl-10 pr-3 py-2 border ${errors.name ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fd7903] focus:border-transparent`}
                                            placeholder="Masukkan nama lengkap"
                                        />
                                    </div>
                                    {errors.name && (
                                        <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                                    )}
                                </div>

                                {/* Username */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Username <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <UserCircle className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            type="text"
                                            name="username"
                                            className={`block w-full pl-10 pr-3 py-2 border ${errors.username ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fd7903] focus:border-transparent`}
                                            placeholder="Masukkan username"
                                        />
                                    </div>
                                    {errors.username && (
                                        <p className="mt-1 text-sm text-red-600">{errors.username}</p>
                                    )}
                                </div>

                                {/* Email */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Email <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Mail className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            type="email"
                                            name="email"
                                            className={`block w-full pl-10 pr-3 py-2 border ${errors.email ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fd7903] focus:border-transparent`}
                                            placeholder="Masukkan email"
                                        />
                                    </div>
                                    {errors.email && (
                                        <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                                    )}
                                </div>

                                {/* Password */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Password <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Lock className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            name="password"
                                            className={`block w-full pl-10 pr-10 py-2 border ${errors.password ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fd7903] focus:border-transparent`}
                                            placeholder="Minimal 6 karakter"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-5 w-5 text-gray-400" />
                                            ) : (
                                                <Eye className="h-5 w-5 text-gray-400" />
                                            )}
                                        </button>
                                    </div>
                                    {errors.password && (
                                        <p className="mt-1 text-sm text-red-600">{errors.password}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Data Psikolog - Optional */}
                        <div className="border-b border-gray-200 pb-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                <Briefcase className="h-5 w-5 text-[#fd7903]" />
                                Data Profesional <span className="text-gray-400 text-xs">(Optional)</span>
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Gender */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Jenis Kelamin
                                    </label>
                                    <select
                                        name="gender"
                                        className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fd7903] focus:border-transparent"
                                    >
                                        <option value="">Pilih jenis kelamin</option>
                                        <option value="Laki-laki">Laki-laki</option>
                                        <option value="Perempuan">Perempuan</option>
                                    </select>
                                </div>

                                {/* No Telepon */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        No. Telepon
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Phone className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            type="text"
                                            name="telepone"
                                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fd7903] focus:border-transparent"
                                            placeholder="Masukkan no. telepon"
                                        />
                                    </div>
                                </div>

                                {/* Tanggal Lahir */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Tanggal Lahir
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Calendar className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            type="date"
                                            name="tanggalLahir"
                                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fd7903] focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                {/* Pendidikan */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Pendidikan Terakhir
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <GraduationCap className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            type="text"
                                            name="pendidikan"
                                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fd7903] focus:border-transparent"
                                            placeholder="Contoh: S1 Psikologi"
                                        />
                                    </div>
                                </div>

                                {/* Jurusan */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Jurusan
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <BookOpen className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            type="text"
                                            name="jurusan"
                                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fd7903] focus:border-transparent"
                                            placeholder="Masukkan jurusan"
                                        />
                                    </div>
                                </div>

                                {/* Bidang Keahlian */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Bidang Keahlian
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Briefcase className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            type="text"
                                            name="bidang"
                                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fd7903] focus:border-transparent"
                                            placeholder="Contoh: Klinis, Pendidikan"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* File Uploads - Optional */}
                        <div className="border-b border-gray-200 pb-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                <Camera className="h-5 w-5 text-[#fd7903]" />
                                Upload Dokumen <span className="text-gray-400 text-xs">(Optional)</span>
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Foto Profil */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Foto Profil
                                    </label>
                                    <div className="flex items-center space-x-4">
                                        <div className="shrink-0">
                                            {fotoProfilPreview ? (
                                                <img
                                                    src={fotoProfilPreview}
                                                    alt="Preview"
                                                    className="h-16 w-16 rounded-full object-cover border-2 border-gray-200"
                                                />
                                            ) : (
                                                <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center border-2 border-gray-200">
                                                    <UserCircle className="h-10 w-10 text-gray-400" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <input
                                                type="file"
                                                name="fotoProfil"
                                                accept="image/jpeg,image/jpg,image/png,image/webp"
                                                onChange={handleFotoProfilChange}
                                                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-[#fd7903] hover:file:bg-orange-100"
                                            />
                                            <p className="mt-1 text-xs text-gray-500">
                                                Format: JPG, PNG, WebP. Maks 1MB
                                            </p>
                                        </div>
                                    </div>
                                    {errors.fotoProfil && (
                                        <p className="mt-1 text-sm text-red-600">{errors.fotoProfil}</p>
                                    )}
                                </div>

                                {/* Foto SIPP */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Dokumen SIPP
                                    </label>
                                    <div className="flex items-center space-x-4">
                                        <div className="shrink-0">
                                            <div className="h-16 w-16 rounded-lg bg-gray-100 flex items-center justify-center border-2 border-gray-200">
                                                <FileText className="h-8 w-8 text-gray-400" />
                                            </div>
                                        </div>
                                        <div className="flex-1">
                                            <input
                                                type="file"
                                                name="fotoSIPP"
                                                accept=".pdf,.doc,.docx,image/*"
                                                onChange={handleFotoSIPPChange}
                                                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-[#fd7903] hover:file:bg-orange-100"
                                            />
                                            {fotoSIPPName && (
                                                <p className="mt-1 text-xs text-gray-600 truncate">
                                                    File: {fotoSIPPName}
                                                </p>
                                            )}
                                            <p className="mt-1 text-xs text-gray-500">
                                                Format: PDF, DOC, DOCX, Gambar. Maks 5MB
                                            </p>
                                        </div>
                                    </div>
                                    {errors.fotoSIPP && (
                                        <p className="mt-1 text-sm text-red-600">{errors.fotoSIPP}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Buttons */}
                        <div className="flex justify-end gap-3 pt-4">
                            <button
                                type="button"
                                onClick={() => router.back()}
                                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-6 py-2 bg-[#fd7903] text-white rounded-lg hover:bg-[#e56d00] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        <span>Menyimpan...</span>
                                    </>
                                ) : (
                                    <span>Buat Akun</span>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </section>
    );
}