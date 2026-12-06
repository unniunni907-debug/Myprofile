import React, { useState } from 'react';
import { MessageSquare, Mail, Phone, Calendar, Trash2, CheckCircle2, Search, Filter, ExternalLink } from 'lucide-react';
import { ContactMessage } from '../../types';
import { api } from '../../services/api';

interface MessagesTabProps {
  messages: ContactMessage[];
  onMessagesChange: (messages: ContactMessage[]) => void;
}

export const MessagesTab: React.FC<MessagesTabProps> = ({ messages, onMessagesChange }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRead, setFilterRead] = useState<'all' | 'unread' | 'read'>('all');

  const filteredMessages = messages.filter((m) => {
    const matchesSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          m.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          m.message.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;
    if (filterRead === 'unread') return !m.read;
    if (filterRead === 'read') return m.read;
    return true;
  });

  const handleMarkAsRead = async (id: string) => {
    try {
      const updated = await api.markMessageAsRead(id);
      onMessagesChange(messages.map(m => m.id === id ? updated : m));
    } catch (err: any) {
      alert('Error updating status: ' + err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this message?')) return;
    try {
      await api.deleteMessage(id);
      onMessagesChange(messages.filter(m => m.id !== id));
    } catch (err: any) {
      alert('Delete failed: ' + err.message);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/8">
        <div>
          <h2 className="text-xl font-bold text-white font-display flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-amber-400" />
            <span>Client Inquiries & Messages</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Review incoming project proposals, bookings, and contact inquiries.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-amber-300 bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-400/20">
            {messages.filter(m => !m.read).length} Unread Messages
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by client name, email, or message keyword..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-amber-400/50"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          {(['all', 'unread', 'read'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilterRead(f)}
              className={`px-3 py-2 rounded-xl text-xs font-mono uppercase tracking-wider transition-colors ${
                filterRead === f ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Messages List */}
      <div className="space-y-4">
        {filteredMessages.map((msg) => (
          <div
            key={msg.id}
            className={`p-5 rounded-2xl border transition-all ${
              !msg.read
                ? 'bg-amber-500/10 border-amber-400/30 shadow-lg shadow-amber-500/5'
                : 'bg-[#111422] border-white/8'
            }`}
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-white font-display">
                  {msg.name}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-amber-500/20 text-amber-300 font-semibold">
                  {msg.service}
                </span>
                {!msg.read && (
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                )}
              </div>

              <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>{new Date(msg.createdAt).toLocaleString()}</span>
              </span>
            </div>

            {/* Channels */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-300 mb-3">
              <a
                href={`mailto:${msg.email}`}
                className="flex items-center gap-1.5 text-amber-300 hover:underline"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{msg.email}</span>
              </a>

              {msg.phone && (
                <a
                  href={`https://wa.me/${msg.phone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 text-emerald-400 hover:underline"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{msg.phone}</span>
                </a>
              )}
            </div>

            {/* Message Body */}
            <p className="text-xs text-slate-200 leading-relaxed p-3.5 rounded-xl bg-black/30 border border-white/5 whitespace-pre-wrap">
              {msg.message}
            </p>

            {/* Actions */}
            <div className="pt-3 mt-3 border-t border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <a
                  href={`mailto:${msg.email}?subject=Re: Inquiring about ${msg.service} - Unni Bindulal Portfolio`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs font-mono"
                >
                  <Mail className="w-3 h-3" />
                  <span>Reply via Email</span>
                </a>
                {msg.phone && (
                  <a
                    href={`https://wa.me/${msg.phone.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-mono hover:bg-emerald-500/30"
                  >
                    <span>Open WhatsApp</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              <div className="flex items-center gap-2">
                {!msg.read && (
                  <button
                    onClick={() => handleMarkAsRead(msg.id)}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-300 text-xs font-mono"
                  >
                    Mark as Read
                  </button>
                )}
                <button
                  onClick={() => handleDelete(msg.id)}
                  className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/20 transition-colors"
                  title="Delete message"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

          </div>
        ))}

        {filteredMessages.length === 0 && (
          <div className="text-center py-12 text-xs font-mono text-slate-400">
            No messages found matching your criteria.
          </div>
        )}
      </div>

    </div>
  );
};
