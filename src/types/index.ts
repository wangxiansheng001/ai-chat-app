export interface Message {
    id: string;
    text: string;
    sender: 'user' | 'ai';
    timestamp: Date;
    isError?: boolean;
}

export interface ChatWindowProps {
    title?: string;
    initialMessages?: Message[];
}

// 本地存储键名
export const STORAGE_KEYS = {
    CHAT_MESSAGES: 'chat_messages',
    CHAT_SESSION: 'chat_session'
} as const;

// 应用配置
export interface AppConfig {
    apiProvider: 'deepseek' | 'openai';
    model: string;
    maxTokens: number;
    temperature: number;
}

export const DEFAULT_CONFIG: AppConfig = {
    apiProvider: 'deepseek',
    model: 'deepseek-chat',
    maxTokens: 2000,
    temperature: 0.7
};