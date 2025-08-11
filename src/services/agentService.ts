/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { AgentRunRequest } from '../models/AgentRunRequest';
const API_SERVER_DOMAIN = process.env.REACT_APP_API_SERVER_DOMAIN || 'http://localhost:8000';
console.log(process.env)

let currentApp = '';
let isLoading = false;

export const getApp = () => currentApp;

export const setApp = (name: string) => {
  currentApp = name;
};

export const getLoadingState = () => isLoading;

export const runSse = async (req: AgentRunRequest, onMessage: (data: any) => void) => {
  const url = `${API_SERVER_DOMAIN}/run_sse`;
  isLoading = true;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream',
      },
      body: JSON.stringify(req),
    });

    if (!response.body) {
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let lastData = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      const chunk = decoder.decode(value, { stream: true });
      lastData += chunk;
      try {
        const lines = lastData.split(/\r?\n/).filter((line) => line.startsWith('data:'));
        lines.forEach((line) => {
          const data = line.replace(/^data:\s*/, '');
          const parsed = JSON.parse(data);
          onMessage(parsed);
        });
        lastData = '';
      } catch (e) {
        if (e instanceof SyntaxError) {
          // Incomplete JSON, wait for more chunks
        }
      }
    }
  } catch (error) {
    console.error('SSE Error:', error);
  } finally {
    isLoading = false;
  }
};

export const listApps = async (): Promise<string[]> => {
  if (API_SERVER_DOMAIN) {
    const url = `${API_SERVER_DOMAIN}/list-apps?relative_path=./`;
    const response = await fetch(url);
    return response.json();
  }
  return [];
};