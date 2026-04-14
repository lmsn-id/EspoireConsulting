"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Save, Lock, ArrowLeftRight, Ticket, Camera, Timer } from "lucide-react";
import { usePathname } from "next/navigation";
import { useTransition } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import BackButton from "@/components/backbutton";

interface TypeData {
    id: string;
    psikotesId: string;
    status: boolean | null;
    lockscreen: boolean;
    leavingpage: string;
    voucher: boolean;
    cs?: string | null;
    oncam: boolean;
    timer?: string | null;
}

interface UpdateServerActionProps {
    initialData: TypeData;
    UpdateServerAction: (formData: FormData) => Promise<{
        success: boolean;
        message: string;
        redirect?: string | null;
    }>;
}

interface FormValues {
    lockscreen: boolean;
    leavingpage: string;
    voucher: boolean;
    cs: string;
    oncam: boolean;
    timer: string;
}

export default function MinatBakatRuleUpdateClient({
    initialData,
    UpdateServerAction,
}: UpdateServerActionProps) {
    const pathname = usePathname();
    const [isPending, startTransition] = useTransition();
    const router = useRouter();
    const [showCsInput, setShowCsInput] = useState(initialData?.voucher || false);

    const {
        register,
        watch,
        handleSubmit,
        setValue,
        reset,
        formState: { errors },
    } = useForm<FormValues>({
        defaultValues: {
            lockscreen: initialData?.lockscreen || false,
            leavingpage: initialData?.leavingpage || "0",
            voucher: initialData?.voucher || false,
            cs: initialData?.cs || "",
            oncam: initialData?.oncam || false,
            timer: initialData?.timer || "", // Set default timer dari database
        },
    });

    const voucher = watch("voucher");
    const lockscreen = watch("lockscreen");
    const oncam = watch("oncam");
    const timer = watch("timer");

    useEffect(() => {
        setShowCsInput(voucher);
        if (!voucher) {
            setValue("cs", "");
        }
    }, [voucher, setValue]);

    useEffect(() => {
        const savedData = localStorage.getItem(`psikotes-rule-update-${initialData.id}`);
        if (savedData) {
            try {
                const parsed = JSON.parse(savedData);
                reset(parsed);
            } catch {
                console.warn("Gagal parse local storage");
            }
        }
    }, [reset, initialData.id]);

    useEffect(() => {
        const subscription = watch((value) => {
            localStorage.setItem(
                `psikotes-rule-update-${initialData.id}`,
                JSON.stringify(value)
            );
        });
        return () => subscription.unsubscribe();
    }, [watch, initialData.id]);

    useEffect(() => {
        return () => {
            if (!pathname.endsWith(`/update/${initialData.id}`)) {
                localStorage.removeItem(`psikotes-rule-update-${initialData.id}`);
            }
        };
    }, [pathname, initialData.id]);

    const handleReset = () => {
        reset({
            lockscreen: initialData?.lockscreen || false,
            leavingpage: initialData?.leavingpage || "0",
            voucher: initialData?.voucher || false,
            cs: initialData?.cs || "",
            oncam: initialData?.oncam || false,
            timer: initialData?.timer || "", // Reset timer ke nilai awal
        });
        localStorage.removeItem(`psikotes-rule-update-${initialData.id}`);
    };

    const onSubmit = async (data: FormValues) => {
        const formData = new FormData();
        formData.append("id", initialData.id);
        formData.append("psikotesId", initialData.psikotesId);
        formData.append("lockscreen", String(data.lockscreen));
        formData.append("leavingpage", data.leavingpage);
        formData.append("voucher", String(data.voucher));
        formData.append("oncam", String(data.oncam));
        formData.append("timer", data.timer); // Menambahkan timer ke FormData

        if (data.voucher && data.cs) {
            formData.append("cs", data.cs);
        }

        startTransition(() => {
            UpdateServerAction(formData).then((result) => {
                if (!result.success) {
                    toast.error(result.message);
                    return;
                }
                toast.success(result.message);
                if (result.redirect) {
                    router.push(result.redirect);
                }
                localStorage.removeItem(`psikotes-rule-update-${initialData.id}`);
            });
        });
    };

    return (
        <section className="flex flex-col bg-white rounded-lg shadow justify-center w-full p-4">
            <div className="flex items-center gap-4 p-3 mb-4 border-b">
                <div className="bg-[#fd7903] w-8 h-8 rounded-full flex items-center justify-center">
                    <BackButton className="text-white" steps={2} />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-[#fd7903]">Update Aturan Psikotes</h1>
                    <p className="text-sm text-gray-500 mt-1">ID: {initialData.id}</p>
                </div>
            </div>

            {/* Status Info */}
            <div className="mx-6 mb-4">
                <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${initialData.status ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                    Status Saat Ini: {initialData.status ? 'Aktif' : 'Nonaktif'}
                </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 w-full space-y-8">
                {/* Info Card */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-800">
                        <span className="font-semibold">Informasi:</span> Update aturan untuk mengubah perilaku peserta saat mengerjakan psikotes.
                    </p>
                </div>

                {/* Timer Setting - Fitur Baru */}
                <div className="border rounded-lg p-6 bg-gray-50 hover:bg-gray-100 transition">
                    <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-full ${timer ? 'bg-amber-100' : 'bg-gray-200'}`}>
                            <Timer className={`w-6 h-6 ${timer ? 'text-amber-600' : 'text-gray-600'}`} />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-800">Timer Pengerjaan</h3>
                            <p className="text-sm text-gray-600 mt-1">
                                Atur waktu pengerjaan tes dalam menit. Kosongkan jika tidak ingin menggunakan timer.
                            </p>
                            <div className="mt-4 max-w-xs">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Durasi Pengerjaan (menit)
                                </label>
                                <input
                                    type="text"
                                    {...register("timer", {
                                        pattern: {
                                            value: /^[0-9]*$/,
                                            message: "Hanya angka yang diperbolehkan"
                                        }
                                    })}
                                    className="w-full border rounded-md px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#fd7903] bg-white"
                                    placeholder="Contoh: 90 (kosongkan jika tidak pakai timer)"
                                />
                                {errors.timer && (
                                    <p className="mt-1 text-sm text-red-600">{errors.timer.message}</p>
                                )}
                                <p className="mt-2 text-xs text-gray-500">
                                    *Kosongkan jika tidak ingin menggunakan timer
                                </p>
                                <p className="mt-1 text-xs text-gray-500">
                                    *Isi dengan angka dalam menit (contoh: 60 untuk 1 jam, 90 untuk 1.5 jam)
                                </p>
                                {initialData.timer && (
                                    <p className="mt-2 text-sm text-blue-600">
                                        Timer saat ini: {initialData.timer} menit
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Lockscreen */}
                <div className="border rounded-lg p-6 bg-gray-50 hover:bg-gray-100 transition">
                    <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                            <div className={`p-3 rounded-full ${lockscreen ? 'bg-green-100' : 'bg-gray-200'}`}>
                                <Lock className={`w-6 h-6 ${lockscreen ? 'text-green-600' : 'text-gray-600'}`} />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-800">Lockscreen</h3>
                                <p className="text-sm text-gray-600 mt-1">
                                    Aktifkan untuk mengunci layar peserta. Peserta tidak dapat:
                                </p>
                                <ul className="list-disc list-inside text-sm text-gray-600 mt-2 space-y-1">
                                    <li>Berpindah ke halaman lain</li>
                                    <li>Melakukan screenshot</li>
                                    <li>Copy paste teks</li>
                                </ul>
                            </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                {...register("lockscreen")}
                                className="sr-only peer"
                            />
                            <div className="w-14 h-7 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#fd7903]/20 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:inset-s-1 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-[#fd7903]"></div>
                        </label>
                    </div>
                </div>

                {/* Leaving Page */}
                <div className="border rounded-lg p-6 bg-gray-50 hover:bg-gray-100 transition">
                    <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-full ${parseInt(watch("leavingpage")) > 0 ? 'bg-blue-100' : 'bg-gray-200'}`}>
                            <ArrowLeftRight className={`w-6 h-6 ${parseInt(watch("leavingpage")) > 0 ? 'text-blue-600' : 'text-gray-600'}`} />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-800">Batasi Berpindah Halaman</h3>
                            <p className="text-sm text-gray-600 mt-1">
                                Batasi jumlah maksimal peserta dapat berpindah halaman selama mengerjakan psikotes
                            </p>
                            <div className="mt-4 max-w-xs">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Maksimal perpindahan halaman
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    {...register("leavingpage", {
                                        required: "Field ini harus diisi",
                                        min: { value: 0, message: "Minimal 0" }
                                    })}
                                    className="w-full border rounded-md px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#fd7903] bg-white"
                                    placeholder="Contoh: 5"
                                />
                                {errors.leavingpage && (
                                    <p className="mt-1 text-sm text-red-600">{errors.leavingpage.message}</p>
                                )}
                                <p className="mt-2 text-xs text-gray-500">
                                    *Isi 0 jika tidak ingin membatasi
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Voucher */}
                <div className="border rounded-lg p-6 bg-gray-50 hover:bg-gray-100 transition">
                    <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                            <div className={`p-3 rounded-full ${voucher ? 'bg-purple-100' : 'bg-gray-200'}`}>
                                <Ticket className={`w-6 h-6 ${voucher ? 'text-purple-600' : 'text-gray-600'}`} />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-800">Voucher</h3>
                                <p className="text-sm text-gray-600 mt-1">
                                    Aktifkan jika peserta perlu membeli voucher untuk mengakses psikotes
                                </p>
                            </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                {...register("voucher")}
                                className="sr-only peer"
                            />
                            <div className="w-14 h-7 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#fd7903]/20 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:inset-s-1 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-[#fd7903]"></div>
                        </label>
                    </div>

                    {/* CS Input - Muncul jika voucher true */}
                    {showCsInput && (
                        <div className="mt-6 pl-16 animate-fadeIn">
                            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Nomor CS untuk pembelian voucher
                                </label>
                                <input
                                    type="text"
                                    {...register("cs", {
                                        required: showCsInput ? "Nomor CS harus diisi" : false
                                    })}
                                    className="w-full border rounded-md px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#fd7903] bg-white"
                                    placeholder="Contoh: wa.me/628579778"
                                />
                                {errors.cs && (
                                    <p className="mt-1 text-sm text-red-600">{errors.cs.message}</p>
                                )}
                                <p className="mt-2 text-xs text-gray-500">
                                    *Format: wa.me/628579778 atau https://t.me/username
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* On Cam */}
                <div className="border rounded-lg p-6 bg-gray-50 hover:bg-gray-100 transition">
                    <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                            <div className={`p-3 rounded-full ${oncam ? 'bg-red-100' : 'bg-gray-200'}`}>
                                <Camera className={`w-6 h-6 ${oncam ? 'text-red-600' : 'text-gray-600'}`} />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-800">On Camera</h3>
                                <p className="text-sm text-gray-600 mt-1">
                                    Aktifkan untuk mewajibkan peserta menyalakan kamera selama mengerjakan psikotes
                                </p>
                                <p className="text-xs text-gray-500 mt-2">
                                    *Rekaman akan digunakan untuk pengawasan
                                </p>
                            </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                {...register("oncam")}
                                className="sr-only peer"
                            />
                            <div className="w-14 h-7 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#fd7903]/20 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:inset-s-1 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-[#fd7903]"></div>
                        </label>
                    </div>
                </div>

                <div className="border rounded-lg p-6 bg-gray-900">
                    <h3 className="text-lg font-semibold text-gray-100 mb-3">Preview JSON (akan diupdate):</h3>
                    <pre className="bg-gray-800 p-4 rounded-lg overflow-x-auto">
                        <code className="text-sm text-green-400">
                            {JSON.stringify({
                                lockscreen: watch("lockscreen"),
                                leavingpage: watch("leavingpage") || "0",
                                voucher: watch("voucher"),
                                ...(watch("voucher") && watch("cs") ? { cs: watch("cs") } : {}),
                                oncam: watch("oncam"),
                                ...(watch("timer") ? { timer: watch("timer") } : {}), // Menampilkan timer hanya jika diisi
                            }, null, 2)}
                        </code>
                    </pre>
                </div>

                {/* Action Buttons */}
                <div className="pt-6 flex justify-end gap-4 border-t">
                    <button
                        type="button"
                        onClick={handleReset}
                        className="px-6 py-3 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition font-medium"
                    >
                        Reset
                    </button>
                    <button
                        disabled={isPending}
                        type="submit"
                        className={`inline-flex items-center px-8 py-3 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-[#fd7903] hover:bg-[#e76d02] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#fd7903] ${isPending ? "opacity-70 cursor-not-allowed" : ""
                            }`}
                    >
                        <Save className="mr-2 h-4 w-4" />
                        {isPending ? "Menyimpan..." : "Update Aturan"}
                    </button>
                </div>
            </form>
        </section>
    );
}