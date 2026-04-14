"use client";
import { useRouter, usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface BackButtonProps {
    steps?: number;
    className?: string;
    classIcon?: string;
    size?: number;
    children?: React.ReactNode;
}

export default function BackButton({
    steps = 1,
    className,
    classIcon,
    size,
    children,
}: BackButtonProps) {
    const router = useRouter();
    const pathname = usePathname();

    const handleBack = () => {
        const pathParts = pathname.split("/").filter(Boolean);

        if (pathParts.length > steps) {
            const newPath = "/" + pathParts.slice(0, -steps).join("/");
            router.push(newPath);
        } else {
            router.push("/");
        }
    };

    return (
        <button className={`cursor-pointer ${className}`} onClick={handleBack}>
            <ArrowLeft size={size} className={`${classIcon}`} />
            {children}
        </button>
    );
}