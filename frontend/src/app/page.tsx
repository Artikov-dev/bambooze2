"use client";

import { useEffect, useState } from "react";
import { Game } from "@/types/game";
import { gameService } from "@/services/api.service";
import { motion } from "framer-motion";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { format } from "date-fns";

export default function Home() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGames = async () => {
      try {
        const data = await gameService.getGames();
        setGames(data);
      } catch (error) {
        console.error("Failed to fetch games:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchGames();
  }, []);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } },
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">Your Games</h1>
          <p className="text-muted-foreground mt-2 text-lg">Select a game to play or create a new one.</p>
        </div>
        <Link href="/create">
          <Button size="lg" className="gap-2 shadow-lg hover:shadow-xl transition-all hover:scale-105">
            
            Create Game
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="h-64 animate-pulse bg-muted/50" />
          ))}
        </div>
      ) : games.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center h-64 bg-card rounded-xl border border-dashed border-border"
        >
          <p className="text-xl font-medium text-muted-foreground mb-4">No games found</p>
          <Link href="/create">
            <Button variant="outline">Create your first game</Button>
          </Link>
        </motion.div>
      ) : (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {games.map((game) => (
            <motion.div key={game.id} variants={item}>
              <Card className="h-full flex flex-col group hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm">
                <CardHeader className="flex-1">
                  <CardTitle className="text-2xl font-bold leading-tight group-hover:text-primary transition-colors">
                    {game.title}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-2 flex items-center gap-1">
                    {game.questions?.length || 0} Questions
                  </p>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">
                    Created on {format(new Date(game.createdAt), "MMM d, yyyy")}
                  </p>
                </CardContent>
                <CardFooter className="flex gap-3 pt-4 border-t bg-muted/20">
                  <Link href={`/play/${game.id}`} className="flex-1">
                    <Button className="w-full gap-2 group-hover:bg-primary" variant="default">
                       Play
                    </Button>
                  </Link>
                  <Link href={`/game/${game.id}`}>
                    <Button variant="outline" size="icon" title="Game Details">
                      
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}

