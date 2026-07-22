"use client"

import { useState, useEffect, useRef } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"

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

export default function CSDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [rooms, setRooms] = useState<string[]>([])
  const [activeRoom, setActiveRoom] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const bottomRef = useRef<HTMLDivElement>(null)

  // ✅ Redirect kalau bukan CS
  useEffect(() => {
    if (status === "loading") return
    if (!session || session.user.role !== "CS") {
      router.push("/")
    }
  }, [session, status, router])

  // Polling daftar room aktif
  useEffect(() => {
    if (!session || session.user.role !== "CS") return
    fetchRooms()
    const interval = setInterval(fetchRooms, 3000)
    return () => clearInterval(interval)
  }, [session])

  // Polling pesan di room aktif
  useEffect(() => {
    if (!activeRoom) return
    fetchMessages()
    const interval = setInterval(fetchMessages, 2000)
    return () => clearInterval(interval)
  }, [activeRoom])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  async function fetchRooms() {
    try {
      const res = await fetch("/api/messages/rooms")
      const data = await res.json()
      setRooms(Array.isArray(data) ? data : [])
    } catch (e) {
      console.error(e)
    }
  }

  async function fetchMessages() {
    if (!activeRoom) return
    try {
      const res = await fetch(`/api/messages?roomId=${activeRoom}`)
      const data = await res.json()
      setMessages(Array.isArray(data) ? data : [])
    } catch (e) {
      console.error(e)
    }
  }

  async function sendReply() {
    if (!input.trim() || !activeRoom) return
    try {
      await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: activeRoom,
          from: "cs",
          text: input.trim(),
        }),
      })
      setInput("")
      fetchMessages()
    } catch (e) {
      console.error(e)
    }
  }

  // ✅ Loading state
  if (status === "loading") {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>
        <p>Loading...</p>
      </div>
    )
  }

  // ✅ Bukan CS
  if (!session || session.user.role !== "CS") {
    return null
  }

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "sans-serif" }}>

      {/* SIDEBAR */}
      <div style={{
        width: 260, background: "#1e293b", color: "#fff",
        display: "flex", flexDirection: "column",
      }}>
        <div style={{ padding: "20px 16px", borderBottom: "1px solid #334155" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <img
              src={session.user.image || `https://ui-avatars.com/api/?name=${session.user.name}`}
              referrerPolicy="no-referrer"
              style={{ width: 36, height: 36, borderRadius: "50%" }}
            />
            <div>
              <p style={{ margin: 0, fontWeight: 700, fontSize: 14 }}>{session.user.name}</p>
              <p style={{ margin: 0, fontSize: 11, color: "#4ade80" }}>● CS Online</p>
            </div>
          </div>
          <p style={{ margin: 0, fontSize: 12, color: "#94a3b8" }}>
            {rooms.length} percakapan aktif
          </p>
        </div>

        <div style={{ overflowY: "auto", flex: 1 }}>
          {rooms.length === 0 && (
            <p style={{ padding: 16, color: "#94a3b8", fontSize: 13, textAlign: "center" }}>
              Belum ada pesan masuk...
            </p>
          )}
          {rooms.map((roomId) => (
            <div
              key={roomId}
              onClick={() => setActiveRoom(roomId)}
              style={{
                padding: "14px 16px",
                cursor: "pointer",
                background: activeRoom === roomId ? "#2563eb" : "transparent",
                borderBottom: "1px solid #334155",
                transition: "background 0.2s",
              }}
            >
              <p style={{ margin: 0, fontWeight: 600, fontSize: 14 }}>👤 User</p>
              <p style={{
                margin: 0, fontSize: 11,
                color: activeRoom === roomId ? "#bfdbfe" : "#94a3b8"
              }}>
                ID: {roomId.slice(0, 16)}...
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* CHAT AREA */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "#f1f5f9" }}>

        {!activeRoom ? (
          <div style={{
            flex: 1, display: "flex", alignItems: "center",
            justifyContent: "center", color: "#94a3b8",
          }}>
            <div style={{ textAlign: "center" }}>
              <p style={{ fontSize: 48 }}>💬</p>
              <p>Pilih percakapan di sebelah kiri</p>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div style={{
              background: "#fff", padding: "14px 20px",
              borderBottom: "1px solid #e2e8f0",
              display: "flex", alignItems: "center", gap: 10,
            }}>
              <span style={{ fontSize: 24 }}>👤</span>
              <div>
                <p style={{ margin: 0, fontWeight: 700 }}>User</p>
                <p style={{ margin: 0, fontSize: 12, color: "#94a3b8" }}>
                  Room: {activeRoom.slice(0, 20)}...
                </p>
              </div>
            </div>

            {/* Messages */}
            <div style={{
              flex: 1, overflowY: "auto", padding: "20px 16px",
              display: "flex", flexDirection: "column", gap: 12,
            }}>
              {messages.length === 0 && (
                <p style={{ textAlign: "center", color: "#94a3b8", marginTop: 40 }}>
                  Belum ada pesan di room ini
                </p>
              )}
              {messages.map((msg) => {
                const isCS = msg.from === "cs"
                return (
                  <div key={msg.id} style={{
                    display: "flex",
                    flexDirection: isCS ? "row-reverse" : "row",
                    alignItems: "flex-end", gap: 8,
                  }}>
                    <div style={{
                      width: 34, height: 34, borderRadius: "50%",
                      background: isCS ? "#2563eb" : "#e2e8f0",
                      display: "flex", alignItems: "center",
                      justifyContent: "center", fontSize: 16, flexShrink: 0,
                    }}>
                      {isCS ? "🎧" : "👤"}
                    </div>
                    <div style={{ maxWidth: "70%" }}>
                      <div style={{
                        background: isCS ? "#2563eb" : "#fff",
                        color: isCS ? "#fff" : "#1e293b",
                        padding: "10px 14px",
                        borderRadius: isCS ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                        fontSize: 14, lineHeight: 1.5,
                        boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
                      }}>
                        {msg.text}
                      </div>
                      <p style={{
                        margin: "4px 0 0", fontSize: 11, color: "#94a3b8",
                        textAlign: isCS ? "right" : "left",
                      }}>
                        {getNow(msg.createdAt)}
                      </p>
                    </div>
                  </div>
                )
              })}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div style={{
              background: "#fff", padding: "12px 16px",
              borderTop: "1px solid #e2e8f0", display: "flex", gap: 10,
            }}>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    sendReply()
                  }
                }}
                placeholder="Balas sebagai CS... (Enter untuk kirim)"
                rows={1}
                style={{
                  flex: 1, border: "1px solid #e2e8f0", borderRadius: 8,
                  padding: "10px 14px", fontSize: 14, resize: "none",
                  outline: "none", fontFamily: "sans-serif",
                }}
              />
              <button
                onClick={sendReply}
                disabled={!input.trim()}
                style={{
                  background: input.trim() ? "#2563eb" : "#e2e8f0",
                  color: input.trim() ? "#fff" : "#94a3b8",
                  border: "none", borderRadius: 8, padding: "0 20px",
                  fontSize: 20, cursor: input.trim() ? "pointer" : "not-allowed",
                }}
              >➤</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}