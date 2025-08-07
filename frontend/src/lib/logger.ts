/**
 * 로깅 유틸리티
 * 애플리케이션의 다양한 활동을 추적하고 디버깅하기 위한 로깅 함수들을 제공합니다.
 */
'use client';

// 로그 레벨 타입
type LogLevel = 'info' | 'warn' | 'error' | 'debug';

// 로그 스타일 설정
const LOG_STYLES = {
    info: 'color: #2563eb; font-weight: bold;',
    error: 'color: #dc2626; font-weight: bold;',
    debug: 'color: #0891b2; font-weight: bold;',
    warn: 'color: #ca8a04; font-weight: bold;',
};

// 개발 모드 여부 확인
const isDev = process.env.NODE_ENV === 'development';

// 로그 정보 인터페이스
interface LogInfo {
    timestamp: string;
    level: LogLevel;
    message: string;
    data?: any;
}

// 상수 정의
const PERSIST_LOGS = true; // 로그를 로컬 스토리지에 저장할지 여부
const MAX_LOGS = 1000; // 최대 로그 개수
const LOG_STORAGE_KEY = 'app_logs'; // 로컬 스토리지 키

// 로그 저장 함수
const saveLog = (logInfo: LogInfo): void => {
    if (!PERSIST_LOGS) return;

    try {
        const storedLogs = localStorage.getItem(LOG_STORAGE_KEY);
        const logs: LogInfo[] = storedLogs ? JSON.parse(storedLogs) : [];

        // 최대 로그 개수 제한
        if (logs.length >= MAX_LOGS) {
            logs.pop(); // 가장 오래된 로그 제거
        }

        logs.unshift(logInfo); // 새 로그를 배열 앞에 추가
        localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(logs));
    } catch (error) {
        console.error('로그 저장 실패:', error);
    }
};

// 로그 생성 함수
const createLog = (level: LogLevel, message: string, data?: any): LogInfo => {
    const logInfo: LogInfo = {
        timestamp: new Date().toISOString(),
        level,
        message,
        data,
    };

    saveLog(logInfo);
    return logInfo;
};

// 로그 조회 함수
export const getLogs = (): LogInfo[] => {
    try {
        const storedLogs = localStorage.getItem(LOG_STORAGE_KEY);
        return storedLogs ? JSON.parse(storedLogs) : [];
    } catch (error) {
        console.error('로그 조회 실패:', error);
        return [];
    }
};

// 로그 초기화 함수
export const clearLogs = (): void => {
    try {
        localStorage.removeItem(LOG_STORAGE_KEY);
    } catch (error) {
        console.error('로그 초기화 실패:', error);
    }
};

// 환경 변수 또는 로컬 스토리지에서 로깅 활성화 여부 확인
const isLoggingEnabled =
    process.env.NEXT_PUBLIC_ENABLE_LOGGING !== 'false' || localStorage.getItem('enable_logging') === 'true';

// 로그 레벨별 활성화 여부
const logLevelsEnabled: Record<LogLevel, boolean> = {
    info: process.env.NEXT_PUBLIC_LOG_LEVEL_INFO !== 'false',
    warn: process.env.NEXT_PUBLIC_LOG_LEVEL_WARN !== 'false',
    error: process.env.NEXT_PUBLIC_LOG_LEVEL_ERROR !== 'false',
    debug: process.env.NODE_ENV === 'development' || localStorage.getItem('enable_debug_logs') === 'true',
};

/**
 * 로그 메시지를 포맷팅하고 콘솔에 출력합니다.
 */
function log(level: LogLevel, message: string, data?: any): void {
    if (!isLoggingEnabled || !logLevelsEnabled[level]) return;

    const timestamp = new Date().toISOString();
    const formattedMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}`;

    switch (level) {
        case 'info':
            if (data) {
                console.info(formattedMessage, data);
            } else {
                console.info(formattedMessage);
            }
            break;
        case 'warn':
            if (data) {
                console.warn(formattedMessage, data);
            } else {
                console.warn(formattedMessage);
            }
            break;
        case 'error':
            if (data) {
                console.error(formattedMessage, data);
            } else {
                console.error(formattedMessage);
            }
            break;
        case 'debug':
            if (data) {
                console.debug(formattedMessage, data);
            } else {
                console.debug(formattedMessage);
            }
            break;
    }
}

/**
 * 정보 로그를 출력합니다.
 */
export function infoLog(message: string, data?: any): void {
    log('info', message, data);
}

/**
 * 경고 로그를 출력합니다.
 */
export function warnLog(message: string, data?: any): void {
    log('warn', message, data);
}

/**
 * 에러 로그를 출력합니다.
 */
export function errorLog(message: string, data?: any): void {
    log('error', message, data);
}

/**
 * 디버그 로그를 출력합니다.
 */
export function debugLog(message: string, data?: any): void {
    log('debug', message, data);
}

/**
 * 사용자 액션을 로깅합니다.
 */
export function actionLog(action: string, details?: any): void {
    log('info', `User Action: ${action}`, details);
}

/**
 * 성능 메트릭을 로깅합니다.
 */
export function performanceLog(operation: string, durationMs: number, metadata?: any): void {
    log('info', `Performance: ${operation} took ${durationMs}ms`, metadata);
}

// 로깅 유틸리티 내보내기
export default {
    info: infoLog,
    warn: warnLog,
    error: errorLog,
    debug: debugLog,
    action: actionLog,
    performance: performanceLog,
    getLogs,
    clearLogs,
};
