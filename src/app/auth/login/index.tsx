"use client";
import { useForm } from "react-hook-form";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { itemVariants, containerVariants } from "@/lib/animation";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  FileText,
  Users,
  Brain,
  Target,
  ChevronRight,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

export interface LoginFormData {
  identifier: string;
  password: string;
  time: string;
}

export default function AuthLogin() {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    defaultValues: {
      identifier: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/check-user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          identifier: data.identifier,
          password: data.password,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed checking user");
      }

      const userCheck = await response.json();

      // ❌ User tidak ditemukan
      if (!userCheck.exists) {
        toast.error(userCheck.message || "Akun tidak terdaftar");
        return;
      }

      // ❌ User dihapus
      if (userCheck.deleted) {
        toast.error(userCheck.message || "Akun sudah dihapus");
        return;
      }

      // ❌ Belum verifikasi
      if (userCheck.verified === false) {
        toast.error(
          userCheck.message || "Akun belum diverifikasi, cek email kamu",
        );
        return;
      }

      // ❌ Password salah
      if (!userCheck.passwordValid) {
        toast.error(userCheck.message || "Password salah");
        return;
      }

      // ✅ Login (NextAuth)
      const result = await signIn("credentials", {
        redirect: false,
        identifier: data.identifier,
        password: data.password,
      });

      if (result?.error) {
        toast.error("Login gagal");
        return;
      }

      toast.success(userCheck.message || "Login berhasil");
      router.refresh();
    } catch (error) {
      console.error("LOGIN ERROR:", error);
      toast.error("Terjadi kesalahan saat login");
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <section className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2"
      >
        <div className="hidden md:flex bg-[#A8B095] text-white p-12  md:flex-col md:justify-between relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-20 left-20 w-64 h-64 bg-white rounded-full blur-3xl"></div>
            <div className="absolute bottom-20 right-20 w-80 h-80 bg-gray-300 rounded-full blur-3xl"></div>
          </div>

          <div className="relative z-10">
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="flex items-center gap-3 mb-12"
            >
              <div className="bg-white/20  rounded-2xl backdrop-blur-lg border border-white/30">
                <img src="/icon.ico" alt="Logo" className="w-16 h-16" />
              </div>
              <span className="font-bold text-2xl tracking-tight">
                Espoire Consulting
              </span>
            </motion.div>

            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-4xl text-gray-900 md:text-5xl font-bold leading-tight mb-6"
            >
              Kenali Potensi Diri
              <br />
              Anda Bersama Kami
            </motion.h1>

            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-gray-100 leading-relaxed mb-12 text-lg"
            >
              Platform psikotes terpercaya dengan berbagai jenis tes kepribadian
              dan minat bakat yang akurat. Konsultasikan hasil Anda dengan
              konselor profesional.
            </motion.p>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="space-y-6"
            >
              <div className="flex items-start gap-4 group cursor-pointer">
                <div className="bg-white/20 p-3 rounded-xl backdrop-blur-lg group-hover:bg-white/30 transition-all duration-300">
                  <FileText size={20} />
                </div>
                <div>
                  <p className="font-semibold text-lg text-gray-900">
                    Beragam Pilihan Tes
                  </p>
                  <p className="text-gray-100 text-sm">
                    Tes Kepribadian, Tes Minat Bakat, dan lainnya
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 group cursor-pointer">
                <div className="bg-white/20 p-3 rounded-xl backdrop-blur-lg group-hover:bg-white/30 transition-all duration-300">
                  <Users size={20} />
                </div>
                <div>
                  <p className="font-semibold text-lg text-gray-900">
                    Konselor Profesional
                  </p>
                  <p className="text-gray-100 text-sm">
                    Dapatkan insight mendalam dari ahlinya
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 group cursor-pointer">
                <div className="bg-white/20 p-3 rounded-xl backdrop-blur-lg group-hover:bg-white/30 transition-all duration-300">
                  <Brain size={20} />
                </div>
                <div>
                  <p className="font-semibold text-lg text-gray-900">
                    Analisis Mendalam
                  </p>
                  <p className="text-gray-100 text-sm">
                    Laporan detail dengan rekomendasi pengembangan
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-gray-200 text-sm mt-12 relative z-10"
          >
            © 2026 Espoire Consulting. All rights reserved.
          </motion.p>
        </div>

        <div className="p-12 flex flex-col justify-center bg-white">
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="flex flex-col items-center text-justify mb-8">
              <h2 className="text-xl md:text-3xl font-bold text-gray-800 mb-2">
                Selamat Datang Kembali
              </h2>
              <p className="text-gray-500 mb-8 text-center ">
                Masuk untuk mengakses dashboard dan melanjutkan tes Anda
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <div
                  className={`flex items-center border rounded-xl px-4 py-3 transition-all duration-200 ${errors.identifier
                    ? "border-gray-500 ring-2 ring-gray-200"
                    : "border-gray-200 focus-within:border-gray-500 focus-within:ring-2 focus-within:ring-gray-200"
                    }`}
                >
                  <Mail
                    className={`mr-3 ${errors.identifier ? "text-red-400" : "text-gray-400"
                      }`}
                    size={20}
                  />
                  <input
                    type="text"
                    {...register("identifier", { required: true })}
                    placeholder="nama@email.com"
                    className="w-full outline-none bg-transparent text-gray-700 placeholder-gray-400"
                  />
                </div>
                {errors.identifier && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-2 text-sm text-red-500 flex items-center gap-1"
                  >
                    <span>•</span> Email harus diisi
                  </motion.p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <div
                  className={`flex items-center border rounded-xl px-4 py-3 transition-all duration-200 ${errors.password
                    ? "border-gray-500 ring-2 ring-gray-200"
                    : "border-gray-200 focus-within:border-gray-500 focus-within:ring-2 focus-within:ring-gray-200"
                    }`}
                >
                  <Lock
                    className={`mr-3 ${errors.password ? "text-red-400" : "text-gray-400"
                      }`}
                    size={20}
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    {...register("password", { required: true })}
                    placeholder="••••••••"
                    className="w-full outline-none bg-transparent text-gray-700 placeholder-gray-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="ml-2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {errors.password && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-2 text-sm text-red-500 flex items-center gap-1"
                  >
                    <span>•</span> Kata sandi harus diisi
                  </motion.p>
                )}
              </div>

              {/* Remember & Forgot */}
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer group">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded border-gray-300 text-orange-500 focus:ring-orange-500 focus:ring-offset-0"
                  />
                  <span className="group-hover:text-gray-900 transition-colors">
                    Ingat saya
                  </span>
                </label>
                <Link
                  href="/forgot-password"
                  className="text-sm font-medium text-[#A8B095] hover:text-gray-900 transition-colors flex items-center gap-1 group"
                >
                  Lupa Password?
                  <ChevronRight
                    size={16}
                    className="group-hover:translate-x-0.5 transition-transform"
                  />
                </Link>
              </div>

              <motion.button
                whileHover={{ scale: isLoading ? 1 : 1.02 }}
                whileTap={{ scale: isLoading ? 1 : 0.98 }}
                type="submit"
                disabled={isLoading}
                className={`w-full bg-[#A8B095] text-white py-3.5 rounded-xl font-semibold shadow-lg shadow-gray-200 hover:shadow-xl  transition-all duration-200 ${isLoading ? "opacity-70 cursor-not-allowed" : ""
                  }`}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <svg
                      className="animate-spin h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    <span>Memproses...</span>
                  </div>
                ) : (
                  "Masuk Sekarang"
                )}
              </motion.button>

              <div className="relative my-8">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-gray-500">
                    Atau masuk dengan
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  className="flex items-center justify-center gap-3 py-3 px-4 border border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 group"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      fill="#EA4335"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#4285F4"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                    Google
                  </span>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  className="flex items-center justify-center gap-3 py-3 px-4 border border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 group"
                >
                  <svg
                    className="w-5 h-5 text-[#1DA1F2]"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
                  </svg>
                  <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                    Twitter
                  </span>
                </motion.button>
              </div>

              <p className="text-center text-sm text-gray-600 mt-8">
                Belum punya akun?{" "}
                <Link
                  href="/auth/register/client"
                  className="font-semibold text-[#A8B095] hover:text-gray-900 transition-colors relative group"
                >
                  Daftar Sekarang
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#A8B095] scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></span>
                </Link>
              </p>
            </form>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
