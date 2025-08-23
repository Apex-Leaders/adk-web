import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { runSse } from '../services/agentService';
import { getSession } from '../services/sessionService';
import { AgentRunRequest } from '../models/AgentRunRequest';
import {
  Content,
  Event,
  FileData,
  FunctionCall,
  FunctionResponse,
  Part,
  SseEvent,
} from '../models/types';
import FunctionCallDisplay from './FunctionCallDisplay';
import './Chat.css';
 
interface BaseMessage {
  author: string;
  id?: string;
}
 
interface UserMessage extends BaseMessage {
  role: 'user';
  type: 'text';
  text: string;
}
 
type BotMessage = BaseMessage & {
  role: 'bot';
} & (
  | {
      type: 'text';
      text: string;
      isPartial?: boolean;
      status?: 'thinking';
    }
  | {
      type: 'functionCall';
      functionCall: FunctionCall;
      functionResponse?: FunctionResponse;
      status?: 'in progress' | 'done';
    }
  | {
      type: 'error';
      text: string;
      status?: null;
    }
);
 
type Message = UserMessage | BotMessage;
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
                } else if (part.fileData) {
                  return {
                    role,
                    type: 'text',
                    text: `Uploaded file: ${part.fileData.displayName || 'file'}`,
                    author,
                    id: event.id,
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
      reader.onload = async (e) => {
        const fileContent = e.target?.result as string;
        const filePart: Part = {
          fileData: {
            mimeType: file.type,
            fileUri: fileContent,
            displayName: file.name,
          },
        };
        const userMessage: Message = {
          role: 'user',
          type: 'text',
          text: `Uploaded file: ${file.name}`,
          author: 'User',
        };
        await sendMessage([filePart], userMessage);
      };
      reader.readAsDataURL(file);
    }
  };

  const sendMessage = async (parts: Part[], userMessage: Message) => {
    const thinkingMessage: Message = {
      role: 'bot',
      type: 'text',
      text: '',
      author: 'Model',
      status: 'thinking',
    };
    setMessages((prev) => [...prev, userMessage, thinkingMessage]);

    const req: AgentRunRequest = {
      appName,
      userId,
      sessionId,
      newMessage: {
        role: 'user',
        parts: parts,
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
                lastBotMessage.role === 'bot' && lastBotMessage.status === 'thinking'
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
                const msg = newMessages[funcCallIndex];
                if (msg.type === 'functionCall') {
                  // This is a type guard
                  msg.status = 'done';
                  msg.functionResponse = part.functionResponse;
                }
              }
            } else if (part.text) {
              // If the last message was thinking, replace it with the first text chunk.
              // If it's a partial text, append to the last text message.
              // Otherwise, add a new text message.
              if (
                lastBotMessage.role === 'bot' &&
                lastBotMessage.type === 'text' &&
                lastBotMessage.isPartial
              ) {
                // If the last message is a partial one, we either append to it or finalize it.
                if (data.partial) {
                  // This is another chunk, so append.
                  lastBotMessage.text += part.text;
                } else {
                  // This is the final message, so replace the text and mark as complete.
                  lastBotMessage.text = part.text;
                  lastBotMessage.isPartial = false;
                }
              } else if (
                lastBotMessage.role === 'bot' &&
                lastBotMessage.status === 'thinking'
              ) {
                newMessages[newMessages.length - 1] = {
                  role: 'bot',
                  type: 'text',
                  text: part.text,
                  author: data.author || 'Model',
                  isPartial: data.partial,
                };
              } else {
                // This is a new message. This can happen if it's a non-partial message
                // following a completed message.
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
  };

  const handleSend = async () => {
    if (input.trim()) {
      const userMessage: Message = { role: 'user', type: 'text', text: input, author: 'User' };
      const textPart: Part = { text: input };
      setInput('');
      await sendMessage([textPart], userMessage);
    }
  };

  return (
    <div className="chat-container">
      <div className="message-list">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.role}`}>
            <div className="message-author">{msg.author}</div>
            <div className="message-content">
              {msg.role === 'bot' && msg.status === 'thinking' ? (
                <div className="thinking-animation">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              ) : msg.type === 'functionCall' && msg.functionCall ? (
                <FunctionCallDisplay
                  functionCall={msg.functionCall}
                  functionResponse={msg.functionResponse}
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
          accept=".pdf"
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