import { api } from "@/lib/api";

export type ChatAction = {
  id: string;
  label: string;
};

export type ChatSource = {
  document_id: number;
  filename: string;
  page?: number;
  chunk_index?: number;
  score: number;
  preview: string;
};

export type ChatMessage = {
  id?: number;
  role: "user" | "assistant";
  content: string;
  document_id?: number | null;
  sources?: ChatSource[];
  actions?: ChatAction[];
  created_at?: string;
};

export type ChatResponse = {
  answer: string;
  sources: ChatSource[];
  actions: ChatAction[];
};

export type ChatHistoryResponse = {
  conversation_id: number | null;
  messages: ChatMessage[];
};

export function askAI(
  companyId: number,
  question: string
): Promise<ChatResponse> {
  return api.post("/chat/ask", {
    company_id: companyId,
    question,
  });
}

export function getChatHistory(
  companyId: number
): Promise<ChatHistoryResponse> {
  return api.get(
    `/chat/history/${companyId}`
  );
}

export function clearChatHistory(
  companyId: number
): Promise<{ message: string }> {
  return api.delete(
    `/chat/history/${companyId}`
  );
}