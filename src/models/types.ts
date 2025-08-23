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

export interface Invocation {
  invocationId: string;
  userContent: Content;
  finalResponse?: Content;
  intermediateData?: IntermediateData;
  creationTimestamp: number;
}

export interface FileData {
  mimeType: string;
  fileUri: string;
  displayName?: string;
}

export interface TextPart {
  text: string;
}

export interface FunctionCall {
  id: string;
  name: string;
  args: Record<string, any>;
}

export interface FunctionResponse {
  id: string;
  name: string;
  response: Record<string, any>;
}

export interface Actions {
  stateDelta: Record<string, any>;
  artifactDelta: Record<string, any>;
  requestedAuthConfigs: Record<string, any>;
  transferToAgent?: string;
}

export interface Event {
  id: string;
  timestamp: number;
  invocationId: string;
  author: string;
  content: Content;
  actions: Actions;
}

/**
 * Represents the main session object from the `/sessions/<id>` endpoint.
 */
export interface Session {
  id: string;
  appName: string;
  userId: string;
  state: Record<string, any>;
  events: Event[];
  lastUpdateTime: number;
}

/**
 * Represents a single part of the content in an event.
 * It can be simple text, a function call initiated by the model, a function
 * response provided by the system/user, or file data.
 */
export type Part =
  | { text: string; functionCall?: never; functionResponse?: never; fileData?: never }
  | { text?: never; functionCall: FunctionCall; functionResponse?: never; fileData?: never }
  | { text?: never; functionCall?: never; functionResponse: FunctionResponse; fileData?: never }
  | { text?: never; functionCall?: never; functionResponse?: never; fileData: FileData };

export interface Content {
  parts: Array<Part>;
  role: 'user' | 'model';
}

export interface IntermediateData {
  toolUses: any[];
  intermediateResponses: any[];
}


// --- SSE Stream Types ---

/**
 * Details on token usage for a specific modality (e.g., TEXT).
 */
export interface TokenDetails {
  modality: string;
  tokenCount: number;
}

/**
 * Represents the usage metadata included in some SSE events,
 * detailing token counts and traffic type.
 */
export interface UsageMetadata {
  candidatesTokenCount?: number;
  candidatesTokensDetails?: TokenDetails[];
  promptTokenCount?: number;
  promptTokensDetails?: TokenDetails[];
  thoughtsTokenCount?: number;
  totalTokenCount?: number;
  trafficType: string;
}

/**
 * Represents a single event object received from the `/run_sse`
 * server-sent event stream.
 */
export interface SseEvent {
  id: string;
  timestamp: number;
  invocationId: string;
  author: string;
  content: Content;
  actions: Actions;
  usageMetadata?: UsageMetadata;
  longRunningToolIds?: string[];
  partial?: boolean;
}
