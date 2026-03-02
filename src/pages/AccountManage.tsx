import { useState, useEffect } from "react";
import { useParams, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { slugify } from "@/lib/utils";

const DEVELOPER_USERNAMES = ["Vito Oyun İndir"];

export default function AccountManage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { profile, loading } = useAuth();
  const [account, setAccount] = useState<{ id: string; username: string; password_hash: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const isDeveloper = profile ? DEVELOPER_USERNAMES.includes(profile.username) : false;

  useEffect(() => {
    if (!isDeveloper || !slug) return;
    supabase
      .from("profiles")
      .select("id, username, password_hash")
      .then(({ data }) => {
        if (data) {
          const found = data.find((a) => slugify(a.username) === slug);
          if (found) setAccount(found);
        }
      });
  }, [isDeveloper, slug]);

  if (loading) return null;
  if (!isDeveloper) return <Navigate to="/ayarlar/" replace />;
  if (!account) return <p className="text-muted-foreground text-center mt-12">Hesap bulunamadı...</p>;

  const handleDelete = async () => {
    if (!confirm(`"${account.username}" hesabını silmek istediğinize emin misiniz?`)) return;
    setDeleting(true);
    try {
      // Delete all related data
      await supabase.from("game_request_replies").delete().eq("username", account.username);
      await supabase.from("complaint_replies").delete().eq("username", account.username);
      await supabase.from("game_requests").delete().eq("username", account.username);
      await supabase.from("complaints").delete().eq("username", account.username);
      await supabase.from("notifications").delete().eq("user_id", account.id);
      await supabase.from("user_roles").delete().eq("user_id", account.id);
      await supabase.from("profiles").delete().eq("id", account.id);
      toast.success(`"${account.username}" hesabı silindi`);
      navigate("/ayarlar/");
    } catch {
      toast.error("Silme işlemi başarısız");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto mt-12">
      <h1 className="text-2xl font-bold text-foreground mb-6">Hesap Yönetimi</h1>
      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        <div>
          <label className="text-sm text-muted-foreground">Kullanıcı Adı</label>
          <p className="text-foreground font-medium">{account.username}</p>
        </div>
        <div>
          <label className="text-sm text-muted-foreground">Şifre</label>
          <p className="text-foreground font-medium">{account.password_hash}</p>
        </div>
        <Button variant="destructive" onClick={handleDelete} disabled={deleting} className="w-full">
          {deleting ? "Siliniyor..." : "Hesabı Sil"}
        </Button>
      </div>
    </div>
  );
}
