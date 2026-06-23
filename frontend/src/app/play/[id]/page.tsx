"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { Switch } from "@/components/ui/switch";

export default function TeamSetup() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [numTeams, setNumTeams] = useState(2);
  const [teamNames, setTeamNames] = useState<string[]>(["Team 1", "Team 2"]);
  const [enableSurprises, setEnableSurprises] = useState(true);
  const [enableTimer, setEnableTimer] = useState(false);

  const handleNumTeamsChange = (val: number) => {
    if (val < 2 || val > 6) return;
    setNumTeams(val);
    
    // Adjust team names array
    const newNames = [...teamNames];
    if (val > teamNames.length) {
      for (let i = teamNames.length; i < val; i++) {
        newNames.push(`Team ${i + 1}`);
      }
    } else {
      newNames.splice(val);
    }
    setTeamNames(newNames);
  };

  const handleNameChange = (index: number, name: string) => {
    const newNames = [...teamNames];
    newNames[index] = name;
    setTeamNames(newNames);
  };

  const handleStart = () => {
    const validNames = teamNames.map((n, i) => n.trim() || `Team ${i + 1}`);
    sessionStorage.setItem(`game_${id}_teams`, JSON.stringify(validNames));
    sessionStorage.setItem(`game_${id}_surprises`, String(enableSurprises));
    sessionStorage.setItem(`game_${id}_timer`, String(enableTimer));
    router.push(`/play/${id}/game`);
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl flex flex-col items-center justify-center min-h-[80vh]">
      <Link href="/" className="self-start inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
         Back to Games
      </Link>

      <Card className="w-full border-border/50 bg-card/50 backdrop-blur-sm shadow-xl">
        <CardHeader className="text-center pb-8">
          <div className="mx-auto bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mb-4">
            
          </div>
          <CardTitle className="text-3xl font-extrabold tracking-tight">Team Setup</CardTitle>
          <CardDescription className="text-lg mt-2">
            Choose how many teams are playing and enter their names.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="space-y-4">
            <Label className="text-lg">Number of Teams (2-6)</Label>
            <div className="flex items-center gap-4">
              {[2, 3, 4, 5, 6].map((num) => (
                <Button
                  key={num}
                  variant={numTeams === num ? "default" : "outline"}
                  onClick={() => handleNumTeamsChange(num)}
                  className={`flex-1 h-12 text-lg ${numTeams === num ? "shadow-md scale-105" : ""}`}
                >
                  {num}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <Label className="text-lg">Team Names</Label>
            <div className="grid gap-4">
              {teamNames.map((name, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 overflow-hidden border-2 border-primary/20 bg-primary/5">
                    <img 
                      src={`https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(name || `Team ${index + 1}`)}`} 
                      alt="Avatar" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <Input
                    value={name}
                    onChange={(e) => handleNameChange(index, e.target.value)}
                    className="h-12 text-lg"
                    placeholder={`Team ${index + 1}`}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
            <div className="flex items-center justify-between p-4 border border-border/50 rounded-xl bg-card">
              <div className="flex items-center gap-3">
                <div className="bg-yellow-500/20 p-2 rounded-full">
                  
                </div>
                <div>
                  <h3 className="font-bold">Power-Ups</h3>
                  <p className="text-sm text-muted-foreground">Add Steal, Swap, and Jackpot</p>
                </div>
              </div>
              <Switch checked={enableSurprises} onCheckedChange={setEnableSurprises} />
            </div>

            <div className="flex items-center justify-between p-4 border border-border/50 rounded-xl bg-card">
              <div className="flex items-center gap-3">
                <div className="bg-blue-500/20 p-2 rounded-full">
                  
                </div>
                <div>
                  <h3 className="font-bold">30s Timer</h3>
                  <p className="text-sm text-muted-foreground">Add a countdown timer</p>
                </div>
              </div>
              <Switch checked={enableTimer} onCheckedChange={setEnableTimer} />
            </div>
          </div>

          <Button onClick={handleStart} size="lg" className="w-full h-14 text-lg gap-2 shadow-lg mt-8">
            Start Game 
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
