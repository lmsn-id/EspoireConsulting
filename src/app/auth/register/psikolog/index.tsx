"use client";
import { useState, useEffect, useRef } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { toast } from "react-toastify";
import { useRouter, useSearchParams } from "next/navigation";
import {
  User,
  Mail,
  Phone,
  Calendar,
  GraduationCap,
  BookOpen,
  Briefcase,
  Award,
  Upload,
  FileText,
  ArrowRight,
  ArrowLeft,
  Shield,
  CheckCircle,
  EyeOff,
  Eye,
  Star,
  Clock,
  Heart,
  Plus,
  X,
  Key,
  Image as ImageIcon,
  Users, // Tambahan icon untuk status pernikahan
} from "lucide-react";

interface FormValues {
  // Step 1
  namaLengkap?: string;
  email?: string;
  gender?: string;
  noTelepon?: string;
  tanggalLahir?: string;
  is_married?: string; // Tambahan

  // Step 2
  pendidikan?: string;
  jurusan?: string;
  keahlianLain?: Array<string | { value?: string }>;
  bidangKeahlian?: string;

  // Step 3
  username?: string;
  password?: string;
}

interface PsikologRegisterServerProps {
  RegisterAction: (
    formData: FormData,
  ) => Promise<{ success: boolean; message: string; redirect?: string }>;
}

export default function PsikologRegisterClient({
  RegisterAction,
}: PsikologRegisterServerProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [fotoProfilPreview, setFotoProfilPreview] = useState<string | null>(null);
  const [fotoSIPPPreview, setFotoSIPPPreview] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const hasLoadedRef = useRef(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const [fotoProfilFile, setFotoProfilFile] = useState<File | null>(null);
  const [fotoSIPPFile, setFotoSIPPFile] = useState<File | null>(null);
  const [fotoSIPPFileInfo, setFotoSIPPFileInfo] = useState<{
    name: string;
    type: string;
    size: number;
  } | null>(null);

  const router = useRouter();
  const searchParams = useSearchParams();
  const role = "psikolog";

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    trigger,
    setValue,
    control,
  } = useForm<FormValues>();

  const {
    fields: keahlianLainFields,
    append: appendKeahlianLain,
    remove: removeKeahlianLain,
  } = useFieldArray({
    control,
    name: "keahlianLain",
  });

  const pendidikanOptions: string[] = ["S1", "S2", "S3"];
  const bidangKeahlianOptions: string[] = [
    "Psikolog Umum",
    "Psikologi Klinis Dewasa",
    "Psikologi Klinis Anak",
    "Psikologi Pendidikan",
    "Psikologi Industri & Organisasi",
  ];

  // Load data dari localStorage - ONCE
  useEffect(() => {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;

    try {
      const savedData = localStorage.getItem(`register-${role}`);
      if (savedData) {
        const parsedData = JSON.parse(savedData);

        // Load semua data yang tersimpan
        Object.entries(parsedData).forEach(([key, value]) => {
          if (value !== null && value !== undefined && key !== "fotoSIPPFileInfo") {
            setValue(key as keyof FormValues, value as any);
          }
        });

        // Load file info
        if (parsedData.fotoSIPPFileInfo) {
          setFotoSIPPFileInfo(parsedData.fotoSIPPFileInfo);
        }
      }
    } catch (error) {
      console.error("Error loading from localStorage:", error);
    }

    // Initialize keahlianLain if empty
    const currentKeahlian = watch("keahlianLain");
    if (!currentKeahlian || currentKeahlian.length === 0) {
      appendKeahlianLain("");
    }

    setIsLoaded(true);
  }, [setValue, role, appendKeahlianLain, watch]);

  // Auto-save ke localStorage
  useEffect(() => {
    if (!isLoaded) return;

    const subscription = watch((formValues) => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      saveTimeoutRef.current = setTimeout(() => {
        try {
          // Simpan semua data form
          const dataToSave = {
            ...formValues,
            fotoSIPPFileInfo: fotoSIPPFileInfo,
          };
          localStorage.setItem(`register-${role}`, JSON.stringify(dataToSave));
        } catch (error) {
          console.error("Error saving to localStorage:", error);
        }
      }, 500);
    });

    return () => subscription.unsubscribe();
  }, [watch, isLoaded, role, fotoSIPPFileInfo]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  const addKeahlianLain = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
    }
    appendKeahlianLain("");
  };

  const removeKeahlian = (index: number, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
    }

    if (keahlianLainFields.length > 1) {
      removeKeahlianLain(index);
    }
  };

  const handleFileUpload = (field: "fotoProfil" | "fotoSIPP", file: File) => {
    const reader = new FileReader();

    if (field === "fotoSIPP") {
      setFotoSIPPFileInfo({
        name: file.name,
        type: file.type,
        size: file.size,
      });

      if (file.type.startsWith("image/")) {
        reader.onload = (e) => {
          const url = e.target?.result as string;
          setFotoSIPPPreview(url);
          setFotoSIPPFile(file);
        };
        reader.readAsDataURL(file);
      } else {
        setFotoSIPPPreview(null);
        setFotoSIPPFile(file);
      }
    } else {
      reader.onload = (e) => {
        const url = e.target?.result as string;
        setFotoProfilPreview(url);
        setFotoProfilFile(file);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveFile = (field: "fotoProfil" | "fotoSIPP") => {
    if (field === "fotoProfil") {
      setFotoProfilPreview(null);
      setFotoProfilFile(null);
    } else {
      setFotoSIPPPreview(null);
      setFotoSIPPFile(null);
      setFotoSIPPFileInfo(null);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const simulateUpload = () => {
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 100);
  };

  const handleNextStep1 = async (): Promise<void> => {
    const isValid = await trigger(["namaLengkap", "email", "gender", "noTelepon", "tanggalLahir", "is_married"]);

    if (!isValid) {
      toast.error("Harap isi semua field data pribadi dengan benar");
      return;
    }

    setCurrentStep(2);
  };

  const handleNextStep2 = async (): Promise<void> => {
    const isValid = await trigger(["pendidikan", "jurusan", "bidangKeahlian"]);

    if (!isValid) {
      toast.error("Harap isi semua field pendidikan dengan benar");
      return;
    }

    // Validasi file uploads
    if (!fotoProfilFile) {
      toast.error("Harap upload Foto Profil");
      return;
    }
    if (!fotoSIPPFile) {
      toast.error("Harap upload Foto SIPP");
      return;
    }

    setCurrentStep(3);
  };

  const handleBack = (): void => {
    setCurrentStep(currentStep - 1);
  };

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true);
    simulateUpload();

    if (!fotoProfilFile) {
      toast.error("Harap upload Foto Profil");
      setIsSubmitting(false);
      return;
    }

    if (!fotoSIPPFile) {
      toast.error("Harap upload Foto SIPP");
      setIsSubmitting(false);
      return;
    }

    // Validasi password
    if (data.password && data.password.length < 6) {
      toast.error("Password minimal 6 karakter");
      setIsSubmitting(false);
      return;
    }

    // Validasi username
    if (data.username && data.username.length < 3) {
      toast.error("Username minimal 3 karakter");
      setIsSubmitting(false);
      return;
    }

    // Validasi email availability
    const checkFormData = new FormData();
    checkFormData.append("email", data.email || "");
    checkFormData.append("username", data.username || "");
    checkFormData.append("checkOnly", "true");

    try {
      const checkResult = await RegisterAction(checkFormData);

      if (!checkResult.success) {
        toast.error(checkResult.message);
        setIsSubmitting(false);
        return;
      }

      // Jika email dan username tersedia, lanjutkan registrasi
      const formData = new FormData();

      // Data dari semua step
      Object.entries(data).forEach(([key, value]) => {
        if (key === "keahlianLain" && Array.isArray(value)) {
          const arr = value.map((item) =>
            typeof item === "string" ? item : item?.value || "",
          );
          formData.append("keahlianLain", JSON.stringify(arr));
          return;
        }

        if (typeof value === "string" || typeof value === "number") {
          formData.append(key, String(value));
        }
      });

      formData.append("createdAt", new Date().toISOString());
      formData.append("fotoProfil", fotoProfilFile);
      formData.append("fotoSIPP", fotoSIPPFile);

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

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith("image/")) {
      return <ImageIcon className="w-8 h-8 text-blue-500" />;
    } else if (fileType === "application/pdf") {
      return <FileText className="w-8 h-8 text-red-500" />;
    } else if (
      fileType.includes("document") ||
      fileType.includes("word") ||
      fileType.endsWith(".docx")
    ) {
      return <FileText className="w-8 h-8 text-blue-600" />;
    } else {
      return <FileText className="w-8 h-8 text-gray-500" />;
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
          Pendidikan & Dokumen
        </span>
        <span className={`font-medium ${currentStep >= 3 ? "text-[#A8B095]" : ""}`}>
          Akun
        </span>
      </div>
    </div>
  );

  return (
    <section className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 bg-[#A8B095] rounded-full flex items-center justify-center shadow-lg">
              <Heart className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-3">
            Daftar sebagai Psikolog
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Bergabunglah dengan komunitas psikolog profesional kami dan mulailah
            memberikan dampak positif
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

        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 border border-gray-200">
          <StepIndicator />

          {/* Step 1: Data Pribadi */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <User className="w-5 h-5 text-[#A8B095] inline mr-2" />
                <span className="text-sm text-gray-700 font-medium">
                  Lengkapi data pribadi Anda
                </span>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Lengkap *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    {...register("namaLengkap", {
                      required: "Nama lengkap wajib diisi",
                    })}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095] focus:border-[#A8B095]"
                    placeholder="Masukkan nama lengkap"
                  />
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                </div>
                {errors.namaLengkap && (
                  <p className="mt-2 text-sm text-red-600">{errors.namaLengkap.message}</p>
                )}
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
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095] focus:border-[#A8B095]"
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
                  Jenis Kelamin *
                </label>
                <select
                  {...register("gender", {
                    required: "Jenis kelamin wajib dipilih",
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095] focus:border-[#A8B095]"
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
                    required: "Status pernikahan wajib dipilih",
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095] focus:border-[#A8B095]"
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
                    {...register("noTelepon", {
                      required: "Nomor telepon wajib diisi",
                      pattern: {
                        value: /^[0-9+\-\s()]*$/,
                        message: "Format nomor telepon tidak valid",
                      },
                    })}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095] focus:border-[#A8B095]"
                    placeholder="Masukkan nomor telepon"
                  />
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                </div>
                {errors.noTelepon && (
                  <p className="mt-2 text-sm text-red-600">{errors.noTelepon.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tanggal Lahir *
                </label>
                <div className="relative">
                  <input
                    type="date"
                    {...register("tanggalLahir", {
                      required: "Tanggal lahir wajib diisi",
                    })}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095] focus:border-[#A8B095]"
                  />
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                </div>
                {errors.tanggalLahir && (
                  <p className="mt-2 text-sm text-red-600">{errors.tanggalLahir.message}</p>
                )}
              </div>

              <div className="flex justify-end pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleNextStep1}
                  className="px-8 py-3 bg-[#A8B095] text-white rounded-lg hover:bg-[#8A9A7A] focus:ring-2 focus:ring-[#A8B095] focus:ring-offset-2 transition-all duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl"
                >
                  <span>Lanjut ke Pendidikan & Dokumen</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Pendidikan & Dokumen */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <GraduationCap className="w-5 h-5 text-[#A8B095] inline mr-2" />
                <span className="text-sm text-gray-700 font-medium">
                  Informasi pendidikan dan dokumen pendukung
                </span>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pendidikan Terakhir *
                </label>
                <select
                  {...register("pendidikan", {
                    required: "Pendidikan terakhir wajib dipilih",
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095] focus:border-[#A8B095]"
                >
                  <option value="">Pilih pendidikan terakhir</option>
                  {pendidikanOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {errors.pendidikan && (
                  <p className="mt-2 text-sm text-red-600">{errors.pendidikan.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Jurusan *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    {...register("jurusan", {
                      required: "Jurusan wajib diisi",
                    })}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095] focus:border-[#A8B095]"
                    placeholder="Masukkan jurusan"
                  />
                  <BookOpen className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                </div>
                {errors.jurusan && (
                  <p className="mt-2 text-sm text-red-600">{errors.jurusan.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bidang Keahlian *
                </label>
                <select
                  {...register("bidangKeahlian", {
                    required: "Bidang keahlian wajib dipilih",
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095] focus:border-[#A8B095]"
                >
                  <option value="">Pilih bidang keahlian</option>
                  {bidangKeahlianOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {errors.bidangKeahlian && (
                  <p className="mt-2 text-sm text-red-600">{errors.bidangKeahlian.message}</p>
                )}
              </div>

              {/* Keahlian Lain */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    <Award className="w-4 h-4 inline mr-2 text-[#A8B095]" />
                    Keahlian Lain
                  </label>
                  <button
                    type="button"
                    onClick={addKeahlianLain}
                    className="flex items-center space-x-1 px-3 py-1 text-sm bg-[#A8B095] text-white rounded-lg hover:bg-[#8A9A7A]"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {keahlianLainFields.map((field, index) => (
                    <div key={field.id} className="flex items-center space-x-2">
                      <div className="relative flex-1">
                        <input
                          type="text"
                          {...register(`keahlianLain.${index}` as const)}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095] focus:border-[#A8B095]"
                          placeholder={`Keahlian ${index + 1}`}
                        />
                        <Award className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      </div>
                      {keahlianLainFields.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => removeKeahlian(index, e)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Upload Dokumen */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <Upload className="w-5 h-5 mr-2 text-[#A8B095]" />
                  Upload Dokumen Pendukung
                </h3>
              </div>

              <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  <Upload className="w-4 h-4 inline mr-2 text-[#A8B095]" />
                  Foto Profil *
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleFileUpload("fotoProfil", file);
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095]"
                />

                {fotoProfilPreview && (
                  <div className="mt-4">
                    <div className="relative inline-block">
                      <img
                        src={fotoProfilPreview}
                        alt="Preview"
                        className="w-32 h-32 object-cover rounded-lg border"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveFile("fotoProfil")}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  <Shield className="w-4 h-4 inline mr-2 text-[#A8B095]" />
                  Foto SIPP (Surat Ijin Praktek Psikologi) *
                </label>
                <input
                  type="file"
                  accept="image/*,.pdf,.doc,.docx"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleFileUpload("fotoSIPP", file);
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095]"
                />

                {(fotoSIPPPreview || fotoSIPPFileInfo) && (
                  <div className="mt-4">
                    <div className="flex items-center space-x-4">
                      {fotoSIPPPreview && (
                        <div className="relative">
                          <img
                            src={fotoSIPPPreview}
                            alt="Preview"
                            className="w-32 h-32 object-cover rounded-lg border"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveFile("fotoSIPP")}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                      {fotoSIPPFileInfo && !fotoSIPPPreview && (
                        <div className="relative">
                          <div className="w-32 h-32 bg-gray-100 rounded-lg border flex flex-col items-center justify-center p-4">
                            {getFileIcon(fotoSIPPFileInfo.type)}
                            <p className="text-xs text-gray-600 mt-2 truncate w-full text-center">
                              {fotoSIPPFileInfo.name}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveFile("fotoSIPP")}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-between pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleBack}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center space-x-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Kembali</span>
                </button>
                <button
                  type="button"
                  onClick={handleNextStep2}
                  className="px-8 py-3 bg-[#A8B095] text-white rounded-lg hover:bg-[#8A9A7A] flex items-center space-x-2 shadow-lg"
                >
                  <span>Lanjut ke Akun</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Akun */}
          {currentStep === 3 && (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <Key className="w-5 h-5 text-[#A8B095] inline mr-2" />
                <span className="text-sm text-gray-700 font-medium">
                  Buat akun untuk mengakses sistem
                </span>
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
                        message: "Username minimal 3 karakter",
                      },
                    })}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095]"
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
                        message: "Password minimal 6 karakter",
                      },
                    })}
                    className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#A8B095]"
                    placeholder="Masukkan password"
                  />
                  <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-2 text-sm text-red-600">{errors.password.message}</p>
                )}
              </div>

              {/* Ringkasan Data */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <h4 className="text-sm font-medium text-gray-800 mb-2 flex items-center">
                  <Users className="w-4 h-4 mr-1 text-[#A8B095]" />
                  Ringkasan Data Pribadi:
                </h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="text-gray-600">Nama:</div>
                  <div className="font-medium">{watch("namaLengkap") || "-"}</div>
                  <div className="text-gray-600">Email:</div>
                  <div className="font-medium">{watch("email") || "-"}</div>
                  <div className="text-gray-600">Jenis Kelamin:</div>
                  <div className="font-medium">{watch("gender") || "-"}</div>
                  <div className="text-gray-600">Status Pernikahan:</div>
                  <div className="font-medium">{watch("is_married") || "-"}</div>
                  <div className="text-gray-600">Pendidikan:</div>
                  <div className="font-medium">{watch("pendidikan") || "-"}</div>
                  <div className="text-gray-600">Bidang Keahlian:</div>
                  <div className="font-medium">{watch("bidangKeahlian") || "-"}</div>
                </div>
              </div>

              {isSubmitting && (
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <div className="flex items-center space-x-3">
                    <div className="shrink-0">
                      <Clock className="w-4 h-4 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-green-800">
                        Memproses pendaftaran...
                      </p>
                      <div className="w-full bg-green-200 rounded-full h-2 mt-2">
                        <div
                          className="bg-green-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-between pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={isSubmitting}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center space-x-2 disabled:opacity-50"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Kembali</span>
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-3 bg-[#A8B095] text-white rounded-lg hover:bg-[#8A9A7A] flex items-center space-x-2 shadow-lg disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Mendaftarkan...</span>
                    </>
                  ) : (
                    <>
                      <Star className="w-4 h-4" />
                      <span>Selesaikan Pendaftaran</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="text-center mt-8">
          <button
            onClick={() => router.back()}
            className="text-gray-600 hover:text-[#A8B095] font-medium flex items-center justify-center space-x-2 mx-auto"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Pilihan Pendaftaran</span>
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