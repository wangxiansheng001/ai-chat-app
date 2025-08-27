import React from 'react';
import type { Message } from '../types';
import { AlertCircle } from 'lucide-react';

interface MessageBubbleProps {
    message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
    const isUser = message.sender === 'user';
    const isError = message.isError;

    return (
        <div className={`message ${isUser ? 'user' : 'ai'}`}>
            <div className="message-avatar">
                {isUser ? '您' : 'AI'}
            </div>
            <div className="message-content">
                {isError && (
                    <div className="error-indicator">
                        <AlertCircle size={16} />
                        <span>错误</span>
                    </div>
                )}
                <p>{message.text}</p>
                <span className="timestamp">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
            </div>
        </div>
    );
};

export default MessageBubble;