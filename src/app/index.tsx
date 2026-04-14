
"use client"
import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import "swiper/css/effect-fade";
import { TypeDataHomeDashboard, HomeDashboardInformation, HomeDashboardPsikolog } from '@/types/typedata';
import { useMemo } from 'react';
import { Session } from 'next-auth';
import LoginWarningModal from '@/components/LoginWarningModal';


interface Props {
    DashboardData: TypeDataHomeDashboard[];
    session: Session | null
}

export default function Home({ DashboardData, session }: Props) {
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [selectedTest, setSelectedTest] = useState<string>('');

    const MotionLink = motion(Link);
    const router = useRouter();

    const SessionData = useMemo(() => {
        return session
    }, [session]);

    const DataDashboard = useMemo(() => {
        return DashboardData
    }, [DashboardData]);

    const Psikotest = [
        {
            title: "Tes Minat Bakat",
            description: "Temukan potensi diri dan arah karier yang paling sesuai dengan minat serta bakat alami yang kamu miliki.",
            icon: "/assets/image/talentinterest.png",
            color: "from-orange-400 to-orange-500",
            navigate: "/psikotes/tes-minat-bakat"
        },
        {
            title: "Tes Inteligensi",
            description: "Ukur tingkat kemampuan intelektual dalam berpikir, memahami, dan memecahkan berbagai masalah secara logis.",
            icon: "/assets/image/ist.png",
            color: "from-orange-500 to-orange-600",
            navigate: "/psikotes/tes-inteligensi"
        },
        {
            title: "Tes Kepribadian",
            description: "Kenali lebih dalam karakter diri, pola pikir, serta cara kamu berinteraksi dengan lingkungan sekitar.",
            icon: "/assets/image/papikostick.png",
            color: "from-orange-300 to-orange-400",
            navigate: "/psikotes/tes-kepribadian"
        },
        {
            title: "Tes Kesehatan Mental",
            description: "Pahami kondisi emosional dan kesehatan mentalmu untuk membantu mencapai hidup yang lebih seimbang dan berkualitas.",
            icon: "/assets/image/wwq.png",
            color: "from-orange-400 to-orange-500",
            navigate: "/psikotes/tes-kesehatan-mental"
        }

    ]

    const isLoggedIn = !!SessionData?.user;
    const handleTestClick = (navigate: string, title: string) => {
        if (!isLoggedIn) {
            setSelectedTest(title);
            setIsLoginModalOpen(true);
        } else {
            router.push(navigate);
        }
    };
    return (
        <>
            <LoginWarningModal
                isOpen={isLoginModalOpen}
                onClose={() => setIsLoginModalOpen(false)}
                message={`Silakan login terlebih dahulu untuk mengakses ${selectedTest}`}
            />
            <section className="py-16 px-6 overflow-hidden relative">
                <div className="absolute right-0 top-0 w-full lg:w-1/2 h-full z-0">
                    <div className="absolute inset-0 bg-linear-to-l from-[#A8B095]/40 via-[#8A9A7A]/25 to-transparent"></div>

                    <div className="absolute top-0 right-0 w-full h-full opacity-35">
                        <div className="absolute top-0 -right-20 w-200 h-150 bg-[#A8B095]/25 rounded-bl-full blur-3xl"></div>
                        <div className="absolute top-20 -right-40 w-175 h-125 bg-[#A8B095]/30 rounded-tl-full rounded-br-full blur-2xl"></div>
                    </div>

                    <div className="absolute top-0 right-0 w-150 h-100 bg-[#A8B095]/20 rounded-bl-full blur-xl"></div>
                </div>

                <div className="container mx-auto flex flex-col lg:flex-row items-center relative z-10">

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7 }}
                        className="lg:w-1/2 mb-12 lg:mb-0 text-center lg:text-left lg:pr-12 w-full"
                    >
                        <div className="w-full relative">
                            {DataDashboard.filter(item => item.cms.template === "information" && item.cms.layout === "HomeDashboard")
                                .length > 0 && (
                                    DataDashboard.filter(item => item.cms.template === "information" && item.cms.layout === "HomeDashboard").length > 1 ? (
                                        <>
                                            <Swiper
                                                modules={[Navigation, Pagination, Autoplay, EffectFade]}
                                                effect="fade"
                                                fadeEffect={{
                                                    crossFade: true
                                                }}
                                                spaceBetween={0}
                                                slidesPerView={1}
                                                navigation={false}
                                                autoHeight={true}
                                                observer={true}
                                                observeParents={true}
                                                pagination={{
                                                    clickable: true,
                                                    el: '.information-pagination',
                                                }}
                                                autoplay={{
                                                    delay: 5000,
                                                    disableOnInteraction: false,
                                                }}
                                                loop={true}
                                                speed={800}
                                                className="home-dashboard-swiper w-full"
                                                onSlideChange={() => {
                                                }}
                                            >
                                                {DataDashboard.filter(item => item.cms.template === "information" && item.cms.layout === "HomeDashboard")
                                                    .map((item, index) => {
                                                        const cms = item.cms as HomeDashboardInformation;
                                                        const hasButton1 = cms["button-1"];
                                                        const hasButton2 = cms["button-2"];
                                                        const hasAnyButton = hasButton1 || hasButton2;
                                                        return (
                                                            <SwiperSlide key={item.id} className="w-full">
                                                                <motion.div
                                                                    initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                                                                    animate={{ opacity: 1, x: 0 }}
                                                                    transition={{ duration: 0.5, delay: 0.2 }}
                                                                    className="w-full px-4 py-8"
                                                                >
                                                                    <motion.h1
                                                                        initial={{ opacity: 0, y: 20 }}
                                                                        animate={{ opacity: 1, y: 0 }}
                                                                        transition={{ duration: 0.5, delay: 0.1 }}
                                                                        className="text-4xl md:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight"
                                                                    >
                                                                        {cms.title?.[0] || ""} <span className="text-[#A8B095]">{cms.title?.[1] || ""}</span>
                                                                    </motion.h1>

                                                                    <motion.p
                                                                        initial={{ opacity: 0, y: 20 }}
                                                                        animate={{ opacity: 1, y: 0 }}
                                                                        transition={{ duration: 0.5, delay: 0.2 }}
                                                                        className="mt-8 text-xl md:text-2xl text-[#A8B095] font-semibold"
                                                                    >
                                                                        {cms.description?.[0] || ""} <br />
                                                                        <span className="text-gray-700 text-xs md:text-xl">
                                                                            {cms.description?.[1] || ""}
                                                                        </span>
                                                                    </motion.p>
                                                                    {hasAnyButton && (
                                                                        <div className="mt-10">
                                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-2xl">
                                                                                {hasButton1 && (
                                                                                    <MotionLink
                                                                                        whileHover={{ scale: 1.02, y: -2 }}
                                                                                        className="bg-white rounded-2xl p-6 shadow-lg border border-orange-100 hover:shadow-xl transition-all cursor-pointer"
                                                                                        href={cms["button-1"].href || ""}
                                                                                    >
                                                                                        <div className="flex justify-between items-center">
                                                                                            <div className="flex-1">
                                                                                                <h4 className="font-bold text-gray-800 text-lg mb-2">{cms["button-1"].text || ""}</h4>
                                                                                                <p className="text-gray-600 text-sm">{cms["button-1"].subText || ""}</p>
                                                                                            </div>
                                                                                            <div className="flex items-center space-x-3">
                                                                                                <span className="text-2xl">{cms["button-1"].icon || ""}</span>
                                                                                                <span className="text-[#8A9A7A] font-bold whitespace-nowrap">Pilih →</span>
                                                                                            </div>
                                                                                        </div>
                                                                                    </MotionLink>
                                                                                )}

                                                                                {hasButton2 && (
                                                                                    <MotionLink
                                                                                        whileHover={{ scale: 1.02, y: -2 }}
                                                                                        className="bg-white rounded-2xl p-6 shadow-lg border border-orange-100 hover:shadow-xl transition-all cursor-pointer"
                                                                                        href={cms["button-2"].href || ""}
                                                                                    >
                                                                                        <div className="flex justify-between items-center">
                                                                                            <div className="flex-1">
                                                                                                <h4 className="font-bold text-gray-800 text-lg mb-2">{cms["button-2"].text || ""}</h4>
                                                                                                <p className="text-gray-600 text-sm">{cms["button-2"].subText || ""}</p>
                                                                                            </div>
                                                                                            <div className="flex items-center space-x-3">
                                                                                                <span className="text-2xl">{cms["button-2"].icon || ""}</span>
                                                                                                <span className="text-[#8A9A7A] font-bold whitespace-nowrap">Pilih →</span>
                                                                                            </div>
                                                                                        </div>
                                                                                    </MotionLink>
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </motion.div>
                                                            </SwiperSlide>
                                                        )
                                                    })}
                                            </Swiper>
                                            <div className="information-pagination mt-6 flex justify-center items-center gap-2"></div>
                                        </>
                                    ) : (
                                        DataDashboard.filter(item => item.cms.template === "information" && item.cms.layout === "HomeDashboard")
                                            .map((item) => {
                                                const cms = item.cms as HomeDashboardInformation;
                                                const hasButton1 = cms["button-1"];
                                                const hasButton2 = cms["button-2"];
                                                const hasAnyButton = hasButton1 || hasButton2;

                                                return (
                                                    <motion.div
                                                        key={item.id}
                                                        initial={{ opacity: 0, y: 20 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        transition={{ duration: 0.7 }}
                                                        className="px-4 py-8"
                                                    >
                                                        <motion.h1
                                                            initial={{ opacity: 0, x: -20 }}
                                                            animate={{ opacity: 1, x: 0 }}
                                                            transition={{ duration: 0.5, delay: 0.1 }}
                                                            className="text-4xl md:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight"
                                                        >
                                                            {cms.title?.[0] || ""} <span className="text-[#A8B095]">{cms.title?.[1] || ""}</span>
                                                        </motion.h1>

                                                        <motion.p
                                                            initial={{ opacity: 0, x: -20 }}
                                                            animate={{ opacity: 1, x: 0 }}
                                                            transition={{ duration: 0.5, delay: 0.2 }}
                                                            className="mt-8 text-xl md:text-2xl text-[#A8B095] font-semibold"
                                                        >
                                                            {cms.description?.[0] || ""} <br />
                                                            <span className="text-gray-700 text-xs md:text-xl">{cms.description?.[1] || ""}</span>
                                                        </motion.p>
                                                        {hasAnyButton && (
                                                            <motion.div
                                                                initial={{ opacity: 0, y: 20 }}
                                                                animate={{ opacity: 1, y: 0 }}
                                                                transition={{ duration: 0.5, delay: 0.5 }}
                                                                className="mt-8 flex justify-center lg:justify-start"
                                                            >
                                                                <div className="grid grid-cols-1 gap-4 max-w-2xl w-full">
                                                                    {hasButton1 && (
                                                                        <MotionLink
                                                                            whileHover={{ scale: 1.02, y: -2 }}
                                                                            whileTap={{ scale: 0.98 }}
                                                                            className="bg-white rounded-xl p-5 shadow-lg border border-[#A8B095]/20 hover:shadow-xl transition-all cursor-pointer"
                                                                            href={cms["button-1"].href || ""}
                                                                        >
                                                                            <div className="flex justify-between items-center">
                                                                                <div className="flex-1 text-left">
                                                                                    <h4 className="font-bold text-gray-800 text-base mb-1">
                                                                                        {cms["button-1"].text || ""}
                                                                                    </h4>
                                                                                    <p className="text-gray-600 text-xs">
                                                                                        {cms["button-1"].subText || ""}
                                                                                    </p>
                                                                                </div>
                                                                                <div className="flex items-center space-x-2 ml-2">
                                                                                    <span className="text-xl">{cms["button-1"].icon || ""}</span>
                                                                                    <span className="text-[#8A9A7A] font-bold whitespace-nowrap text-sm">
                                                                                        Pilih →
                                                                                    </span>
                                                                                </div>
                                                                            </div>
                                                                        </MotionLink>
                                                                    )}

                                                                    {hasButton2 && (
                                                                        <MotionLink
                                                                            whileHover={{ scale: 1.02, y: -2 }}
                                                                            whileTap={{ scale: 0.98 }}
                                                                            className="bg-white rounded-xl p-5 shadow-lg border border-[#A8B095]/20 hover:shadow-xl transition-all cursor-pointer"
                                                                            href={cms["button-2"].href || ""}
                                                                        >
                                                                            <div className="flex justify-between items-center">
                                                                                <div className="flex-1 text-left">
                                                                                    <h4 className="font-bold text-gray-800 text-base mb-1">
                                                                                        {cms["button-2"].text || ""}
                                                                                    </h4>
                                                                                    <p className="text-gray-600 text-xs">
                                                                                        {cms["button-2"].subText || ""}
                                                                                    </p>
                                                                                </div>
                                                                                <div className="flex items-center space-x-2 ml-2">
                                                                                    <span className="text-xl">{cms["button-2"].icon || ""}</span>
                                                                                    <span className="text-[#8A9A7A] font-bold whitespace-nowrap text-sm">
                                                                                        Pilih →
                                                                                    </span>
                                                                                </div>
                                                                            </div>
                                                                        </MotionLink>
                                                                    )}
                                                                </div>
                                                            </motion.div>
                                                        )}
                                                    </motion.div>
                                                )
                                            })
                                    )
                                )}
                        </div>
                    </motion.div>

                    {(() => {
                        const psikologData = DataDashboard.filter(
                            item => item.cms.template === "psikolog" && item.cms.layout === "HomeDashboard"
                        );

                        if (psikologData.length === 0) {
                            return "";
                        }

                        return (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.7, delay: 0.2 }}
                                className="hidden lg:block lg:w-1/2 relative lg:ml-auto"
                            >
                                <div className="relative lg:-mr-8 xl:-mr-12">
                                    <Swiper
                                        modules={[Autoplay, Pagination, EffectFade]}
                                        effect="fade"
                                        fadeEffect={{
                                            crossFade: true
                                        }}
                                        spaceBetween={0}
                                        slidesPerView={1}
                                        autoplay={{
                                            delay: 5000,
                                            disableOnInteraction: false
                                        }}
                                        pagination={{
                                            clickable: true,
                                            el: '.hero-pagination'
                                        }}
                                        loop={true}
                                        speed={1000}
                                        className="hero-swiper rounded-2xl overflow-hidden"
                                    >
                                        {psikologData.map((item) => {
                                            const cms = item.cms as HomeDashboardPsikolog;
                                            return (
                                                <SwiperSlide key={item.id}>
                                                    <div className="relative">
                                                        <img
                                                            src={cms.image?.[0] || ""}
                                                            alt={cms.name || "Psikolog"}
                                                            className="w-full h-80 md:h-96 object-contain object-center"
                                                        />

                                                        <div className="absolute bottom-0 left-20 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-lg">
                                                            <p className="text-gray-800 font-semibold text-sm">
                                                                {cms.name || ""}
                                                            </p>
                                                            <p className="text-[#8A9A7A] text-xs">
                                                                {cms.title || ""}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </SwiperSlide>
                                            );
                                        })}
                                    </Swiper>

                                    <div className="hero-pagination mt-4 flex justify-center"></div>
                                </div>
                            </motion.div>
                        );
                    })()}
                </div>

            </section>

            <section className="py-16 px-6 bg-white">
                <div className="container mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7 }}
                        viewport={{ once: true }}
                        className="text-center mb-12"
                    >
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-800">Jenis <span className="text-[#A8B095]">Psikotes</span> Unggulan</h2>
                        <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
                            Temukan berbagai jenis psikotes yang dapat membantu Anda memahami potensi diri lebih baik
                        </p>
                    </motion.div>

                    <Swiper
                        modules={[Navigation, Pagination]}
                        spaceBetween={30}
                        slidesPerView={1}
                        pagination={{
                            clickable: true,
                            el: '.psikotes-pagination',
                        }}
                        navigation
                        breakpoints={{
                            640: {
                                slidesPerView: 1,
                            },
                            768: {
                                slidesPerView: 2,
                            },
                            1024: {
                                slidesPerView: 3,
                            },
                        }}
                        className="psikotes-swiper pb-12"
                    >
                        {Psikotest.map((test, index) => (
                            <SwiperSlide key={index}>
                                <motion.div
                                    whileHover={{ y: -5 }}
                                    className="h-full bg-linear-to-r from-[#A8B095] to-[#8A9A7A] rounded-xl p-6 shadow-md border border-orange-200 hover:shadow-lg transition-all"
                                >
                                    <img src={test.icon} className={`w-14 h-14 rounded-full p-1 bg-white flex items-center justify-center text-white text-2xl mb-4`} />
                                    <h3 className="text-xl font-bold text-gray-800 mb-2 uppercase">{test.title}</h3>
                                    <p className="text-gray-600 mb-4">{test.description}</p>
                                    <button
                                        onClick={() => handleTestClick(test.navigate, test.title)}
                                        className="text-white font-medium flex items-center hover:text-gray-900 transition-colors"
                                    >
                                        Mulai Tes
                                        <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </button>
                                </motion.div>
                            </SwiperSlide>
                        ))}
                    </Swiper>
                    <div className="psikotes-pagination mt-6 flex justify-center items-center gap-2"></div>
                </div>
            </section>




        </>
    );
}
