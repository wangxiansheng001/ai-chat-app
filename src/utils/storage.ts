import type { AppConfig, Message } from "../types";
import { STORAGE_KEYS } from "../types";

//保存消息到本地
// export const saveMessageToStorage = (messages: Message[]): void => {
//     try {
//         const messagesToSave = messages.map(msg => ({
//             ...msg,
//             timestamp: msg.timestamp.toISOString() //转换日期为字符串以便存储
//         }))
//         localStorage.setItem(STORAGE_KEYS.CHAT_MESSAGES, JSON.stringify(messagesToSave))
//     } catch (error) {
//         console.error("保存消息到本地存储失败:", error);

//     }
// }
// 保存消息到本地存储
export const saveMessagesToStorage = (messages: Message[]): void => {
    try {
        const messagesToSave = messages.map(msg => ({
            ...msg,
            timestamp: msg.timestamp.toISOString() // 转换日期为字符串以便存储
        }));
        localStorage.setItem(STORAGE_KEYS.CHAT_MESSAGES, JSON.stringify(messagesToSave));
    } catch (error) {
        console.error("保存消息到本地存储失败:", error);
    }
};

// 从本地存储加载消息

export const loadMessagesFromStorage = (): Message[] => {
    try {
        const storedMessages = localStorage.getItem(STORAGE_KEYS.CHAT_MESSAGES)

        if (!storedMessages) return [];
        const parsedMessages = JSON.parse(storedMessages);
        return parsedMessages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp)// 转换回Date对象

        }))
    } catch (error) {
        console.error("从本地存储加载消息失败:", error);
        return [];
    }

}

// 清除所有聊天记录
export const clearChatHistory = (): void => {
    try {
        localStorage.removeItem(STORAGE_KEYS.CHAT_MESSAGES);
    } catch (error) {
        console.error("清除聊天记录失败:", error);
    }
};

// 检查本地存储是否可用
export const isStorageAvailable = (): boolean => {
    try {
        const test = 'test';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
    } catch (e) {
        return false;
    }
};

// 保存应用配置
export const saveConfigToStorage = (config: AppConfig): void => {
    try {
        localStorage.setItem('app_config', JSON.stringify(config));
    } catch (error) {
        console.error("保存配置到本地存储失败:", error);
    }
};

// 加载应用配置
export const loadConfigFromStorage = (): AppConfig => {
    try {
        const storedConfig = localStorage.getItem('app_config');
        if (!storedConfig) return {} as AppConfig;

        return JSON.parse(storedConfig);
    } catch (error) {
        console.error("从本地存储加载配置失败:", error);
        return {} as AppConfig;
    }
};