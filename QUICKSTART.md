# Quick Start Guide

## Prerequisites

1. Backend server running on `http://localhost:3000`
2. Node.js and Yarn installed

## Setup Steps

1. **Install dependencies:**
   ```bash
   yarn install
   ```

2. **Configure API URL (optional):**
   Create `.env` file:
   ```
   VITE_API_BASE_URL=http://localhost:3000
   ```

3. **Start development server:**
   ```bash
   yarn dev
   ```

4. **Open browser:**
   Navigate to `http://localhost:5173` (or the port shown in terminal)

## Features

- ✅ **Real-time streaming**: Messages stream in real-time as the AI responds
- ✅ **Thinking states**: See what the agent is doing ("Thinking → Searching hotels...")
- ✅ **State tracking**: Sidebar shows collected trip details
- ✅ **Token usage**: Track token consumption in the header
- ✅ **Conversation persistence**: Conversation ID stored in localStorage

## Usage

1. Type your message in the input field
2. Press Enter or click Send
3. Watch the response stream in real-time
4. See thinking states when the agent uses tools
5. View collected trip details in the right sidebar
6. Check token usage in the header

## Troubleshooting

**Backend not connecting:**
- Ensure backend is running on port 3000
- Check `VITE_API_BASE_URL` in `.env` file
- Check browser console for CORS errors

**Messages not streaming:**
- Check browser console for errors
- Verify backend streaming endpoint is working
- Check network tab for SSE connection

**Styling issues:**
- Ensure Tailwind CSS is configured correctly
- Check that `postcss.config.js` exists
- Restart dev server after config changes

