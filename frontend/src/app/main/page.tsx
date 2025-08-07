'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { TypeAnimation } from 'react-type-animation';

export default function Main() {
    const [isLoaded, setIsLoaded] = useState(false);
    const heroRef = useRef(null);
    const [isMounted, setIsMounted] = useState(false);
    const featuresSectionRef = useRef<HTMLElement | null>(null);

    // 페이지 로딩 효과
    useEffect(() => {
        const timer = setTimeout(() => setIsLoaded(true), 500);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // 스크롤 함수 추가
    const scrollToFeatures = () => {
        featuresSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    // 애니메이션 베리언트
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.3,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.5 },
        },
    };

    const textGradientVariants = {
        initial: { backgroundPosition: '0% 50%' },
        animate: {
            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
            transition: {
                duration: 15,
                repeat: Infinity,
                ease: 'linear',
            },
        },
    };

    // 사용자 후기
    const testimonials = [
        {
            id: 1,
            role: '대기업 마케팅 신입 합격자',
            content:
                '자소서 작성 방향을 잡는 것부터 어려웠는데, AI가 질문 의도를 딱 짚어주고 합격 자소서 스타일로 자연스럽게 바꿔줘서 너무 놀랐어요. 단기간에 완성도 높은 자소서를 만들 수 있었습니다!',
            name: '김*준님',
        },
        {
            id: 2,
            role: 'IT 기업 개발자 인턴 합격자',
            content:
                '제 경험이 각 문항에 어떻게 연결되는지 늘 헷갈렸는데, 활동 최적 매칭 기능 덕분에 효과적으로 어필할 수 있었습니다. 특히 AI가 제시하는 수정 표현들이 진짜 현직자 느낌이 나더라구요.',
            name: '이*연님',
        },
        {
            id: 3,
            role: '금융권 신입 합격자',
            content:
                'AI 피드백을 보면서 제가 어떤 부분을 놓치고 있었는지 명확히 알게 되었습니다. 자소서를 객관적으로 평가받고 개선할 수 있는 점이 가장 큰 장점이에요. 최종 합격에 큰 도움이 됐습니다!',
            name: '박*훈님',
        },
    ];

    return (
        <motion.div
            initial="hidden"
            animate={isLoaded ? 'visible' : 'hidden'}
            variants={containerVariants}
            className="w-full"
        >
            {/* 히어로 섹션 */}
            <motion.section
                ref={heroRef}
                className="w-full bg-gradient-to-br from-sky-100 via-indigo-50 to-violet-100 py-20 relative overflow-hidden"
            >
                {/* 배경 장식 요소들 */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.5 }}
                    transition={{ delay: 0.5, duration: 1 }}
                    className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-b from-blue-300/20 to-transparent rounded-full blur-3xl -mr-48 -mt-48"
                />

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.4 }}
                    transition={{ delay: 0.7, duration: 1 }}
                    className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-t from-indigo-300/20 to-transparent rounded-full blur-3xl -ml-48 -mb-48"
                />

                <AnimatePresence>
                    {isLoaded && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="absolute inset-0 pointer-events-none"
                        >
                            <div className="absolute top-20 left-[10%] w-8 h-8 bg-blue-500/30 rounded-full blur-sm animate-float" />
                            <div className="absolute top-40 right-[15%] w-6 h-6 bg-purple-500/20 rounded-full blur-sm animate-float-slower" />
                            <div className="absolute bottom-20 left-[20%] w-10 h-10 bg-indigo-500/20 rounded-full blur-sm animate-float-reverse" />
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="max-w-[1160px] mx-auto px-4 relative z-10">
                    <motion.div variants={itemVariants} className="flex flex-col items-center justify-center mb-16">
                        <motion.div
                            initial={{ y: -20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ duration: 0.5 }}
                            className="bg-white/90 backdrop-blur-sm rounded-[50px] shadow-[0px_5px_15px_0px_rgba(0,0,0,0.06)] px-6 py-3 mb-8"
                        >
                            <motion.span
                                initial={{ scale: 0.8 }}
                                animate={{ scale: [0.8, 1.2, 1] }}
                                transition={{ duration: 0.6, delay: 0.5 }}
                                className="text-red-500 font-bold mr-2"
                            >
                                NEW
                            </motion.span>
                            <span className="text-neutral-700 font-semibold">링커리어 AI 자소서 에디터</span>
                        </motion.div>

                        <motion.h1 className="text-center text-4xl md:text-5xl font-bold mb-8" variants={itemVariants}>
                            <motion.span className="text-neutral-700 block mb-2">
                                합격 자소서 데이터와 AI로,
                            </motion.span>
                            <motion.span
                                className="text-transparent bg-clip-text relative inline-block"
                                style={{
                                    backgroundImage: 'linear-gradient(90deg, #4F46E5, #2563EB, #8B5CF6, #4F46E5)',
                                    backgroundSize: '300% 100%',
                                }}
                                variants={textGradientVariants}
                                initial="initial"
                                animate="animate"
                            >
                                당신의 자소서를 가장 빛나게
                                <motion.div
                                    className="absolute -bottom-2 left-0 w-full h-2"
                                    style={{
                                        backgroundImage:
                                            'linear-gradient(90deg, rgba(79, 70, 229, 0.4), rgba(37, 99, 235, 0.4), rgba(139, 92, 246, 0.4), rgba(79, 70, 229, 0.4))',
                                        backgroundSize: '300% 100%',
                                    }}
                                    variants={textGradientVariants}
                                    initial="initial"
                                    animate="animate"
                                ></motion.div>
                            </motion.span>
                        </motion.h1>

                        <motion.p className="text-center text-gray-500 text-lg max-w-2xl mb-12" variants={itemVariants}>
                            <span>스펙업 X 링커리어가 검증한 </span>
                            <motion.strong whileHover={{ color: '#4338CA' }} transition={{ duration: 0.2 }}>
                                {isMounted && (
                                    <TypeAnimation
                                        sequence={['20,153개', 1000, '20,153개 2025 최신 합격자소서']}
                                        wrapper="span"
                                        speed={50}
                                        repeat={0}
                                    />
                                )}
                                {!isMounted && '20,153개 2025 최신 합격자소서'}
                            </motion.strong>
                            <span> 대방출</span>
                            <br />
                            <motion.strong whileHover={{ color: '#4338CA' }} transition={{ duration: 0.2 }}>
                                링커리어 AI 에디터
                            </motion.strong>
                            <span>가 가장 효과적인 구조와 표현으로 매력적인 자기소개서를 만들어 드립니다.</span>
                        </motion.p>

                        <div className="flex flex-col sm:flex-row gap-4 mb-12">
                            <Link href="/upload">
                                <motion.button
                                    whileHover={{
                                        scale: 1.05,
                                        boxShadow: '0px 10px 25px rgba(41, 128, 255, 0.3)',
                                    }}
                                    whileTap={{ scale: 0.95 }}
                                    className="bg-blue-500 text-white font-semibold py-4 px-8 rounded-xl shadow-[0px_8px_20px_0px_rgba(41,128,255,0.20)] overflow-hidden relative"
                                >
                                    <motion.div
                                        className="absolute -left-[216px] top-0 w-[224px] h-full bg-gradient-to-r from-transparent via-white/30 to-transparent"
                                        initial={{ left: '-216px' }}
                                        animate={{ left: '100%' }}
                                        transition={{
                                            duration: 1.5,
                                            repeat: Infinity,
                                            repeatDelay: 3,
                                            ease: 'easeInOut',
                                        }}
                                    />
                                    AI 자소서 지금 시작하기 ✨
                                </motion.button>
                            </Link>

                            <motion.button
                                onClick={scrollToFeatures}
                                whileHover={{
                                    scale: 1.05,
                                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                    borderColor: '#3B82F6',
                                }}
                                whileTap={{ scale: 0.95 }}
                                className="bg-white/80 text-blue-500 font-semibold py-4 px-8 rounded-xl shadow-[0px_4px_10px_0px_rgba(0,0,0,0.08)] border border-blue-500"
                            >
                                어떻게 작동하나요?
                            </motion.button>
                        </div>

                        <motion.div className="flex items-center" variants={itemVariants}>
                            <div className="flex -space-x-3">
                                {['neutral-200', 'pink-200', 'green-100', 'blue-200', 'amber-100'].map((color, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ x: -20, opacity: 0 }}
                                        animate={{ x: 0, opacity: 1 }}
                                        transition={{ duration: 0.3, delay: 0.8 + i * 0.1 }}
                                        className={`w-8 h-8 bg-${color} rounded-2xl shadow-[0px_2px_8px_0px_rgba(0,0,0,0.10)] border-2 border-white`}
                                    />
                                ))}
                            </div>
                            <motion.span
                                initial={{ x: 20, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ duration: 0.5, delay: 1.3 }}
                                className="ml-4 text-sm"
                            >
                                <motion.strong
                                    className="text-blue-500"
                                    whileHover={{ scale: 1.1 }}
                                    transition={{ type: 'spring', stiffness: 300 }}
                                >
                                    1,500+
                                </motion.strong>
                                <span className="text-gray-500"> 취준생이 경험 중!</span>
                            </motion.span>
                        </motion.div>
                    </motion.div>

                    {/* 미리보기 - 스크롤 효과 적용 */}
                    <motion.div
                        variants={itemVariants}
                        initial={{ y: 60, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        whileHover={{
                            y: -5,
                            transition: { duration: 0.2 },
                        }}
                        className="w-full max-w-[800px] mx-auto bg-white rounded-2xl shadow-[0px_15px_40px_0px_rgba(0,0,0,0.12)] border border-indigo-50 overflow-hidden"
                    >
                        {/* 브라우저 상단바 */}
                        <div className="w-full h-11 bg-gray-50 border-b border-gray-200 flex items-center px-4">
                            <motion.div
                                whileHover={{ scale: 1.2 }}
                                className="w-2.5 h-2.5 bg-red-400 rounded-[5px] mr-2"
                            />
                            <motion.div
                                whileHover={{ scale: 1.2 }}
                                className="w-2.5 h-2.5 bg-yellow-400 rounded-[5px] mr-2"
                            />
                            <motion.div
                                whileHover={{ scale: 1.2 }}
                                className="w-2.5 h-2.5 bg-green-400 rounded-[5px] mr-4"
                            />
                            <span className="text-xs text-neutral-600 font-medium">AI 자기소개서 편집기 미리보기</span>
                        </div>

                        {/* 미리보기 내용 */}
                        <div className="p-6">
                            <motion.h3
                                initial={{ x: -20, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ duration: 0.4, delay: 1 }}
                                className="text-neutral-700 text-base font-bold mb-4"
                            >
                                질문: BGF리테일에 지원하게 된 동기에 대해 기술해주세요.
                            </motion.h3>

                            <motion.div
                                initial={{ x: -20, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ duration: 0.4, delay: 1.2 }}
                                className="bg-zinc-100 rounded-lg p-4 mb-6"
                            >
                                <p className="text-neutral-600 text-sm">
                                    <strong>[내 자기소개서]</strong> 저는 2년 동안 CU편의점 아르바이트를 하면서 BGF가
                                    소비자 관여도를 높이는 기업이라고 생각했습니다. 포켓CU와 키핑시스템으로 편의성을
                                    높이고 다양한 협업상품 출시가 인상적이었습니다. 물류 시스템의 효율성을 체감하며
                                    회사의 성장 가능성을 보았습니다.
                                </p>
                            </motion.div>

                            <motion.div
                                initial={{ x: -20, opacity: 0, height: 0 }}
                                animate={{ x: 0, opacity: 1, height: 'auto' }}
                                transition={{ duration: 0.5, delay: 1.4 }}
                                className="bg-sky-100 rounded-lg p-4 border-l-[3px] border border-blue-500 mb-6"
                            >
                                <div className="flex flex-wrap">
                                    <strong className="text-neutral-700 text-sm mr-1">[AI 추천]</strong>
                                    <span className="text-neutral-700 text-sm">
                                        BGF리테일의 핵심 가치인 '고객 중심'과 '물류 혁신'에 깊이 공감하여 지원하게
                                        되었습니다. 2년간의 CU 편의점 아르바이트 경험은 단순한 서비스 제공을 넘어,
                                        체계적인 물류 시스템과 데이터 기반의 고객 만족이 어떻게 현장에서 구현되는지 직접
                                        목격하는 귀중한 기회였습니다. 특히 포켓CU 앱을 통한 재고 관리 및 발주 시스템의
                                        효율성은... (후략)
                                    </span>
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 0.3, delay: 2 }}
                                className="bg-emerald-100 text-green-900 text-xs font-bold px-4 py-2 rounded-[50px] inline-flex items-center"
                            >
                                <motion.span
                                    initial={{ rotate: -90 }}
                                    animate={{ rotate: 0 }}
                                    transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 2.1 }}
                                    className="mr-1"
                                >
                                    ✓
                                </motion.span>
                                AI 추천 표현 적용됨
                            </motion.div>
                        </div>
                    </motion.div>
                </div>
            </motion.section>

            {/* 핵심 기능 섹션 */}
            <motion.section
                ref={featuresSectionRef}
                className="py-24 bg-white relative"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true, margin: '-100px' }}
            >
                {/* 배경 장식 */}
                <div className="absolute right-0 top-40 w-72 h-72 bg-gradient-to-bl from-indigo-100 to-transparent rounded-full blur-3xl opacity-50" />
                <div className="absolute left-0 bottom-40 w-72 h-72 bg-gradient-to-tr from-sky-100 to-transparent rounded-full blur-3xl opacity-40" />

                <div className="max-w-[1160px] mx-auto px-4 relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true, margin: '-100px' }}
                        className="flex flex-col items-center mb-12"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            whileInView={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            viewport={{ once: true }}
                            className="bg-sky-100 text-blue-500 font-bold px-4 py-2 rounded-[50px] mb-6"
                        >
                            AI 에디터 핵심 기능
                        </motion.div>

                        <motion.h2
                            className="text-4xl font-bold text-center mb-6"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            viewport={{ once: true }}
                        >
                            <span className="text-neutral-700">합격 자소서의 </span>
                            <motion.span
                                className="text-blue-500 relative inline-block"
                                whileHover={{
                                    scale: 1.05,
                                    transition: { duration: 0.2 },
                                }}
                            >
                                장점
                                <motion.div
                                    className="absolute -bottom-2 left-0 w-full h-2 bg-gradient-to-r from-blue-500/40 to-fuchsia-700/40"
                                    initial={{ width: 0 }}
                                    whileInView={{ width: '100%' }}
                                    transition={{ duration: 0.8, delay: 0.4 }}
                                    viewport={{ once: true }}
                                />
                            </motion.span>
                            <span className="text-neutral-700">을 내 것으로</span>
                        </motion.h2>

                        <motion.p
                            className="text-center text-zinc-800 max-w-2xl mb-8"
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                            viewport={{ once: true }}
                        >
                            링커리어의 AI 자기소개서 에디터는 실제 합격한 자소서의 <strong>설득력 있는 구조</strong>와
                            <br />
                            <strong>표현방식</strong>을 분석하여 <strong>내 경험과 자연스럽게 결합</strong>합니다.
                        </motion.p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-9">
                        {/* 기능 카드 1 */}
                        <motion.div className="bg-white rounded-lg shadow-[0px_4px_8px_0px_rgba(0,0,0,0.05)] border-t-4 border-blue-600 p-5 pt-8 transition-all duration-300">
                            <div className="flex items-center gap-5 mb-6">
                                <motion.div
                                    whileHover={{ scale: 1.1, rotate: 5 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 10 }}
                                    className="w-12 h-12 bg-indigo-50 rounded-[10px] flex items-center justify-center"
                                >
                                    <span className="text-sky-500 text-xl">🧠</span>
                                </motion.div>
                                <h3 className="text-xl font-bold text-neutral-800">질문 의도 완벽 분석</h3>
                            </div>

                            <p className="text-neutral-600 mb-6">
                                AI가 질문의 숨겨진 의도와 평가 기준을 분석하여, 면접관이 원하는 방향으로 답변을
                                구성하도록 돕습니다. 기업이 원하는 핵심 요소를 정확히 짚어내어 평가자의 마음을
                                사로잡습니다.
                            </p>

                            <div className="space-y-2">
                                <motion.div className="pl-5 relative">
                                    <motion.span
                                        initial={{ scale: 0 }}
                                        whileInView={{ scale: 1 }}
                                        transition={{ type: 'spring', stiffness: 300, damping: 10, delay: 0.5 }}
                                        viewport={{ once: true }}
                                        className="absolute left-0 text-green-600 font-bold"
                                    >
                                        ✓
                                    </motion.span>
                                    <p className="text-neutral-600 font-semibold">기업의 핵심가치 연결</p>
                                </motion.div>
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.3, delay: 0.5 }}
                                    viewport={{ once: true }}
                                    className="pl-5 relative"
                                >
                                    <motion.span
                                        initial={{ scale: 0 }}
                                        whileInView={{ scale: 1 }}
                                        transition={{ type: 'spring', stiffness: 300, damping: 10, delay: 0.6 }}
                                        viewport={{ once: true }}
                                        className="absolute left-0 text-green-600 font-bold"
                                    >
                                        ✓
                                    </motion.span>
                                    <p className="text-neutral-600 font-semibold">직무 적합성 강조</p>
                                </motion.div>
                            </div>
                        </motion.div>

                        {/* 기능 카드 2 - 새로운 스타일과 애니메이션 적용 */}
                        <motion.div className="bg-white rounded-lg shadow-[0px_4px_8px_0px_rgba(0,0,0,0.05)] border-t-4 border-indigo-600 p-5 pt-8 transition-all duration-300">
                            <div className="flex items-center gap-5 mb-6">
                                <motion.div
                                    whileHover={{ scale: 1.1, rotate: -5 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 10 }}
                                    className="w-12 h-12 bg-indigo-50 rounded-[10px] flex items-center justify-center"
                                >
                                    <span className="text-indigo-500 text-xl">🔍</span>
                                </motion.div>
                                <h3 className="text-xl font-bold text-neutral-800">활동 최적 매칭</h3>
                            </div>

                            <p className="text-neutral-600 mb-6">
                                여러분의 다양한 경험과 활동을 각 자소서 문항에 가장 효과적으로 배치하여 자기소개서의
                                전달력을 극대화합니다. 각 질문별로 가장 어필하기 좋은 경험을 매칭해 드립니다.
                            </p>

                            <div className="space-y-2">
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.3, delay: 0.4 }}
                                    viewport={{ once: true }}
                                    className="pl-5 relative"
                                >
                                    <motion.span
                                        initial={{ scale: 0 }}
                                        whileInView={{ scale: 1 }}
                                        transition={{ type: 'spring', stiffness: 300, damping: 10, delay: 0.5 }}
                                        viewport={{ once: true }}
                                        className="absolute left-0 text-green-600 font-bold"
                                    >
                                        ✓
                                    </motion.span>
                                    <p className="text-neutral-600 font-semibold">경험 적합성 분석</p>
                                </motion.div>
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.3, delay: 0.5 }}
                                    viewport={{ once: true }}
                                    className="pl-5 relative"
                                >
                                    <motion.span
                                        initial={{ scale: 0 }}
                                        whileInView={{ scale: 1 }}
                                        transition={{ type: 'spring', stiffness: 300, damping: 10, delay: 0.6 }}
                                        viewport={{ once: true }}
                                        className="absolute left-0 text-green-600 font-bold"
                                    >
                                        ✓
                                    </motion.span>
                                    <p className="text-neutral-600 font-semibold">핵심 역량 강조</p>
                                </motion.div>
                            </div>
                        </motion.div>

                        {/* 기능 카드 3 - 새로운 스타일과 애니메이션 적용 */}
                        <motion.div className="bg-white rounded-lg shadow-[0px_4px_8px_0px_rgba(0,0,0,0.05)] border-t-4 border-purple-600 p-5 pt-8 transition-all duration-300">
                            <div className="flex items-center gap-5 mb-6">
                                <motion.div
                                    whileHover={{ scale: 1.1, rotate: 5 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 10 }}
                                    className="w-12 h-12 bg-indigo-50 rounded-[10px] flex items-center justify-center"
                                >
                                    <span className="text-purple-500 text-xl">✨</span>
                                </motion.div>
                                <h3 className="text-xl font-bold text-neutral-800">합격 스타일 적용</h3>
                            </div>

                            <p className="text-neutral-600 mb-6">
                                실제 합격한 자기소개서의 구조적 특징과 표현 방식을 분석하여 여러분의 자기소개서에
                                적용합니다. 합격자들이 사용한 설득력 있는 어휘와 문장 구조를 학습합니다.
                            </p>

                            <div className="space-y-2">
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.3, delay: 0.4 }}
                                    viewport={{ once: true }}
                                    className="pl-5 relative"
                                >
                                    <motion.span
                                        initial={{ scale: 0 }}
                                        whileInView={{ scale: 1 }}
                                        transition={{ type: 'spring', stiffness: 300, damping: 10, delay: 0.5 }}
                                        viewport={{ once: true }}
                                        className="absolute left-0 text-green-600 font-bold"
                                    >
                                        ✓
                                    </motion.span>
                                    <p className="text-neutral-600 font-semibold">전문적인 어휘 적용</p>
                                </motion.div>
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.3, delay: 0.5 }}
                                    viewport={{ once: true }}
                                    className="pl-5 relative"
                                >
                                    <motion.span
                                        initial={{ scale: 0 }}
                                        whileInView={{ scale: 1 }}
                                        transition={{ type: 'spring', stiffness: 300, damping: 10, delay: 0.6 }}
                                        viewport={{ once: true }}
                                        className="absolute left-0 text-green-600 font-bold"
                                    >
                                        ✓
                                    </motion.span>
                                    <p className="text-neutral-600 font-semibold">논리적 구조화</p>
                                </motion.div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </motion.section>

            {/* 작동 방식 섹션 */}
            <motion.section
                className="py-24 bg-white relative"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true, margin: '-100px' }}
            >
                {/* 배경 장식 */}
                <div className="absolute top-0 w-full h-40 bg-gradient-to-b from-gray-50 to-transparent opacity-70" />

                <div className="max-w-[1160px] mx-auto px-4">
                    <motion.div
                        className="text-center mb-16"
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            whileInView={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.5 }}
                            viewport={{ once: true }}
                            className="bg-purple-100 text-purple-600 font-bold px-4 py-2 rounded-[50px] inline-block mb-6"
                        >
                            이렇게 작동합니다
                        </motion.div>

                        <motion.h2
                            className="text-4xl font-bold mb-6"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            viewport={{ once: true }}
                        >
                            <span className="text-neutral-700">간단한 </span>
                            <motion.span
                                className="text-purple-600 relative inline-block"
                                whileHover={{
                                    scale: 1.05,
                                    transition: { duration: 0.2 },
                                }}
                            >
                                3단계
                                <motion.div
                                    className="absolute -bottom-2 left-0 w-full h-2 bg-gradient-to-r from-purple-500/40 to-indigo-700/40"
                                    initial={{ width: 0 }}
                                    whileInView={{ width: '100%' }}
                                    transition={{ duration: 0.8, delay: 0.4 }}
                                    viewport={{ once: true }}
                                />
                            </motion.span>
                            <span className="text-neutral-700">로 완성하는 자기소개서</span>
                        </motion.h2>

                        <motion.p
                            className="text-gray-600 max-w-2xl mx-auto"
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            viewport={{ once: true }}
                        >
                            링커리어의 AI 자기소개서 에디터는 몇 분 만에 합격 품질의 자기소개서를 완성할 수 있습니다.
                            <p>복잡한 과정 없이 간단한 단계로 누구나 쉽게 사용할 수 있습니다.</p>
                        </motion.p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 my-12">
                        {/* 단계 1 */}
                        <motion.div
                            initial={{ opacity: 0, y: 50, x: -20 }}
                            whileInView={{ opacity: 1, y: 0, x: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            viewport={{ once: true, margin: '-50px' }}
                            className="bg-white rounded-2xl shadow-[0px_10px_30px_rgba(0,0,0,0.06)] overflow-hidden relativemt-8 md:mt-8"
                        >
                            <div className="h-1.5 w-full bg-gradient-to-r from-blue-400 to-blue-600"></div>
                            <div className="p-6">
                                <motion.div
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    whileInView={{ scale: 1, opacity: 1 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 10, delay: 0.2 }}
                                    viewport={{ once: true }}
                                    className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center mb-4 text-xl font-bold text-blue-600"
                                >
                                    1
                                </motion.div>

                                <h3 className="text-xl font-bold text-gray-800 mb-3">참고할 자소서 업로드</h3>
                                <p className="text-gray-600 mb-4">
                                    참고하고 싶은 합격 자소서의 URL을 입력하세요. 링커리어가 수집한 합격 자소서 데이터도
                                    활용할 수 있습니다.
                                </p>

                                <div>
                                    <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
                                        <svg
                                            width="16"
                                            height="16"
                                            viewBox="0 0 16 16"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                        >
                                            <path
                                                d="M7.33333 11.3333H8.66667V7.33333H7.33333V11.3333ZM8 5.99999C8.18334 5.99999 8.33611 5.93888 8.45833 5.81666C8.58056 5.69443 8.64167 5.54166 8.64167 5.35833C8.64167 5.17499 8.58056 5.02221 8.45833 4.89999C8.33611 4.77777 8.18334 4.71666 8 4.71666C7.81667 4.71666 7.66389 4.77777 7.54167 4.89999C7.41944 5.02221 7.35833 5.17499 7.35833 5.35833C7.35833 5.54166 7.41944 5.69443 7.54167 5.81666C7.66389 5.93888 7.81667 5.99999 8 5.99999ZM8 14.6667C7.07778 14.6667 6.21111 14.4917 5.4 14.1417C4.58889 13.7917 3.88333 13.3167 3.28333 12.7167C2.68333 12.1167 2.20833 11.4111 1.85833 10.6C1.50833 9.78888 1.33333 8.92221 1.33333 7.99999C1.33333 7.07777 1.50833 6.21111 1.85833 5.39999C2.20833 4.58888 2.68333 3.88333 3.28333 3.28333C3.88333 2.68333 4.58889 2.20833 5.4 1.85833C6.21111 1.50833 7.07778 1.33333 8 1.33333C8.92222 1.33333 9.78889 1.50833 10.6 1.85833C11.4111 2.20833 12.1167 2.68333 12.7167 3.28333C13.3167 3.88333 13.7917 4.58888 14.1417 5.39999C14.4917 6.21111 14.6667 7.07777 14.6667 7.99999C14.6667 8.92221 14.4917 9.78888 14.1417 10.6C13.7917 11.4111 13.3167 12.1167 12.7167 12.7167C12.1167 13.3167 11.4111 13.7917 10.6 14.1417C9.78889 14.4917 8.92222 14.6667 8 14.6667ZM8 13.3333C9.48889 13.3333 10.75 12.8167 11.7833 11.7833C12.8167 10.75 13.3333 9.48888 13.3333 7.99999C13.3333 6.5111 12.8167 5.24999 11.7833 4.21666C10.75 3.18333 9.48889 2.66666 8 2.66666C6.51111 2.66666 5.25 3.18333 4.21667 4.21666C3.18333 5.24999 2.66667 6.5111 2.66667 7.99999C2.66667 9.48888 3.18333 10.75 4.21667 11.7833C5.25 12.8167 6.51111 13.3333 8 13.3333Z"
                                                fill="currentColor"
                                            />
                                        </svg>
                                        <span>링커리어 만능자소서 검색기에서 링크 복사</span>
                                    </div>
                                    <p className="text-gray-700 text-sm">https://linkareer.com/cover-letter/123456</p>
                                </div>
                            </div>

                            <motion.div
                                initial={{ opacity: 0 }}
                                whileInView={{ opacity: 0.7 }}
                                transition={{ duration: 0.5, delay: 0.3 }}
                                viewport={{ once: true }}
                                className="absolute -bottom-10 -right-10 w-32 h-32 bg-blue-100 rounded-full blur-2xl opacity-70"
                            />
                        </motion.div>

                        {/* 단계 2 */}
                        <motion.div
                            initial={{ opacity: 0, y: 50 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            viewport={{ once: true, margin: '-50px' }}
                            className="bg-white rounded-2xl shadow-[0px_10px_30px_rgba(0,0,0,0.06)] overflow-hidden relative mt-8 md:mt-8"
                        >
                            <div className="h-1.5 w-full bg-gradient-to-r from-purple-400 to-purple-600"></div>
                            <div className="p-6">
                                <motion.div
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    whileInView={{ scale: 1, opacity: 1 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 10, delay: 0.3 }}
                                    viewport={{ once: true }}
                                    className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center mb-4 text-xl font-bold text-purple-600"
                                >
                                    2
                                </motion.div>

                                <h3 className="text-xl font-bold text-gray-800 mb-3">내 자소서 입력</h3>
                                <p className="text-gray-600 mb-4">
                                    개선하고 싶은 자기소개서를 입력하세요. 텍스트를 직접 입력하거나 파일을 업로드할 수
                                    있습니다.
                                </p>

                                <div>
                                    <div className="relative z-10">
                                        <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 16 16"
                                                fill="none"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <path
                                                    d="M2.66667 13.3333C2.3 13.3333 1.97778 13.2 1.7 12.9333C1.42222 12.6667 1.28889 12.3444 1.28889 11.9667V4.03333C1.28889 3.66667 1.42222 3.34444 1.7 3.06667C1.97778 2.78889 2.3 2.65 2.66667 2.65H6.38889L8 4.26667H13.3333C13.7 4.26667 14.0167 4.4 14.3 4.66667C14.5833 4.93333 14.7222 5.26111 14.7222 5.65V11.9667C14.7222 12.3444 14.5833 12.6667 14.3 12.9333C14.0167 13.2 13.7 13.3333 13.3333 13.3333H2.66667Z"
                                                    fill="currentColor"
                                                />
                                            </svg>
                                            <span>파일 형식</span>
                                        </div>
                                        <p className="text-gray-700 text-sm">
                                            텍스트(.txt) 파일을 업로드할 수 있습니다.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <motion.div
                                initial={{ opacity: 0 }}
                                whileInView={{ opacity: 0.7 }}
                                transition={{ duration: 0.5, delay: 0.3 }}
                                viewport={{ once: true }}
                                className="absolute -bottom-10 -right-10 w-32 h-32 bg-purple-100 rounded-full blur-2xl opacity-70"
                            />
                        </motion.div>

                        {/* 단계 3 */}
                        <motion.div
                            initial={{ opacity: 0, y: 50, x: 20 }}
                            whileInView={{ opacity: 1, y: 0, x: 0 }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                            viewport={{ once: true, margin: '-50px' }}
                            className="bg-white rounded-2xl shadow-[0px_10px_30px_rgba(0,0,0,0.06)] overflow-hidden relative mt-8 md:mt-8"
                        >
                            <div className="h-1.5 w-full bg-gradient-to-r from-indigo-400 to-indigo-600"></div>
                            <div className="p-6">
                                <motion.div
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    whileInView={{ scale: 1, opacity: 1 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 10, delay: 0.4 }}
                                    viewport={{ once: true }}
                                    className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center mb-4 text-xl font-bold text-indigo-600"
                                >
                                    3
                                </motion.div>

                                <h3 className="text-xl font-bold text-gray-800 mb-3">AI 에디터로 완성</h3>
                                <p className="text-gray-600 mb-4">
                                    AI가 두 자소서를 분석하여 합격 자소서의 구조와 표현을 내 자소서에 적용합니다.
                                    문항별로 편집하고 다운로드하여 즉시 활용할 수 있습니다.
                                </p>

                                <motion.div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-lg p-4 border border-indigo-100">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-indigo-500 font-semibold">
                                            <motion.svg
                                                initial={{ rotate: -90, opacity: 0 }}
                                                whileInView={{ rotate: 0, opacity: 1 }}
                                                transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.7 }}
                                                viewport={{ once: true }}
                                                width="18"
                                                height="18"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <path
                                                    d="M9 16.17L4.83 12L3.41 13.41L9 19L21 7L19.59 5.59L9 16.17Z"
                                                    fill="currentColor"
                                                />
                                            </motion.svg>
                                            <span>AI 추천 완료!</span>
                                        </div>
                                    </div>
                                </motion.div>
                            </div>

                            <motion.div
                                initial={{ opacity: 0 }}
                                whileInView={{ opacity: 0.7 }}
                                transition={{ duration: 0.5, delay: 0.3 }}
                                viewport={{ once: true }}
                                className="absolute -bottom-10 -right-10 w-32 h-32 bg-indigo-100 rounded-full blur-2xl opacity-70"
                            />
                        </motion.div>
                    </div>

                    <motion.div
                        className="text-center mt-16"
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                        viewport={{ once: true }}
                    >
                        <Link href="/upload">
                            <motion.button
                                whileHover={{
                                    scale: 1.05,
                                    boxShadow: '0px 10px 25px rgba(79, 70, 229, 0.3)',
                                }}
                                whileTap={{ scale: 0.95 }}
                                className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-4 px-8 rounded-xl shadow-[0px_8px_20px_0px_rgba(79,70,229,0.20)] overflow-hidden relative"
                            >
                                <motion.div
                                    className="absolute -left-[216px] top-0 w-[224px] h-full bg-gradient-to-r from-transparent via-white/30 to-transparent"
                                    initial={{ left: '-216px' }}
                                    animate={{ left: '100%' }}
                                    transition={{
                                        duration: 1.5,
                                        repeat: Infinity,
                                        repeatDelay: 3,
                                        ease: 'easeInOut',
                                    }}
                                />
                                지금 시작하기 ✨
                            </motion.button>
                        </Link>
                    </motion.div>
                </div>
            </motion.section>

            {/* 후기 섹션 */}
            <motion.section
                className="py-24 bg-gradient-to-br from-gray-50 to-white relative overflow-hidden"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true, margin: '-100px' }}
            >
                {/* 배경 장식 */}
                <div className="absolute left-0 top-0 w-full h-40 bg-gradient-to-b from-white to-transparent" />
                <div className="absolute left-0 bottom-0 w-full h-40 bg-gradient-to-t from-white to-transparent" />

                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 0.15, scale: 1 }}
                    transition={{ duration: 1 }}
                    viewport={{ once: true }}
                    className="absolute -right-40 -top-40 w-96 h-96 rounded-full bg-gradient-to-br from-blue-300 to-indigo-300 blur-3xl"
                />

                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 0.1, scale: 1 }}
                    transition={{ duration: 1, delay: 0.2 }}
                    viewport={{ once: true }}
                    className="absolute -left-40 -bottom-40 w-96 h-96 rounded-full bg-gradient-to-tr from-purple-300 to-pink-300 blur-3xl"
                />

                <div className="max-w-[1160px] mx-auto px-4 relative z-10">
                    <motion.div
                        className="text-center mb-16"
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            whileInView={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.5 }}
                            viewport={{ once: true }}
                            className="bg-blue-100 text-blue-600 font-bold px-4 py-2 rounded-[50px] inline-block mb-6"
                        >
                            실제 합격 취준생 후기
                        </motion.div>

                        <motion.h2
                            className="text-4xl font-bold mb-6"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            viewport={{ once: true }}
                        >
                            취업에 성공한 분들의 생생한 후기
                        </motion.h2>

                        <motion.p
                            className="text-gray-600 max-w-2xl mx-auto"
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            viewport={{ once: true }}
                        >
                            링커리어 AI 자기소개서 에디터를 통해 취업에 성공한 분들의 실제 후기입니다.
                        </motion.p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {testimonials.map((testimonial, index) => (
                            <motion.div
                                key={testimonial.id}
                                initial={{ opacity: 0, y: 50 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.1 * index }}
                                viewport={{ once: true, margin: '-50px' }}
                                className="bg-white p-6 rounded-2xl shadow-[0px_5px_15px_rgba(0,0,0,0.05)] border border-gray-100"
                            >
                                <div className="flex items-center gap-4 mb-4">
                                    <motion.div
                                        whileHover={{ scale: 1.1, rotate: 5 }}
                                        transition={{ type: 'spring', stiffness: 300, damping: 10 }}
                                        className="w-12 h-12 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-full flex items-center justify-center"
                                    >
                                        <span className="text-lg">👤</span>
                                    </motion.div>
                                    <div>
                                        <p className="font-semibold text-gray-800">{testimonial.name}</p>
                                        <p className="text-sm text-indigo-600">{testimonial.role}</p>
                                    </div>
                                </div>

                                <div className="mb-4 pl-2 border-l-4 border-indigo-100">
                                    <motion.p
                                        initial={{ opacity: 0.5 }}
                                        whileInView={{ opacity: 1 }}
                                        transition={{ duration: 1 }}
                                        viewport={{ once: true }}
                                        className="text-gray-600 italic"
                                    >
                                        "{testimonial.content}"
                                    </motion.p>
                                </div>

                                <div className="flex items-center">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <motion.svg
                                            key={star}
                                            initial={{ opacity: 0, scale: 0 }}
                                            whileInView={{ opacity: 1, scale: 1 }}
                                            transition={{
                                                type: 'spring',
                                                stiffness: 300,
                                                damping: 10,
                                                delay: 0.3 + star * 0.1,
                                            }}
                                            viewport={{ once: true }}
                                            width="20"
                                            height="20"
                                            viewBox="0 0 20 20"
                                            className="text-yellow-400 fill-current"
                                        >
                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                        </motion.svg>
                                    ))}
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    <motion.div
                        className="text-center mt-16"
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.3 }}
                        viewport={{ once: true }}
                    >
                        <Link href="/upload">
                            <motion.button
                                whileHover={{
                                    scale: 1.05,
                                    boxShadow: '0px 10px 25px rgba(79, 70, 229, 0.3)',
                                }}
                                whileTap={{ scale: 0.95 }}
                                className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-4 px-8 rounded-xl shadow-[0px_8px_20px_0px_rgba(79,70,229,0.20)] overflow-hidden relative"
                            >
                                <motion.div
                                    className="absolute -left-[216px] top-0 w-[224px] h-full bg-gradient-to-r from-transparent via-white/30 to-transparent"
                                    initial={{ left: '-216px' }}
                                    animate={{ left: '100%' }}
                                    transition={{
                                        duration: 1.5,
                                        repeat: Infinity,
                                        repeatDelay: 3,
                                        ease: 'easeInOut',
                                    }}
                                />
                                지금 시작하기 ✨
                            </motion.button>
                        </Link>
                    </motion.div>
                </div>
            </motion.section>

            {/* CTA 섹션 */}
            <section className="bg-gradient-to-b from-blue-800 to-blue-500 py-24 text-white relative">
                <div className="absolute -top-[150px] -left-[150px] w-96 h-96 bg-white/10 rounded-[225px] blur-[30px]"></div>
                <div className="absolute top-[250px] right-[150px] w-80 h-80 bg-white/10 rounded-full blur-[30px]"></div>

                <div className="max-w-[1160px] mx-auto px-5 relative z-10">
                    <motion.div variants={itemVariants} className="flex flex-col items-center">
                        <h2 className="text-4xl font-extrabold text-center mb-6">
                            이제, 링커리어 AI 에디터와 함께
                            <br />
                            합격 자소서를 완성하세요
                        </h2>

                        <p className="text-white/90 text-lg text-center max-w-[650px] mb-10">
                            수많은 합격 데이터 기반의 AI 분석으로 당신의 가능성을 극대화할 시간입니다.
                            <br />
                            링커리어 AI 자기소개서 에디터를 지금 바로 무료로 경험해보세요!
                        </p>

                        <Link href="/upload">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="bg-white text-blue-500 font-semibold py-3.5 px-7 rounded-xl shadow-[0px_8px_20px_0px_rgba(255,255,255,0.20)] flex items-center"
                            >
                                무료로 시작하기
                                <span className="ml-2">→</span>
                            </motion.button>
                        </Link>
                    </motion.div>
                </div>
            </section>
        </motion.div>
    );
}
