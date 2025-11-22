import { v4 as uuidv4 } from 'uuid';

/**
 * Get or create a conversation ID from localStorage
 */
export function getOrCreateConversationId(): string {
  const storageKey = 'holiday-ai-conversation-id';
  let conversationId = localStorage.getItem(storageKey);
  
  if (!conversationId) {
    conversationId = uuidv4();
    localStorage.setItem(storageKey, conversationId);
  }
  
  return conversationId;
}

/**
 * Create a new conversation ID
 */
export function createNewConversationId(): string {
  const storageKey = 'holiday-ai-conversation-id';
  const conversationId = uuidv4();
  localStorage.setItem(storageKey, conversationId);
  return conversationId;
}

