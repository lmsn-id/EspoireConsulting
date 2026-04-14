"use client";

import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useRouter, useSearchParams } from "next/navigation";
import {
    User,
    Mail,
    Heart,
    ArrowRight,
    ArrowLeft,
    Star,
    Shield,
    CheckCircle,
    Eye,
    EyeOff,
    Key,
    Phone,
    Calendar,
    Briefcase,
    MapPin,
    Users, // Tambahan icon untuk status pernikahan
} from "lucide-react";

interface FormValues {
    email?: string;
    username?: string;
    password?: string;

    name?: string;
    gender?: string;
    phone?: string;
    birthdate?: string;
    work?: string;
    address?: string;
    is_married?: string; // Tambahan
}

interface Props {
    RegisterAction: (
        formData: FormData
    ) => Promise<{ success: boolean; message: string; redirect?: string }>;
}

export default function ClientRegisterClient({
    RegisterAction,
}: Props) {
    const [currentStep, setCurrentStep] = useState<number>(1);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [isLoaded, setIsLoaded] = useState<boolean>(false);
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const hasLoadedRef = useRef(false);

    const router = useRouter();
    const searchParams = useSearchParams();
    const role = searchParams.get("role") || "client";

    const {
        register,
        handleSubmit,
        formState: { errors },
        watch,
        trigger,
        setValue,
    } = useForm<FormValues>();

    useEffect(() => {
        if (hasLoadedRef.current) return;

        try {
            const savedData = localStorage.getItem(`register-${role}`);
            if (savedData) {
                const parsedData = JSON.parse(savedData);

                Object.entries(parsedData).forEach(([key, value]) => {
                    setValue(key as keyof FormValues, value as any);
                });
            }
        } catch (error) {
            console.error("Error loading from localStorage:", error);
        }

        hasLoadedRef.current = true;
        setIsLoaded(true);
    }, [setValue, role]);

    useEffect(() => {
        if (!isLoaded) return;

        const subscription = watch((formValues) => {
            try {
                localStorage.setItem(`register-${role}`, JSON.stringify(formValues));
            } catch (error) {
                console.error("Error saving to localStorage:", error);
            }
        });

        return () => subscription.unsubscribe();
    }, [watch, isLoaded, role]);

    const handleNextStep1 = async (): Promise<void> => {
        const isValid = await trigger(["name", "gender", "phone", "birthdate", "work", "is_married"]);

        if (!isValid) {
            toast.error("Harap isi semua field data pribadi dengan benar");
            return;
        }

        setCurrentStep(2);
    };

    const handleNextStep2 = async (): Promise<void> => {
        const isValid = await trigger(["email", "username", "password"]);

        if (!isValid) {
            toast.error("Harap isi semua field akun dengan benar");
            return;
        }

        const password = watch("password");
        if (password && password.length < 6) {
            toast.error("Password minimal 6 karakter");
            return;
        }
        const formData = new FormData();
        const data = watch();

        formData.append("email", data.email || "");
        formData.append("username", data.username || "");
        formData.append("checkOnly", "true");

        try {
            const result = await RegisterAction(formData);

            if (!result.success) {
                toast.error(result.message);
                return;
            }

            toast.success(`✅ Email dan username tersedia`);
            setCurrentStep(3);
        } catch (error) {
            console.error("Error checking availability:", error);
            toast.error("Gagal memeriksa ketersediaan email");
        }
    };

    const handleBack = (): void => {
        setCurrentStep(currentStep - 1);
    };

    const onSubmit = async (data: FormValues) => {
        setIsSubmitting(true);

        if (data.phone && data.phone.length < 10) {
            toast.error("Nomor telepon minimal 10 digit");
            setIsSubmitting(false);
            return;
        }

        if (data.username && data.username.length < 3) {
            toast.error("Username minimal 3 karakter");
            setIsSubmitting(false);
            return;
        }

        if (data.password && data.password.length < 6) {
            toast.error("Password minimal 6 karakter");
            setIsSubmitting(false);
            return;
        }

        try {
            const formData = new FormData();

            formData.append("name", data.name || "");
            formData.append("email", data.email || "");
            formData.append("username", data.username || "");
            formData.append("password", data.password || "");

            formData.append("gender", data.gender || "");
            formData.append("phone", data.phone || "");
            formData.append("birthdate", data.birthdate || "");
            formData.append("work", data.work || "");
            formData.append("address", data.address || "");
            formData.append("is_married", data.is_married || ""); // Tambahan

            const result = await RegisterAction(formData);
            setIsSubmitting(false);

            if (result.success) {
                toast.success(result.message);
                localStorage.removeItem(`register-${role}`);
                router.push(result.redirect || "/auth/login");
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            setIsSubmitting(false);
            console.error("Error submitting form:", error);
            toast.error("Terjadi kesalahan saat mengirim data");
        }
    };

    if (!isLoaded) {
        return (
            <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#A8B095] mx-auto"></div>
                    <p className="mt-4 text-gray-600">Memuat data...</p>
                </div>
            </div>
        );
    }

    const StepIndicator = () => (
        <div className="flex flex-col items-center mb-8">
            <div className="flex items-center justify-center mb-4">
                {[1, 2, 3].map((step) => (
                    <div key={step} className="flex items-center">
                        <div
                            className={`flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-300 ${step === currentStep
                                ? "bg-[#A8B095] border-[#A8B095] text-white shadow-lg scale-110"
                                : step < currentStep
                                    ? "bg-green-500 border-green-500 text-white"
                                    : "border-gray-300 text-gray-500 bg-white"
                                }`}
                        >
                            {step < currentStep ? (
                                <CheckCircle className="w-6 h-6" />
                            ) : (
                                <span className="font-semibold">{step}</span>
                            )}
                        </div>
                        {step < 3 && (
                            <div
                                className={`w-12 h-2 transition-all duration-300 ${step < currentStep ? "bg-green-500" : "bg-gray-200"
                                    }`}
                            />
                        )}
                    </div>
                ))}
            </div>
            <div className="flex justify-between w-full max-w-md text-sm text-gray-600">
                <span className={`font-medium ${currentStep >= 1 ? "text-[#A8B095]" : ""}`}>
                    Data Pribadi
                </span>
                <span className={`font-medium ${currentStep >= 2 ? "text-[#A8B095]" : ""}`}>
                    Informasi Akun
                </span>
                <span className={`font-medium ${currentStep >= 3 ? "text-[#A8B095]" : ""}`}>
                    Konfirmasi
                </span>
            </div>
        </div>
    );

    return (
        <section className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 py-8 px-4">
            <div className="max-w-2xl mx-auto">
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-4">
                        <div className="w-20 h-20 bg-[#A8B095] rounded-full flex items-center justify-center shadow-lg">
                            <Heart className="w-10 h-10 text-white" />
                        </div>
                    </div>
                    <h1 className="text-4xl font-bold text-gray-800 mb-3">
                        Daftar {role === "client" ? "Client" : "Psikolog"}
                    </h1>
                    <p className="text-gray-600 max-w-md mx-auto">
                        Lengkapi data diri Anda untuk memulai perjalanan konseling dan psikotes
                    </p>
                </div>

                <div className="flex justify-center items-center gap-4 mb-8 max-w-lg mx-auto">
                    <div className="text-center p-4 bg-white rounded-lg shadow-sm border border-gray-200">
                        <div className="text-2xl font-bold text-[#A8B095]">{currentStep}/3</div>
                        <div className="text-sm text-gray-500">Tahapan</div>
                    </div>
                    <div className="text-center p-4 bg-white rounded-lg shadow-sm border border-gray-200">
                        <div className="text-2xl font-bold text-[#A8B095]">
                            {Math.round((currentStep / 3) * 100)}%
                        </div>
                        <div className="text-sm text-gray-500">Progress</div>
                    </div>

                </div>

                {/* Main Form Container */}
                <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 border border-gray-200">
                    <StepIndicator />

                    {currentStep === 1 && (
                        <div className="space-y-6">
                            <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                                <Heart className="w-5 h-5 text-[#A8B095] inline mr-2" />
                                <span className="text-sm text-gray-700 font-medium">
                                    Lengkapi data pribadi Anda terlebih dahulu
                                </span>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Nama Lengkap *
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        {...register("name", {
                                            required: "Nama lengkap wajib diisi",
                                            minLength: {
                                                value: 3,
                                                message: "Nama minimal 3 karakter"
                                            }
                                        })}
                                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095] focus:border-[#A8B095] transition-all duration-200"
                                        placeholder="Masukkan nama lengkap"
                                    />
                                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                </div>
                                {errors.name && (
                                    <p className="mt-2 text-sm text-red-600">{errors.name.message}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Jenis Kelamin *
                                </label>
                                <select
                                    {...register("gender", {
                                        required: "Jenis kelamin wajib dipilih"
                                    })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095] focus:border-[#A8B095] transition-all duration-200"
                                >
                                    <option value="">Pilih jenis kelamin</option>
                                    <option value="Laki-laki">Laki-laki</option>
                                    <option value="Perempuan">Perempuan</option>
                                </select>
                                {errors.gender && (
                                    <p className="mt-2 text-sm text-red-600">{errors.gender.message}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Status Pernikahan *
                                </label>
                                <select
                                    {...register("is_married", {
                                        required: "Status pernikahan wajib dipilih"
                                    })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095] focus:border-[#A8B095] transition-all duration-200"
                                >
                                    <option value="">Pilih status pernikahan</option>
                                    <option value="Belum Kawin">Belum Kawin</option>
                                    <option value="Kawin">Kawin</option>
                                    <option value="Cerai Hidup">Cerai Hidup</option>
                                    <option value="Cerai Mati">Cerai Mati</option>
                                </select>
                                {errors.is_married && (
                                    <p className="mt-2 text-sm text-red-600">{errors.is_married.message}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Nomor Telepon *
                                </label>
                                <div className="relative">
                                    <input
                                        type="tel"
                                        {...register("phone", {
                                            required: "Nomor telepon wajib diisi",
                                            minLength: {
                                                value: 10,
                                                message: "Nomor telepon minimal 10 digit"
                                            },
                                            pattern: {
                                                value: /^[0-9]+$/,
                                                message: "Nomor telepon hanya boleh angka"
                                            }
                                        })}
                                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095] focus:border-[#A8B095] transition-all duration-200"
                                        placeholder="Contoh: 081234567890"
                                    />
                                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                </div>
                                {errors.phone && (
                                    <p className="mt-2 text-sm text-red-600">{errors.phone.message}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Tanggal Lahir *
                                </label>
                                <div className="relative">
                                    <input
                                        type="date"
                                        {...register("birthdate", {
                                            required: "Tanggal lahir wajib diisi"
                                        })}
                                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095] focus:border-[#A8B095] transition-all duration-200"
                                    />
                                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                </div>
                                {errors.birthdate && (
                                    <p className="mt-2 text-sm text-red-600">{errors.birthdate.message}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Pekerjaan *
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        {...register("work", {
                                            required: "Pekerjaan wajib diisi"
                                        })}
                                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095] focus:border-[#A8B095] transition-all duration-200"
                                        placeholder="Contoh: Karyawan, Wirausaha, Mahasiswa, dll"
                                    />
                                    <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                </div>
                                {errors.work && (
                                    <p className="mt-2 text-sm text-red-600">{errors.work.message}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Alamat (Opsional)
                                </label>
                                <div className="relative">
                                    <textarea
                                        {...register("address")}
                                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095] focus:border-[#A8B095] transition-all duration-200"
                                        placeholder="Masukkan alamat lengkap"
                                        rows={3}
                                    />
                                    <MapPin className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
                                </div>
                            </div>

                            <div className="flex justify-end pt-6 border-t border-gray-200">
                                <button
                                    type="button"
                                    onClick={handleNextStep1}
                                    className="px-8 py-3 bg-[#A8B095] text-white rounded-lg hover:bg-[#8A9A7A] focus:ring-2 focus:ring-[#A8B095] focus:ring-offset-2 transition-all duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl"
                                >
                                    <span>Lanjut ke Informasi Akun</span>
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}
                    {currentStep === 2 && (
                        <div className="space-y-6">
                            <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                                <User className="w-5 h-5 text-[#A8B095] inline mr-2" />
                                <span className="text-sm text-gray-700 font-medium">
                                    Buat akun untuk mengakses sistem
                                </span>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Email *
                                </label>
                                <div className="relative">
                                    <input
                                        type="email"
                                        {...register("email", {
                                            required: "Email wajib diisi",
                                            pattern: {
                                                value: /^\S+@\S+$/i,
                                                message: "Format email tidak valid",
                                            },
                                        })}
                                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095] focus:border-[#A8B095] transition-all duration-200"
                                        placeholder="Masukkan email"
                                    />
                                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                </div>
                                {errors.email && (
                                    <p className="mt-2 text-sm text-red-600">{errors.email.message}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Username *
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        {...register("username", {
                                            required: "Username wajib diisi",
                                            minLength: {
                                                value: 3,
                                                message: "Username minimal 3 karakter"
                                            }
                                        })}
                                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095] focus:border-[#A8B095] transition-all duration-200"
                                        placeholder="Masukkan username"
                                    />
                                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                </div>
                                {errors.username && (
                                    <p className="mt-2 text-sm text-red-600">{errors.username.message}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Password *
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        {...register("password", {
                                            required: "Password wajib diisi",
                                            minLength: {
                                                value: 6,
                                                message: "Password minimal 6 karakter"
                                            }
                                        })}
                                        className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095] focus:border-[#A8B095] transition-all duration-200"
                                        placeholder="Masukkan password"
                                    />
                                    <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                    <button
                                        type="button"
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="mt-2 text-sm text-red-600">{errors.password.message}</p>
                                )}
                            </div>

                            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                <h4 className="text-sm font-medium text-gray-800 mb-2">
                                    Tips Keamanan Akun:
                                </h4>
                                <ul className="text-sm text-gray-600 space-y-1">
                                    <li>• Gunakan password yang kuat</li>
                                    <li>• Password minimal 6 karakter</li>
                                    <li>• Simpan username dan password Anda dengan aman</li>
                                </ul>
                            </div>

                            <div className="flex justify-between pt-6 border-t border-gray-200">
                                <button
                                    type="button"
                                    onClick={handleBack}
                                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-[#A8B095] focus:ring-offset-2 transition-all duration-200 flex items-center space-x-2"
                                >
                                    <ArrowLeft className="w-4 h-4" />
                                    <span>Kembali</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={handleNextStep2}
                                    className="px-8 py-3 bg-[#A8B095] text-white rounded-lg hover:bg-[#8A9A7A] focus:ring-2 focus:ring-[#A8B095] focus:ring-offset-2 transition-all duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl"
                                >
                                    <span>Lanjut ke Konfirmasi</span>
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Konfirmasi Data */}
                    {currentStep === 3 && (
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                            <div className="mb-4 p-4 bg-green-50 rounded-lg border border-green-200">
                                <CheckCircle className="w-5 h-5 text-green-500 inline mr-2" />
                                <span className="text-sm text-green-700 font-medium">
                                    Periksa kembali data Anda sebelum mendaftar
                                </span>
                            </div>

                            <div className="bg-gray-50 p-6 rounded-lg space-y-4">
                                <h3 className="font-semibold text-gray-800 border-b border-gray-200 pb-2">
                                    Data Pribadi
                                </h3>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-500">Jenis Kelamin</p>
                                        <p className="font-medium">{watch("gender")}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Status Pernikahan</p>
                                        <p className="font-medium">{watch("is_married")}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Nomor Telepon</p>
                                        <p className="font-medium">{watch("phone")}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Tanggal Lahir</p>
                                        <p className="font-medium">{watch("birthdate")}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Pekerjaan</p>
                                        <p className="font-medium">{watch("work")}</p>
                                    </div>
                                    {watch("address") && (
                                        <div className="col-span-2">
                                            <p className="text-sm text-gray-500">Alamat</p>
                                            <p className="font-medium">{watch("address")}</p>
                                        </div>
                                    )}
                                </div>

                                <h3 className="font-semibold text-gray-800 border-b border-gray-200 pb-2 mt-4">
                                    Informasi Akun
                                </h3>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="col-span-2">
                                        <p className="text-sm text-gray-500">Nama Lengkap</p>
                                        <p className="font-medium">{watch("name")}</p>
                                    </div>
                                    <div className="col-span-2">
                                        <p className="text-sm text-gray-500">Email</p>
                                        <p className="font-medium">{watch("email")}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Username</p>
                                        <p className="font-medium">{watch("username")}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                <h4 className="text-sm font-medium text-gray-800 mb-2">
                                    Informasi Penting:
                                </h4>
                                <ul className="text-sm text-gray-600 space-y-1">
                                    <li>• Simpan username dan password Anda dengan aman</li>
                                    <li>• Data Anda akan digunakan untuk keperluan konseling</li>
                                    <li>• Pastikan data yang Anda masukkan sudah benar</li>
                                    <li>• Status pernikahan akan digunakan untuk keperluan administrasi</li>
                                </ul>
                            </div>

                            <div className="flex justify-between pt-6 border-t border-gray-200">
                                <button
                                    type="button"
                                    onClick={handleBack}
                                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-[#A8B095] focus:ring-offset-2 transition-all duration-200 flex items-center space-x-2"
                                >
                                    <ArrowLeft className="w-4 h-4" />
                                    <span>Kembali</span>
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="px-8 py-3 bg-[#A8B095] text-white rounded-lg hover:bg-[#8A9A7A] focus:ring-2 focus:ring-[#A8B095] focus:ring-offset-2 transition-all duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            <span>Mendaftarkan...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Star className="w-4 h-4" />
                                            <span>Daftar Sekarang</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    )}
                </div>

                {/* Footer */}
                <div className="text-center mt-8">
                    <button
                        onClick={() => router.back()}
                        className="text-gray-600 hover:text-[#A8B095] font-medium flex items-center justify-center space-x-2 transition-colors duration-200 mx-auto"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Kembali</span>
                    </button>
                </div>

                <div className="text-center mt-6">
                    <div className="inline-flex items-center space-x-2 text-sm text-gray-600 bg-gray-50 px-4 py-2 rounded-full">
                        <Shield className="w-4 h-4 text-[#A8B095]" />
                        <span>Data Anda aman dan terlindungi</span>
                    </div>
                </div>
            </div>
        </section>
    );
}