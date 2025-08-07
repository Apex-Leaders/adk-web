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

let socket: WebSocket | null = null;

export const connect = (url: string, onMessage: (message: any) => void, onClose: (reason: string) => void) => {
  socket = new WebSocket(url);

  socket.onmessage = event => {
    onMessage(JSON.parse(event.data));
  };

  socket.onclose = event => {
    onClose(event.reason);
  };

  socket.onerror = error => {
    console.error('WebSocket error:', error);
  };
};

export const sendMessage = (message: any) => {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(message));
  }
};

export const closeConnection = () => {
  if (socket) {
    socket.close();
  }
};