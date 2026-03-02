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

interface Request {
  id: string;
  message: string;
  username: string;
  created_at: string;
  avatarUrl?: string | null;
  replies: Reply[];
  showReplies: boolean;
}

export default function Requests() {
  const { user, profile, isAdmin } = useAuth();
  const [requests, setRequests] = useState<Request[]>([]);
  const [message, setMessage] = useState("");
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({});

  const loadRequests = async () => {
    const { data } = await supabase
      .from("game_requests")
      .select("*")
      .order("created_at", { ascending: false });
    if (!data) return;

    const enriched = await Promise.all(
      data.map(async (r) => {
        const p = await fetchProfileByUsername(r.username);
        const { data: replies } = await supabase
          .from("game_request_replies")
          .select("*")
          .eq("request_id", r.id)
          .order("created_at", { ascending: true });

        const enrichedReplies = await Promise.all(
          (replies || []).map(async (rep) => {
            const rp = await fetchProfileByUsername(rep.username);
            return { ...rep, avatarUrl: rp ? getAvatarUrl(rp.avatar_url) : null };
          })
        );

        return {
          ...r,
          avatarUrl: p ? getAvatarUrl(p.avatar_url) : null,
          replies: enrichedReplies,
          showReplies: false,
        };
      })
    );
    setRequests(enriched);
  };

  useEffect(() => { loadRequests(); }, []);

  const handleSend = async () => {
    if (!user || !profile || !message.trim()) return;
    await supabase.from("game_requests").insert({ message: message.trim(), username: profile.username });
    setMessage("");
    loadRequests();
  };

  const handleReply = async (requestId: string) => {
    const text = replyTexts[requestId]?.trim();
    if (!user || !profile || !text) return;
    await supabase.from("game_request_replies").insert({ request_id: requestId, message: text, username: profile.username });
    setReplyTexts((prev) => ({ ...prev, [requestId]: "" }));
    loadRequests();
  };

  const handleDelete = async (id: string) => {
    await supabase.from("game_request_replies").delete().eq("request_id", id);
    await supabase.from("game_requests").delete().eq("id", id);
    toast.success("Silindi");
    loadRequests();
  };

  const handleDeleteReply = async (id: string) => {
    await supabase.from("game_request_replies").delete().eq("id", id);
    toast.success("Silindi");
    loadRequests();
  };

  const toggleReplies = (id: string) => {
    setRequests((prev) => prev.map((r) => r.id === id ? { ...r, showReplies: !r.showReplies } : r));
  };

  const ADMIN_USERNAMES = ["ZwonNmvp77", "Vito Oyun İndir"];

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-foreground">İstekler</h1>

      {user && profile ? (
        <div className="mb-6 bg-card border border-border rounded-lg p-4">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Oyun isteğinizi yazın..."
            maxLength={2000}
            className="mb-3"
          />
          <Button onClick={handleSend} disabled={!message.trim()}>Gönder</Button>
        </div>
      ) : (
        <p className="text-muted-foreground mb-6">İstek göndermek için giriş yapın.</p>
      )}

      <div className="space-y-4">
        {requests.map((req) => (
          <div key={req.id} className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Avatar className="h-8 w-8">
                {req.avatarUrl && <AvatarImage src={req.avatarUrl} />}
                <AvatarFallback className="text-xs">{req.username.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium text-foreground">{req.username}</span>
              {ADMIN_USERNAMES.includes(req.username) && (
                <span className="bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">Admin</span>
              )}
              <span className="text-xs text-muted-foreground ml-auto">
                {new Date(req.created_at).toLocaleDateString("tr-TR")}
              </span>
              {(isAdmin || profile?.username === req.username) && (
                <button onClick={() => handleDelete(req.id)} className="text-destructive hover:text-destructive/80">
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
            <p className="text-sm text-foreground mb-3">{req.message}</p>
            <button onClick={() => toggleReplies(req.id)} className="text-xs text-primary hover:underline">
              {req.showReplies ? "Yanıtları Gizle" : `Yanıtlar (${req.replies.length})`}
            </button>

            {req.showReplies && (
              <div className="mt-3 ml-4 space-y-3 border-l-2 border-border pl-4">
                {req.replies.map((rep) => (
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
                      value={replyTexts[req.id] || ""}
                      onChange={(e) => setReplyTexts((prev) => ({ ...prev, [req.id]: e.target.value }))}
                      placeholder="Yanıt yazın..."
                      maxLength={1000}
                      className="text-xs min-h-[60px]"
                    />
                    <Button size="sm" onClick={() => handleReply(req.id)} disabled={!replyTexts[req.id]?.trim()}>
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
