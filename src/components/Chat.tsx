import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { runSse } from '../services/agentService';
import { getSession } from '../services/sessionService';
import { AgentRunRequest } from '../models/AgentRunRequest';
import FunctionCallDisplay from './FunctionCallDisplay';
import './Chat.css';

interface Message {
  role: 'user' | 'bot';
  text: string;
  author: string;
}

interface ChatProps {
  appName: string;
  sessionId: string;
}

const Chat: React.FC<ChatProps> = ({ appName, sessionId }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadSessionHistory = async () => {
      if (!sessionId) return;
      try {
        const session = await getSession('user', appName, sessionId);
        if (session && session.events && Array.isArray(session.events)) {
          const formattedMessages = session.events
            .map((event: any) => {
              const author = event.author || (event.role === 'user' ? 'User' : 'Model');
              let text = '';

              if (event.content?.parts && Array.isArray(event.content.parts)) {
                text = event.content.parts
                  .map((part: any) => {
                    if (part.text) {
                      return part.text;
                    }
                    if (part.functionCall) {
                      return `Function Call: ${part.functionCall.name}\n${JSON.stringify(
                        part.functionCall.args,
                        null,
                        2
                      )}`;
                    }
                    return '';
                  })
                  .join('\n');
              }

              if (!text) return null;

              const role = author.toLowerCase() === 'user' ? 'user' : 'bot';
              return { role, text, author };
            })
            .filter((msg): msg is Message => msg !== null);

          setMessages(formattedMessages);
        }
      } catch (error) {
        console.error('Failed to load session history:', error);
      }
    };
    loadSessionHistory();
  }, [appName, sessionId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleFileUpload = (files: FileList | null) => {
    if (files && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileContent = e.target?.result;
        // TODO: Send the file content to the backend
        console.log('File content:', fileContent);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async () => {
    if (input.trim()) {
      const userMessage: Message = { role: 'user', text: input, author: 'User' };
      setMessages((prev) => [...prev, userMessage]);
      setInput('');
      setIsThinking(true);

      const req: AgentRunRequest = {
        appName,
        userId: 'user',
        sessionId,
        newMessage: {
          role: 'user',
          parts: [{ text: input }],
        },
        streaming: true,
        stateDelta: null,
      };

      let botMessage: Message = { role: 'bot', text: '', author: 'Model' };

      try {
        const response = await runSse(req);
        const data = JSON.parse(response);
        if (data.content && data.content.parts) {
          const text = data.content.parts.map((part: any) => part.text).join('');
          botMessage.text += text;
          setMessages((prev) => {
            const lastMessage = prev[prev.length - 1];
            if (lastMessage && lastMessage.role === 'bot') {
              return [...prev.slice(0, -1), botMessage];
            } else {
              return [...prev, botMessage];
            }
          });
        }
      } catch (e) {
        console.error('Error parsing chunk', e);
      } finally {
        setIsThinking(false);
      }
    }
  };

  return (
    <div className="chat-container">
      <div className="message-list">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.role}`}>
            <div className="message-author">{msg.author}</div>
            <div className="message-content">
              {msg.text.startsWith('Function Call:') ? (
                <FunctionCallDisplay text={msg.text} />
              ) : (
                <ReactMarkdown>{msg.text}</ReactMarkdown>
              )}
            </div>
          </div>
        ))}
        {isThinking && (
          <div className="message bot">
            <div className="message-author">Model</div>
            <div className="thinking-animation">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="chat-input-container">
        <input
          type="file"
          id="file-input"
          style={{ display: 'none' }}
          onChange={(e) => handleFileUpload(e.target.files)}
        />
        <button onClick={() => document.getElementById('file-input')?.click()}>Upload</button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type a message..."
        />
        <button onClick={handleSend}>Send</button>
      </div>
    </div>
  );
};

export default Chat;