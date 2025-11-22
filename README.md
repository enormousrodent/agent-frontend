# Holiday Golf Trip Planner - Frontend

React + Vite frontend for the Holiday Golf Trip Planner using Vercel AI SDK.

## Features

- ✅ Real-time streaming chat interface
- ✅ Thinking states display ("Thinking → Searching hotels...")
- ✅ Live trip state visualization
- ✅ Token usage tracking
- ✅ Responsive design with Tailwind CSS
- ✅ Conversation persistence (localStorage)

## Setup

1. **Install dependencies:**
   ```bash
   yarn install
   # or
   npm install
   ```

2. **Configure API URL (optional):**
   Create a `.env` file:
   ```bash
   VITE_API_BASE_URL=http://localhost:3000
   ```

3. **Start development server:**
   ```bash
   yarn dev
   # or
   npm run dev
   ```

4. **Build for production:**
   ```bash
   yarn build
   # or
   npm run build
   ```

## Usage

1. Start the backend server on `http://localhost:3000`
2. Start the frontend dev server (usually `http://localhost:5173`)
3. Open the app in your browser
4. Start chatting! The conversation ID is automatically managed

## Components

- **Chat**: Main chat interface with streaming support
- **MessageList**: Displays chat messages
- **ThinkingState**: Shows agent thinking/action states
- **ChatInput**: Input field with send button
- **StateDisplay**: Sidebar showing collected trip details
- **TokenUsageDisplay**: Token consumption indicator

## API Integration

The frontend uses Vercel AI SDK's `useChat` hook which automatically:
- Handles Server-Sent Events (SSE)
- Manages message history
- Provides loading states
- Handles errors

Custom SSE events are parsed manually:
- `thinking` - Shows thinking states
- `state` - Updates trip state
- `token-usage` - Updates token counts
- `done` - Clears thinking state

## Environment Variables

- `VITE_API_BASE_URL`: Backend API URL (default: `http://localhost:3000`)

