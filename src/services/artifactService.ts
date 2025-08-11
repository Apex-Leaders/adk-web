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

export interface Artifact {
  inlineData: {
    mimeType: string;
    data: string;
  };
}

export const getArtifactVersion = async (
  userId: string,
  appName: string,
  sessionId: string,
  artifactId: string,
  versionId: string
): Promise<Artifact> => {
  const url = `${API_SERVER_DOMAIN}/sessions/${sessionId}/artifacts/${artifactId}/versions/${versionId}?user_id=${userId}&app_name=${appName}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};