

// DeepSeek API服务模块
export interface AIMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}


// 发送消息到DeepSeek API
export const sendMessageToAI = async (messages: AIMessage[]): Promise<string> => {
    try {
        const apiKey = import.meta.env.VITE_DEEPSEEK_API_KEY;
        let apiUrl = import.meta.env.VITE_DEEPSEEK_API_BASE_URL || 'https://deepseek-worker.903787149.workers.dev';
        // console.log("deepseek error:", process.env.NODE_ENV)
        if (process.env.NODE_ENV === 'development') {
            apiUrl = ''
        }
        // if (!apiKey) {
        //     throw new Error("DeepSeek API密钥未配置，请在.env.local文件中设置VITE_DEEPSEEK_API_KEY");
        // }

        const response = await fetch(`${apiUrl}/api`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model: "deepseek-chat",
                messages: messages,
                max_tokens: 2000,
                temperature: 0.7,
                stream: false
            })
        });
        console.log("deepseek error: response", response)

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error?.message || `API请求失败: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        // console.log("deepseek error: response2", data)
        return data.choices[0]?.message?.content || "抱歉，我没有得到响应。";
    } catch (error) {
        console.error("DeepSeek API错误:", error);

        if (error instanceof Error) {
            if (error.message.includes('API密钥')) {
                throw new Error("DeepSeek API密钥未配置或无效，请检查.env.local文件");
            }
            throw error;
        }

        throw new Error("无法连接到AI服务，请检查网络连接和API配置。");
    }
};

// 创建系统提示
export const createSystemPrompt = (): AIMessage => {
    return {
        role: 'system',
        content: `你是一个有帮助的AI助手。请用中文回答用户的问题，保持友好、专业且简洁。
    你可以回答问题、提供建议、进行简单计算或聊天。如果遇到不知道答案的问题，请诚实地告知用户。`
    };
};