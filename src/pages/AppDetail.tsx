import { useParams, Navigate } from "react-router-dom";
import { apps } from "@/data/apps";
import { slugify } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function AppDetail() {
  const { slug } = useParams();
  const app = apps.find((a) => slugify(a.title) === slug);
  if (!app) return <Navigate to="/uygulamalar/" replace />;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        {app.image && (
          <img src={app.image} alt={app.title} className="w-full max-h-96 object-cover" />
        )}
        <div className="p-6">
          <h1 className="text-2xl font-bold text-foreground mb-4">{app.title}</h1>
          <p className="text-muted-foreground mb-6">{app.description}</p>
          <a href={app.downloadUrl} target="_blank" rel="noopener noreferrer">
            <Button className="w-full">İndir</Button>
          </a>
        </div>
      </div>
    </div>
  );
}
