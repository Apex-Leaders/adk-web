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

export const IMPORT_SESSION = 'import_session';
export const EDIT_FUNCTION_ARGS = 'edit_function_args';
export const SESSION_URL = 'session_url';
export const A2A_CARD = 'a2a_card';

export const isImportSessionEnabled = (queryParams: URLSearchParams): boolean => {
  return queryParams.get(IMPORT_SESSION) === 'true';
};

export const isEditFunctionArgsEnabled = (queryParams: URLSearchParams): boolean => {
  return queryParams.get(EDIT_FUNCTION_ARGS) === 'true';
};

export const isSessionUrlEnabled = (): boolean => {
  return true;
};

export const isA2ACardEnabled = (queryParams: URLSearchParams): boolean => {
  return queryParams.get(A2A_CARD) === 'true';
};
