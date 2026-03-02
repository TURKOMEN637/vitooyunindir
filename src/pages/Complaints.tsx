import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, getAvatarUrl, fetchProfileByUsername } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Reply {
  id: string;
  message: string;
  username: string;
  created_at: string;
  avatarUrl?: string | null;
}

interface Complaint {
  id: string;
  message: string;
  username: string;
  created_at: string;
  avatarUrl?: string | null;
  replies: Reply[];
  showReplies: boolean;
}

export default function Complaints() {
  const { user, profile, isAdmin } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [message, setMessage] = useState("");
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({});

  const loadComplaints = async () => {
    const { data } = await supabase
      .from("complaints")
      .select("*")
      .order("created_at", { ascending: false });
    if (!data) return;

    const enriched = await Promise.all(
      data.map(async (c) => {
        const p = await fetchProfileByUsername(c.username);
        const { data: replies } = await supabase
          .from("complaint_replies")
          .select("*")
          .eq("complaint_id", c.id)
          .order("created_at", { ascending: true });

        const enrichedReplies = await Promise.all(
          (replies || []).map(async (rep) => {
            const rp = await fetchProfileByUsername(rep.username);
            return { ...rep, avatarUrl: rp ? getAvatarUrl(rp.avatar_url) : null };
          })
        );

        return {
          ...c,
          avatarUrl: p ? getAvatarUrl(p.avatar_url) : null,
          replies: enrichedReplies,
          showReplies: false,
        };
      })
    );
    setComplaints(enriched);
  };

  useEffect(() => { loadComplaints(); }, []);

  const handleSend = async () => {
    if (!user || !profile || !message.trim()) return;
    await supabase.from("complaints").insert({ message: message.trim(), username: profile.username });
    setMessage("");
    loadComplaints();
  };

  const handleReply = async (complaintId: string) => {
    const text = replyTexts[complaintId]?.trim();
    if (!user || !profile || !text) return;
    await supabase.from("complaint_replies").insert({ complaint_id: complaintId, message: text, username: profile.username });
    setReplyTexts((prev) => ({ ...prev, [complaintId]: "" }));
    loadComplaints();
  };

  const handleDelete = async (id: string) => {
    await supabase.from("complaint_replies").delete().eq("complaint_id", id);
    await supabase.from("complaints").delete().eq("id", id);
    toast.success("Silindi");
    loadComplaints();
  };

  const handleDeleteReply = async (id: string) => {
    await supabase.from("complaint_replies").delete().eq("id", id);
    toast.success("Silindi");
    loadComplaints();
  };

  const toggleReplies = (id: string) => {
    setComplaints((prev) => prev.map((c) => c.id === id ? { ...c, showReplies: !c.showReplies } : c));
  };

  const ADMIN_USERNAMES = ["ZwonNmvp77", "Vito Oyun İndir"];

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-foreground">Şikayetler</h1>

      {user && profile ? (
        <div className="mb-6 bg-card border border-border rounded-lg p-4">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Şikayetinizi yazın..."
            maxLength={2000}
            className="mb-3"
          />
          <Button onClick={handleSend} disabled={!message.trim()}>Gönder</Button>
        </div>
      ) : (
        <p className="text-muted-foreground mb-6">Şikayet göndermek için giriş yapın.</p>
      )}

      <div className="space-y-4">
        {complaints.map((c) => (
          <div key={c.id} className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Avatar className="h-8 w-8">
                {c.avatarUrl && <AvatarImage src={c.avatarUrl} />}
                <AvatarFallback className="text-xs">{c.username.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium text-foreground">{c.username}</span>
              {ADMIN_USERNAMES.includes(c.username) && (
                <span className="bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">Admin</span>
              )}
              <span className="text-xs text-muted-foreground ml-auto">
                {new Date(c.created_at).toLocaleDateString("tr-TR")}
              </span>
              {(isAdmin || profile?.username === c.username) && (
                <button onClick={() => handleDelete(c.id)} className="text-destructive hover:text-destructive/80">
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
            <p className="text-sm text-foreground mb-3">{c.message}</p>
            <button onClick={() => toggleReplies(c.id)} className="text-xs text-primary hover:underline">
              {c.showReplies ? "Yanıtları Gizle" : `Yanıtlar (${c.replies.length})`}
            </button>

            {c.showReplies && (
              <div className="mt-3 ml-4 space-y-3 border-l-2 border-border pl-4">
                {c.replies.map((rep) => (
                  <div key={rep.id} className="flex items-start gap-2">
                    <Avatar className="h-6 w-6 mt-0.5">
                      {rep.avatarUrl && <AvatarImage src={rep.avatarUrl} />}
                      <AvatarFallback className="text-[10px]">{rep.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-medium text-foreground">{rep.username}</span>
                        {ADMIN_USERNAMES.includes(rep.username) && (
                          <span className="bg-red-600 text-white text-[10px] px-1.5 py-0.5 rounded-full">Admin</span>
                        )}
                        <span className="text-[10px] text-muted-foreground ml-auto">
                          {new Date(rep.created_at).toLocaleDateString("tr-TR")}
                        </span>
                        {(isAdmin || profile?.username === rep.username) && (
                          <button onClick={() => handleDeleteReply(rep.id)} className="text-destructive hover:text-destructive/80">
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-foreground">{rep.message}</p>
                    </div>
                  </div>
                ))}
                {user && profile && (
                  <div className="flex gap-2">
                    <Textarea
                      value={replyTexts[c.id] || ""}
                      onChange={(e) => setReplyTexts((prev) => ({ ...prev, [c.id]: e.target.value }))}
                      placeholder="Yanıt yazın..."
                      maxLength={1000}
                      className="text-xs min-h-[60px]"
                    />
                    <Button size="sm" onClick={() => handleReply(c.id)} disabled={!replyTexts[c.id]?.trim()}>
                      Gönder
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
