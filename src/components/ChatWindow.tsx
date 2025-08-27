import React, { useState, useRef, useEffect } from 'react';
import { type Message, type AppConfig, DEFAULT_CONFIG } from '../types';
import { sendMessageToAI, createSystemPrompt, type AIMessage } from '../services/deepseekService';
import { saveMessagesToStorage, loadMessagesFromStorage, clearChatHistory, isStorageAvailable, saveConfigToStorage, loadConfigFromStorage } from '../utils/storage';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import ConfigModal from './ConfigModal';
import { Send, Moon, Sun, Trash2, Download, Upload, Settings } from 'lucide-react';

const ChatWindow: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [darkMode, setDarkMode] = useState(false);
    const [storageAvailable, setStorageAvailable] = useState(true);
    const [isConfigOpen, setIsConfigOpen] = useState(false);
    const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // 初始化 - 检查存储可用性并加载消息和配置
    useEffect(() => {
        const storageCheck = isStorageAvailable();
        setStorageAvailable(storageCheck);

        // 加载配置
        const savedConfig = loadConfigFromStorage();
        setConfig({ ...DEFAULT_CONFIG, ...savedConfig });

        if (storageCheck) {
            const savedMessages = loadMessagesFromStorage();
            if (savedMessages.length > 0) {
                setMessages(savedMessages);
            } else {
                // 如果没有保存的消息，显示欢迎消息
                const welcomeMessage: Message = {
                    id: 'welcome',
                    text: '您好！我是AI助手，请问有什么可以帮您？',
                    sender: 'ai',
                    timestamp: new Date()
                };
                setMessages([welcomeMessage]);
            }
        } else {
            // 本地存储不可用时的处理
            console.warn('本地存储不可用，消息将不会被保存');
            const welcomeMessage: Message = {
                id: 'welcome',
                text: '您好！我是AI助手。注意：本地存储不可用，您的消息不会被保存。',
                sender: 'ai',
                timestamp: new Date(),
                isError: true
            };
            setMessages([welcomeMessage]);
        }
    }, []);

    // 保存消息到本地存储
    useEffect(() => {
        if (storageAvailable && messages.length > 0) {
            saveMessagesToStorage(messages);
        }
    }, [messages, storageAvailable]);

    // 保存配置到本地存储
    useEffect(() => {
        if (storageAvailable) {
            saveConfigToStorage(config);
        }
    }, [config, storageAvailable]);

    // 处理发送消息
    const handleSendMessage = async () => {
        if (inputText.trim() === '' || isLoading) return;

        // 添加用户消息
        const userMessage: Message = {
            id: Date.now().toString(),
            text: inputText,
            sender: 'user',
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInputText('');
        setIsLoading(true);

        try {
            // 准备发送给AI的消息
            const aiMessages: AIMessage[] = [createSystemPrompt()];

            // 添加历史消息（仅限最近的10条以减少token使用）
            const recentMessages = messages.slice(-10);
            recentMessages.forEach(msg => {
                aiMessages.push({
                    role: msg.sender === 'user' ? 'user' : 'assistant',
                    content: msg.text
                });
            });

            // 添加当前用户消息
            aiMessages.push({
                role: 'user',
                content: inputText
            });

            // 获取AI响应
            const aiResponse = await sendMessageToAI(aiMessages);

            const aiMessage: Message = {
                id: Date.now().toString(),
                text: aiResponse,
                sender: 'ai',
                timestamp: new Date()
            };

            setMessages(prev => [...prev, aiMessage]);
        } catch (error) {
            console.error("AI请求失败:", error);

            const errorMessage: Message = {
                id: Date.now().toString(),
                text: error instanceof Error ? error.message : "抱歉，发生了未知错误。",
                sender: 'ai',
                timestamp: new Date(),
                isError: true
            };

            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    // 处理清除聊天记录
    const handleClearChat = () => {
        if (window.confirm("确定要清除所有聊天记录吗？此操作不可撤销。")) {
            clearChatHistory();
            setMessages([]);

            // 添加新的欢迎消息
            const welcomeMessage: Message = {
                id: 'welcome',
                text: '聊天记录已清除。请问有什么可以帮您？',
                sender: 'ai',
                timestamp: new Date()
            };
            setMessages([welcomeMessage]);
        }
    };

    // 导出聊天记录
    const exportChat = () => {
        const chatData = JSON.stringify({
            messages: messages,
            exportedAt: new Date().toISOString(),
            version: '1.0'
        }, null, 2);

        const blob = new Blob([chatData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `chat-history-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    // 导入聊天记录
    const importChat = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const content = e.target?.result as string;
                const importedData = JSON.parse(content);

                // 验证导入的数据
                if (Array.isArray(importedData.messages) && importedData.messages.every((msg: any) =>
                    msg.id && msg.text && msg.sender && msg.timestamp
                )) {
                    // 转换时间戳字符串回Date对象
                    const messagesWithDates = importedData.messages.map((msg: any) => ({
                        ...msg,
                        timestamp: new Date(msg.timestamp)
                    }));

                    setMessages(messagesWithDates);
                    alert('聊天记录导入成功！');
                } else {
                    throw new Error('无效的聊天记录格式');
                }
            } catch (error) {
                console.error('导入聊天记录失败:', error);
                alert('导入聊天记录失败，文件格式可能不正确。');
            }
        };
        reader.readAsText(file);

        // 重置input值以允许再次选择同一文件
        event.target.value = '';
    };

    // 处理配置保存
    const handleSaveConfig = (newConfig: AppConfig) => {
        setConfig(newConfig);
    };

    // 处理输入框按键
    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    // 滚动到底部
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [darkMode]);

    return (
        <div className="chat-container">
            <div className="chat-header">
                <h2>AI聊天助手 (DeepSeek)</h2>
                <div className="header-controls">
                    <div className="status">
                        <span className="status-indicator"></span>
                        <span>在线</span>
                    </div>
                    <div className="chat-actions">
                        <button
                            className="icon-button"
                            onClick={exportChat}
                            title="导出聊天记录"
                        >
                            <Download size={18} />
                        </button>
                        <label className="icon-button" title="导入聊天记录">
                            <Upload size={18} />
                            <input
                                type="file"
                                accept=".json"
                                onChange={importChat}
                                style={{ display: 'none' }}
                            />
                        </label>
                        <button
                            className="icon-button"
                            onClick={handleClearChat}
                            title="清除聊天记录"
                        >
                            <Trash2 size={18} />
                        </button>
                        <button
                            className="icon-button"
                            onClick={() => setIsConfigOpen(true)}
                            title="配置"
                        >
                            <Settings size={18} />
                        </button>
                        <button
                            className="icon-button"
                            onClick={() => setDarkMode(!darkMode)}
                            title="切换主题"
                        >
                            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
                        </button>
                    </div>
                </div>
            </div>

            <div className="messages-container">
                {messages.map((message) => (
                    <MessageBubble key={message.id} message={message} />
                ))}
                {isLoading && <TypingIndicator />}
                <div ref={messagesEndRef} />
            </div>

            <div className="input-area">
                <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="输入消息..."
                    disabled={isLoading}
                    rows={1}
                />
                <button
                    onClick={handleSendMessage}
                    disabled={isLoading || inputText.trim() === ''}
                    className="send-button"
                >
                    <Send size={18} />
                </button>
            </div>

            {!storageAvailable && (
                <div className="storage-warning">
                    警告：本地存储不可用，您的消息将不会被保存。
                </div>
            )}

            <ConfigModal
                isOpen={isConfigOpen}
                onClose={() => setIsConfigOpen(false)}
                onSave={handleSaveConfig}
                currentConfig={config}
            />
        </div>
    );
};

export default ChatWindow;