import { Link } from "react-router-dom";
import { games } from "@/data/games";
import { slugify } from "@/lib/utils";

export default function GamesPage() {
  const reversed = [...games].reverse();
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-foreground">Oyunlar</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {reversed.map((game) => (
          <Link
            key={game.id}
            to={`/oyunlar/${slugify(game.title)}`}
            className="group bg-card rounded-lg overflow-hidden border border-border hover:border-primary/50 transition-colors"
          >
            <div className="aspect-[2/3] bg-secondary overflow-hidden">
              {game.image ? (
                <img src={game.image} alt={game.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs text-center p-2">
                  {game.title}
                </div>
              )}
            </div>
            <div className="p-2">
              <h3 className="text-xs font-medium text-foreground truncate">{game.title}</h3>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
