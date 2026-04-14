// app/dashboard/results/page.tsx
import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import {
    woodworthResults,
    papikostickResults,
    intelligenzstrukturtestResults,
    minatbakatResults
} from "@/db/schema";
import { eq } from "drizzle-orm";
import { cache } from "react";
import ResultsClient from "./index";

// ✅ Updated interface dengan kategori tes
interface TestResult {
    id: string;
    type: string;
    name: string;
    category: string;      // 👈 Tambahan: kategori tes
    categoryIcon: string;  // 👈 Tambahan: icon untuk kategori
    status: string;
    completedAt: Date | null;
    startedAt: Date;
    score?: number;
    totalQuestions?: number;
    percentage?: number;
}

// ✅ Mapping kategori tes
const TEST_CATEGORIES: Record<string, { name: string; icon: string }> = {
    woodworth: {
        name: "Kesehatan Mental",
        icon: "🫀"
    },
    papikostick: {
        name: "Kepribadian",
        icon: "🧠"
    },
    intelligenz: {
        name: "Inteligensi",
        icon: "⚡"
    },
    minatbakat: {
        name: "Minat & Bakat",
        icon: "🎯"
    }
};

// Cache function untuk mengambil semua hasil test user
const getAllUserResults = cache(async (userId: string) => {
    // Ambil semua hasil test dari berbagai tabel
    const [woodworth, papikostick, intelligenz, minatbakat] = await Promise.all([
        db.select().from(woodworthResults).where(eq(woodworthResults.userId, userId)),
        db.select().from(papikostickResults).where(eq(papikostickResults.userId, userId)),
        db.select().from(intelligenzstrukturtestResults).where(eq(intelligenzstrukturtestResults.userId, userId)),
        db.select().from(minatbakatResults).where(eq(minatbakatResults.userId, userId)),
    ]);

    // Format dan gabungkan semua hasil
    const allResults: TestResult[] = [];

    // Woodworth Results - Tes Kesehatan Mental
    woodworth.forEach(result => {
        let answers: any[] = [];
        try {
            answers = typeof result.answers === 'string' ? JSON.parse(result.answers) : result.answers;
        } catch (e) {
            answers = [];
        }

        const yesCount = answers.filter((a: any) => a.answer === 'yes').length;
        const totalQuestions = answers.length;

        allResults.push({
            id: result.id,
            type: "woodworth",
            name: "Woodworth Questionnaire",
            category: TEST_CATEGORIES.woodworth.name,      // ✅ "Kesehatan Mental"
            categoryIcon: TEST_CATEGORIES.woodworth.icon,  // ✅ "🫀"
            status: result.status || "in_progress",
            completedAt: result.completedAt,
            startedAt: result.startedAt,
            score: yesCount,
            totalQuestions: totalQuestions,
            percentage: totalQuestions > 0 ? (yesCount / totalQuestions) * 100 : 0,
        });
    });

    // PAPI Kostick Results - Tes Kepribadian
    papikostick.forEach(result => {
        let answers: any[] = [];
        try {
            answers = typeof result.answers === 'string' ? JSON.parse(result.answers) : result.answers;
        } catch (e) {
            answers = [];
        }

        const aCount = answers.filter((a: any) => a.answer === 'a').length;
        const totalQuestions = answers.length;

        allResults.push({
            id: result.id,
            type: "papikostick",
            name: "PAPI Kostick",
            category: TEST_CATEGORIES.papikostick.name,    // ✅ "Kepribadian"
            categoryIcon: TEST_CATEGORIES.papikostick.icon, // ✅ "🧠"
            status: result.status || "in_progress",
            completedAt: result.completedAt,
            startedAt: result.startedAt,
            score: aCount,
            totalQuestions: totalQuestions,
            percentage: totalQuestions > 0 ? (aCount / totalQuestions) * 100 : 0,
        });
    });

    // Intelligenz Struktur Test Results - Tes Inteligensi
    intelligenz.forEach(result => {
        let answers: any[] = [];
        try {
            answers = typeof result.answers === 'string' ? JSON.parse(result.answers) : result.answers;
        } catch (e) {
            answers = [];
        }

        const correctCount = answers.filter((a: any) => a.isCorrect === true).length;
        const totalQuestions = answers.length;

        allResults.push({
            id: result.id,
            type: "intelligenz",
            name: "Intelligenz Struktur Test",
            category: TEST_CATEGORIES.intelligenz.name,     // ✅ "Inteligensi"
            categoryIcon: TEST_CATEGORIES.intelligenz.icon,  // ✅ "⚡"
            status: result.status || "in_progress",
            completedAt: result.completedAt,
            startedAt: result.startedAt,
            score: correctCount,
            totalQuestions: totalQuestions,
            percentage: totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0,
        });
    });

    // Minat Bakat Results - Tes Minat Bakat
    minatbakat.forEach(result => {
        let answers: any[] = [];
        try {
            answers = typeof result.answers === 'string' ? JSON.parse(result.answers) : result.answers;
        } catch (e) {
            answers = [];
        }

        const yesCount = answers.filter((a: any) => a.answer === 'yes').length;
        const totalQuestions = answers.length;

        allResults.push({
            id: result.id,
            type: "minatbakat",
            name: "Minat & Bakat",
            category: TEST_CATEGORIES.minatbakat.name,      // ✅ "Minat & Bakat"
            categoryIcon: TEST_CATEGORIES.minatbakat.icon,   // ✅ "🎯"
            status: result.status || "in_progress",
            completedAt: result.completedAt,
            startedAt: result.startedAt,
            score: yesCount,
            totalQuestions: totalQuestions,
            percentage: totalQuestions > 0 ? (yesCount / totalQuestions) * 100 : 0,
        });
    });

    // Sort by completed date (newest first)
    allResults.sort((a, b) => {
        if (!a.completedAt && !b.completedAt) return 0;
        if (!a.completedAt) return 1;
        if (!b.completedAt) return -1;
        return new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime();
    });

    return allResults;
});

export default async function ResultsPage() {
    const session = await auth();

    if (!session?.user?.id) {
        redirect("/auth/login");
    }

    const results = await getAllUserResults(session.user.id);

    return <ResultsClient initialResults={results} userId={session.user.id} />;
}