import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { runSse } from '../services/agentService';
import { getSession } from '../services/sessionService';
import { AgentRunRequest } from '../models/AgentRunRequest';
import {
  Content,
  Event,
  FunctionCall,
  FunctionResponse,
  Part,
  SseEvent,
} from '../models/types';
import FunctionCallDisplay from './FunctionCallDisplay';
import './Chat.css';

type Message =
  | {
      role: 'user' | 'bot';
      type: 'text';
      text: string;
      author: string;
      id?: string;
      isPartial?: boolean;
      status?: 'thinking';
    }
  | {
      role: 'user' | 'bot';
      type: 'functionCall';
      functionCall: FunctionCall;
      author: string;
      id?: string;
      status?: 'in progress' | 'done';
    }
  | {
      role: 'user' | 'bot';
      type: 'functionResponse';
      functionResponse: FunctionResponse;
      author: string;
      id?: string;
      status?: 'done';
    }
  | {
      role: 'bot';
      type: 'error';
      text: string;
      author: string;
      status?: null;
    };

interface ChatProps {
  appName: string;
  sessionId: string;
  userId: string;
}

const Chat: React.FC<ChatProps> = ({ appName, sessionId, userId }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadSessionHistory = async () => {
      if (!sessionId || !userId) return;
      try {
        const session = await getSession(userId, appName, sessionId);
        if (session && session.events && Array.isArray(session.events)) {
          const formattedMessages = session.events
            .map((event: Event) => {
              const author = event.author || (event.content.role === 'user' ? 'User' : 'Model');
              const role = author.toLowerCase() === 'user' ? 'user' : 'bot';

              if (event.content?.parts) {
                const part = event.content.parts[0];
                if (part.text) {
                  return { role, type: 'text', text: part.text, author, id: event.id };
                } else if (part.functionCall) {
                  return {
                    role,
                    type: 'functionCall',
                    functionCall: part.functionCall,
                    author,
                    id: event.id,
                    status: 'done', 
                  } as Message;
                } 
              }
              return null;
            })
            .filter((msg) => msg !== null) as Message[];

          setMessages(formattedMessages);
        }
      } catch (error) {
        console.error('Failed to load session history:', error);
      }
    };
    loadSessionHistory();
  }, [appName, sessionId, userId]);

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
      const userMessage: Message = { role: 'user', type: 'text', text: input, author: 'User' };
      const thinkingMessage: Message = { role: 'bot', type: 'text', text: '', author: 'Model', status: 'thinking' };
      setMessages((prev) => [...prev, userMessage, thinkingMessage]);
      setInput('');

      const req: AgentRunRequest = {
        appName,
        userId,
        sessionId,
        newMessage: {
          role: 'user',
          parts: [{ text: input }],
        },
        streaming: true,
        stateDelta: {},
      };

      try {
        await runSse(req, (data: SseEvent) => {
          setMessages((prevMessages) => {
            const newMessages = [...prevMessages];
            const lastBotMessage = newMessages[newMessages.length - 1];

            if (data.content?.parts) {
              const part = data.content.parts[0];

              if (part.functionCall) {
                // If the last message was thinking, replace it with the function call.
                // Otherwise, add a new function call message.
                if (
                  lastBotMessage.type !== 'error' &&
                  lastBotMessage.status === 'thinking'
                ) {
                  newMessages[newMessages.length - 1] = {
                    role: 'bot',
                    type: 'functionCall',
                    functionCall: part.functionCall,
                    author: data.author || 'Model',
                    id: part.functionCall.id,
                    status: 'in progress',
                  };
                } else {
                  newMessages.push({
                    role: 'bot',
                    type: 'functionCall',
                    functionCall: part.functionCall,
                    author: data.author || 'Model',
                    id: part.functionCall.id,
                    status: 'in progress',
                  });
                }
              } else if (part.functionResponse) {
                // Find the corresponding function call message and update its status
                const funcCallIndex = newMessages.findIndex(
                  (msg) =>
                    msg.type === 'functionCall' &&
                    msg.id === part.functionResponse.id
                );
                if (funcCallIndex !== -1) {
                  newMessages[funcCallIndex].status = 'done';;
                }
              } else if (part.text) {
                // If the last message was thinking, replace it with the first text chunk.
                // If it's a partial text, append to the last text message.
                // Otherwise, add a new text message.
                if (
                  lastBotMessage.type !== 'error' &&
                  lastBotMessage.status === 'thinking'
                ) {
                  newMessages[newMessages.length - 1] = {
                    role: 'bot',
                    type: 'text',
                    text: part.text,
                    author: data.author || 'Model',
                    isPartial: data.partial,
                  };
                } else if (
                  lastBotMessage.type === 'text' &&
                  data.partial &&
                  lastBotMessage.isPartial
                ) {
                  lastBotMessage.text += part.text;
                } else {
                  newMessages.push({
                    role: 'bot',
                    type: 'text',
                    text: part.text,
                    author: data.author || 'Model',
                    isPartial: data.partial,
                  });
                }
              }
            }
            return [...newMessages];
          });
        });
      } catch (error) {
        console.error('SSE stream error:', error);
        // Handle error: update the last message to show an error state
        setMessages((prev) => {
          const newMessages = [...prev];
          const lastBotMessageIndex = newMessages.length - 1;
          if (
            lastBotMessageIndex >= 0 &&
            newMessages[lastBotMessageIndex].role === 'bot'
          ) {
            newMessages[lastBotMessageIndex] = {
              role: 'bot',
              type: 'error',
              text: 'Error: Could not get a response.',
              author: 'Model',
            };
          }
          return newMessages;
        });
      } finally {
        setIsThinking(false); // Always stop thinking when the stream ends (success or error)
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
              {msg.type !== 'error' && msg.status === 'thinking' ? (
                <div className="thinking-animation">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              ) : msg.type === 'functionCall' && msg.functionCall ? (
                <FunctionCallDisplay
                  functionCall={msg.functionCall}
                  status={msg.status}
                />
              ) : msg.type === 'error' ? (
                <div className="error-message">{msg.text}</div>
              ) : msg.type === 'text' ? (
                <ReactMarkdown>{msg.text}</ReactMarkdown>
              ) : null}
            </div>
          </div>
        ))}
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
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type a message..."
        />
        <button onClick={handleSend}>Send</button>
      </div>
    </div>
  );
};

export default Chat;