"use client";

import { useEffect, useRef, useState } from "react";
import { DashboardNavigation } from "@/components/dashboard-navigation";
import { useLocale } from "@/components/locale-provider";

const MAX_MESSAGE_LENGTH = 1000;

const aiCopy = {
  en: {
    eyebrow: "Agronomy Intelligence",
    title: "DigiFarm AI",
    subtitle: "Practical, season-aware guidance for Nepali crops, soil health, and irrigation.",
    clearChat: "Clear chat",
    emptyTitle: "How can I help your farm today?",
    emptySubtitle:
      "Ask about crop varieties, plant diseases, organic fertilizers, irrigation schedules, or soil preparation.",
    starterPrompts: [
      "Best winter vegetables to plant in Kathmandu?",
      "How do I identify and manage tomato blight?",
      "Organic compost tips for paddy fields",
    ],
    thinking: "DigiFarm AI is analyzing your question...",
    placeholder: "Ask a farming question in English or Nepali...",
    send: "Send",
    disclaimer:
      "DigiFarm AI can make mistakes. Verify critical chemical or disease decisions with a local agriculture technician.",
    genericError: "Unable to get a response from DigiFarm AI. Please try again.",
    invalidError: "DigiFarm AI returned an invalid response. Please try again.",
    connectError: "Unable to connect to DigiFarm AI. Please try again.",
    inputLabel: "Ask a farming question",
    conversationLabel: "Conversation",
  },
  ne: {
    eyebrow: "कृषि सल्लाहकार",
    title: "डिजिफार्म एआई",
    subtitle: "नेपाली बाली, माटोको स्वास्थ्य र सिँचाइका लागि व्यावहारिक कृषि मार्गदर्शन।",
    clearChat: "कुराकानी मेटाउनुहोस्",
    emptyTitle: "आज तपाईंको खेतबारीमा म कसरी मद्दत गर्न सक्छु?",
    emptySubtitle:
      "बालीका जात, रोग-किरा नियन्त्रण, प्राङ्गारिक मल, सिँचाइ तालिका वा माटो तयारीबारे सोध्नुहोस्।",
    starterPrompts: [
      "काठमाडौंमा जाडो यामका लागि उपयुक्त तरकारी कुन हुन्?",
      "गोलभेँडाको डढुवा रोग कसरी पहिचान र रोकथाम गर्ने?",
      "धान खेतका लागि प्राङ्गारिक कम्पोस्ट मल बनाउने तरिका",
    ],
    thinking: "डिजिफार्म एआईले तपाईंको प्रश्न विश्लेषण गर्दैछ...",
    placeholder: "नेपाली वा अंग्रेजीमा खेतीसम्बन्धी प्रश्न सोध्नुहोस्...",
    send: "पठाउनुहोस्",
    disclaimer:
      "डिजिफार्म एआईबाट त्रुटि हुन सक्छ। महत्वपूर्ण विषादी वा रोगसम्बन्धी निर्णय स्थानीय कृषि प्राविधिकसँग पुष्टि गर्नुहोस्।",
    genericError: "डिजिफार्म एआईबाट जवाफ प्राप्त गर्न सकिएन। कृपया फेरि प्रयास गर्नुहोस्।",
    invalidError: "डिजिफार्म एआईबाट अमान्य जवाफ आयो। कृपया फेरि प्रयास गर्नुहोस्।",
    connectError: "डिजिफार्म एआईसँग जडान हुन सकेन। कृपया फेरि प्रयास गर्नुहोस्।",
    inputLabel: "खेतीसम्बन्धी प्रश्न सोध्नुहोस्",
    conversationLabel: "कुराकानी",
  },
} as const;

type Message = {
  role: "user" | "model";
  text: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export default function AiAssistantPage() {
  const { locale } = useLocale();
  const copy = aiCopy[locale];
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(overrideText?: string) {
    const question = (overrideText ?? input).trim();
    if (!question || question.length > MAX_MESSAGE_LENGTH || loading) return;

    const updatedMessages = [...messages, { role: "user" as const, text: question }];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/farm-assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          message: question,
          history: messages.slice(-8),
        }),
      });
      const result: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          isRecord(result) && typeof result.error === "string"
            ? result.error
            : copy.genericError;
        throw new Error(message);
      }

      if (!isRecord(result) || typeof result.answer !== "string" || !result.answer.trim()) {
        throw new Error(copy.invalidError);
      }

      setMessages([...updatedMessages, { role: "model", text: result.answer }]);
    } catch (sendError) {
      setError(
        sendError instanceof Error ? sendError.message : copy.connectError,
      );
    } finally {
      setLoading(false);
    }
  }

  function clearChat() {
    if (loading) return;
    setMessages([]);
    setError("");
  }

  return (
    <div className="page-shell">
      <DashboardNavigation activePath="/dashboard/ai-assistant" />
      <main className="page-width dashboard-main">
        <div className="mx-auto flex h-[calc(100vh-11rem)] max-w-5xl flex-col">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow" style={{ marginBottom: 6 }}>{copy.eyebrow}</p>
              <h1 style={{ fontSize: "clamp(1.8rem, 3vw, 2.5rem)", color: "var(--farm-green-deep)" }}>
                {copy.title}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">{copy.subtitle}</p>
            </div>

            <button
              type="button"
              onClick={clearChat}
              disabled={loading || messages.length === 0}
              className="button button-secondary button-small"
            >
              {copy.clearChat}
            </button>
          </div>

          <div
            aria-label={copy.conversationLabel}
            aria-live="polite"
            className="dashboard-card flex-1 space-y-4 overflow-y-auto"
            style={{ padding: 24 }}
          >
            {messages.length === 0 && (
              <div className="flex h-full min-h-64 flex-col items-center justify-center text-center">
                <div
                  className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl"
                  style={{ background: "rgba(37, 78, 60, 0.1)", color: "var(--farm-green-deep)" }}
                  aria-hidden="true"
                >
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold" style={{ color: "var(--farm-green-deep)" }}>
                  {copy.emptyTitle}
                </h2>
                <p className="mt-2 max-w-md text-sm text-muted-foreground">
                  {copy.emptySubtitle}
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                  {copy.starterPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="rounded-full border px-4 py-2 text-xs font-semibold transition hover:-translate-y-0.5"
                      style={{
                        borderColor: "var(--farm-border)",
                        background: "rgba(255, 255, 255, 0.9)",
                        color: "var(--farm-green-deep)",
                      }}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={`${index}-${message.role}`}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "border bg-white/90 text-foreground"
                  }`}
                >
                  {message.text}
                </div>
              </div>
            ))}

            {loading && (
              <p role="status" className="text-sm font-medium text-muted-foreground">
                {copy.thinking}
              </p>
            )}

            {error && (
              <p role="alert" className="form-message error">
                {error}
              </p>
            )}

            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              void sendMessage();
            }}
            className="mt-4 flex gap-2.5"
          >
            <label htmlFor="farm-assistant-message" className="sr-only">
              {copy.inputLabel}
            </label>
            <input
              id="farm-assistant-message"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={copy.placeholder}
              maxLength={MAX_MESSAGE_LENGTH}
              disabled={loading}
              className="min-w-0 flex-1 rounded-2xl border bg-white/90 px-4 py-3.5 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="button button-primary"
            >
              {copy.send}
            </button>
          </form>

          <p className="mt-2.5 text-center text-xs text-muted-foreground">
            {copy.disclaimer}
          </p>
        </div>
      </main>
    </div>
  );
}
