import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function Register() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) return;
    if (password !== confirmPassword) {
      toast.error("Şifreler eşleşmiyor");
      return;
    }
    setLoading(true);
    try {
      const email = `${username.toLowerCase().replace(/[^a-z0-9]/g, "")}@vitooyunindir.app`;
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { username } },
      });
      if (error) {
        toast.error(error.message);
      } else {
        // Create profile
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await supabase.from("profiles").insert({
            id: user.id,
            username,
            password_hash: password,
          });
        }
        toast.success("Hesap oluşturuldu");
        navigate("/oyunlar/");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto mt-12">
      <h1 className="text-2xl font-bold text-foreground mb-6 text-center">Hesap Oluştur</h1>
      <form onSubmit={handleRegister} className="bg-card border border-border rounded-lg p-6 space-y-4">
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
        <Input
          type="password"
          placeholder="Şifre Tekrar"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Oluşturuluyor..." : "Hesap Oluştur"}
        </Button>
        <p className="text-sm text-muted-foreground text-center">
          Zaten hesabın var mı?{" "}
          <Link to="/giris-yap/" className="text-primary hover:underline">
            Giriş Yap
          </Link>
        </p>
      </form>
    </div>
  );
}
