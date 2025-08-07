import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '../contexts/ThemeProvider';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { Toaster } from '@/components/ui/toaster';

export const metadata: Metadata = {
    title: '링커리어 | AI 자기소개서 에디터',
    description: '합격 자소서 데이터와 AI로 당신의 자기소개서를 가장 빛나게 만들어보세요.',
    keywords: ['자기소개서', '자소서', '취업', '링커리어', 'AI', '에디터', '합격', '취준생'],
    authors: [{ name: '링커리어' }],
    creator: '링커리어',
    publisher: '링커리어',
    formatDetection: {
        email: false,
        address: false,
        telephone: false,
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="ko" suppressHydrationWarning>
            <body className="min-h-screen flex flex-col">
                <ThemeProvider>
                    <Navbar />
                    <main className="flex-grow">{children}</main>
                    <Footer />
                </ThemeProvider>
                <Toaster />
            </body>
        </html>
    );
}
