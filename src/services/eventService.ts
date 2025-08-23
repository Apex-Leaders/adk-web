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

import { apiFetch } from './api';

export const getEvent = async (
  userId: string,
  appName: string,
  sessionId: string,
  eventId: string
): Promise<any> => {
  const path = `/sessions/${sessionId}/events/${eventId}?user_id=${userId}&app_name=${appName}`;
  const response = await apiFetch(path);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const getEventTrace = async (eventId: string): Promise<any> => {
  const path = `/events/${eventId}/trace`;
  const response = await apiFetch(path);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const getTrace = async (sessionId: string): Promise<any> => {
  const path = `/traces/${sessionId}`;
  const response = await apiFetch(path);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};