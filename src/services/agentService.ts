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

const API_SERVER_DOMAIN = 'http://localhost:8000';

let currentApp = '';
let isLoading = false;

export const getApp = () => currentApp;

export const setApp = (name: string) => {
  currentApp = name;
};

export const getLoadingState = () => isLoading;

export const runSse = (req: AgentRunRequest) => {
  const url = `${API_SERVER_DOMAIN}/run_sse`;
  isLoading = true;

  return new Promise<string>((resolve, reject) => {
    fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream',
      },
      body: JSON.stringify(req),
    })
      .then((response) => {
        const reader = response.body?.getReader();
        const decoder = new TextDecoder('utf-8');
        let lastData = '';

        const read = () => {
          reader?.read()
            .then(({ done, value }) => {
              if (done) {
                isLoading = false;
                return resolve('');
              }
              const chunk = decoder.decode(value, { stream: true });
              lastData += chunk;
              try {
                const lines = lastData.split(/\r?\n/).filter(
                  (line) => line.startsWith('data:'));
                lines.forEach((line) => {
                  const data = line.replace(/^data:\s*/, '');
                  JSON.parse(data);
                  resolve(data);
                });
                lastData = '';
              } catch (e) {
                if (e instanceof SyntaxError) {
                  read();
                }
              }
              read();
            })
            .catch((err) => {
              reject(err);
            });
        };

        read();
      })
      .catch((err) => {
        reject(err);
      });
  });
};

export const listApps = async (): Promise<string[]> => {
  if (API_SERVER_DOMAIN) {
    const url = `${API_SERVER_DOMAIN}/list-apps?relative_path=./`;
    const response = await fetch(url);
    return response.json();
  }
  return [];
};
