import React from 'react';

const TypingIndicator: React.FC = () => {
    return (
        <div className="message ai">
            <div className="message-avatar">AI</div>
            <div className="message-content">
                <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        </div>
    );
};

export default TypingIndicator;