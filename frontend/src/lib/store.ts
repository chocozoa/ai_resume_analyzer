import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// 답변 타입 정의
export interface Answer {
    content: string;
    timestamp: string;
}

// 분석 결과 타입 정의
export interface Analysis {
    structure: string[];
    keywords: string[];
    tone: string;
    improvement: string[];
}

// 스타일 타입 정의
export interface Style {
    tone: string;
    vocabulary: string[];
    expressions: string[];
}

// 질문 타입 정의
export interface Question {
    id: string;
    title: string;
    content: string;
    improvedContent?: string;
    original: Answer[];
    ai: Answer[];
    analysis?: Analysis;
    oneLineAnswer?: string;
    matchedActivity?: string[];
    style?: Style;
    questionPurpose?: string;
}

// 참고 답변 타입 정의
export interface ReferenceAnswer {
    id: string;
    title: string;
    content: string;
    analysis?: Analysis;
}

// 스토어 상태 타입 정의
interface ResumeState {
    questions: Question[];
    passedAnswers: ReferenceAnswer[];
    resumeTitle: string;
    selectedQuestionId: string | null;
    analysisLoaded: boolean;

    // 액션
    setQuestions: (questions: Question[]) => void;
    setPassedAnswers: (passedAnswers: ReferenceAnswer[]) => void;
    setResumeTitle: (title: string) => void;
    setSelectedQuestion: (id: string) => void;
    setAnalysisLoaded: (loaded: boolean) => void;
    updateAnswer: (questionId: string, type: 'original' | 'ai', content: string) => void;
    getSelectedQuestion: () => Question | undefined;
    clearAnalysisData: () => void;
}

// Zustand 스토어 생성
export const useResumeStore = create<ResumeState>((set, get) => ({
    questions: [],
    passedAnswers: [],
    resumeTitle: '내 자기소개서',
    selectedQuestionId: null,
    analysisLoaded: false,

    // 액션 정의
    setQuestions: (questions) => set({ questions }),

    setPassedAnswers: (passedAnswers) => set({ passedAnswers }),

    setResumeTitle: (resumeTitle) => set({ resumeTitle }),

    setSelectedQuestion: (id) => set({ selectedQuestionId: id }),

    setAnalysisLoaded: (loaded) => set({ analysisLoaded: loaded }),

    updateAnswer: (questionId, type, content) => {
        const timestamp = new Date().toISOString();

        set((state) => ({
            questions: state.questions.map((q) =>
                q.id === questionId
                    ? {
                          ...q,
                          [type]: [...q[type], { content, timestamp }],
                          content: type === 'original' ? content : q.content,
                          improvedContent: type === 'ai' ? content : q.improvedContent,
                      }
                    : q
            ),
        }));
    },

    getSelectedQuestion: () => {
        const { questions, selectedQuestionId } = get();
        return questions.find((q) => q.id === selectedQuestionId);
    },

    clearAnalysisData: () => {
        set({
            questions: [],
            passedAnswers: [],
            resumeTitle: '내 자기소개서',
            selectedQuestionId: null,
            analysisLoaded: false,
        });
    },
}));
