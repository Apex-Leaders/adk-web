# Project Overview: Chat Application

This project is a React Chat Application that communicates with a Google Agent Development Kit backend. The primary goal is to create a functional and user-friendly chat interface.

## Key Features Implemented (React Frontend):

*   **Core Chat Functionality:** Users can send messages to a backend model and receive responses.
*   **Session Management:** Users can create new chat sessions and view/select previous sessions.
*   **Agent Selection:** Users can select different backend agents to interact with.
*   **Enhanced Message Display:**
    *   Messages are displayed in chat bubbles, with distinct styling for user and bot messages.
    *   Markdown formatting is supported within chat messages.
    *   "Thinking" animation is displayed when the bot is processing a request.
    *   Function calls from the backend are parsed and displayed in a structured, readable format with icons and conditional messages (e.g., "I'm transferring to <Agent Name>").
    *   Function calls show an "in progress" status and update to "done" when a response is received.

## Technologies Used:

*   **Frontend:** React, TypeScript, Material-UI Icons, React-Markdown
*   **Backend:** (Assumed from context) A service providing SSE streams for chat interactions and REST endpoints for session management.

## Migration Status:

The core migration of services and models from Angular to React has been completed. The basic UI elements for chat, agent selection, and session management are in place.


