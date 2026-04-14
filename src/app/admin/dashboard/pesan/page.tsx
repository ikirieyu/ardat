"use client";

import { useState, useEffect } from "react";
import { 
  MessageSquare, User, Mail, Phone, Calendar, 
  Trash2, MailOpen, Mail as MailIcon, Search,
  Filter, ChevronRight, Loader2, ArrowLeft
} from "lucide-react";
import { fetchMessages, deleteMessage, updateMessageStatus } from "@/lib/api";
import { toast } from "react-hot-toast";
import { cn } from "@/lib/utils";


// ── Shared UI Components ─────────────────────────────────────
const cardClass = "bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden transition-all flex flex-col";
const inputClass = "w-full px-6 py-4 bg-[#1a1a1a] border-4 border-black text-xs font-black italic uppercase text-white placeholder:text-gray-700 focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#000] transition-all";

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");

  const loadMessages = async () => {
    try {
      setLoading(true);
      const data = await fetchMessages();
      setMessages(data);
    } catch (err) {
      toast.error("SIGNAL_DECODING_FAILURE");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("PURGE_SIGNAL_DATA?")) return;
    try {
      await deleteMessage(id);
      toast.success("SIGNAL_PURGED");
      setMessages(prev => prev.filter(m => m.id !== id));
      if (selectedMessage?.id === id) setSelectedMessage(null);
    } catch (err) {
      toast.error("PURGE_FAILURE");
    }
  };

  const handleToggleRead = async (msg: any) => {
    try {
      const newStatus = !msg.is_read;
      await updateMessageStatus(msg.id, newStatus);
      setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, is_read: newStatus } : m));
      if (selectedMessage?.id === msg.id) setSelectedMessage({ ...selectedMessage, is_read: newStatus });
      toast.success(newStatus ? "SIGNAL_PROCESSED" : "SIGNAL_PENDING");
    } catch (err) {
      toast.error("SIGNAL_STATUS_UPDATE_FAILURE");
    }
  };

  const filteredMessages = messages.filter(m => {
    const matchesSearch = 
      (m.nama || "").toLowerCase().includes(searchTerm.toLowerCase()) || 
      (m.pesan || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = 
      filter === "all" ? true :
      filter === "unread" ? !m.is_read : m.is_read;
    return matchesSearch && matchesFilter;
  });

  if (loading) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-6">
      <Loader2 className="w-12 h-12 animate-spin text-[#00be9c]" />
      <p className="text-[10px] font-black italic uppercase tracking-[0.4em] text-gray-500 animate-pulse">Syncing Communication Lines...</p>
    </div>
  );

  return (
    <div className="h-[calc(100vh-10rem)] flex flex-col lg:flex-row gap-10 -m-6 lg:-m-10 p-6 lg:p-10 bg-[#1a1a1a] text-white overflow-hidden relative">
      <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />

      {/* List Terminal */}
      <div className={cn(
        "bg-[#2a2a2a] border-8 border-black shadow-[12px_12px_0px_#000] overflow-hidden flex flex-col relative z-20",
        selectedMessage ? "hidden lg:flex lg:w-[450px]" : "flex-1"
      )}>
        <div className="p-8 border-b-8 border-black bg-[#1a1a1a]">
          <span className="text-[9px] font-black italic text-[#2b7b82] uppercase tracking-[0.3em] mb-4 block">TERMINAL_RX: INBOUND_SIGNALS</span>
          <div className="relative">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-700" />
            <input 
              type="text" 
              placeholder="SEARCH_LOGS..." 
              className={cn(inputClass, "pl-16 shadow-none py-5 text-sm")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto divide-y-4 divide-black bg-[#2a2a2a] scrollbar-hide">
          {filteredMessages.length === 0 ? (
            <div className="p-20 text-center opacity-20">
               <p className="text-xs font-black italic uppercase tracking-widest leading-loose">ZERO_SIGNALS_DETECTED_IN_SECTOR_RANGE</p>
            </div>
          ) : filteredMessages.map((msg) => (
            <button
              key={msg.id}
              onClick={() => setSelectedMessage(msg)}
              className={cn(
                "w-full px-10 py-10 flex flex-col text-left transition-all relative group",
                selectedMessage?.id === msg.id ? "bg-[#333]" : "hover:bg-[#1a1a1a]",
                !msg.is_read && "border-l-[12px] border-l-[#00be9c]"
              )}
            >
              {!msg.is_read && (
                 <span className="absolute top-4 right-10 bg-[#00be9c] text-white px-3 py-1 text-[8px] font-black italic uppercase -skew-x-12 ring-2 ring-black">NEW_SIGNAL</span>
              )}
              <div className="flex justify-between items-start mb-4">
                <span className="text-xl font-black italic uppercase text-white tracking-tighter group-hover:text-[#00be9c] transition-colors">{msg.nama || "UNKNOWN_SENDER"}</span>
                <span className="text-[10px] text-gray-500 font-black italic uppercase shrink-0 border-b border-gray-800">
                  {new Date(msg.created_at).toLocaleDateString('id-ID')}
                </span>
              </div>
              <p className={cn(
                "text-[10px] uppercase font-bold tracking-widest line-clamp-2 leading-relaxed italic",
                msg.is_read ? "text-gray-600" : "text-gray-400 group-hover:text-white"
              )}>{msg.pesan}</p>
            </button>
          ))}
        </div>
        <div className="p-6 bg-black flex justify-between items-center text-[9px] font-black italic uppercase tracking-widest text-[#2b7b82]">
           <span>SENSITIVITY: HIGH</span>
           <span>TOTAL_LOGS: {filteredMessages.length}</span>
        </div>
      </div>

      {/* Details Display */}
      <div className={cn(
        "flex-1 bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden flex flex-col relative z-20 transition-all",
        !selectedMessage && "hidden lg:flex items-center justify-center"
      )}>
        {selectedMessage ? (
          <div className="flex flex-col h-full relative">
            <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />
            
            <div className="p-10 border-b-8 border-black flex items-center justify-between bg-[#1a1a1a] relative z-20">
              <button 
                onClick={() => setSelectedMessage(null)}
                className="lg:hidden w-12 h-12 flex items-center justify-center bg-black border-4 border-black text-[#00be9c] hover:bg-[#00be9c] hover:text-black transition-all"
              >
                <ArrowLeft size={20} />
              </button>
              
              <div className="flex items-center gap-2">
                 <div className="bg-black border-2 border-[#00be9c] px-4 py-1 text-[9px] font-black italic uppercase text-[#00be9c] tracking-widest -skew-x-12 mr-6">
                    SIG_ID_{selectedMessage.id.slice(0, 8)}
                 </div>
              </div>

              <div className="flex items-center gap-6">
                <button 
                  onClick={() => handleToggleRead(selectedMessage)}
                  className="w-14 h-14 bg-black text-[#dfb277] border-4 border-black hover:border-[#dfb277] hover:bg-[#dfb277] hover:text-black transition-all flex items-center justify-center shadow-[4px_4px_0px_#000]"
                  title={selectedMessage.is_read ? "Mark Unread" : "Mark Read"}
                >
                  {selectedMessage.is_read ? <MailIcon size={24} /> : <MailOpen size={24} />}
                </button>
                <button 
                  onClick={() => handleDelete(selectedMessage.id)}
                  className="w-14 h-14 bg-black text-[#923524] border-4 border-black hover:border-[#923524] hover:bg-[#923524] hover:text-black transition-all flex items-center justify-center shadow-[4px_4px_0px_#000]"
                  title="PURGE_SIGNAL"
                >
                  <Trash2 size={24} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-12 relative z-20 scrollbar-hide">
              <div className="flex flex-col md:flex-row md:items-center gap-10 mb-12 p-10 bg-black/40 border-8 border-black relative">
                <div className="absolute top-0 right-0 w-32 h-32 halftone opacity-10" />
                <div className="w-24 h-24 bg-[#1a1a1a] border-4 border-[#00be9c] flex items-center justify-center text-[#00be9c] text-5xl font-black italic rotate-3 shadow-[8px_8px_0px_#000]">
                  {(selectedMessage.nama || "?")[0].toUpperCase()}
                </div>
                <div className="flex-1">
                  <h2 className="text-5xl font-black italic text-white uppercase tracking-tighter mb-4 leading-none">{selectedMessage.nama || "UNKNOWN_SENDER"}</h2>
                  <div className="flex flex-wrap gap-8 items-center">
                    <div className="flex items-center gap-3 text-[10px] font-black italic uppercase text-[#2b7b82] tracking-widest"><Mail className="w-5 h-5" /> {selectedMessage.email}</div>
                    <div className="flex items-center gap-3 text-[10px] font-black italic uppercase text-[#dfb277] tracking-widest"><Phone className="w-5 h-5" /> {selectedMessage.phone}</div>
                    <div className="flex items-center gap-3 text-[10px] font-black italic uppercase text-gray-500 tracking-widest"><Calendar className="w-5 h-5" /> {new Date(selectedMessage.created_at).toLocaleString('id-ID')}</div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-4">
                   <span className="text-[10px] font-black italic text-[#00be9c] uppercase tracking-[0.4em] mb-2 block ml-1 whitespace-nowrap">SIGNAL_DECODED_CONTENT</span>
                   <div className="h-px flex-1 bg-white/5" />
                </div>
                <div className="p-12 bg-black border-4 border-black relative leading-relaxed text-white font-bold italic uppercase tracking-widest text-sm shadow-[12px_12px_0px_#000]">
                  <div className="absolute top-4 right-4 text-[8px] font-black italic text-[#00be9c]/20">RAW_DATA_V2.1</div>
                  {selectedMessage.pesan}
                </div>
              </div>
            </div>
            
            <div className="p-6 bg-black text-center text-[9px] font-black italic tracking-[0.5em] text-gray-800 uppercase">
               *** END_OF_SIGNAL_TRANSMISSION ***
            </div>
          </div>
        ) : (
          <div className="text-center opacity-10 group cursor-default">
            <MessageSquare size={120} className="mx-auto mb-8 transition-transform group-hover:scale-110 group-hover:rotate-12 duration-1000" />
            <p className="text-xl font-black italic uppercase tracking-[0.4em]">NO_SIGNAL_SELECTED_STDBY</p>
          </div>
        )}
      </div>
    </div>
  );
}
