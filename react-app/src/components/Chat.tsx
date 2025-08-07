import React, { useState, useEffect, useRef } from 'react';
import {
  runSse,
  listApps,
} from '../services/agentService';
import { AgentRunRequest } from '../models/AgentRunRequest';
import { v4 as uuidv4 } from 'uuid';
import {
  Container,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  Paper,
  Typography,
  Box,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
} from '@mui/material';

interface Message {
  role: 'user' | 'bot';
  text?: string;
  attachments?: { file: File; url: string }[];
}

const Chat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sessionId, setSessionId] = useState<string>('');
  const [apps, setApps] = useState<string[]>([]);
  const [selectedApp, setSelectedApp] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<{ file: File, url: string }[]>([]);
  const messagesEndRef = useRef<null | HTMLDivElement>(null);

  useEffect(() => {
    // Generate a new session ID when the component mounts
    setSessionId(uuidv4());
    // Fetch the list of available apps
    listApps().then(setApps).catch(console.error);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);


  const handleSendMessage = async () => {
    if (!input.trim() && selectedFiles.length === 0) return;

    const userMessage: Message = { role: 'user', text: input };
    if (selectedFiles.length > 0) {
        userMessage.attachments = selectedFiles;
    }
    setMessages((prevMessages) => [...prevMessages, userMessage]);


    const parts = [];
    if (input.trim()) {
      parts.push({ text: input });
    }
    for (const { file } of selectedFiles) {
        const data = await readFileAsBase64(file);
        parts.push({
            inlineData: {
                displayName: file.name,
                data: data,
                mimeType: file.type,
            },
        });
    }

    const req: AgentRunRequest = {
      appName: selectedApp,
      userId: 'user', // or some other user identifier
      sessionId,
      newMessage: {
        role: 'user',
        parts: parts,
      },
      streaming: true,
    };

    setInput('');
    setSelectedFiles([]);
    setIsLoading(true);

    let botMessage: Message = { role: 'bot', text: '' };

    runSse(
      req,
      (data) => {
        setIsLoading(false);
        if (data.content && data.content.parts) {
          for (const part of data.content.parts) {
            if (part.text) {
              botMessage.text += part.text;
              setMessages((prevMessages) => {
                const lastMessage = prevMessages[prevMessages.length - 1];
                if (lastMessage && lastMessage.role === 'bot') {
                  return [...prevMessages.slice(0, -1), botMessage];
                } else {
                  return [...prevMessages, botMessage];
                }
              });
            }
          }
        }
      },
      (error) => {
        console.error('SSE error:', error);
        setIsLoading(false);
      },
      () => {
        setIsLoading(false);
      }
    );
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const files = Array.from(event.target.files).map(file => ({ file, url: URL.createObjectURL(file) }));
      setSelectedFiles(prevFiles => [...prevFiles, ...files]);
    }
  };

  const readFileAsBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            if (reader.result) {
                resolve((reader.result as string).split(',')[1]);
            } else {
                reject('Failed to read file');
            }
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Paper elevation={3} sx={{ height: '80vh', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ p: 2, borderBottom: '1px solid #ccc' }}>
          <FormControl fullWidth>
            <InputLabel>Select App</InputLabel>
            <Select
              value={selectedApp}
              label="Select App"
              onChange={(e) => setSelectedApp(e.target.value as string)}
            >
              {apps.map((app) => (
                <MenuItem key={app} value={app}>
                  {app}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
        <List sx={{ flexGrow: 1, overflowY: 'auto', p: 2 }}>
          {messages.map((msg, index) => (
            <ListItem key={index}>
              <ListItemText
                primary={msg.text}
                secondary={msg.role}
                sx={{ textAlign: msg.role === 'user' ? 'right' : 'left' }}
              />
               {msg.attachments && (
                <Box>
                  {msg.attachments.map((att, i) => (
                    <img key={i} src={att.url} alt={att.file.name} width="100" />
                  ))}
                </Box>
              )}
            </ListItem>
          ))}
          {isLoading && (
            <ListItem>
              <CircularProgress />
            </ListItem>
          )}
          <div ref={messagesEndRef} />
        </List>
        <Box sx={{ p: 2, borderTop: '1px solid #ccc', display: 'flex' }}>
          <TextField
            fullWidth
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Type a message..."
          />
          <Button
            variant="contained"
            color="primary"
            onClick={handleSendMessage}
            disabled={isLoading || !selectedApp}
            sx={{ ml: 1 }}
          >
            Send
          </Button>
          <Button
            variant="contained"
            component="label"
            sx={{ ml: 1 }}
          >
            Upload
            <input
              type="file"
              hidden
              multiple
              onChange={handleFileChange}
            />
          </Button>
        </Box>
        {selectedFiles.length > 0 && (
            <Box sx={{ p: 1, borderTop: '1px solid #ccc' }}>
                {selectedFiles.map(({ file, url }, i) => (
                    <Box key={i} sx={{ display: 'inline-block', mr: 1 }}>
                        <img src={url} alt={file.name} width="50" />
                        <Typography variant="caption">{file.name}</Typography>
                    </Box>
                ))}
            </Box>
        )}
      </Paper>
    </Container>
  );
};

export default Chat;
