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



const API_SERVER_DOMAIN = process.env.REACT_APP_API_SERVER_DOMAIN || 'http://localhost:8000';

/**
 * A wrapper around the native fetch API that adds `credentials: 'include'`
 * as a default for all requests to the application's backend.
 *
 * @param path The path for the API endpoint (e.g., '/user').
 * @param options The standard fetch options.
 * @returns The fetch Response object.
 */
export const apiFetch = (path: string, options: RequestInit = {}): Promise<Response> => {
  const url = `${API_SERVER_DOMAIN}${path}`;
  const mergedOptions: RequestInit = { ...options, credentials: 'include' };
  return fetch(url, mergedOptions);
};