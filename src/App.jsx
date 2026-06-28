import { useState, useRef, useCallback } from 'react';
import ChatHeader from './components/ChatHeader';
import MessageList from './components/MessageList';
import ChatInput from './components/ChatInput';
import ApiKeyBanner from './components/ApiKeyBanner';
import ScrollToBottomButton from './components/ScrollToBottomButton';
import { sendMessage, validateApiKey } from './services/geminiService';
import { useSmartScroll } from './hooks/useSmartScroll';
import './App.css';

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content: `Welcome to **DSA Interview Chatbot**! I'm your coding interview assistant.

Ask me anything about:
- Data Structures & Algorithms
- Dynamic Programming, Graphs, Trees
- System Design basics
- Web development (React, Node.js, etc.)
- Code review & optimization

**Try asking:**
- "Explain two sum problem in Java"
- "How does binary search work?"
- "Review my bubble sort code"
- "What is the difference between BFS and DFS?"`,
};

const SUGGESTIONS = [
  'Explain two sum in Java',
  'What is dynamic programming?',
  'Reverse a linked list — optimal approach',
  'Difference between REST and GraphQL',
];

function App() {
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingId, setStreamingId] = useState(null);
  const abortControllerRef = useRef(null);
  const apiKeyStatus = validateApiKey();

  const { containerRef, showScrollBtn, scrollToBottom, handleScroll } =
    useSmartScroll([messages]);

  const runGeneration = useCallback(
    async (conversation, assistantId) => {
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsLoading(true);
      setStreamingId(assistantId);

      try {
        await sendMessage(
          conversation,
          (partial) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, content: partial, isStreaming: true }
                  : m
              )
            );
          },
          { signal: controller.signal }
        );

        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, isStreaming: false } : m
          )
        );
      } catch (err) {
        if (err.name === 'AbortError') {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content: m.content
                      ? `${m.content}\n\n---\n*Generation stopped.*`
                      : '*Generation stopped.*',
                    isStreaming: false,
                    isStopped: true,
                  }
                : m
            )
          );
        } else {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content: err.message,
                    isStreaming: false,
                    isError: true,
                  }
                : m
            )
          );
        }
      } finally {
        setIsLoading(false);
        setStreamingId(null);
        abortControllerRef.current = null;
      }
    },
    []
  );

  const startAssistantResponse = useCallback(
    async (baseMessages) => {
      const assistantId = `assistant-${Date.now()}`;
      const placeholder = {
        id: assistantId,
        role: 'assistant',
        content: '',
        isStreaming: true,
      };

      setMessages([...baseMessages, placeholder]);
      scrollToBottom('smooth');

      const conversation = baseMessages.filter((m) => m.id !== 'welcome');
      await runGeneration(conversation, assistantId);
    },
    [runGeneration, scrollToBottom]
  );

  const handleSend = async (text) => {
    const trimmed = (text ?? input).trim();
    if (!trimmed || isLoading || !apiKeyStatus.valid) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const updatedMessages = [...messages, userMessage];
    setInput('');
    await startAssistantResponse(updatedMessages);
  };

  const handleStop = () => {
    abortControllerRef.current?.abort();
  };

  const handleEdit = (userMessageId) => {
    if (isLoading) return;

    const index = messages.findIndex((m) => m.id === userMessageId);
    if (index === -1) return;

    const userMsg = messages[index];
    setInput(userMsg.content);
    setMessages(messages.slice(0, index));
  };

  const handleRegenerate = async (assistantMessageId) => {
    if (isLoading) return;

    const index = messages.findIndex((m) => m.id === assistantMessageId);
    if (index <= 0) return;

    const trimmedMessages = messages.slice(0, index);
    const hasUserMessage = trimmedMessages.some((m) => m.role === 'user');
    if (!hasUserMessage) return;

    setMessages(trimmedMessages);
    await startAssistantResponse(trimmedMessages);
  };

  const handleClear = () => {
    if (isLoading) handleStop();
    setMessages([WELCOME_MESSAGE]);
    setInput('');
  };

  return (
    <div className="app-shell">
      <div className="app">
        <ChatHeader onClear={handleClear} messageCount={messages.length} />
        {!apiKeyStatus.valid && <ApiKeyBanner error={apiKeyStatus.error} />}

        <div className="chat-body">
          <main
            className="chat-main"
            ref={containerRef}
            onScroll={handleScroll}
          >
            <MessageList
              messages={messages}
              isLoading={isLoading}
              streamingId={streamingId}
              onEdit={handleEdit}
              onRegenerate={handleRegenerate}
            />
          </main>

          <ScrollToBottomButton
            visible={showScrollBtn}
            onClick={() => scrollToBottom('smooth')}
          />
        </div>

        {!isLoading && messages.length <= 1 && (
          <div className="suggestions">
            <p className="suggestions-label">Quick start</p>
            <div className="suggestions-list">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  className="suggestion-chip"
                  onClick={() => handleSend(s)}
                  disabled={!apiKeyStatus.valid}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <ChatInput
          value={input}
          onChange={setInput}
          onSend={() => handleSend()}
          onStop={handleStop}
          disabled={!apiKeyStatus.valid}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}

export default App;
