import { useParams, Navigate } from "react-router-dom";
import { games } from "@/data/games";
import { slugify } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function GameDetail() {
  const { slug } = useParams();
  const game = games.find((g) => slugify(g.title) === slug);
  if (!game) return <Navigate to="/oyunlar/" replace />;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        {game.image && (
          <img src={game.image} alt={game.title} className="w-full max-h-96 object-cover" />
        )}
        <div className="p-6">
          <h1 className="text-2xl font-bold text-foreground mb-4">{game.title}</h1>
          <p className="text-muted-foreground mb-6">{game.description}</p>
          {game.password && (
            <p className="text-sm text-yellow-400 mb-4">Şifre: {game.password}</p>
          )}
          {game.placeholderButtonText ? (
            <Button disabled className="w-full">{game.placeholderButtonText}</Button>
          ) : (
            <a href={game.downloadUrl} target="_blank" rel="noopener noreferrer">
              <Button className="w-full">İndir</Button>
            </a>
          )}
          {game.crackFixUrl && (
            <a href={game.crackFixUrl} target="_blank" rel="noopener noreferrer" className="mt-3 block">
              <Button variant="secondary" className="w-full">
                {game.crackFixButtonText || "CRACK FIX"}
              </Button>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
