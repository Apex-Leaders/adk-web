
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

const getFlags = async (): Promise<any> => {
  const url = `${API_SERVER_DOMAIN}/flags`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const isImportSessionEnabled = async (): Promise<boolean> => {
  const flags = await getFlags();
  return flags.enable_import_session ?? false;
};

export const isEditFunctionArgsEnabled = async (): Promise<boolean> => {
  const flags = await getFlags();
  return flags.enable_edit_function_args ?? false;
};

export const isSessionUrlEnabled = async (): Promise<boolean> => {
  const flags = await getFlags();
  return flags.enable_session_url ?? false;
};
