'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useDropzone } from 'react-dropzone';
import { FaFile, FaUpload } from 'react-icons/fa';
import ToastAlert from '@/components/ToastAlert';
import { analyzeResume } from '@/app/services/resumeService';
import { useResumeStore } from '@/lib/store';
import { v4 as uuidv4 } from 'uuid';

interface SavedResume {
    id: string;
    title: string;
    createdAt: string;
    questionCount: number;
}

// 새로 추가할 인터페이스 정의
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

// API 기본 URL을 설정합니다
const API_BASE_URL = 'http://localhost:8000';
// 데모 모드 설정 (백엔드 연결 문제 시 사용)
const USE_DEMO_MODE = false;

export default function UploadPage() {
    const router = useRouter();
    const [loading, setLoading] = useState<boolean>(false);
    const [loadingStep, setLoadingStep] = useState<number>(0);
    const [loadingMessage, setLoadingMessage] = useState<string>('');
    const [useDemoMode, setUseDemoMode] = useState<boolean>(USE_DEMO_MODE);

    // URL 및 파일 상태 관리
    const [referenceUrl, setReferenceUrl] = useState<string>('');
    const [isUrlValid, setIsUrlValid] = useState<boolean | null>(null);
    const [myResumeText, setMyResumeText] = useState<string>('');
    const [file, setFile] = useState<File | null>(null);
    const [savedResumes, setSavedResumes] = useState<SavedResume[]>([]);
    const [activeTab, setActiveTab] = useState<'create' | 'open'>('create');

    const { setQuestions, setPassedAnswers, setResumeTitle, setAnalysisLoaded } = useResumeStore();

    // 로딩 메시지 목록
    const loadingMessages = [
        '링커리어 AI 분석을 시작합니다',
        '질문 의도 분석 중...',
        '자소서 문항 비교 중...',
        '설득력 있는 문장 구조 생성 중...',
        '내용 매칭 중...',
        '합격 자소서 스타일 적용 중...',
        '최종 결과 생성 중...',
    ];

    // 로딩 메시지 타이머
    useEffect(() => {
        if (loading) {
            // 각 단계별로 메시지 변경 (5초 간격으로 변경)
            const timer = setTimeout(() => {
                if (loadingStep < loadingMessages.length - 1) {
                    setLoadingStep((prev) => prev + 1);
                    setLoadingMessage(loadingMessages[loadingStep + 1]);
                }
            }, 5000);

            return () => clearTimeout(timer);
        } else {
            setLoadingStep(0);
            setLoadingMessage('');
        }
    }, [loading, loadingStep]);

    // useEffect 수정 - URL에서 탭 파라미터 확인
    useEffect(() => {
        // URL에서 탭 파라미터 가져오기
        const params = new URLSearchParams(window.location.search);
        const tabParam = params.get('tab');

        // 탭 파라미터가 'open'이면 저장된 자소서 탭으로 설정
        if (tabParam === 'open') {
            setActiveTab('open');
            // 저장된 자소서 목록 불러오기
            fetchSavedResumes();
        }
    }, []);

    // 저장된 자소서 목록 불러오는 함수
    const fetchSavedResumes = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/get_saved_resumes`);

            if (!response.ok) {
                throw new Error('저장된 자소서를 불러오는데 실패했습니다');
            }

            const data = await response.json();
            setSavedResumes(data.resumes || []);
        } catch (error) {
            console.error('저장된 자소서 불러오기 오류:', error);
            showToast('저장된 자소서를 불러오는데 실패했습니다', 'error');
        }
    };

    // URL 유효성 검사
    const validateUrl = useCallback((url: string) => {
        if (!url.trim()) return null;
        const urlRegex = /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/[^\s]*)?$/;
        return urlRegex.test(url);
    }, []);

    // URL 입력 처리 함수
    const handleUrlChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const url = e.target.value;
            setReferenceUrl(url);
            setIsUrlValid(validateUrl(url));
        },
        [validateUrl]
    );

    // 파일 드롭 핸들러
    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            setFile(acceptedFiles[0]);

            // 파일 내용 읽기
            const reader = new FileReader();
            reader.onload = () => {
                const content = reader.result as string;
                setMyResumeText(content);
            };
            reader.readAsText(acceptedFiles[0]);
        }
    }, []);

    // 파일 드롭존 설정
    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'text/plain': ['.txt'],
        },
    });

    // 토스트 알림 상태
    const [toast, setToast] = useState<{
        isVisible: boolean;
        message: string;
        type: 'success' | 'error' | 'info' | 'warning';
    }>({
        isVisible: false,
        message: '',
        type: 'info',
    });

    // 토스트 알림 표시 함수
    const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') => {
        setToast({
            isVisible: true,
            message,
            type,
        });
    };

    // 토스트 알림 닫기 함수
    const hideToast = () => {
        setToast((prev) => ({
            ...prev,
            isVisible: false,
        }));
    };

    // 자소서 분석 시작
    const handleAnalyze = async () => {
        if (!referenceUrl && !isUrlValid && !useDemoMode) {
            showToast('참고할 자소서 URL을 입력해주세요.', 'warning');
            return;
        }

        if (!file && !myResumeText) {
            showToast('내 자기소개서를 입력하거나 파일을 업로드해주세요.', 'warning');
            return;
        }

        setLoading(true);
        setLoadingStep(0);
        setLoadingMessage(loadingMessages[0]);

        try {
            // 텍스트를 파일로 변환
            let resumeFile = file;
            if (!file && myResumeText) {
                const blob = new Blob([myResumeText], { type: 'text/plain' });
                resumeFile = new File([blob], 'myResume.txt', { type: 'text/plain' });
            }

            // 데모 모드 확인
            if (useDemoMode) {
                // 데모 데이터 생성 및 처리
                console.log('🧪 데모 모드로 실행: 백엔드 API 호출 없이 더미 데이터 생성');

                setTimeout(() => {
                    // 문항 데이터 생성
                    const processedQuestions = generateDummyQuestions(myResumeText || '내 자기소개서 예시 내용입니다.');
                    // 합격 자소서 데이터 생성
                    const processedPassedAnswers = generateDummyPassedAnswers();

                    // 세션 ID 생성
                    const sessionId = crypto.randomUUID();

                    // 제목 생성
                    const resumeTitle = `내 자기소개서 (데모) - ${new Date().toLocaleString('ko-KR', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                    })}`;

                    // 스토어 상태 업데이트
                    setQuestions(processedQuestions);
                    setPassedAnswers(processedPassedAnswers);
                    setResumeTitle(resumeTitle);
                    setAnalysisLoaded(true);

                    // 세션 데이터 구성
                    const sessionData = {
                        sessionId,
                        title: resumeTitle,
                        questions: processedQuestions,
                        passedAnswers: processedPassedAnswers,
                        createdAt: new Date().toISOString(),
                    };

                    // 세션 데이터 저장
                    localStorage.setItem('analysisResult', JSON.stringify(sessionData));
                    localStorage.setItem(`analysis_result_${sessionId}`, JSON.stringify(sessionData));
                    localStorage.setItem(`analysis_session_${sessionId}`, JSON.stringify(sessionData));

                    // 세션 목록 저장
                    const existingSessions = JSON.parse(localStorage.getItem('analysis_sessions') || '[]');
                    existingSessions.unshift({
                        id: sessionId,
                        title: resumeTitle,
                        timestamp: new Date().toISOString(),
                        questionsCount: processedQuestions.length,
                    });
                    localStorage.setItem('analysis_sessions', JSON.stringify(existingSessions));

                    // 에디터 페이지로 이동
                    router.push(`/editor/${sessionId}`);
                }, 3000); // 로딩 시뮬레이션을 위한 3초 지연

                return;
            }

            // FormData 생성
            const formData = new FormData();
            formData.append('passedUrl', referenceUrl);
            formData.append('myResumeFile', resumeFile as File);

            console.log('📤 분석 요청 데이터:', {
                passedUrl: referenceUrl,
                myResumeFile: resumeFile ? resumeFile.name : '없음',
            });

            // API 호출
            try {
                // FastAPI 백엔드 API 호출
                const result = await analyzeResume(referenceUrl, resumeFile as File);

                console.log('📥 API 응답 데이터:', result);

                // 백엔드 데이터 확인
                if (!result || typeof result !== 'object') {
                    console.error('❌ 백엔드 응답이 객체가 아닙니다');
                    throw new Error('백엔드 응답 형식이 올바르지 않습니다');
                }

                // 데이터 처리 로직
                // 데이터 처리 로직
                let processedQuestions: Question[] = [];
                let processedPassedAnswers: ReferenceAnswer[] = [];

                // 백엔드에서 받은 result 데이터 처리
                if (Array.isArray(result.result)) {
                    processedQuestions = result.result.map((item: any, index: number) => {
                        console.log(`💬 문항 ${index + 1} 데이터:`, item);

                        return {
                            id: `q${index + 1}`,
                            title: `문항 ${index + 1}`,
                            content: item.answer || '',
                            improvedContent: item.styledRewritedResume || '',
                            original: [
                                {
                                    content: item.answer || '',
                                    timestamp: new Date().toISOString(),
                                },
                            ],
                            ai: [
                                {
                                    content: item.styledRewritedResume || '',
                                    timestamp: new Date().toISOString(),
                                },
                            ],
                            analysis: {
                                structure: Array.isArray(item.structureList) ? item.structureList : [],
                                keywords: [],
                                tone: '',
                                improvement: [],
                            },
                            oneLineAnswer: item.oneLineAnswer || '',
                            matchedActivity: Array.isArray(item.matchedActivityList)
                                ? item.matchedActivityList.map((activity: any) => activity.title)
                                : [],
                            style: {
                                tone: '',
                                vocabulary: [],
                                expressions: [],
                            },
                            questionPurpose: item.purpose || '',
                        };
                    });
                }

                // 합격 자소서 답변 처리
                if (Array.isArray(result.passedAnswer)) {
                    processedPassedAnswers = result.passedAnswer.map((item: any, index: number) => {
                        return {
                            id: `ref${index + 1}`,
                            title: item.question || `참고 자료 ${index + 1}`,
                            content: item.answer || '',
                        };
                    });
                }

                // 세션 ID 생성
                const sessionId = uuidv4();

                // 제목 생성
                const resumeTitle = `내 자기소개서 - ${new Date().toLocaleString('ko-KR', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                })}`;

                // 스토어 상태 업데이트
                setQuestions(processedQuestions);
                setPassedAnswers(processedPassedAnswers);
                setResumeTitle(resumeTitle);
                setAnalysisLoaded(true);

                // 세션 데이터 구성
                const sessionData = {
                    sessionId,
                    title: resumeTitle,
                    questions: processedQuestions,
                    passedAnswers: processedPassedAnswers,
                    createdAt: new Date().toISOString(),
                };

                // 세션 데이터 저장 (여러 방식 활용)
                localStorage.setItem('analysisResult', JSON.stringify(sessionData)); // 일반 분석 결과
                localStorage.setItem(`analysis_result_${sessionId}`, JSON.stringify(sessionData)); // 세션별 결과
                localStorage.setItem(`analysis_session_${sessionId}`, JSON.stringify(sessionData)); // 세션 정보

                // 세션 목록 저장
                const existingSessions = JSON.parse(localStorage.getItem('analysis_sessions') || '[]');
                existingSessions.unshift({
                    id: sessionId,
                    title: resumeTitle,
                    timestamp: new Date().toISOString(),
                    questionsCount: processedQuestions.length,
                });
                localStorage.setItem('analysis_sessions', JSON.stringify(existingSessions));

                // 약간의 지연 후 에디터 페이지로 이동 (상태 업데이트 확실히 적용하기 위함)
                setTimeout(() => {
                    router.push(`/editor/${sessionId}`);
                }, 100);
            } catch (error) {
                console.error('❌ 자기소개서 분석 오류:', error);
                showToast('자기소개서 분석 중 오류가 발생했습니다.', 'error');
                setLoading(false);
            }
        } catch (error) {
            console.error('❌ 자기소개서 분석 오류:', error);
            showToast('자기소개서 분석 중 오류가 발생했습니다.', 'error');
            setLoading(false);
        }
    };

    // 더미 질문 데이터 생성 함수
    const generateDummyQuestions = (resumeText: string) => {
        // 자기소개서 텍스트를 줄바꿈으로 분리하여 문항 구분
        let paragraphs = resumeText.split(/\n\s*\n/);

        // 최소 3개 문항 생성
        if (paragraphs.length < 3) {
            paragraphs = [
                '저는 어릴 때부터 컴퓨터에 관심이 많았습니다. 특히 프로그래밍에 매료되어 다양한 프로젝트를 진행했습니다.',
                '대학에서는 컴퓨터공학을 전공하며 알고리즘과 데이터 구조에 대한 지식을 쌓았습니다. 또한 팀 프로젝트를 통해 협업 능력을 키웠습니다.',
                '취업 후에는 AI와 머신러닝 분야에서 전문성을 키우고 싶습니다. 귀사의 혁신적인 기술과 문화에 기여하고 싶습니다.',
            ];
        }

        // Question 타입에 맞게 데이터 생성
        return paragraphs.map((content, index) => {
            const questionTypes = [
                '자기소개',
                '지원동기',
                '성장과정',
                '역량과 강점',
                '프로젝트 경험',
                '직무 관련 경험',
                '학업 경험',
                '목표와 비전',
            ];

            // 문항 의도 및 구조 샘플
            const purposeSamples = [
                '지원자의 개인적 배경과 성장 과정을 통해 인성과 가치관을 파악하려는 의도',
                '직무에 대한 이해도와 회사에 대한 관심을 확인하려는 의도',
                '문제 해결 능력과 창의적 사고 방식을 평가하려는 의도',
                '팀워크와 커뮤니케이션 역량을 확인하려는 의도',
                '지속적인 자기 개발과 성장 의지를 파악하려는 의도',
            ];

            const structureSamples = [
                ['도입부: 핵심 메시지 선언', '본론: 구체적 사례와 경험', '결론: 배운 점과 지원 직무 연결'],
                ['상황 설명', '어려웠던 점', '극복 과정', '결과 및 배운 점'],
                ['주제 소개', '경험 서술', '성과 제시', '역량 강조', '직무 연결'],
            ];

            const timestamp = new Date().toISOString();
            const title = questionTypes[index % questionTypes.length];
            const structureIndex = index % structureSamples.length;

            // 개선된 내용 생성 (실제로는 AI가 생성해야 함)
            const improvedContent = `${content}\n\n(이 부분은 AI가 개선한 답변으로 대체됩니다.)`;

            return {
                id: `q${index + 1}`,
                title: title,
                content: content,
                improvedContent: improvedContent,
                original: [{ content, timestamp }],
                ai: [{ content: improvedContent, timestamp }],
                questionPurpose: purposeSamples[index % purposeSamples.length],
                oneLineAnswer: `핵심: ${title}의 핵심 역량과 경험을 강조한 답변`,
                analysis: {
                    structure: structureSamples[structureIndex],
                    keywords: ['핵심 역량', '경험', '성장', '열정', '전문성'],
                    tone: '자신감 있고 구체적인 어조',
                    improvement: [
                        '구체적인 사례나 경험을 더 추가하면 좋겠습니다.',
                        '성과와 결과를 수치로 표현하면 더 설득력이 있을 것입니다.',
                        '직무와의 연결성을 강화하면 좋겠습니다.',
                    ],
                },
                matchedActivity: ['관련 프로젝트 경험', '학과 활동', '동아리 활동'],
                style: {
                    tone: '전문적이고 진솔한 어조',
                    vocabulary: ['전문 용어', '성과 지향적 표현', '구체적 수치'],
                    expressions: ['~를 경험했습니다', '~를 통해 배웠습니다', '~한 역량을 키웠습니다'],
                },
            };
        });
    };

    // 더미 합격 자소서 데이터 생성 함수
    const generateDummyPassedAnswers = () => {
        // ReferenceAnswer 타입에 맞게 데이터 생성
        return [
            {
                id: 'ref1',
                title: '자기소개',
                content:
                    '저는 데이터 분석과 머신러닝에 깊은 관심을 가지고 있습니다. 대학에서 컴퓨터공학을 전공하며 여러 프로젝트를 통해 실무 경험을 쌓았습니다. 특히 졸업 프로젝트에서는 자연어 처리 기술을 활용한 감성 분석 시스템을 개발하여 우수한 성과를 거두었습니다. 이 경험을 바탕으로 귀사에서 데이터 기반의 의사결정에 기여하고 싶습니다.',
            },
            {
                id: 'ref2',
                title: '지원동기',
                content:
                    '귀사의 혁신적인 기술 개발과 사용자 중심의 서비스에 깊은 인상을 받아 지원하게 되었습니다. 특히 AI 기반 개인화 추천 시스템은 제가 학부 시절부터 관심 있게 연구해온 분야와 일치합니다. 또한 귀사의 수평적 조직문화와 지속적인 성장 가능성이 제 가치관과 부합하여, 이곳에서 제 역량을 발휘하고 함께 성장하고 싶습니다.',
            },
            {
                id: 'ref3',
                title: '직무경험',
                content:
                    '인턴십 기간 동안 데이터 분석 및 시각화 업무를 담당했습니다. 고객 행동 데이터를 분석하여 유의미한 패턴을 발견하고, 이를 대시보드로 시각화하는 프로젝트를 주도했습니다. 이 과정에서 Python, SQL, Tableau 등의 도구를 활용했으며, 분석 결과를 바탕으로 마케팅 전략 개선안을 제시했습니다. 그 결과 캠페인 전환율이 25% 향상되는 성과를 이끌어냈습니다.',
            },
        ];
    };

    const handleResumeSelect = (id: string) => {
        // 선택한 자소서 데이터 가져오기
        const selectedResume = savedResumes.find((resume) => resume.id === id);
        if (selectedResume) {
            // 선택한 자소서 데이터를 에디터로 전달하고 이동
            router.push(`/editor?resumeId=${id}`);
        }
    };

    // 자소서 복제 함수
    const handleResumeDuplicate = async (id: string) => {
        try {
            // 복제할 자소서 찾기
            const savedResumeData = localStorage.getItem('savedResumes');
            if (!savedResumeData) {
                showToast('저장된 자소서를 찾을 수 없습니다.', 'error');
                return;
            }

            const parsedResumes = JSON.parse(savedResumeData);
            const targetResume = parsedResumes.find((resume: any) => resume.id === id);

            if (!targetResume) {
                showToast('복제할 자소서를 찾을 수 없습니다.', 'error');
                return;
            }

            // 새 ID 생성 및 복제 데이터 구성
            const newId = Date.now().toString();
            const duplicatedResume = {
                ...targetResume,
                id: newId,
                title: `${targetResume.title} (복사본)`,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };

            // 저장된 자소서 목록에 추가
            parsedResumes.push(duplicatedResume);
            localStorage.setItem('savedResumes', JSON.stringify(parsedResumes));

            // 목록 업데이트
            const sortedResumes = parsedResumes.sort((a: any, b: any) => {
                const dateA = a.updatedAt || a.createdAt;
                const dateB = b.updatedAt || b.createdAt;
                return new Date(dateB).getTime() - new Date(dateA).getTime();
            });

            setSavedResumes(
                sortedResumes.map((resume: any) => ({
                    id: resume.id,
                    title: resume.title,
                    createdAt: new Date(resume.createdAt).toLocaleDateString('ko-KR'),
                    questionCount: resume.questionCount || resume.questions?.length || 0,
                }))
            );

            showToast('자소서가 성공적으로 복제되었습니다.', 'success');
        } catch (error) {
            console.error('자소서 복제 중 오류:', error);
            showToast('자소서 복제 중 오류가 발생했습니다.', 'error');
        }
    };

    const handleResumeDelete = (id: string) => {
        // 삭제할 자소서 찾기
        const savedResumeData = localStorage.getItem('savedResumes');
        if (!savedResumeData) {
            showToast('저장된 자소서를 찾을 수 없습니다.', 'error');
            return;
        }

        const parsedResumes = JSON.parse(savedResumeData);
        const targetResume = parsedResumes.find((resume: any) => resume.id === id);

        if (!targetResume) {
            showToast('삭제할 자소서를 찾을 수 없습니다.', 'error');
            return;
        }

        // 저장된 자소서 목록에서 삭제
        const filteredResumes = parsedResumes.filter((resume: any) => resume.id !== id);
        localStorage.setItem('savedResumes', JSON.stringify(filteredResumes));

        // 목록 업데이트
        const sortedResumes = filteredResumes.sort((a: any, b: any) => {
            const dateA = a.updatedAt || a.createdAt;
            const dateB = b.updatedAt || b.createdAt;
            return new Date(dateB).getTime() - new Date(dateA).getTime();
        });

        setSavedResumes(
            sortedResumes.map((resume: any) => ({
                id: resume.id,
                title: resume.title,
                createdAt: resume.createdAt,
                updatedAt: resume.updatedAt,
            }))
        );

        showToast('자소서가 삭제되었습니다.', 'success');
    };

    const buttonVariants = {
        idle: { scale: 1 },
        hover: { scale: 1.05 },
        tap: { scale: 0.95 },
    };

    const dropzoneVariants = {
        idle: {
            scale: 1,
            borderColor: 'rgba(209, 213, 219, 1)',
            backgroundColor: 'rgba(249, 250, 251, 1)',
        },
        active: {
            scale: 1.02,
            borderColor: 'rgba(79, 70, 229, 1)',
            backgroundColor: 'rgba(238, 242, 255, 1)',
            boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.1), 0 2px 4px -1px rgba(79, 70, 229, 0.06)',
        },
        file: {
            scale: 1,
            borderColor: 'rgba(16, 185, 129, 1)',
            backgroundColor: 'rgba(236, 253, 245, 1)',
        },
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-8 relative overflow-hidden">
            {/* ToastAlert 컴포넌트 */}
            <ToastAlert
                isVisible={toast.isVisible}
                message={toast.message}
                type={toast.type}
                onClose={hideToast}
                autoHideDuration={4000}
            />

            {/* 로딩 오버레이 */}
            <AnimatePresence>
                {loading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className="fixed inset-0 bg-black/70 z-50 flex flex-col items-center justify-center"
                    >
                        <motion.div
                            className="bg-white rounded-2xl p-10 max-w-md w-full flex flex-col items-center"
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.1 }}
                        >
                            <div className="w-24 h-24 mb-6 relative">
                                <motion.div
                                    className="w-full h-full rounded-full border-4 border-indigo-200"
                                    animate={{
                                        rotate: 360,
                                    }}
                                    transition={{
                                        duration: 1.5,
                                        repeat: Infinity,
                                        ease: 'linear',
                                    }}
                                />
                                <motion.div
                                    className="w-full h-full rounded-full border-4 border-t-indigo-600 border-r-transparent border-b-transparent border-l-transparent absolute top-0 left-0"
                                    animate={{
                                        rotate: 360,
                                    }}
                                    transition={{
                                        duration: 1,
                                        repeat: Infinity,
                                        ease: 'linear',
                                    }}
                                />
                            </div>

                            <h3 className="text-xl font-bold text-gray-900 mb-2">자소서 분석 중</h3>
                            <p className="text-gray-600 text-center mb-6">{loadingMessage}</p>

                            {/* 진행 단계 표시기 */}
                            <div className="w-full bg-gray-200 rounded-full h-2.5 mb-6">
                                <motion.div
                                    className="bg-indigo-600 h-2.5 rounded-full"
                                    initial={{ width: 0 }}
                                    animate={{
                                        width: `${((loadingStep + 1) / loadingMessages.length) * 100}%`,
                                    }}
                                    transition={{ duration: 20 }}
                                />
                            </div>

                            <p className="text-sm text-gray-500">잠시만 기다려주세요...</p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* 배경 장식 */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.2 }}
                transition={{ duration: 1 }}
                className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-b from-blue-200 to-transparent rounded-full blur-3xl -mr-48 -mt-48"
            />

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.15 }}
                transition={{ duration: 1, delay: 0.2 }}
                className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-t from-indigo-200 to-transparent rounded-full blur-3xl -ml-48 -mb-48"
            />

            <div className="max-w-5xl mx-auto px-4 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mb-8 flex justify-between items-center"
                >
                    <Link href="/main">
                        <motion.h1
                            className="text-2xl font-bold text-gray-900"
                            whileHover={{ scale: 1.02 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 10 }}
                        >
                            AI 자기소개서 에디터
                        </motion.h1>
                    </Link>

                    {/* 데모 모드 토글 버튼
                    <div className="flex items-center">
                        <label htmlFor="demo-mode" className="text-sm text-gray-700 mr-2">
                            데모 모드
                        </label>
                        <div className="relative inline-block w-10 align-middle select-none transition duration-200 ease-in">
                            <input
                                type="checkbox"
                                name="demo-mode"
                                id="demo-mode"
                                checked={useDemoMode}
                                onChange={() => setUseDemoMode(!useDemoMode)}
                                className="sr-only"
                            />
                            <div
                                className={`block w-10 h-6 rounded-full ${
                                    useDemoMode ? 'bg-indigo-500' : 'bg-gray-300'
                                }`}
                            ></div>
                            <div
                                className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform transform ${
                                    useDemoMode ? 'translate-x-4' : 'translate-x-0'
                                }`}
                            ></div>
                        </div>
                    </div> */}
                </motion.div>

                <div className="mb-8 border-b border-gray-200">
                    <div className="flex -mb-px">
                        <button
                            className={`px-4 py-2 rounded-t-lg text-sm font-medium transition-colors duration-200 ${
                                activeTab === 'create'
                                    ? 'bg-white text-blue-600 border-t border-l border-r border-gray-200'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                            onClick={() => setActiveTab('create')}
                        >
                            새 자소서 작성
                        </button>
                    </div>
                </div>
                <div className="mt-6">
                    {activeTab === 'create' && (
                        <>
                            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                                <div className="p-6 md:p-8">
                                    <h2 className="text-xl font-bold text-gray-900 mb-6">새 자기소개서 작성</h2>

                                    {useDemoMode && (
                                        <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                            <p className="text-sm text-blue-700">
                                                <span className="font-semibold">데모 모드 활성화:</span> 백엔드 연결
                                                없이 데모 데이터를 생성합니다. 실제 자소서 분석은 수행되지 않습니다.
                                            </p>
                                        </div>
                                    )}

                                    <div className="space-y-8">
                                        {/* 참고할 자소서 URL 입력 섹션 */}
                                        <div className="space-y-4">
                                            <h3 className="text-lg font-semibold text-gray-800">
                                                1. 참고할 자소서 URL 입력{' '}
                                                {useDemoMode && (
                                                    <span className="text-sm font-normal text-gray-500">
                                                        (데모 모드에서는 선택사항)
                                                    </span>
                                                )}
                                            </h3>

                                            <div className="space-y-2">
                                                <label
                                                    htmlFor="resume-url"
                                                    className="block text-sm font-medium text-gray-700"
                                                ></label>
                                                <div className="mt-1 relative rounded-md shadow-sm">
                                                    <input
                                                        type="text"
                                                        name="resume-url"
                                                        id="resume-url"
                                                        className={`block w-full p-4 border ${
                                                            isUrlValid === false
                                                                ? 'border-red-300 text-red-900 focus:ring-red-500 focus:border-red-500'
                                                                : isUrlValid
                                                                ? 'border-green-300 text-green-900 focus:ring-green-500 focus:border-green-500'
                                                                : 'border-gray-300 focus:ring-indigo-500 focus:border-indigo-500'
                                                        } rounded-md transition-colors`}
                                                        placeholder="https://linkareer.com/cover-letter"
                                                        value={referenceUrl}
                                                        onChange={handleUrlChange}
                                                    />
                                                </div>
                                                <p className="mt-2 text-xs text-gray-500">
                                                    링커리어 합격 자소서 URL을 입력해주세요.
                                                </p>
                                                {isUrlValid === false && (
                                                    <p className="mt-2 text-xs text-red-600 flex items-center">
                                                        <svg
                                                            className="w-4 h-4 mr-1"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            viewBox="0 0 24 24"
                                                            xmlns="http://www.w3.org/2000/svg"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                strokeWidth={2}
                                                                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                                            />
                                                        </svg>
                                                        유효하지 않은 URL 형식입니다
                                                    </p>
                                                )}
                                                {isUrlValid === true && (
                                                    <p className="mt-2 text-xs text-green-600 flex items-center">
                                                        <svg
                                                            className="w-4 h-4 mr-1"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            viewBox="0 0 24 24"
                                                            xmlns="http://www.w3.org/2000/svg"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                strokeWidth={2}
                                                                d="M5 13l4 4L19 7"
                                                            />
                                                        </svg>
                                                        유효한 URL 형식입니다
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* 내 자소서 입력 섹션 */}
                                        <div className="space-y-4">
                                            <h3 className="text-lg font-semibold text-gray-800">
                                                2. 내 자기소개서 입력
                                            </h3>
                                            <p className="text-gray-600">
                                                내 자기소개서를 텍스트 박스에 붙여넣거나 TXT 파일로 업로드해주세요.
                                            </p>

                                            <div className="space-y-6">
                                                <div>
                                                    <textarea
                                                        className="w-full h-48 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-all"
                                                        placeholder="내 자기소개서 내용을 여기에 입력하세요..."
                                                        value={myResumeText}
                                                        onChange={(e) => setMyResumeText(e.target.value)}
                                                    ></textarea>
                                                    <div className="flex justify-between mt-2 text-sm text-gray-500">
                                                        <span>{myResumeText.length} 자</span>
                                                        {myResumeText && (
                                                            <button
                                                                onClick={() => setMyResumeText('')}
                                                                className="text-indigo-600 hover:text-indigo-800"
                                                            >
                                                                지우기
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="text-center my-4">
                                                    <span className="px-4 py-1 bg-gray-100 rounded-full text-sm text-gray-600">
                                                        또는
                                                    </span>
                                                </div>

                                                <div
                                                    className={`flex flex-col items-center justify-center w-full h-40 p-6 border-2 border-dashed rounded-lg transition-colors ${
                                                        isDragActive
                                                            ? 'border-indigo-600 bg-indigo-50'
                                                            : file
                                                            ? 'border-green-500 bg-green-50'
                                                            : 'border-gray-300 bg-gray-50'
                                                    }`}
                                                    {...getRootProps()}
                                                >
                                                    <input {...getInputProps()} />
                                                    {file ? (
                                                        <div className="text-center">
                                                            <FaFile className="w-12 h-12 mx-auto text-green-500" />
                                                            <p className="mt-2 text-sm text-gray-700">{file.name}</p>
                                                            <button
                                                                type="button"
                                                                className="mt-2 text-xs text-red-600 hover:text-red-800"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setFile(null);
                                                                }}
                                                            >
                                                                파일 제거
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <div className="text-center">
                                                            <FaUpload className="w-12 h-12 mx-auto text-gray-400" />
                                                            <p className="mt-2 text-sm text-gray-700">
                                                                파일을 드래그하거나 클릭하여 업로드하세요
                                                            </p>
                                                            <p className="mt-1 text-xs text-gray-500">TXT 파일 지원</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* 하단 버튼 */}
                                        <div className="pt-4">
                                            <div className="flex justify-end gap-4">
                                                <motion.button
                                                    whileHover={{ scale: 1.05 }}
                                                    whileTap={{ scale: 0.95 }}
                                                    className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg text-sm font-medium"
                                                    onClick={() => router.push('/main')}
                                                >
                                                    취소
                                                </motion.button>
                                                <motion.button
                                                    onClick={handleAnalyze}
                                                    disabled={isUrlValid === false || loading}
                                                    className={`px-6 py-3 text-white font-medium flex items-center relative rounded-lg overflow-hidden ${
                                                        isUrlValid === false || loading
                                                            ? 'bg-gray-400 cursor-not-allowed'
                                                            : 'bg-indigo-600 hover:bg-indigo-700 transition-colors'
                                                    }`}
                                                >
                                                    {loading ? (
                                                        <div className="flex items-center">
                                                            <motion.div
                                                                className="w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-3"
                                                                animate={{ rotate: 360 }}
                                                                transition={{
                                                                    duration: 1,
                                                                    repeat: Infinity,
                                                                    ease: 'linear',
                                                                }}
                                                            />
                                                            <span>분석 중...</span>
                                                        </div>
                                                    ) : (
                                                        <span>자소서 분석하기</span>
                                                    )}
                                                </motion.button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {activeTab === 'open' && (
                        <div className="bg-white p-6 rounded-b-lg rounded-tr-lg border border-gray-200">
                            <h2 className="text-xl font-semibold mb-4">저장된 자소서 목록</h2>

                            {savedResumes.length === 0 ? (
                                <p className="text-gray-500 text-center py-8">저장된 자소서가 없습니다.</p>
                            ) : (
                                <div className="space-y-4">
                                    {savedResumes.map((resume) => (
                                        <div
                                            key={resume.id}
                                            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200 flex justify-between items-center"
                                        >
                                            <div>
                                                <h3 className="font-medium">{resume.title || '제목 없음'}</h3>
                                                <p className="text-sm text-gray-500">
                                                    {new Date(resume.createdAt).toLocaleString('ko-KR')}
                                                </p>
                                            </div>
                                            <div className="flex space-x-2">
                                                <button
                                                    onClick={() => handleResumeSelect(resume.id)}
                                                    className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors duration-200"
                                                >
                                                    열기
                                                </button>
                                                <button
                                                    onClick={() => handleResumeDuplicate(resume.id)}
                                                    className="px-3 py-1 bg-red-100 text-red-600 text-sm rounded hover:bg-red-200 transition-colors duration-200"
                                                >
                                                    복제
                                                </button>
                                                <button
                                                    onClick={() => handleResumeDelete(resume.id)}
                                                    className="px-3 py-1 bg-red-100 text-red-600 text-sm rounded hover:bg-red-200 transition-colors duration-200"
                                                >
                                                    삭제
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
