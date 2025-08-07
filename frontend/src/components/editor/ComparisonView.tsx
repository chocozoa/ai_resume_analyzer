'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { FaEdit, FaLightbulb, FaCheckCircle } from 'react-icons/fa';
import { Question } from '@/lib/store';

interface ComparisonViewProps {
    question: Question;
    onEditClick: (field: 'original' | 'improved') => void;
}

export default function ComparisonView({ question, onEditClick }: ComparisonViewProps) {
    // 안전하게 데이터 추출
    const originalContent = question.original?.[question.original.length - 1]?.content || '';
    const improvedContent = question.ai?.[question.ai.length - 1]?.content || '';

    // 구조화된 데이터 처리 함수
    const getStructureItems = (structure: any): string[] => {
        if (!structure) return [];
        if (Array.isArray(structure)) return structure;
        if (typeof structure === 'string') return structure.split('\n');
        return [];
    };

    // 분석 데이터 안전하게 추출
    const analysisData = {
        questionPurpose: question.questionPurpose || '질문 의도 분석 중...',
        oneLineAnswer: question.oneLineAnswer || '핵심 답변 생성 중...',
        structure: getStructureItems(question.analysis?.structure),
        keywords: (question.analysis?.keywords || []) as string[],
        tone: question.analysis?.tone || '글의 톤 분석 중...',
        improvement: question.analysis?.improvement || '개선 포인트 분석 중...',
        matchedActivity: (question.matchedActivity || []) as string[],
    };

    return (
        <div className="space-y-6">
            {/* 질문 의도 및 구조 분석 */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">질문 분석</h3>
                <div className="space-y-4">
                    <div>
                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">질문 의도</h4>
                        <p className="mt-1 text-gray-600 dark:text-gray-400">{analysisData.questionPurpose}</p>
                    </div>
                    <div>
                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">핵심 답변</h4>
                        <p className="mt-1 text-gray-600 dark:text-gray-400">{analysisData.oneLineAnswer}</p>
                    </div>
                    <div>
                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">답변 구조</h4>
                        <ul className="mt-2 space-y-2">
                            {analysisData.structure.length > 0 ? (
                                analysisData.structure.map((item: string, index: number) => (
                                    <li key={index} className="flex items-start space-x-2">
                                        <FaCheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                                        <span className="text-gray-600 dark:text-gray-400">{item}</span>
                                    </li>
                                ))
                            ) : (
                                <li className="text-gray-500">답변 구조 분석 중...</li>
                            )}
                        </ul>
                    </div>
                </div>
            </div>

            {/* 답변 비교 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 원본 답변 */}
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">원본 답변</h3>
                        <button
                            onClick={() => onEditClick('original')}
                            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                        >
                            <FaEdit className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="prose dark:prose-invert max-w-none">{originalContent}</div>
                </div>

                {/* 개선된 답변 */}
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">개선된 답변</h3>
                        <button
                            onClick={() => onEditClick('improved')}
                            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                        >
                            <FaEdit className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="prose dark:prose-invert max-w-none">{improvedContent}</div>
                </div>
            </div>

            {/* 분석 결과 */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">답변 분석</h3>
                <div className="space-y-4">
                    <div>
                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">주요 키워드</h4>
                        <div className="mt-2 flex flex-wrap gap-2">
                            {analysisData.keywords.length > 0 ? (
                                analysisData.keywords.map((keyword, index) => (
                                    <span
                                        key={index}
                                        className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm"
                                    >
                                        {keyword}
                                    </span>
                                ))
                            ) : (
                                <span className="text-gray-500">키워드 분석 중...</span>
                            )}
                        </div>
                    </div>
                    <div>
                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">글의 톤</h4>
                        <p className="mt-1 text-gray-600 dark:text-gray-400">{analysisData.tone}</p>
                    </div>
                    <div>
                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">개선 포인트</h4>
                        <p className="mt-1 text-gray-600 dark:text-gray-400">{analysisData.improvement}</p>
                    </div>
                </div>
            </div>

            {/* 매칭된 활동 */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">매칭된 활동</h3>
                <ul className="space-y-3">
                    {analysisData.matchedActivity.length > 0 ? (
                        analysisData.matchedActivity.map((activity, index) => (
                            <li key={index} className="flex items-start space-x-3">
                                <FaLightbulb className="w-5 h-5 text-yellow-500 mt-0.5" />
                                <span className="text-gray-600 dark:text-gray-400">{activity}</span>
                            </li>
                        ))
                    ) : (
                        <li className="text-gray-500">활동 매칭 분석 중...</li>
                    )}
                </ul>
            </div>
        </div>
    );
}
