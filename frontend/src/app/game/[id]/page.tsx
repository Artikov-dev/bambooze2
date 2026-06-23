"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Game } from "@/types/game";
import { gameService } from "@/services/api.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { toast } from "sonner";
import { format } from "date-fns";

export default function GameDetails() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [game, setGame] = useState<Game | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGame = async () => {
      try {
        const data = await gameService.getGame(id);
        setGame(data);
      } catch (error) {
        toast.error("Failed to load game details");
        router.push("/");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchGame();
  }, [id, router]);

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this game? This action cannot be undone.")) {
      try {
        await gameService.deleteGame(id);
        toast.success("Game deleted successfully");
        router.push("/");
      } catch (error) {
        toast.error("Failed to delete game");
      }
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 flex justify-center items-center h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!game) return null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
         Back to Games
      </Link>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">{game.title}</h1>
          <p className="text-muted-foreground mt-2">
            Created on {format(new Date(game.createdAt), "MMMM d, yyyy")} • {game.questions.length} Questions
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="destructive" onClick={handleDelete} className="gap-2">
             Delete
          </Button>
          <Link href={`/play/${game.id}`}>
            <Button size="lg" className="gap-2 shadow-lg hover:shadow-xl transition-all">
               Play Game
            </Button>
          </Link>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight mb-4">Questions</h2>
        {game.questions.map((q, index) => (
          <Card key={q.id} className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
            <CardHeader className="bg-muted/20 py-3 border-b">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg">Question {index + 1}</CardTitle>
                <span className="bg-primary/10 text-primary text-xs font-bold px-3 py-1 rounded-full">
                  {q.points} Points
                </span>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-muted-foreground mb-1">Question</h3>
                  <p className="text-lg font-medium">{q.question}</p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-muted-foreground mb-1">Answer</h3>
                  <p className="text-lg font-medium text-primary">{q.answer}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
