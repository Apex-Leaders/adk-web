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

import { Session } from '../models/Session';

const API_SERVER_DOMAIN = process.env.REACT_APP_API_SERVER_DOMAIN || 'http://localhost:8000';

export const createSession = async (userId: string, appName: string): Promise<Session> => {
  const url = `${API_SERVER_DOMAIN}/apps/${appName}/users/${userId}/sessions`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ state: {}, events: [] }),
  });
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const listSessions = async (userId: string, appName: string): Promise<Session[]> => {
  const url = `${API_SERVER_DOMAIN}/apps/${appName}/users/${userId}/sessions`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const getSession = async (userId: string, appName: string, sessionId: string): Promise<Session> => {
  const url = `${API_SERVER_DOMAIN}/apps/${appName}/users/${userId}/sessions/${sessionId}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const deleteSession = async (userId: string, appName: string, sessionId: string) => {
  const url = `${API_SERVER_DOMAIN}/apps/${appName}/users/${userId}/sessions/${sessionId}`;
  const response = await fetch(url, { method: 'DELETE' });
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const importSession = async (userId: string, appName: string, events: any[]) => {
  const url = `${API_SERVER_DOMAIN}/apps/${appName}/users/${userId}/sessions`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ appName, userId, events }),
  });
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export type { Session };