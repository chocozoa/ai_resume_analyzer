import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * 클래스 이름을 병합하는 유틸리티 함수
 * clsx와 tailwind-merge를 함께 사용하여 클래스 충돌 없이 병합합니다.
 */
export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}
