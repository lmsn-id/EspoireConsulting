"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Save, X, Plus, UploadCloud, Info, User, Trash2 } from "lucide-react";
import { usePathname } from "next/navigation";
import { useTransition } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import Image from "next/image";
import BackButton from "@/components/backbutton";

interface UpdateServerActionProps {
    initialData: any;
    UpdateServerAction: (formData: FormData) => Promise<{
        success: boolean;
        message: string;
        redirect?: string | null;
    }>;
}

interface ButtonData {
    text: string;
    subText?: string;
    href: string;
    icon: string;
}

interface FormValues {
    template: string;
    layout?: string;
    titles: string[];
    descriptions: string[];
    buttons: ButtonData[];
    name: string;
    title: string;
    images?: File[];
    existingImages?: string[];
}

export default function SuperadminUserInterfaceHomeDashboardUpdateClient({
    initialData,
    UpdateServerAction,
}: UpdateServerActionProps) {
    const pathname = usePathname();
    const [isPending, startTransition] = useTransition();
    const router = useRouter();

    const [imagePreviews, setImagePreviews] = useState<string[]>([]);
    const [existingImages, setExistingImages] = useState<string[]>(initialData?.image || []);

    // Parse initial data untuk buttons
    const parseInitialButtons = (): ButtonData[] => {
        const buttons: ButtonData[] = [];
        if (initialData) {
            if (initialData['button-1']) {
                buttons.push({
                    text: initialData['button-1'].text || "",
                    subText: initialData['button-1'].subText || "",
                    href: initialData['button-1'].href || "",
                    icon: initialData['button-1'].icon || ""
                });
            }
            if (initialData['button-2']) {
                buttons.push({
                    text: initialData['button-2'].text || "",
                    subText: initialData['button-2'].subText || "",
                    href: initialData['button-2'].href || "",
                    icon: initialData['button-2'].icon || ""
                });
            }
        }
        return buttons;
    };

    const {
        register,
        watch,
        handleSubmit,
        setValue,
        getValues,
        reset,
    } = useForm<FormValues>({
        defaultValues: {
            template: initialData?.template || "",
            titles: initialData?.title || [""],
            descriptions: initialData?.description || [""],
            buttons: parseInitialButtons(),
            name: initialData?.name || "",
            title: initialData?.title || "",
            images: [],
            existingImages: initialData?.image || [],
        },
    });

    const template = watch("template");
    const titles = watch("titles") || [""];
    const descriptions = watch("descriptions") || [""];
    const buttons = watch("buttons") || [];

    useEffect(() => {
        const savedData = localStorage.getItem(`superadmin-ui-home-update`);
        if (savedData) {
            try {
                const parsed = JSON.parse(savedData);
                reset(parsed);
            } catch {
                console.warn("Gagal parse local storage");
            }
        }
    }, [reset]);

    useEffect(() => {
        const subscription = watch((value) => {
            localStorage.setItem(
                `superadmin-ui-home-update`,
                JSON.stringify(value)
            );
        });
        return () => subscription.unsubscribe();
    }, [watch]);

    useEffect(() => {
        return () => {
            if (!pathname.endsWith(`${pathname}/update`)) {
                localStorage.removeItem(`superadmin-ui-home-update`);
            }
            imagePreviews.forEach(url => URL.revokeObjectURL(url));
        };
    }, [pathname]);

    const handleReset = () => {
        reset({
            template: initialData?.template || "",
            titles: initialData?.title || [""],
            descriptions: initialData?.description || [""],
            buttons: parseInitialButtons(),
            name: initialData?.name || "",
            title: initialData?.title || "",
            images: [],
            existingImages: initialData?.image || [],
        });
        setImagePreviews([]);
        setExistingImages(initialData?.image || []);
        localStorage.removeItem(`superadmin-ui-home-update`);
    };

    const handleImageUpload = (files: FileList | null) => {
        if (!files) return;
        const newFiles = Array.from(files);

        setValue("images", [...(getValues("images") || []), ...newFiles]);

        const previews = newFiles.map((file) => URL.createObjectURL(file));
        setImagePreviews(prev => [...prev, ...previews]);
    };

    const handleRemoveImage = (index: number) => {
        const updatedImages = [...(getValues("images") || [])];
        updatedImages.splice(index, 1);
        setValue("images", updatedImages);

        const updatedPreviews = [...imagePreviews];
        URL.revokeObjectURL(updatedPreviews[index]);
        updatedPreviews.splice(index, 1);
        setImagePreviews(updatedPreviews);
    };

    const handleRemoveExistingImage = (index: number) => {
        const updatedExistingImages = [...existingImages];
        updatedExistingImages.splice(index, 1);
        setExistingImages(updatedExistingImages);
        setValue("existingImages", updatedExistingImages);
    };

    const addTitle = () => {
        const currentTitles = getValues("titles") || [""];
        setValue("titles", [...currentTitles, ""]);
    };

    const removeTitle = (index: number) => {
        const currentTitles = getValues("titles") || [""];
        if (currentTitles.length > 1) {
            setValue("titles", currentTitles.filter((_, i) => i !== index));
        }
    };

    const addDescription = () => {
        const currentDescriptions = getValues("descriptions") || [""];
        setValue("descriptions", [...currentDescriptions, ""]);
    };

    const removeDescription = (index: number) => {
        const currentDescriptions = getValues("descriptions") || [""];
        if (currentDescriptions.length > 1) {
            setValue("descriptions", currentDescriptions.filter((_, i) => i !== index));
        }
    };

    const addButton = () => {
        const currentButtons = getValues("buttons") || [];
        if (currentButtons.length < 2) {
            const newButton: ButtonData = {
                text: "",
                href: "",
                icon: ""
            };
            setValue("buttons", [...currentButtons, newButton]);
        }
    };

    const removeButton = (index: number) => {
        const currentButtons = getValues("buttons") || [];
        setValue("buttons", currentButtons.filter((_, i) => i !== index));
    };

    const onSubmit = async (data: FormValues) => {
        if (!data.template) {
            toast.error("Silakan pilih template terlebih dahulu");
            return;
        }

        const formData = new FormData();
        formData.append("template", data.template);
        formData.append("layout", "HomeDashboard");
        formData.append("existingImages", JSON.stringify(existingImages));

        if (data.template === "information") {
            formData.append("titles", JSON.stringify(data.titles || [""]));
            formData.append("descriptions", JSON.stringify(data.descriptions || [""]));
            formData.append("buttons", JSON.stringify(data.buttons || []));
        } else if (data.template === "psikolog") {
            formData.append("name", data.name || "");
            formData.append("title", data.title || "");
            if (data.images && data.images.length > 0) {
                data.images.forEach((file) => {
                    formData.append("images", file);
                });
            }
        }

        startTransition(() => {
            UpdateServerAction(formData).then((result) => {
                if (!result.success) {
                    toast.error(result.message);
                    return;
                }
                toast.success(result.message);
                router.push(result.redirect || "");
                localStorage.removeItem(`superadmin-ui-home-update`);
            });
        });
    };

    const handleTemplateChange = (selectedTemplate: string) => {
        setValue("template", selectedTemplate);
        if (selectedTemplate === "information") {
            setValue("name", "");
            setValue("title", "");
        } else {
            setValue("titles", [""]);
            setValue("descriptions", [""]);
            setValue("buttons", []);
        }
    };

    return (
        <section className="flex flex-col bg-white rounded-lg shadow justify-center w-full p-4">
            <div className="flex items-center gap-4 p-3 mb-4">
                <div className="bg-[#fd7903] w-8 h-8 rounded-full flex items-center justify-center">
                    <BackButton className="text-white" steps={2} />
                </div>
                <h1 className="text-2xl font-bold text-[#fd7903]">Update User Interface</h1>
            </div>

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="p-6 w-full space-y-6"
            >
                <div className="border rounded-lg p-6 bg-gray-50">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Pilih Template</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <button
                            type="button"
                            onClick={() => handleTemplateChange("information")}
                            className={`p-6 border-2 rounded-lg transition-all flex flex-col items-center gap-3 ${template === "information"
                                ? "border-[#fd7903] bg-orange-50"
                                : "border-gray-200 hover:border-[#fd7903] hover:bg-orange-50/50"
                                }`}
                        >
                            <Info className={`w-8 h-8 ${template === "information" ? "text-[#fd7903]" : "text-gray-400"}`} />
                            <span className={`font-medium ${template === "information" ? "text-[#fd7903]" : "text-gray-600"}`}>
                                Information
                            </span>
                            <span className="text-xs text-gray-500 text-center">
                                Template untuk halaman informasi dengan title, description, dan buttons
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => handleTemplateChange("psikolog")}
                            className={`p-6 border-2 rounded-lg transition-all flex flex-col items-center gap-3 ${template === "psikolog"
                                ? "border-[#fd7903] bg-orange-50"
                                : "border-gray-200 hover:border-[#fd7903] hover:bg-orange-50/50"
                                }`}
                        >
                            <User className={`w-8 h-8 ${template === "psikolog" ? "text-[#fd7903]" : "text-gray-400"}`} />
                            <span className={`font-medium ${template === "psikolog" ? "text-[#fd7903]" : "text-gray-600"}`}>
                                Psikolog
                            </span>
                            <span className="text-xs text-gray-500 text-center">
                                Template untuk profil psikolog dengan nama, title, dan image
                            </span>
                        </button>
                    </div>
                </div>

                {template === "information" && (
                    <div className="space-y-6">
                        <div className="border rounded-lg p-4">
                            <div className="flex justify-between items-center mb-4">
                                <h1 className="block text-base font-bold text-gray-700">Titles</h1>
                                <button
                                    type="button"
                                    onClick={addTitle}
                                    className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition flex items-center gap-2"
                                >
                                    <Plus size={16} />
                                    Tambah Title
                                </button>
                            </div>
                            <div className="space-y-3">
                                {titles.map((title, index) => (
                                    <div key={index} className="flex gap-2 items-start">
                                        <div className="flex-1">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Title {index + 1}
                                            </label>
                                            <input
                                                {...register(`titles.${index}` as const)}
                                                type="text"
                                                className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#fd7903]"
                                                placeholder={`Masukkan title ${index + 1}`}
                                            />
                                        </div>
                                        {titles.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removeTitle(index)}
                                                className="mt-6 px-3 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition"
                                            >
                                                <X size={16} />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="border rounded-lg p-4">
                            <div className="flex justify-between items-center mb-4">
                                <h1 className="block text-base font-bold text-gray-700">Descriptions</h1>
                                <button
                                    type="button"
                                    onClick={addDescription}
                                    className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition flex items-center gap-2"
                                >
                                    <Plus size={16} />
                                    Tambah Description
                                </button>
                            </div>
                            <div className="space-y-3">
                                {descriptions.map((description, index) => (
                                    <div key={index} className="flex gap-2 items-start">
                                        <div className="flex-1">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Description {index + 1}
                                            </label>
                                            <textarea
                                                {...register(`descriptions.${index}` as const)}
                                                rows={3}
                                                className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#fd7903]"
                                                placeholder={`Masukkan description ${index + 1}`}
                                            />
                                        </div>
                                        {descriptions.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removeDescription(index)}
                                                className="mt-6 px-3 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition"
                                            >
                                                <X size={16} />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="border rounded-lg p-4">
                            <div className="flex justify-between items-center mb-4">
                                <h1 className="block text-base font-bold text-gray-700">
                                    Buttons {buttons.length}/2
                                </h1>
                                {buttons.length < 2 && (
                                    <button
                                        type="button"
                                        onClick={addButton}
                                        className="px-4 py-2 bg-purple-500 text-white rounded-md hover:bg-purple-600 transition flex items-center gap-2"
                                    >
                                        <Plus size={16} />
                                        Tambah Button
                                    </button>
                                )}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {buttons.map((button, index) => (
                                    <div key={index} className="border rounded-lg p-4 space-y-3 relative">
                                        <button
                                            type="button"
                                            onClick={() => removeButton(index)}
                                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition"
                                        >
                                            <X size={14} />
                                        </button>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Button Text</label>
                                            <input
                                                {...register(`buttons.${index}.text` as const)}
                                                type="text"
                                                className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#fd7903]"
                                                placeholder="Contoh: Konsultasi"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Sub Text</label>
                                            <input
                                                {...register(`buttons.${index}.subText` as const)}
                                                type="text"
                                                className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#fd7903]"
                                                placeholder="Contoh: konsultasi Online"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">URL</label>
                                            <input
                                                {...register(`buttons.${index}.href` as const)}
                                                type="text"
                                                className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#fd7903]"
                                                placeholder="Contoh: https://example.com"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Icon</label>
                                            <input
                                                {...register(`buttons.${index}.icon` as const)}
                                                type="text"
                                                className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#fd7903]"
                                                placeholder="Contoh: 🏢"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {template === "psikolog" && (
                    <div className="space-y-6">
                        <div className="border rounded-lg p-4">
                            <h1 className="block text-base font-bold text-gray-700 mb-4">Data Psikolog</h1>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama Psikolog</label>
                                    <input
                                        {...register("name")}
                                        type="text"
                                        className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#fd7903]"
                                        placeholder="Masukkan nama psikolog"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Title / Gelar</label>
                                    <input
                                        {...register("title")}
                                        type="text"
                                        className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#fd7903]"
                                        placeholder="Masukkan gelar (Contoh: Sarjana Komputer)"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Existing Images */}
                        {existingImages.length > 0 && (
                            <div className="border rounded-lg p-4">
                                <h1 className="block text-base font-bold text-gray-700 mb-4">Foto Existing</h1>
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                                    {existingImages.map((src, index) => (
                                        <div
                                            key={index}
                                            className="relative border rounded-md overflow-hidden shadow-sm aspect-square"
                                        >
                                            <img
                                                src={src}
                                                alt={`existing-${index}`}
                                                className="w-full h-full object-cover"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveExistingImage(index)}
                                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Image Upload - Hanya untuk template psikolog */}
                        <div className="border rounded-lg p-4">
                            <h1 className="block text-base font-bold text-gray-700 mb-4">Upload Foto Baru</h1>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Upload Foto Psikolog
                                </label>
                                <label
                                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition"
                                >
                                    <UploadCloud className="w-8 h-8 text-gray-400 mb-2" />
                                    <span className="text-gray-500 text-sm">
                                        Klik atau seret foto psikolog ke sini
                                    </span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleImageUpload(e.target.files)}
                                        className="hidden"
                                    />
                                </label>

                                {imagePreviews.length > 0 && (
                                    <div className="mt-4">
                                        <p className="text-sm font-medium text-gray-700 mb-2">Preview Foto Baru:</p>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                                            {imagePreviews.map((src, index) => (
                                                <div
                                                    key={index}
                                                    className="relative border rounded-md overflow-hidden shadow-sm aspect-square"
                                                >
                                                    <img
                                                        src={src}
                                                        alt={`preview-${index}`}
                                                        className="w-full h-full object-cover"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveImage(index)}
                                                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition"
                                                    >
                                                        <X size={14} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                <div className="pt-4 flex justify-end gap-4">
                    <button
                        type="button"
                        onClick={handleReset}
                        className="px-6 py-2 bg-[#fd1c03] text-white rounded-md hover:bg-[#c81400] transition"
                    >
                        Reset
                    </button>

                    <button
                        disabled={isPending || !template}
                        type="submit"
                        className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-[#fd7903] hover:bg-[#e76d02] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#816AF9] ${isPending || !template ? "opacity-70 cursor-not-allowed" : ""}`}
                    >
                        <Save className="mr-2 h-4 w-4" />
                        {isPending ? "Menyimpan..." : "Update"}
                    </button>
                </div>
            </form>
        </section>
    );
}