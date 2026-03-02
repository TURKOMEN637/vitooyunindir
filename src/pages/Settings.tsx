import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, Navigate } from "react-router-dom";
import { toast } from "sonner";
import { slugify } from "@/lib/utils";

const DEVELOPER_USERNAMES = ["Vito Oyun İndir"];

interface AccountInfo {
  id: string;
  username: string;
}

export default function Settings() {
  const { user, profile, loading } = useAuth();
  const [accounts, setAccounts] = useState<AccountInfo[]>([]);
  const isDeveloper = profile ? DEVELOPER_USERNAMES.includes(profile.username) : false;

  useEffect(() => {
    if (isDeveloper) {
      loadAccounts();
    }
  }, [isDeveloper]);

  const loadAccounts = async () => {
    const { data } = await supabase.from("profiles").select("id, username").order("created_at", { ascending: false });
    if (data) setAccounts(data);
  };

  if (loading) return null;
  if (!user) return <Navigate to="/giris-yap/" replace />;

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-foreground mb-6">Ayarlar</h1>

      <div className="bg-card border border-border rounded-lg p-6 mb-6">
        <h2 className="text-lg font-semibold text-foreground mb-2">Hesap Bilgileri</h2>
        <p className="text-sm text-muted-foreground">Kullanıcı adı: {profile?.username}</p>
      </div>

      {isDeveloper && (
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Tüm Hesaplar</h2>
          <div className="space-y-2">
            {accounts.map((acc) => (
              <Link
                key={acc.id}
                to={`/ayarlar/hesap-sil/${slugify(acc.username)}/`}
                className="flex items-center justify-between p-3 bg-secondary rounded-lg hover:bg-secondary/80 transition-colors"
              >
                <span className="text-sm text-foreground font-medium">{acc.username}</span>
                <span className="text-xs text-muted-foreground">Yönet →</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
