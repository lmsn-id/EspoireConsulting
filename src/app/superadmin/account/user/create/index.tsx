"use client";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";
import BackButton from "@/components/backbutton";
import {
    User, Mail, Lock, Phone, Calendar, Briefcase,
    MapPin, UserCircle, AlertCircle, Eye, EyeOff,
    Users, AtSign, Home, VenusAndMars, Cake, Camera,
    Trash2, X
} from "lucide-react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

interface CreateUserResult {
    success: boolean;
    message: string;
    errors?: Record<string, string>;
}

interface Props {
    createAction: (formData: FormData) => Promise<CreateUserResult>;
}

export default function UserCreateClient({ createAction }: Props) {
    const router = useRouter();
    const formRef = useRef<HTMLFormElement>(null);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [showPassword, setShowPassword] = useState(false);

    // State untuk file upload
    const [fotoProfilPreview, setFotoProfilPreview] = useState<string | null>(null);
    const [fotoProfilFile, setFotoProfilFile] = useState<File | null>(null);
    const [hapusFotoProfil, setHapusFotoProfil] = useState(false);

    const handleFotoProfilChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setFotoProfilFile(file);
            setHapusFotoProfil(false);
            const reader = new FileReader();
            reader.onloadend = () => {
                setFotoProfilPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleHapusFotoProfil = () => {
        setFotoProfilPreview(null);
        setFotoProfilFile(null);
        setHapusFotoProfil(true);
        // Reset input file
        const fileInput = document.querySelector('input[name="fotoProfil"]') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        // Konfirmasi sebelum create
        const result = await Swal.fire({
            title: 'Buat Akun User?',
            text: "Pastikan data yang diinput sudah benar",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#fd7903',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Ya, Buat!',
            cancelButtonText: 'Batal',
            background: 'white',
            backdrop: `rgba(0,0,0,0.4)`
        });

        if (!result.isConfirmed) return;

        setLoading(true);
        setErrors({});

        try {
            if (!formRef.current) {
                throw new Error("Form tidak ditemukan");
            }

            const formData = new FormData(formRef.current);

            // Jika ada file baru, pastikan file terkirim
            if (fotoProfilFile) {
                // Hapus file lama dari formData jika ada
                formData.delete("fotoProfil");
                formData.append("fotoProfil", fotoProfilFile);
            }

            const res = await createAction(formData);

            if (res.success) {
                toast.success(res.message);
                router.push("/superadmin/account/user");
                router.refresh();
            } else {
                if (res.errors) {
                    setErrors(res.errors);
                    // Tampilkan error spesifik
                    Object.entries(res.errors).forEach(([key, value]) => {
                        toast.error(`${key}: ${value}`);
                    });
                } else {
                    toast.error(res.message);
                }
            }
        } catch (error) {
            console.error("Error submit form:", error);
            toast.error("Terjadi kesalahan saat mengirim form");
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="min-h-screen bg-gray-50 p-4 sm:p-6">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="bg-white rounded-2xl shadow-lg border-2 border-orange-100 p-6 mb-8 transform hover:scale-[1.02] transition-all duration-300">
                    <div className="flex items-center gap-4">
                        <div className="bg-[#fd7903] w-10 h-10 rounded-full flex items-center justify-center shadow-md">
                            <BackButton className="text-white" steps={2} />
                        </div>
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                                Buat Akun User Baru
                            </h1>
                            <p className="text-gray-600 mt-1">
                                Isi form berikut untuk menambahkan user baru
                            </p>
                        </div>
                    </div>
                </div>

                {/* Info Alert */}
                <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6 rounded-r-lg">
                    <div className="flex items-start">
                        <AlertCircle className="h-5 w-5 text-blue-400 mr-3 mt-0.5" />
                        <div>
                            <p className="text-sm text-blue-700 font-medium">
                                Informasi Penting
                            </p>
                            <p className="text-sm text-blue-600 mt-1">
                                Semua field dengan tanda <span className="text-red-500">*</span> wajib diisi.
                                Foto profil bersifat optional.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Form */}
                <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6 md:p-8">
                    <form
                        ref={formRef}
                        onSubmit={handleSubmit}
                        className="space-y-6"
                    >
                        {/* Upload Foto Profil */}
                        <div className="border-b border-gray-200 pb-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                <Camera className="h-5 w-5 text-[#fd7903]" />
                                Foto Profil <span className="text-gray-400 text-xs">(Optional)</span>
                            </h2>

                            <div className="flex items-center gap-6">
                                <div className="shrink-0">
                                    {fotoProfilPreview ? (
                                        <div className="relative">
                                            <img
                                                src={fotoProfilPreview}
                                                alt="Preview"
                                                className="w-24 h-24 rounded-full object-cover border-2 border-gray-200"
                                            />
                                            <button
                                                type="button"
                                                onClick={handleHapusFotoProfil}
                                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                                                title="Hapus foto"
                                            >
                                                <X className="h-4 w-4" />
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center border-2 border-gray-200">
                                            <UserCircle className="h-16 w-16 text-gray-400" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1">
                                    <input
                                        type="file"
                                        name="fotoProfil"
                                        accept="image/jpeg,image/jpg,image/png,image/webp,image/gif,image/bmp,image/tiff"
                                        onChange={handleFotoProfilChange}
                                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-[#fd7903] hover:file:bg-orange-100"
                                    />
                                    <p className="mt-2 text-xs text-gray-500">
                                        Format: JPG, PNG, WebP, GIF, BMP, TIFF. Maksimal 5MB
                                    </p>
                                    <p className="text-xs text-gray-400">
                                        Foto akan dikompres dan disimpan di: /storage/username/image/
                                    </p>
                                </div>
                            </div>
                            {errors.fotoProfil && (
                                <p className="mt-2 text-sm text-red-600">{errors.fotoProfil}</p>
                            )}
                        </div>

                        {/* Data Akun */}
                        <div className="border-b border-gray-200 pb-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                <UserCircle className="h-5 w-5 text-[#fd7903]" />
                                Data Akun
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
                                            <AtSign className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            type="text"
                                            name="username"
                                            className={`block w-full pl-10 pr-3 py-2 border ${errors.username ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fd7903] focus:border-transparent`}
                                            placeholder="Masukkan username (min. 3 karakter)"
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

                        {/* Data Pribadi */}
                        <div className="border-b border-gray-200 pb-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                <Users className="h-5 w-5 text-[#fd7903]" />
                                Data Pribadi
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Jenis Kelamin */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Jenis Kelamin <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <VenusAndMars className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <select
                                            name="gender"
                                            className={`block w-full pl-10 pr-3 py-2 border ${errors.gender ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fd7903] focus:border-transparent`}
                                        >
                                            <option value="">Pilih jenis kelamin</option>
                                            <option value="Laki-laki">Laki-laki</option>
                                            <option value="Perempuan">Perempuan</option>
                                        </select>
                                    </div>
                                    {errors.gender && (
                                        <p className="mt-1 text-sm text-red-600">{errors.gender}</p>
                                    )}
                                </div>

                                {/* No Telepon */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        No. Telepon <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Phone className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            type="tel"
                                            name="phone"
                                            className={`block w-full pl-10 pr-3 py-2 border ${errors.phone ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fd7903] focus:border-transparent`}
                                            placeholder="Contoh: 081234567890"
                                        />
                                    </div>
                                    {errors.phone && (
                                        <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
                                    )}
                                </div>

                                {/* Tanggal Lahir */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Tanggal Lahir <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Cake className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            type="date"
                                            name="birthdate"
                                            className={`block w-full pl-10 pr-3 py-2 border ${errors.birthdate ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fd7903] focus:border-transparent`}
                                        />
                                    </div>
                                    {errors.birthdate && (
                                        <p className="mt-1 text-sm text-red-600">{errors.birthdate}</p>
                                    )}
                                </div>

                                {/* Pekerjaan */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Pekerjaan <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Briefcase className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            type="text"
                                            name="work"
                                            className={`block w-full pl-10 pr-3 py-2 border ${errors.work ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fd7903] focus:border-transparent`}
                                            placeholder="Contoh: Karyawan Swasta"
                                        />
                                    </div>
                                    {errors.work && (
                                        <p className="mt-1 text-sm text-red-600">{errors.work}</p>
                                    )}
                                </div>

                                {/* Alamat */}
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Alamat
                                    </label>
                                    <div className="relative">
                                        <div className="absolute top-3 left-0 pl-3 flex items-start pointer-events-none">
                                            <Home className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <textarea
                                            name="address"
                                            rows={3}
                                            className={`block w-full pl-10 pr-3 py-2 border ${errors.address ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fd7903] focus:border-transparent`}
                                            placeholder="Masukkan alamat lengkap"
                                        />
                                    </div>
                                    {errors.address && (
                                        <p className="mt-1 text-sm text-red-600">{errors.address}</p>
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
                                    <>
                                        <User className="h-4 w-4" />
                                        <span>Buat Akun</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </section>
    );
}