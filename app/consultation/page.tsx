"use client"

import { useState, useRef, useEffect } from "react"
import { useSession } from "next-auth/react"

interface Message {
  id: string
  from: string
  text: string
  createdAt: string
}

function getNow(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString("id-ID", {
    hour: "2-digit", minute: "2-digit",
  })
}

export default function ConsultationPage() {
  const { data: session } = useSession()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const bottomRef = useRef<HTMLDivElement>(null)

  // roomId = userId supaya tiap user punya room sendiri
  const roomId = session?.user?.id ?? "guest"

  // Polling setiap 2 detik
  useEffect(() => {
    fetchMessages()
    const interval = setInterval(fetchMessages, 2000)
    return () => clearInterval(interval)
  }, [roomId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
  }, [messages])

  async function fetchMessages() {
    const res = await fetch(`/api/messages?roomId=${roomId}`)
    const data = await res.json()
    setMessages(data)
  }

  async function sendMessage() {
    if (!input.trim()) return

    await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roomId,
        from: session?.user?.id ?? "guest",
        text: input.trim(),
      }),
    })

    setInput("")
    fetchMessages()
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const isCS = (from: string) => from === "cs"

  return (
    <div style={{ maxWidth: 800, margin: "40px auto", padding: "0 16px", fontFamily: "sans-serif" }}>

      {/* HEADER */}
      <div style={{
        background: "#2563eb", borderRadius: "12px 12px 0 0",
        padding: "16px 20px", display: "flex", alignItems: "center", gap: 12,
      }}>
        <div style={{
          width: 44, height: 44, borderRadius: "50%", background: "#fff",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
        }}>🎧</div>
        <div>
          <p style={{ margin: 0, color: "#fff", fontWeight: 700, fontSize: 16 }}>Customer Service</p>
          <p style={{ margin: 0, color: "#bfdbfe", fontSize: 13 }}>● Online — Siap membantu</p>
        </div>
      </div>

      {/* CHAT AREA */}
      <div style={{
        height: 460, overflowY: "auto", background: "#f1f5f9",
        padding: "20px 16px", display: "flex", flexDirection: "column", gap: 12,
      }}>

        {messages.length === 0 && (
          <p style={{ textAlign: "center", color: "#94a3b8", marginTop: 40 }}>
            Mulai percakapan dengan Customer Service kami 👋
          </p>
        )}

        {messages.map((msg) => {
          const isMe = !isCS(msg.from)
          return (
            <div key={msg.id} style={{
              display: "flex",
              flexDirection: isMe ? "row-reverse" : "row",
              alignItems: "flex-end", gap: 8,
            }}>
              <div style={{
                width: 34, height: 34, borderRadius: "50%",
                background: isMe ? "#e2e8f0" : "#2563eb",
                display: "flex", alignItems: "center",
                justifyContent: "center", fontSize: 16, flexShrink: 0,
              }}>
                {isMe ? (
                  session?.user?.image
                    ? <img src={session.user.image} referrerPolicy="no-referrer"
                      style={{ width: 34, height: 34, borderRadius: "50%" }} />
                    : "👤"
                ) : "🎧"}
              </div>
              <div style={{ maxWidth: "70%" }}>
                <div style={{
                  background: isMe ? "#2563eb" : "#fff",
                  color: isMe ? "#fff" : "#1e293b",
                  padding: "10px 14px",
                  borderRadius: isMe ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                  fontSize: 14, lineHeight: 1.5,
                  boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
                }}>
                  {msg.text}
                </div>
                <p style={{
                  margin: "4px 0 0", fontSize: 11, color: "#94a3b8",
                  textAlign: isMe ? "right" : "left",
                }}>
                  {getNow(msg.createdAt)}
                </p>
              </div>
            </div>
          )
        })}

        <div ref={bottomRef} />
      </div>

      {/* INPUT */}
      <div style={{
        background: "#fff", borderRadius: "0 0 12px 12px",
        padding: "12px 16px", display: "flex", gap: 10,
        borderTop: "1px solid #e2e8f0",
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
      }}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ketik pesan... (Enter untuk kirim)"
          rows={1}
          style={{
            flex: 1, border: "1px solid #e2e8f0", borderRadius: 8,
            padding: "10px 14px", fontSize: 14, resize: "none",
            outline: "none", fontFamily: "sans-serif", lineHeight: 1.5,
          }}
        />
        <button
          onClick={sendMessage}
          disabled={!input.trim()}
          style={{
            background: input.trim() ? "#2563eb" : "#e2e8f0",
            color: input.trim() ? "#fff" : "#94a3b8",
            border: "none", borderRadius: 8, padding: "0 20px",
            fontSize: 20, cursor: input.trim() ? "pointer" : "not-allowed",
          }}
        >➤</button>
      </div>

    </div>
  )
}