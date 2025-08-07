'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { FaCheckCircle, FaEdit, FaChevronRight } from 'react-icons/fa';
import { Question } from '@/lib/store';

interface QuestionListProps {
    questions: Question[];
    selectedQuestionId: string | null;
    onQuestionSelect: (id: string) => void;
}

const QuestionList: React.FC<QuestionListProps> = ({ questions, selectedQuestionId, onQuestionSelect }) => {
    // 질문 길이에 따라 축약하는 함수
    // truncateQuestion 함수 수정
    const truncateQuestion = (text: string) => {
        if (!text || typeof text !== 'string') return '';
        return text.length > 50 ? `${text.substring(0, 50)}...` : text;
    };

    // 현재 질문 작성 상태를 확인하는 함수
    const getCompletionStatus = (question: Question) => {
        const hasOriginal = question.original && question.original.length > 0;
        const hasAi = question.ai && question.ai.length > 0;

        if (hasOriginal && hasAi) {
            return { status: 'completed', label: '완료' };
        } else if (hasOriginal || hasAi) {
            return { status: 'partial', label: '진행 중' };
        }
        return { status: 'empty', label: '미작성' };
    };

    // 목록 애니메이션 효과
    const listVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.05,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0 },
    };

    return (
        <div className="w-full">
            <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200">자기소개서 문항 목록</h3>

            {questions.length === 0 ? (
                <div className="p-6 bg-gray-50 dark:bg-gray-800 rounded-lg text-center text-gray-500 dark:text-gray-400">
                    등록된 문항이 없습니다.
                </div>
            ) : (
                <motion.ul variants={listVariants} initial="hidden" animate="visible" className="space-y-2">
                    {questions.map((question, index) => {
                        const { status, label } = getCompletionStatus(question);
                        const isSelected = selectedQuestionId === question.id;

                        return (
                            <motion.li
                                key={`question-${question.id || index}`}
                                variants={itemVariants}
                                whileHover={{ scale: 1.01 }}
                                className={`
                  border dark:border-gray-700 rounded-lg overflow-hidden cursor-pointer
                  ${isSelected ? 'ring-2 ring-blue-500' : ''}
                  ${
                      status === 'completed'
                          ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                          : status === 'partial'
                          ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
                          : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                  }
                `}
                                onClick={() => question.id && onQuestionSelect(question.id)}
                            >
                                <div className="p-4">
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1">
                                            <h4 className="font-medium text-gray-800 dark:text-gray-200 mb-1">
                                                {truncateQuestion(question.title)}
                                            </h4>
                                            <div className="flex items-center text-sm">
                                                {status === 'completed' && (
                                                    <span className="flex items-center text-green-600 dark:text-green-400">
                                                        <FaCheckCircle className="w-3.5 h-3.5 mr-1" />
                                                        {label}
                                                    </span>
                                                )}
                                                {status === 'partial' && (
                                                    <span className="flex items-center text-yellow-600 dark:text-yellow-400">
                                                        <FaEdit className="w-3.5 h-3.5 mr-1" />
                                                        {label}
                                                    </span>
                                                )}
                                                {status === 'empty' && (
                                                    <span className="text-gray-500 dark:text-gray-400">{label}</span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="ml-2">
                                            <FaChevronRight
                                                className={`w-4 h-4 ${
                                                    isSelected
                                                        ? 'text-blue-500 dark:text-blue-400'
                                                        : 'text-gray-400 dark:text-gray-600'
                                                }`}
                                            />
                                        </div>
                                    </div>

                                    {/* 간략한 내용 미리보기 (선택 사항) */}
                                    {isSelected && question.ai && question.ai.length > 0 && (
                                        <div className="mt-2 pt-2 border-t dark:border-gray-700">
                                            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                                                {question.ai[question.ai.length - 1].content}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </motion.li>
                        );
                    })}
                </motion.ul>
            )}
        </div>
    );
};

export default QuestionList;
