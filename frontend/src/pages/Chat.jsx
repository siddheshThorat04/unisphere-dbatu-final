import React, { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { MdSend, MdRefresh, MdVolumeUp, MdVolumeOff } from "react-icons/md";
import sendSound from "../assets/sendSound.mp3";
import newMessage from "../assets/newMessage.mp3";
import { API } from "../lib/api";
import { PageShell, IconButton, useTheme } from "../components/ui";

const play = (src) => {
  try {
    new Audio(src).play().catch(() => {});
  } catch {}
};

function Chat() {
  const { dark, t } = useTheme();
  const [partner, setPartner] = useState(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(false);
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(muted);
  const socketRef = useRef(null);
  const inputRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, typing]);

  useEffect(() => {
    // The socket only lives while this page is mounted
    const socket = io(API, { withCredentials: true });
    socketRef.current = socket;
    socket.emit("joinQueue");

    socket.on("matched", (id) => setPartner(id));
    socket.on("typing", () => setTyping(true));
    socket.on("typing_stop", () => setTyping(false));
    socket.on("message", (data) => {
      setTyping(false);
      if (!mutedRef.current) play(newMessage);
      setMessages((prev) => [...prev, data]);
    });
    socket.on("partnerLeft", () => {
      setPartner(null);
      setMessages([]);
      setTyping(false);
      socket.emit("joinQueue");
    });

    return () => {
      socket.emit("leaveChat");
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, []);

  const send = () => {
    const text = message.trim();
    if (!text || !partner) return;
    if (!muted) play(sendSound);
    socketRef.current?.emit("message", { message: text });
    socketRef.current?.emit("typing_stop");
    setMessages((prev) => [...prev, { sender: "You", message: text }]);
    setMessage("");
    inputRef.current?.focus();
  };

  const onChange = (e) => {
    setMessage(e.target.value);
    socketRef.current?.emit(e.target.value ? "typing" : "typing_stop");
  };

  const newChat = () => {
    socketRef.current?.emit("leaveChat");
    setPartner(null);
    setMessages([]);
    setTyping(false);
    socketRef.current?.emit("joinQueue");
  };

  const actions = (
    <>
      <IconButton label={muted ? "Unmute" : "Mute"} onClick={() => setMuted((m) => !m)} className="!h-10 !w-10">
        {muted ? <MdVolumeOff className="text-xl" /> : <MdVolumeUp className="text-xl" />}
      </IconButton>
      {partner && (
        <IconButton label="Find a new chat" onClick={newChat} className="!h-10 !w-10">
          <MdRefresh className="text-xl" />
        </IconButton>
      )}
    </>
  );

  return (
    <PageShell title="Random Chat" action={actions}>
      {!partner ? (
        <div className="flex min-h-[55vh] flex-col items-center justify-center text-center">
          <div className="animate-bounce text-5xl">🔍</div>
          <p className="mt-4 text-lg font-medium">Finding someone to talk to…</p>
          <p className={`mt-1 text-sm ${t.muted}`}>Stay on this page, we'll connect you as soon as someone joins.</p>
        </div>
      ) : (
        <>
          <div className={`mx-auto mb-4 w-fit rounded-full px-4 py-1.5 text-xs font-medium ${dark ? "bg-green-500/15 text-green-300" : "bg-green-100 text-green-700"}`}>
            Connected · nothing is stored, talk freely
          </div>
          <div className="space-y-2">
            {messages.map((m, i) => {
              const mine = m.sender === "You";
              return (
                <div key={i} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <p
                    className={`max-w-[78%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2 text-[15px] ${
                      mine ? "rounded-br-md bg-blue-600 text-white" : `rounded-bl-md ${dark ? "bg-neutral-800 text-white" : "bg-white text-gray-900 shadow-sm"}`
                    }`}
                  >
                    {m.message}
                  </p>
                </div>
              );
            })}
            {typing && <p className={`text-sm ${t.muted}`}>Partner is typing…</p>}
            <div ref={endRef} />
          </div>

          <div className={`fixed inset-x-0 bottom-0 z-20 border-t backdrop-blur ${dark ? "border-white/10 bg-black/80" : "border-black/10 bg-gray-50/90"}`}>
            <div className="mx-auto flex max-w-2xl items-center gap-2 px-4 py-3">
              <input
                ref={inputRef}
                value={message}
                onChange={onChange}
                onKeyDown={(e) => e.key === "Enter" && send()}
                maxLength={1000}
                placeholder="Type a message…"
                className={`min-w-0 flex-1 rounded-full border px-4 py-3 outline-none transition ${t.input}`}
              />
              <button
                onClick={send}
                disabled={!message.trim()}
                aria-label="Send"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-blue-600 text-white transition hover:bg-blue-500 disabled:opacity-50"
              >
                <MdSend className="text-xl" />
              </button>
            </div>
          </div>
        </>
      )}
    </PageShell>
  );
}

export default Chat;
