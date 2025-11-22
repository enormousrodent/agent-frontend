---

## 🎨 Frontend Spec – `frontend-spec.md`

```md
# Frontend Spec – React + Vercel AI SDK + shadcn UI

You are an AI coding assistant inside a React + Vite + TypeScript project.

Your job:  
Build a frontend that connects to the backend described in `backend-spec.md` and provides:

- A **chat interface** (like ChatGPT).
- **Streaming messages** from the backend (if supported).
- A right-hand panel showing:
  - **Agent Activity** (which agent is doing what).
  - **State Inspector** (current `TravelState` – golfers, rounds, hotels, etc.).
- A clean UI using **shadcn/ui**, **Tailwind CSS**, and **lucide-react**.

---

## 1. Tech Stack

- React 18 + TypeScript
- Vite
- [Vercel AI SDK](https://sdk.vercel.ai/) – `@ai-sdk/react`
- UI:
  - Tailwind CSS
  - shadcn/ui
  - `lucide-react`
- State:
  - React hooks
  - `swr` (optional for future endpoints)

---

## 2. Project Structure

```text
frontend/
  package.json
  vite.config.ts
  index.html
  tailwind.config.ts
  postcss.config.cjs
  tsconfig.json
  src/
    main.tsx
    App.tsx
    lib/
      aiClient.ts
    components/
      layout/ChatLayout.tsx
      chat/ChatMessages.tsx
      chat/ChatInput.tsx
      chat/MessageBubble.tsx
      panels/AgentActivityPanel.tsx
      panels/StateInspectorPanel.tsx
    hooks/
      useHolidayChat.ts
    styles/
      globals.css
3. package.json
Create frontend/package.json with:

Scripts:

dev, build, preview (standard Vite).

Dependencies:

"react", "react-dom"

"@ai-sdk/react", "@ai-sdk/openai" (even if used minimally; we’ll wire streaming via fetch/SSE)

"lucide-react"

"swr"

"uuid"

"clsx", "tailwind-merge" (helpful with shadcn)

DevDependencies:

Vite, @vitejs/plugin-react

Tailwind CSS, PostCSS, Autoprefixer

TypeScript, React type defs

4. Vite Config + Proxy
vite.config.ts:

Use @vitejs/plugin-react.

Configure dev server proxy so /chat goes to backend (e.g. http://localhost:8787).

Example:

ts
Copy code
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/chat": "http://localhost:8787"
    }
  }
});
5. Tailwind + shadcn Setup
Standard Tailwind setup with globals.css.

Configure tailwind.config.ts to scan ./index.html and ./src/**/*.{ts,tsx,js,jsx}.

Include shadcn presets if needed.

Add some base styles for body to give neutral background and typography.

We don’t need to generate every shadcn component from CLI; we can implement minimal versions inline styled like shadcn (card, button, input).

6. Layout & Components
6.1 <App />
Wraps everything in a full-page layout.

Renders <ChatLayout /> and passes a conversationId (use uuid client-side).

6.2 <ChatLayout />
In components/layout/ChatLayout.tsx:

Uses a responsive two-column layout:

Left: Chat (messages + input).

Right: Panels (AgentActivity + StateInspector).

On mobile: stack vertically (chat first, panels in collapsible drawer or below).

Rough layout:

tsx
Copy code
<div className="h-screen flex flex-col md:flex-row bg-slate-950 text-slate-50">
  <div className="flex-1 flex flex-col border-b md:border-b-0 md:border-r border-slate-800">
    {/* Chat messages + input */}
  </div>
  <div className="w-full md:w-80 lg:w-96 flex flex-col">
    {/* Agent activity + state inspector */}
  </div>
</div>
7. Hook: useHolidayChat
Create src/hooks/useHolidayChat.ts:

Manages:

messages: { role: "user" | "assistant"; content: string }[]

state: TravelState | null

activity: { timestamp: string; agent: string; action: string }[]

isLoading, error

Provides:

send(message: string) – non-streaming basic mode.

sendStreaming(message: string) – streaming mode using fetch with ReadableStream or EventSource (depending how backend implements).

For now, design both, but default to sendStreaming.

Logic:

When user sends a message:

Append user message locally.

Call backend:

POST /chat/:conversationId for non-streaming

OR POST /chat/:conversationId/stream SSE for streaming if available.

Streaming:

Parse SSE or text chunks, appending partial assistant content as it arrives.

At end, update state and activity arrays from final event payload.

Make the hook adaptable so it can work with both streaming and plain JSON.

8. Chat Components
8.1 <ChatMessages />
Receives messages prop.

Renders each message with <MessageBubble />.

Auto-scrolls to bottom on new messages.

Styling:

Assistant messages: left-aligned, neutral background.

User messages: right-aligned, primary background (blue/violet).

8.2 <MessageBubble />
Props: role, children.

Styles similar to shadcn card with rounded corners, padding.

Optionally icon:

User: simple avatar circle.

Assistant: bot icon from lucide-react (e.g. BotIcon).

8.3 <ChatInput />
Props:

onSend(message: string)

isLoading: boolean

UI:

Textarea or input.

Send button.

Show “Sending…” or spinner while isLoading.

9. Panels
9.1 <AgentActivityPanel />
Props:

activity: { timestamp: string; agent: string; action: string }[]

Renders a list like:

makefile
Copy code
10:21 – Concierge → Asking for travel dates
10:22 – GolfAgent → Collecting golfers & rounds
10:23 – HotelAgent → Searching hotels in Phuket, Thailand
Use a small Card style with scroll for long lists.

9.2 <StateInspectorPanel />
Props:

state: TravelState | null

Renders grouped sections:

Travellers:

golfers, nonGolfers

Location:

region, country, dates

Golf:

rounds, golfCourses

Hotel:

hotelNeeded, selected hotel list

Transfers, excursions.

Nice for debugging and user transparency.

10. lib/aiClient.ts
Even if we don’t use the full Vercel AI streaming machinery, add a small wrapper:

Export callBackend(conversationId, message) for non-streaming.

Optionally export helpers for streaming using fetch and readable streams.

This keeps the hook simple.

11. main.tsx & globals.css
main.tsx should render <App /> into #root.

globals.css:

Tailwind base, components, utilities.

Set body background to dark slate, text to light.

Make fonts smooth, full height layout.

Example:

css
Copy code
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  @apply bg-slate-950 text-slate-50;
}
12. Wiring Everything
In App.tsx:

Generate a conversationId (via uuid).

Render <ChatLayout conversationId={conversationId} />.

Inside <ChatLayout>, use useHolidayChat(conversationId) and pass:

messages to <ChatMessages />

sendStreaming to <ChatInput />

activity to <AgentActivityPanel />

state to <StateInspectorPanel />

13. Goal
When this frontend is done, the user experience should be:

Open the app.

Type: “We are 4 golfers and 2 non-golfers going to Algarve for 5 nights. We want 3 rounds of golf and a nice hotel.”

The chat:

Streams the assistant response.

Right panel shows which agent is working.

State inspector shows golfers, region, hotels, courses, etc. as they get filled.

The code should be clean, idiomatic TypeScript React, and easy to extend.
```
