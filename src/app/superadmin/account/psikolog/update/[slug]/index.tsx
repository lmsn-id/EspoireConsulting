"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import BackButton from "@/components/backbutton";
import {
    User, Mail, Lock, Phone, Calendar, BookOpen, GraduationCap,
    Briefcase, Camera, FileText, UserCircle, AlertCircle, Eye, EyeOff,
    Trash2, X, Download
} from "lucide-react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

interface PsikologData {
    user: {
        id: string;
        name: string | null;
        username: string | null;
        email: string | null;
        image: string | null;
        isVerified: boolean;
    };
    psikolog: {
        gender: string | null;
        telepone: string | null;
        tanggal_lahir: string | null;
        pendidikan: string | null;
        jurusan: string | null;
        bidang: string | null;
        storage: any;
    };
}

interface UpdateResult {
    success: boolean;
    message: string;
    errors?: Record<string, string>;
}

interface Props {
    initialData: PsikologData;
    updateAction: (formData: FormData) => Promise<UpdateResult>;
}

export default function AccountPsikologUpdateClient({ initialData, updateAction }: Props) {
    const router = useRouter();
    const formRef = useRef<HTMLFormElement>(null);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [showPassword, setShowPassword] = useState(false);

    // State untuk file
    const [fotoProfilPreview, setFotoProfilPreview] = useState<string | null>(initialData.user.image);
    const [fotoProfilFile, setFotoProfilFile] = useState<File | null>(null);
    const [hapusFotoProfil, setHapusFotoProfil] = useState(false);

    const [fotoSIPPName, setFotoSIPPName] = useState<string>("");
    const [fotoSIPPFile, setFotoSIPPFile] = useState<File | null>(null);
    const [fotoSIPPPath, setFotoSIPPPath] = useState<string | null>(
        initialData.psikolog.storage?.sipp || null
    );
    const [hapusFotoSIPP, setHapusFotoSIPP] = useState(false);

    // Format tanggal untuk input date
    const formatDateForInput = (dateString: string | null) => {
        if (!dateString) return "";
        try {
            const date = new Date(dateString);
            return date.toISOString().split('T')[0];
        } catch {
            return "";
        }
    };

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
        Swal.fire({
            title: 'Hapus Foto Profil?',
            text: "Foto profil akan dihapus dari server",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Ya, Hapus!',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                setHapusFotoProfil(true);
                setFotoProfilPreview(null);
                setFotoProfilFile(null);
                toast.info("Foto profil akan dihapus saat menyimpan");
            }
        });
    };

    const handleFotoSIPPChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setFotoSIPPFile(file);
            setHapusFotoSIPP(false);
            setFotoSIPPName(file.name);
        }
    };

    const handleHapusFotoSIPP = () => {
        Swal.fire({
            title: 'Hapus Dokumen SIPP?',
            text: "Dokumen SIPP akan dihapus dari server",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Ya, Hapus!',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                setHapusFotoSIPP(true);
                setFotoSIPPPath(null);
                setFotoSIPPFile(null);
                setFotoSIPPName("");
                toast.info("Dokumen SIPP akan dihapus saat menyimpan");
            }
        });
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        // Konfirmasi sebelum update
        const result = await Swal.fire({
            title: 'Update Data?',
            text: "Pastikan data yang diinput sudah benar",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#fd7903',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Ya, Update!',
            cancelButtonText: 'Batal'
        });

        if (!result.isConfirmed) return;

        setLoading(true);
        setErrors({});

        try {
            // Pastikan formRef.current ada
            if (!formRef.current) {
                throw new Error("Form tidak ditemukan");
            }

            const formData = new FormData(formRef.current);

            // Tambahkan flag hapus file
            formData.append("hapusFotoProfil", hapusFotoProfil.toString());
            formData.append("hapusFotoSIPP", hapusFotoSIPP.toString());

            // Jika ada file baru, replace file di formData
            if (fotoProfilFile) {
                formData.delete("fotoProfil");
                formData.append("fotoProfil", fotoProfilFile);
            }

            if (fotoSIPPFile) {
                formData.delete("fotoSIPP");
                formData.append("fotoSIPP", fotoSIPPFile);
            }

            const res = await updateAction(formData);

            if (res.success) {
                toast.success(res.message);
                router.push("/superadmin/account/psikolog");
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
                <div className="bg-white rounded-2xl shadow-lg border-2 border-orange-100 p-6 mb-8">
                    <div className="flex items-center gap-4">
                        <div className="bg-[#fd7903] w-10 h-10 rounded-full flex items-center justify-center shadow-md">
                            <BackButton className="text-white" steps={2} />
                        </div>
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                                Update Akun Psikolog
                            </h1>
                            <p className="text-gray-600 mt-1">
                                Edit data psikolog: {initialData.user.name}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Status Verifikasi */}
                {initialData.user.isVerified && (
                    <div className="bg-green-50 border-l-4 border-green-400 p-4 mb-6 rounded-r-lg">
                        <div className="flex items-center">
                            <AlertCircle className="h-5 w-5 text-green-400 mr-3" />
                            <p className="text-sm text-green-700">
                                Akun ini sudah terverifikasi
                            </p>
                        </div>
                    </div>
                )}

                {/* Form */}
                <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6 md:p-8">
                    <form
                        ref={formRef}
                        onSubmit={handleSubmit}
                        className="space-y-6"
                    >
                        {/* Data Users - Wajib */}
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
                                            defaultValue={initialData.user.name || ""}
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
                                            defaultValue={initialData.user.username || ""}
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
                                            defaultValue={initialData.user.email || ""}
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
                                        Password <span className="text-gray-400 text-xs">(Kosongkan jika tidak diubah)</span>
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Lock className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            name="password"
                                            className={`block w-full pl-10 pr-10 py-2 border ${errors.password ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fd7903] focus:border-transparent`}
                                            placeholder="Kosongkan jika tidak diubah"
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
                                Data Profesional
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Gender */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Jenis Kelamin
                                    </label>
                                    <select
                                        name="gender"
                                        defaultValue={initialData.psikolog.gender || ""}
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
                                            defaultValue={initialData.psikolog.telepone || ""}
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
                                            defaultValue={formatDateForInput(initialData.psikolog.tanggal_lahir)}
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
                                            defaultValue={initialData.psikolog.pendidikan || ""}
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
                                            defaultValue={initialData.psikolog.jurusan || ""}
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
                                            defaultValue={initialData.psikolog.bidang || ""}
                                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fd7903] focus:border-transparent"
                                            placeholder="Contoh: Klinis, Pendidikan"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* File Uploads */}
                        <div className="border-b border-gray-200 pb-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                <Camera className="h-5 w-5 text-[#fd7903]" />
                                Dokumen
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Foto Profil */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Foto Profil
                                    </label>
                                    <div className="space-y-3">
                                        <div className="flex items-start space-x-4">
                                            <div className="shrink-0">
                                                {fotoProfilPreview && !hapusFotoProfil ? (
                                                    <div className="relative">
                                                        <img
                                                            src={fotoProfilPreview}
                                                            alt="Preview"
                                                            className="h-20 w-20 rounded-full object-cover border-2 border-gray-200"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={handleHapusFotoProfil}
                                                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                                                            title="Hapus foto profil"
                                                        >
                                                            <Trash2 className="h-3 w-3" />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="h-20 w-20 rounded-full bg-gray-100 flex items-center justify-center border-2 border-gray-200">
                                                        <UserCircle className="h-12 w-12 text-gray-400" />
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
                                        {hapusFotoProfil && (
                                            <p className="text-sm text-red-600 flex items-center gap-1">
                                                <X className="h-4 w-4" />
                                                Foto profil akan dihapus
                                            </p>
                                        )}
                                    </div>
                                    {errors.fotoProfil && (
                                        <p className="mt-1 text-sm text-red-600">{errors.fotoProfil}</p>
                                    )}
                                </div>

                                {/* Dokumen SIPP */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Dokumen SIPP
                                    </label>
                                    <div className="space-y-3">
                                        <div className="flex items-start space-x-4">
                                            <div className="shrink-0">
                                                <div className="h-20 w-20 rounded-lg bg-gray-100 flex items-center justify-center border-2 border-gray-200">
                                                    <FileText className="h-10 w-10 text-gray-400" />
                                                </div>
                                            </div>
                                            <div className="flex-1">
                                                {fotoSIPPPath && !hapusFotoSIPP ? (
                                                    <div className="space-y-2">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-sm text-gray-600 truncate max-w-37.5">
                                                                {fotoSIPPPath.split('/').pop()}
                                                            </span>
                                                            <a
                                                                href={fotoSIPPPath}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-[#fd7903] hover:text-[#e56d00]"
                                                                title="Download"
                                                            >
                                                                <Download className="h-4 w-4" />
                                                            </a>
                                                            <button
                                                                type="button"
                                                                onClick={handleHapusFotoSIPP}
                                                                className="text-red-500 hover:text-red-600"
                                                                title="Hapus dokumen"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <p className="text-sm text-gray-500">Tidak ada file</p>
                                                )}

                                                <input
                                                    type="file"
                                                    name="fotoSIPP"
                                                    accept=".pdf,.doc,.docx,image/*"
                                                    onChange={handleFotoSIPPChange}
                                                    className="mt-2 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-[#fd7903] hover:file:bg-orange-100"
                                                />
                                                {fotoSIPPName && (
                                                    <p className="mt-1 text-xs text-gray-600">
                                                        File baru: {fotoSIPPName}
                                                    </p>
                                                )}
                                                <p className="mt-1 text-xs text-gray-500">
                                                    Format: PDF, DOC, DOCX, Gambar. Maks 5MB
                                                </p>
                                            </div>
                                        </div>
                                        {hapusFotoSIPP && (
                                            <p className="text-sm text-red-600 flex items-center gap-1">
                                                <X className="h-4 w-4" />
                                                Dokumen SIPP akan dihapus
                                            </p>
                                        )}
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
                                    <span>Update Data</span>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </section>
    );
}