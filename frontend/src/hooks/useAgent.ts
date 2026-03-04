/* ═══════════════════════════════════════════════════
   useAgent hook — manages AI agent API calls + state
   ═══════════════════════════════════════════════════ */

import { useState, useCallback, useRef } from "react";
import { sendChatMessage } from "../api/client";
import type { ChatResponse, ChatMessage } from "../types";

export function useAgent() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [lastResponse, setLastResponse] = useState<ChatResponse | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const conversationId = useRef<string | undefined>(undefined);

    const sendMessage = useCallback(
        async (message: string): Promise<ChatResponse | null> => {
            setLoading(true);
            setError(null);

            // Add user message
            const userMsg: ChatMessage = {
                id: crypto.randomUUID(),
                role: "user",
                content: message,
                timestamp: new Date().toISOString(),
            };
            setMessages((prev) => [...prev, userMsg]);

            // Build history for context
            const history = messages.slice(-10).map((m) => ({
                role: m.role,
                content: m.content,
            }));

            try {
                const response = await sendChatMessage(
                    message,
                    conversationId.current,
                    history
                );
                conversationId.current = response.conversation_id;
                setLastResponse(response);

                // Add assistant message
                const assistantMsg: ChatMessage = {
                    id: crypto.randomUUID(),
                    role: "assistant",
                    content:
                        response.headline ||
                        response.full_answer ||
                        response.chat_response ||
                        "No response",
                    timestamp: new Date().toISOString(),
                    response,
                };
                setMessages((prev) => [...prev, assistantMsg]);
                return response;
            } catch (err: unknown) {
                const msg =
                    err instanceof Error ? err.message : "An error occurred";
                setError(msg);

                const errorMsg: ChatMessage = {
                    id: crypto.randomUUID(),
                    role: "assistant",
                    content: `❌ Error: ${msg}`,
                    timestamp: new Date().toISOString(),
                };
                setMessages((prev) => [...prev, errorMsg]);
                return null;
            } finally {
                setLoading(false);
            }
        },
        [messages]
    );

    const clearHistory = useCallback(() => {
        setMessages([]);
        setLastResponse(null);
        conversationId.current = undefined;
        setError(null);
    }, []);

    return {
        loading,
        error,
        lastResponse,
        messages,
        sendMessage,
        clearHistory,
    };
}
