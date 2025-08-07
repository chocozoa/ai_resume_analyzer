'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
    FaSave,
    FaRedo,
    FaDownload,
    FaFileAlt,
    FaEdit,
    FaCheck,
    FaTimes,
    FaAngleDown,
    FaHistory,
    FaPlus,
    FaList,
    FaClipboard,
} from 'react-icons/fa';
import { useResumeStore } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import StructuredEditor from '@/components/editor/StructureEditor';

// 세션 타입 정의
interface Session {
    id: string;
    title: string;
    timestamp: string;
    questionsCount: number;
}

// 필요한 인터페이스 정의
interface Question {
    id: string;
    title: string;
    content: string;
    improvedContent: string;
    original: Array<{
        content: string;
        timestamp: string;
    }>;
    ai: Array<{
        content: string;
        timestamp: string;
    }>;
    analysis: {
        structure: string[];
        keywords: string[];
        tone: string;
        improvement: string[];
    };
    oneLineAnswer: string;
    matchedActivity: string[];
    style: {
        tone: string;
        vocabulary: string[];
        expressions: string[];
    };
    questionPurpose: string;
}

interface ReferenceAnswer {
    id: string;
    title: string;
    content: string;
}

// 로컬 스토리지에서 모든 세션 가져오기
const getAllSessions = (): Session[] => {
    if (typeof window === 'undefined') return [];

    try {
        const sessionsData = localStorage.getItem('analysis_sessions');
        if (!sessionsData) return [];
        return JSON.parse(sessionsData);
    } catch (error) {
        console.error('세션 목록 불러오기 오류:', error);
        return [];
    }
};

// 로컬 스토리지에서 특정 세션 데이터 가져오기
const getAnalysisResult = (sessionId: string) => {
    if (typeof window === 'undefined') return null;

    try {
        const sessionData = localStorage.getItem(`analysis_result_${sessionId}`);
        if (!sessionData) return null;
        return JSON.parse(sessionData);
    } catch (error) {
        console.error('세션 데이터 불러오기 오류:', error);
        return null;
    }
};

export default function EditorPage() {
    const router = useRouter();
    const params = useParams();
    const sessionId = params.sessionId as string;
    const { toast } = useToast();
    const {
        questions,
        setQuestions,
        passedAnswers,
        setPassedAnswers,
        resumeTitle,
        setResumeTitle,
        selectedQuestionId,
        setSelectedQuestion,
        updateAnswer,
        getSelectedQuestion,
        clearAnalysisData,
    } = useResumeStore();

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editContent, setEditContent] = useState('');
    const [activeTab, setActiveTab] = useState<'original' | 'improved'>('improved');
    const [sessions, setSessions] = useState<Session[]>([]);
    const [loadingStep, setLoadingStep] = useState(0);
    const loadingMessages = [
        '자기소개서를 분석하고 있습니다...',
        '키워드와 문항 의도를 파악하고 있습니다...',
        '문장 구조를 개선하고 있습니다...',
        '최종 결과를 준비하고 있습니다...',
    ];

    // 로딩 메시지 변경 효과
    useEffect(() => {
        if (isLoading) {
            const intervalId = setInterval(() => {
                setLoadingStep((prev) => (prev + 1) % loadingMessages.length);
            }, 2500); // 2.5초마다 메시지 변경

            return () => clearInterval(intervalId);
        }
    }, [isLoading, loadingMessages.length]);

    // 초기 데이터 로드
    useEffect(() => {
        const fetchAnalysisResult = async () => {
            if (!sessionId) {
                toast({
                    title: '세션 ID 오류',
                    description: '유효한 세션 ID가 필요합니다.',
                    variant: 'destructive',
                });
                router.push('/upload');
                return;
            }

            try {
                console.log('📊 세션 데이터 요청 시작:', sessionId);
                setIsLoading(true);

                // 로컬 스토리지에서 세션 데이터 가져오기
                const result = getAnalysisResult(sessionId);
                console.log('📊 받은 세션 데이터:', result);

                if (result && Array.isArray(result.questions) && result.questions.length > 0) {
                    console.log('✅ 질문 데이터 확인됨:', result.questions.length, '개');
                    setQuestions(result.questions);
                    setPassedAnswers(result.passedAnswers || []);
                    setResumeTitle(result.title || '내 자기소개서');
                    setSelectedQuestion(result.questions[0].id);
                    toast({
                        title: '분석 데이터 로드 완료',
                        description: '자기소개서 데이터를 불러왔습니다.',
                    });
                } else {
                    console.warn('⚠️ 질문 데이터가 비어있음');
                    toast({
                        title: '데이터 로드 실패',
                        description: '분석 결과를 찾을 수 없습니다.',
                        variant: 'destructive',
                    });
                    router.push('/upload');
                }

                // 모든 세션 목록 가져오기
                const allSessions = getAllSessions();
                setSessions(allSessions);
            } catch (error) {
                console.error('❌ 세션 데이터 로드 실패:', error);
                toast({
                    title: '오류 발생',
                    description: '분석 결과를 불러오는데 실패했습니다.',
                    variant: 'destructive',
                });
                router.push('/upload');
            } finally {
                setIsLoading(false);
            }
        };

        fetchAnalysisResult();
    }, [sessionId, router, toast, setQuestions, setPassedAnswers, setResumeTitle, setSelectedQuestion]);

    const selectedQuestion = getSelectedQuestion();

    // 선택된 질문이 변경될 때마다 editContent 업데이트
    useEffect(() => {
        if (selectedQuestion) {
            setEditContent(selectedQuestion.content);
        }
    }, [selectedQuestionId]);

    // 질문 선택 핸들러
    const handleQuestionSelect = (id: string) => {
        console.log('🎯 질문 선택:', id);
        setSelectedQuestion(id);

        // 선택된 질문의 내용을 편집 내용으로 설정
        const selectedQ = questions.find((q) => q.id === id);
        if (selectedQ) {
            // 현재 활성화된 탭에 따라 적절한 내용을 표시
            if (activeTab === 'original') {
                setEditContent(selectedQ.content || '');
            } else {
                setEditContent(selectedQ.improvedContent || selectedQ.content || '');
            }
        }

        // 기본적으로 AI 개선 탭으로 자동 전환하지 않음 (사용자의 현재 탭 유지)
        // setActiveTab('improved');
    };

    // 답변 저장 핸들러
    const handleSave = async () => {
        if (!selectedQuestionId || !sessionId) return;

        try {
            // 항상 AI 개선 자소서의 내용을 가져옴
            // StructuredEditor에서 수정된 내용이 있는 경우 해당 내용을 사용
            const selectedQ = questions.find((q) => q.id === selectedQuestionId);
            let improvedContent = '';

            // activeTab이 'improved'인 경우 editContent 사용, 아닌 경우에도 improved 내용 저장
            if (activeTab === 'improved') {
                improvedContent = editContent;
            } else {
                // 원본 탭을 보고 있더라도 AI 개선 내용을 사용
                improvedContent = selectedQ?.improvedContent || '';
            }

            // 내용이 없는 경우 저장하지 않음
            if (!improvedContent.trim()) {
                toast({
                    title: '저장 실패',
                    description: '저장할 내용이 없습니다.',
                    variant: 'destructive',
                });
                return;
            }

            console.log('💾 AI 개선 자소서 저장:', improvedContent);
            setIsSaving(true);

            // 현재 질문 데이터 업데이트 - 항상 improvedContent 필드 업데이트
            const updatedQuestions = questions.map((q) =>
                q.id === selectedQuestionId
                    ? {
                          ...q,
                          improvedContent: improvedContent,
                          // improved 내용을 수정하는 경우 ai 배열에 추가
                          ai: [
                              ...(q.ai || []),
                              {
                                  content: improvedContent,
                                  timestamp: new Date().toISOString(),
                              },
                          ],
                      }
                    : q
            );

            // 스토어 업데이트 - 항상 'ai' 타입으로 업데이트
            updateAnswer(selectedQuestionId, 'ai', improvedContent);
            setQuestions(updatedQuestions);

            // 로컬 스토리지 업데이트
            const sessionData = {
                sessionId,
                questions: updatedQuestions,
                passedAnswers,
                title: resumeTitle,
            };
            localStorage.setItem(`analysis_result_${sessionId}`, JSON.stringify(sessionData));

            // 업데이트 확인을 위한 로그
            console.log('✅ 저장 완료:', localStorage.getItem(`analysis_result_${sessionId}`));

            toast({
                title: '저장 완료',
                description: 'AI 개선 자소서가 저장되었습니다.',
            });
        } catch (error) {
            console.error('❌ 저장 실패:', error);
            toast({
                title: '저장 실패',
                description: '답변 저장에 실패했습니다.',
                variant: 'destructive',
            });
        } finally {
            setIsSaving(false);
        }
    };

    // 내보내기 핸들러
    const handleExport = () => {
        if (!questions.length) {
            toast({
                variant: 'destructive',
                title: '내보내기 실패',
                description: '내보낼 자기소개서 내용이 없습니다.',
            });
            return;
        }

        try {
            console.log('📥 자기소개서 내보내기 시작');

            // 내보내기 시작 토스트
            toast({
                title: '내보내기 준비 중',
                description: '자기소개서 파일을 생성하고 있습니다...',
            });

            const content = questions
                .map((q) => `[${q.title}]\n\n${q.improvedContent || q.content || '답변 없음'}\n\n`)
                .join('---\n\n');

            const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = '내_자기소개서.txt';
            link.click();
            URL.revokeObjectURL(url);

            toast({
                variant: 'success',
                title: '내보내기 완료',
                description: '자기소개서가 파일로 저장되었습니다.',
            });
        } catch (error) {
            console.error('❌ 내보내기 실패:', error);
            toast({
                title: '내보내기 실패',
                description: '파일 저장에 실패했습니다. 다시 시도해주세요.',
                variant: 'destructive',
            });
        }
    };

    // 새 자기소개서 작성 핸들러
    const handleNewResume = () => {
        toast({
            title: '새 자기소개서',
            description: '새로운 자기소개서 작성을 위해 업로드 페이지로 이동합니다.',
        });
        clearAnalysisData();
        router.push('/upload');
    };

    // activeTab의 값 변경 처리 함수
    const handleTabChange = (value: string) => {
        const newTab = value as 'original' | 'improved';
        setActiveTab(newTab);

        // 탭이 변경될 때 적절한 내용으로 editContent 업데이트
        if (selectedQuestion) {
            if (newTab === 'original') {
                setEditContent(selectedQuestion.content || '');
            } else {
                setEditContent(selectedQuestion.improvedContent || selectedQuestion.content || '');
            }
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <Spinner size="lg" className="mb-4" />
                    <motion.p
                        className="text-gray-600 max-w-2xl mx-auto"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{
                            duration: 1.5, // 애니메이션 지속 시간 연장
                            ease: 'easeInOut',
                        }}
                        key={loadingStep} // 메시지가 변경될 때마다 새로운 애니메이션 적용
                    >
                        {loadingMessages[loadingStep]}
                    </motion.p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full min-h-screen">
            {/* 상단 네비게이션 바 */}
            <header className="bg-white border-b border-gray-200 shadow-sm fixed top-0 left-0 right-0 z-10">
                <div className="container mx-auto py-2 px-4">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center">
                            <Link href="/" className="mr-10">
                                <div className="text-xl font-bold text-blue-600">LINKareer</div>
                            </Link>
                            <nav className="hidden md:flex space-x-8">
                                <Link href="/" className="text-gray-600 hover:text-blue-600">
                                    산업/연봉
                                </Link>
                                <Link href="/" className="text-gray-600 hover:text-blue-600">
                                    대외활동/교육/공모전
                                </Link>
                                <Link href="/" className="text-gray-600 hover:text-blue-600">
                                    CBT
                                </Link>
                                <Link href="/" className="text-gray-600 hover:text-blue-600">
                                    커뮤니티
                                </Link>
                                <Link href="/" className="text-blue-600 font-medium">
                                    자기소개서
                                </Link>
                                <Link href="/" className="text-gray-600 hover:text-blue-600">
                                    멘토 게시판
                                </Link>
                                <Link href="/" className="text-gray-600 hover:text-blue-600">
                                    채용
                                </Link>
                            </nav>
                        </div>
                        <div className="flex items-center space-x-4">
                            <button className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-md text-sm">
                                스펙 업데이트
                            </button>
                            <button className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-md text-sm">
                                공고 등록
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* 컨텐츠 영역 */}
            <main className=" pb-12">
                {/* 타이틀 영역 */}
                {/* <div className="bg-white border-b border-gray-200 py-6 mb-6">
                    <div className="container mx-auto px-4">
                        <h1 className="text-2xl font-bold text-gray-800">AI 자기소개서 에디터</h1>
                    </div>
                </div> */}

                {/* 액션 버튼 영역 */}
                <div className="container mx-auto pt-8 px-4 mb-6">
                    <div className="flex items-center justify-between">
                        <div className="flex space-x-2">
                            <button
                                className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                                onClick={handleNewResume}
                            >
                                <FaPlus className="mr-2" />새 자소서 작성
                            </button>
                            <button
                                className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                                onClick={handleExport}
                            >
                                <FaDownload className="mr-2" />
                                내보내기
                            </button>
                        </div>

                        <div className="relative group">
                            {/* 드롭다운 메뉴 */}
                            <div className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 rounded-md shadow-lg hidden group-hover:block z-10">
                                <div className="py-2">
                                    <div className="px-4 py-2 border-b border-gray-100 text-sm font-medium">
                                        저장된 자소서 목록
                                    </div>
                                    <div className="max-h-48 overflow-y-auto">
                                        {sessions.map((session) => (
                                            <Link
                                                key={session.id}
                                                href={`/editor/${session.id}`}
                                                className={`block px-4 py-2 text-sm hover:bg-gray-50 ${
                                                    session.id === sessionId ? 'bg-blue-50 text-blue-600' : ''
                                                }`}
                                            >
                                                {session.title} ({new Date(session.timestamp).toLocaleDateString()})
                                            </Link>
                                        ))}
                                        {sessions.length === 0 && (
                                            <div className="px-4 py-2 text-sm text-gray-500">
                                                저장된 자기소개서가 없습니다
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 메인 컨텐츠 */}
                <div className="container mx-auto px-4">
                    <div className="bg-white border border-gray-200 rounded-md shadow-sm">
                        <div className="grid grid-cols-12">
                            {/* 왼쪽: 질문 목록 */}
                            <div className="col-span-1 py-4 pt-6">
                                <div className="px-6 flex flex-col space-y-3">
                                    {questions.map((question, index) => (
                                        <button
                                            key={question.id}
                                            onClick={() => handleQuestionSelect(question.id)}
                                            className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors ${
                                                selectedQuestionId === question.id
                                                    ? 'bg-blue-500 text-white shadow-md'
                                                    : 'bg-white hover:bg-gray-100 text-gray-700 shadow-sm'
                                            }`}
                                        >
                                            <div className="font-medium">{index + 1}</div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* 중앙: 에디터 영역 */}
                            <div className="col-span-8 border-r border-gray-200">
                                {selectedQuestion ? (
                                    <>
                                        <div className="p-4 pb-0 pl-0 border-gray-200 flex justify-between items-center">
                                            <h2 className="text-lg font-semibold text-gray-800">
                                                {selectedQuestion.title}
                                            </h2>

                                            <div className="flex space-x-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={handleSave}
                                                    disabled={isSaving}
                                                >
                                                    {isSaving ? (
                                                        <>
                                                            <Spinner size="sm" className="mr-1" />
                                                            저장 중...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <FaSave className="mr-1" />
                                                            저장
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="p-4 pl-0">
                                            <Tabs value={activeTab} onValueChange={handleTabChange}>
                                                <TabsList className="w-full mb-4">
                                                    <TabsTrigger value="original" className="flex-1">
                                                        원본 자소서
                                                    </TabsTrigger>
                                                    <TabsTrigger value="improved" className="flex-1">
                                                        AI 개선 자소서
                                                    </TabsTrigger>
                                                </TabsList>

                                                <TabsContent value="original" className="mt-0">
                                                    <Textarea
                                                        value={editContent}
                                                        onChange={(e) => setEditContent(e.target.value)}
                                                        autoHeight
                                                        className="w-full resize-none border-gray-200"
                                                        placeholder="내용을 입력하세요..."
                                                    />
                                                </TabsContent>

                                                <TabsContent value="improved" className="mt-0">
                                                    <StructuredEditor
                                                        key={selectedQuestionId}
                                                        question={selectedQuestion}
                                                        isEditing={true}
                                                        onContentChange={(content) => {
                                                            setEditContent(content);
                                                        }}
                                                    />
                                                </TabsContent>
                                            </Tabs>
                                        </div>
                                    </>
                                ) : (
                                    <div className="h-full flex items-center justify-center">
                                        <p className="text-gray-500">선택된 항목이 없습니다.</p>
                                    </div>
                                )}
                            </div>

                            {/* 오른쪽: 분석 결과 영역 */}
                            <div className="col-span-3">
                                {selectedQuestion ? (
                                    <div className="h-full">
                                        <div className="p-3 border-b border-gray-200">
                                            <h2 className="text-base font-semibold text-gray-800">AI 분석 결과</h2>
                                        </div>

                                        <div className="p-3 space-y-4 text-sm">
                                            {/* 한 줄 요약 */}
                                            {selectedQuestion.oneLineAnswer && (
                                                <div className="bg-blue-50 border-l-4 border-blue-500 p-3 rounded-r-md">
                                                    <h3 className="text-xs font-semibold text-blue-700 mb-1">
                                                        한 줄 요약
                                                    </h3>
                                                    <motion.p className="text-gray-800 leading-relaxed">
                                                        {selectedQuestion.oneLineAnswer}
                                                    </motion.p>
                                                </div>
                                            )}

                                            {/* 문항 의도 */}
                                            {selectedQuestion.questionPurpose && (
                                                <div className="border border-gray-200 rounded-md p-3">
                                                    <h3 className="text-xs font-semibold text-gray-700 mb-1">
                                                        문항 의도
                                                    </h3>
                                                    <motion.p className="text-gray-600 leading-relaxed">
                                                        {selectedQuestion.questionPurpose}
                                                    </motion.p>
                                                </div>
                                            )}

                                            {/* 구조 분석 */}
                                            {selectedQuestion.analysis?.structure &&
                                                selectedQuestion.analysis.structure.length > 0 && (
                                                    <div className="border border-gray-200 rounded-md p-3">
                                                        <h3 className="text-xs font-semibold text-gray-700 mb-1">
                                                            추천하는 글의 구조
                                                        </h3>
                                                        <ul className="space-y-0.5">
                                                            {selectedQuestion.analysis.structure.map((item, index) => (
                                                                <li key={index} className="text-gray-600 flex">
                                                                    <span className="mr-1">•</span>
                                                                    <span>{item}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}

                                            {/* 핵심 키워드 */}
                                            {selectedQuestion.analysis?.keywords &&
                                                selectedQuestion.analysis.keywords.length > 0 && (
                                                    <div className="border border-gray-200 rounded-md p-3">
                                                        <h3 className="text-xs font-semibold text-gray-700 mb-1">
                                                            핵심 키워드
                                                        </h3>
                                                        <div className="flex flex-wrap gap-1">
                                                            {selectedQuestion.analysis.keywords.map(
                                                                (keyword, index) => (
                                                                    <span
                                                                        key={index}
                                                                        className="bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded-md text-xs"
                                                                    >
                                                                        {keyword}
                                                                    </span>
                                                                )
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                            {/* 개선 제안 */}
                                            {selectedQuestion.analysis?.improvement &&
                                                selectedQuestion.analysis.improvement.length > 0 && (
                                                    <div className="border border-gray-200 rounded-md p-3">
                                                        <h3 className="text-xs font-semibold text-gray-700 mb-1">
                                                            개선 제안
                                                        </h3>
                                                        <ul className="list-disc list-inside space-y-0.5 text-xs leading-relaxed">
                                                            {selectedQuestion.analysis.improvement.map(
                                                                (item, index) => (
                                                                    <li key={index} className="text-gray-600">
                                                                        {item}
                                                                    </li>
                                                                )
                                                            )}
                                                        </ul>
                                                    </div>
                                                )}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="h-full flex items-center justify-center">
                                        <p className="text-gray-500">선택된 항목이 없습니다.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* 푸터 */}
            <footer className="bg-gray-50 border-t border-gray-200 py-6">
                <div className="container mx-auto px-4">
                    <div className="text-center text-gray-500 text-sm">© 2023 LINKareer. All rights reserved.</div>
                </div>
            </footer>
        </div>
    );
}
