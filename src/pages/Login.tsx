import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) return;
    setLoading(true);
    try {
      const email = `${username.toLowerCase().replace(/[^a-z0-9]/g, "")}@vitooyunindir.app`;
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        toast.error("Kullanıcı adı veya şifre hatalı");
      } else {
        toast.success("Giriş başarılı");
        navigate("/oyunlar/");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto mt-12">
      <h1 className="text-2xl font-bold text-foreground mb-6 text-center">Giriş Yap</h1>
      <form onSubmit={handleLogin} className="bg-card border border-border rounded-lg p-6 space-y-4">
        <Input
          placeholder="Kullanıcı Adı"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <Input
          type="password"
          placeholder="Şifre"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
        </Button>
        <p className="text-sm text-muted-foreground text-center">
          Hesabın yok mu?{" "}
          <Link to="/hesap-olustur/" className="text-primary hover:underline">
            Hesap Oluştur
          </Link>
        </p>
      </form>
    </div>
  );
}
