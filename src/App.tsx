
import ChatWindow from './components/ChatWindow';
import './App.css';

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>AI聊天窗口</h1>
        <p>基于deepseek构建的AI聊天界面</p>
      </header>

      <main className="app-main">
        <ChatWindow />
      </main>

      <footer className="app-footer">
        <p>使用说明: 输入消息并与AI助手交流，AI可以回答简单问题</p>
      </footer>
    </div>
  );
}

export default App;