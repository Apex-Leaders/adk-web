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

let mediaRecorder: MediaRecorder | null = null;
let videoChunks: Blob[] = [];

export const startRecording = (videoContainer: HTMLDivElement, onDataAvailable: (data: Blob) => void) => {
  navigator.mediaDevices.getDisplayMedia({ video: true })
    .then(stream => {
      const videoElement = document.createElement('video');
      videoElement.srcObject = stream;
      videoElement.autoplay = true;
      videoContainer.appendChild(videoElement);

      mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = event => {
        videoChunks.push(event.data);
        onDataAvailable(event.data);
      };
      mediaRecorder.start();
    })
    .catch(error => console.error('Error accessing screen:', error));
};

export const stopRecording = (videoContainer: HTMLDivElement): Blob => {
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    mediaRecorder.stop();
  }
  if (videoContainer.firstChild) {
    videoContainer.removeChild(videoContainer.firstChild);
  }
  const videoBlob = new Blob(videoChunks, { type: 'video/webm' });
  videoChunks = [];
  return videoBlob;
};