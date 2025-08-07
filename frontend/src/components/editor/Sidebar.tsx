'use client';

import { Question } from '@/lib/store';
import { useEffect, useState } from 'react';

interface SidebarProps {
    questions: Question[];
    selectedQuestionId: string | null;
    onQuestionSelect: (questionId: string) => void;
    analysisResult: {
        questionPurpose?: string;
        structure?: string[];
    };
}

export default function Sidebar({ questions, selectedQuestionId, onQuestionSelect, analysisResult }: SidebarProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        console.log('📋 사이드바 마운트됨', {
            질문수: questions.length,
            선택된질문: selectedQuestionId,
            분석결과: analysisResult,
        });
    }, [questions, selectedQuestionId, analysisResult]);

    useEffect(() => {
        console.log('📊 분석 결과 업데이트:', {
            questionPurpose: analysisResult.questionPurpose,
            structure: analysisResult.structure,
        });
    }, [analysisResult]);

    if (!mounted) {
        console.log('⏳ 사이드바 마운트 대기 중');
        return null;
    }

    return (
        <div className="w-80 flex flex-col gap-8">
            {/* 질문 목록 */}
            <div className="w-80 bg-white rounded-[20px] shadow-[0px_5px_15px_0px_rgba(0,0,0,0.04)] outline outline-1 outline-gray-50">
                <div className="px-5 py-4 border-b border-gray-200">
                    <h2 className="text-neutral-800 text-base font-bold">자기소개서 항목</h2>
                </div>
                <div className="py-5">
                    {questions.map((question, index) => (
                        <div
                            key={question.id}
                            className={`h-16 px-5 cursor-pointer ${
                                selectedQuestionId === question.id
                                    ? 'bg-sky-100 border-l-4 border-blue-500'
                                    : 'border-b border-gray-50'
                            }`}
                            onClick={() => {
                                console.log('🔍 질문 선택:', {
                                    id: question.id,
                                    title: question.title,
                                    index: index,
                                });
                                onQuestionSelect(question.id);
                            }}
                        >
                            <div className="text-gray-500 text-xs font-semibold">항목 {index + 1}:</div>
                            <div
                                className={`text-base ${
                                    selectedQuestionId === question.id
                                        ? 'text-blue-800 font-semibold'
                                        : 'text-neutral-700'
                                }`}
                            >
                                {question.title}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* AI 분석 결과 */}
            {selectedQuestionId && analysisResult?.questionPurpose && (
                <div className="w-80 p-5 bg-white rounded-xl shadow-[0px_5px_15px_0px_rgba(0,0,0,0.04)] outline outline-1 outline-gray-50">
                    <div className="pb-4 border-b border-gray-200 flex items-center gap-2">
                        <span className="text-blue-500 text-base">🤖</span>
                        <h2 className="text-neutral-800 text-base font-bold">AI 분석 결과</h2>
                    </div>
                    <div className="mt-3.5">
                        <span className="text-blue-500 font-bold">질문 의도: </span>
                        <span className="text-neutral-700">{analysisResult.questionPurpose}</span>
                    </div>
                </div>
            )}

            {/* 추천 글 구조 */}
            {selectedQuestionId && analysisResult?.structure && (
                <div className="w-80 p-5 bg-white rounded-xl shadow-[0px_5px_15px_0px_rgba(0,0,0,0.04)] outline outline-1 outline-gray-50">
                    <div className="pb-4 border-b border-gray-200 flex items-center gap-2">
                        <span className="text-neutral-800 text-base">📝</span>
                        <h2 className="text-neutral-800 text-base font-bold">추천 글 구조</h2>
                    </div>
                    <div className="mt-3.5 flex flex-col gap-2.5">
                        {analysisResult.structure.map((item, index) => (
                            <div key={index} className="text-neutral-700 text-sm">
                                {index + 1}. {item}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
