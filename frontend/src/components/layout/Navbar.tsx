'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';

export default function Navbar() {
    const pathname = usePathname();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <div className="w-full sticky top-0 z-50">
            {/* 상단 네비게이션 바 */}
            <div className="w-full h-20 bg-white flex justify-center items-center shadow-sm">
                <div className="w-full max-w-[1148px] px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                        <Link href="/main" className="flex items-center pr-10 pb-1">
                            <div className="w-36 h-8 relative">
                                <span className="text-xl font-bold text-blue-600">링커리어</span>
                            </div>
                        </Link>

                        {/* 데스크탑 네비게이션 */}
                        <div className="hidden md:flex space-x-8">
                            <Link
                                href="/main"
                                className={`text-base font-medium border-b-2 pb-1 ${
                                    pathname === '/main'
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                홈
                            </Link>
                            <Link
                                href="/upload"
                                className={`text-base font-medium border-b-2 pb-1 ${
                                    pathname === '/upload'
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                자소서 분석
                            </Link>
                        </div>
                    </div>

                    {/* 모바일 메뉴 버튼 */}
                    <div className="md:hidden flex items-center">
                        <button
                            className="flex items-center justify-center w-10 h-10 rounded-md"
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                className="w-6 h-6 text-gray-700"
                            >
                                {isMenuOpen ? (
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                ) : (
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M4 6h16M4 12h16m-7 6h7"
                                    />
                                )}
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            {/* 모바일 메뉴 */}
            <AnimatePresence>
                {isMenuOpen && (
                    <motion.div
                        className="md:hidden w-full bg-white shadow-lg overflow-hidden"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        <div className="flex flex-col py-2">
                            <Link
                                href="/main"
                                className={`px-4 py-3 text-base font-medium ${
                                    pathname === '/main' ? 'text-blue-500' : 'text-gray-800'
                                }`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                홈
                            </Link>
                            <Link
                                href="/upload"
                                className={`px-4 py-3 text-base font-medium ${
                                    pathname === '/upload' ? 'text-blue-500' : 'text-gray-800'
                                }`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                자소서 분석
                            </Link>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

type NavLinkProps = {
    href: string;
    isActive: boolean;
    children: React.ReactNode;
};

const NavLink = ({ href, isActive, children }: NavLinkProps) => {
    return (
        <Link
            href={href}
            className={`relative font-medium transition-colors ${
                isActive
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400'
            }`}
        >
            {children}
            {isActive && (
                <motion.div
                    layoutId="nav-underline"
                    className="absolute left-0 -bottom-1 w-full h-0.5 bg-blue-600 dark:bg-blue-400"
                    initial={false}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
            )}
        </Link>
    );
};
