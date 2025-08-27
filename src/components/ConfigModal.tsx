import React, { useState, useEffect } from 'react';
import type { AppConfig } from '../types';
import { X } from 'lucide-react';

interface ConfigModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (config: AppConfig) => void;
    currentConfig: AppConfig;
}

const ConfigModal: React.FC<ConfigModalProps> = ({ isOpen, onClose, onSave, currentConfig }) => {
    const [config, setConfig] = useState<AppConfig>(currentConfig);

    useEffect(() => {
        if (isOpen) {
            setConfig(currentConfig);
        }
    }, [isOpen, currentConfig]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(config);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal">
                <div className="modal-header">
                    <h3>AI配置</h3>
                    <button className="icon-button" onClick={onClose}>
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="config-form">
                    <div className="form-group">
                        <label>API提供商</label>
                        <select
                            value={config.apiProvider}
                            onChange={(e) => setConfig({ ...config, apiProvider: e.target.value as 'deepseek' | 'openai' })}
                        >
                            <option value="deepseek">DeepSeek</option>
                            <option value="openai">OpenAI</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>模型</label>
                        <input
                            type="text"
                            value={config.model}
                            onChange={(e) => setConfig({ ...config, model: e.target.value })}
                            placeholder="模型名称"
                        />
                    </div>

                    <div className="form-group">
                        <label>最大令牌数 (max_tokens)</label>
                        <input
                            type="number"
                            value={config.maxTokens}
                            onChange={(e) => setConfig({ ...config, maxTokens: parseInt(e.target.value) || 2000 })}
                            min="1"
                            max="4000"
                        />
                    </div>

                    <div className="form-group">
                        <label>温度 (temperature)</label>
                        <input
                            type="number"
                            value={config.temperature}
                            onChange={(e) => setConfig({ ...config, temperature: parseFloat(e.target.value) || 0.7 })}
                            min="0"
                            max="2"
                            step="0.1"
                        />
                        <div className="help-text">值越高回答越随机，值越低回答越确定</div>
                    </div>

                    <div className="modal-actions">
                        <button type="button" onClick={onClose} className="secondary-button">
                            取消
                        </button>
                        <button type="submit" className="primary-button">
                            保存
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ConfigModal;