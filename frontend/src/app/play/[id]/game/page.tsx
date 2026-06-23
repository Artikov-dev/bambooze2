"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { Game, Question } from "@/types/game";
import { gameService } from "@/services/api.service";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import Link from "next/link";
import { toast } from "sonner";
import { sounds } from "@/lib/sounds";

interface TeamScore {
  name: string;
  score: number;
  streak: number;
}

type EventType = "SWAP" | "JACKPOT" | "BANKRUPT" | "STEAL" | "LOSE";

interface GameQuestion extends Question {
  status: "available" | "completed";
  isEvent?: boolean;
  eventType?: EventType;
}

export default function Gameplay() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [game, setGame] = useState<Game | null>(null);
  const [questions, setQuestions] = useState<GameQuestion[]>([]);
  const [teams, setTeams] = useState<TeamScore[]>([]);
  const [activeTeamIndex, setActiveTeamIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  const [activeQuestion, setActiveQuestion] = useState<GameQuestion | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  
  // Settings
  const [useTimer, setUseTimer] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [timerActive, setTimerActive] = useState(false);
  
  // Pass to other team feature
  const [canPass, setCanPass] = useState(false);

  // Double Jeopardy
  const [isDoubleJeopardy, setIsDoubleJeopardy] = useState(false);

  useEffect(() => {
    const storedTeams = sessionStorage.getItem(`game_${id}_teams`);
    const storedTimer = sessionStorage.getItem(`game_${id}_timer`) === "true";
    const storedSurprises = sessionStorage.getItem(`game_${id}_surprises`) !== "false"; // default true
    
    setUseTimer(storedTimer);

    if (storedTeams) {
      const parsedNames: string[] = JSON.parse(storedTeams);
      setTeams(parsedNames.map((name) => ({ name, score: 0, streak: 0 })));
    } else {
      toast.error("Teams not found, redirecting to setup");
      router.push(`/play/${id}`);
      return;
    }

    const fetchGame = async () => {
      try {
        const data = await gameService.getGame(id);
        setGame(data);
        
        const eventTypes: EventType[] = ["SWAP", "JACKPOT", "BANKRUPT", "STEAL", "LOSE"];
        
        const shuffled = [...data.questions]
          .sort(() => Math.random() - 0.5)
          .map((q) => {
            let isEvent = false;
            let eventType: EventType | undefined = undefined;
            
            // 15% chance for an event if surprises are enabled
            if (storedSurprises && Math.random() < 0.15) {
              isEvent = true;
              eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
            }
            
            return { ...q, status: "available" as const, isEvent, eventType };
          });
        
        setQuestions(shuffled);
      } catch (error) {
        toast.error("Failed to load game");
        router.push("/");
      } finally {
        setLoading(false);
      }
    };

    fetchGame();
  }, [id, router]);

  const completedCount = questions.filter(q => q.status === "completed").length;
  const totalCount = questions.length;

  useEffect(() => {
    if (totalCount > 0 && completedCount === totalCount && !isGameOver) {
      setTimeout(() => {
        setIsGameOver(true);
        sounds.playVictory();
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#26ccff', '#a25afd', '#ff5e7e', '#88ff5a', '#fcff42', '#ffa62d', '#ff36ff']
        });
      }, 500);
    } else if (totalCount > 0 && completedCount === Math.floor(totalCount / 2) && !isDoubleJeopardy) {
      setIsDoubleJeopardy(true);
      toast.success("DOUBLE POINTS PHASE! All remaining questions are worth x2!", { icon: "🔥", duration: 5000 });
      sounds.playVictory();
      
      setQuestions(prev => prev.map(q => {
        if (q.status === "available" && !q.isEvent) {
          return { ...q, points: q.points * 2 };
        }
        return q;
      }));
    }
  }, [completedCount, totalCount, isGameOver, isDoubleJeopardy]);

  // Timer Logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && timerActive) {
      sounds.playOops();
      setTimerActive(false);
      setShowAnswer(true);
    }
    return () => clearInterval(interval);
  }, [timerActive, timeLeft]);

  const handleCardClick = (q: GameQuestion) => {
    if (q.status === "completed") return;
    sounds.playCardSelect();
    setActiveQuestion(q);
    setShowAnswer(false);
    setCanPass(false);
    
    if (useTimer && !q.isEvent) {
      setTimeLeft(30);
      setTimerActive(true);
    }
  };

  const handleScore = (isCorrect: boolean, applyToTeamIndex = activeTeamIndex) => {
    if (!activeQuestion) return;
    setTimerActive(false);

    const newTeams = [...teams];
    const currentTeam = newTeams[applyToTeamIndex];

    if (isCorrect) {
      sounds.playOkay();
      currentTeam.score += activeQuestion.points;
      currentTeam.streak += 1;
      
      if (currentTeam.streak === 3) {
        toast.success(`${currentTeam.name} is on a 🔥 3-WIN STREAK! (+100 Bonus)`);
        currentTeam.score += 100;
        currentTeam.streak = 0; // reset after bonus
      }
    } else {
      sounds.playOops();
      currentTeam.streak = 0;
      
      // If wrong, allow pass to next team
      if (!canPass && teams.length > 1) {
        setCanPass(true);
        setActiveTeamIndex((prev) => (prev + 1) % teams.length);
        toast(`${teams[(activeTeamIndex + 1) % teams.length].name}'s chance to steal!`, { icon: '🔀' });
        if (useTimer) {
          setTimeLeft(15);
          setTimerActive(true);
        }
        return; // do not close question
      }
    }

    closeQuestion();
  };
  
  const handleEventAction = () => {
    if (!activeQuestion || !activeQuestion.eventType) return;
    const type = activeQuestion.eventType;
    const newTeams = [...teams];
    const currentTeam = newTeams[activeTeamIndex];
    
    sounds.playCardSelect();

    switch(type) {
      case "SWAP":
        // swap with leading team, or if leading, swap with last
        const sorted = [...newTeams].map((t, i) => ({ ...t, originalIndex: i })).sort((a,b) => b.score - a.score);
        let target = sorted[0];
        if (target.originalIndex === activeTeamIndex && sorted.length > 1) {
           target = sorted[sorted.length - 1];
        }
        const tempScore = currentTeam.score;
        currentTeam.score = newTeams[target.originalIndex].score;
        newTeams[target.originalIndex].score = tempScore;
        toast(`Swapped scores with ${target.name}!`, { icon: '🔄' });
        break;
      case "JACKPOT":
        currentTeam.score += 500;
        confetti({ particleCount: 100, spread: 60 });
        toast(`Jackpot! +500 Points to ${currentTeam.name}`, { icon: '💰' });
        break;
      case "BANKRUPT":
        currentTeam.score = 0;
        sounds.playOops();
        toast(`${currentTeam.name} went bankrupt!`, { icon: '📉' });
        break;
      case "STEAL":
        // steal from highest
        const maxIndex = newTeams.reduce((maxI, t, i, arr) => t.score > arr[maxI].score ? i : maxI, 0);
        if (maxIndex !== activeTeamIndex && newTeams[maxIndex].score >= 200) {
          newTeams[maxIndex].score -= 200;
          currentTeam.score += 200;
          toast(`Stole 200 points from ${newTeams[maxIndex].name}!`, { icon: '🕵️' });
        } else {
          currentTeam.score += 200;
          toast(`Stole 200 points from the bank!`, { icon: '🕵️' });
        }
        break;
      case "LOSE":
        currentTeam.score = Math.max(0, currentTeam.score - 200);
        sounds.playOops();
        toast(`Lost 200 points!`, { icon: '💔' });
        break;
    }
    
    setTeams(newTeams);
    closeQuestion();
  };

  const closeQuestion = () => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === activeQuestion?.id ? { ...q, status: "completed" } : q))
    );
    setActiveQuestion(null);
    setShowAnswer(false);
    setTimerActive(false);
    setCanPass(false);
    
    if (completedCount + 1 < totalCount) {
      setActiveTeamIndex((prev) => (prev + 1) % teams.length);
    }
  };

  if (loading || !game) return null;

  if (isGameOver) {
    const sortedTeams = [...teams].sort((a, b) => b.score - a.score);
    const maxScore = sortedTeams[0].score;
    const winners = sortedTeams.filter((t) => t.score === maxScore);

    return (
      <div className="container mx-auto px-4 py-12 flex flex-col items-center justify-center min-h-[80vh] text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", bounce: 0.5 }}
          className="bg-card/80 backdrop-blur-md p-12 rounded-3xl border border-border/50 shadow-2xl max-w-2xl w-full"
        >
          
          {winners.length === 1 ? (
            <>
              <h1 className="text-5xl font-extrabold tracking-tight mb-2 text-primary">{winners[0].name} Wins!</h1>
              <p className="text-2xl text-muted-foreground mb-8">Score: {winners[0].score}</p>
            </>
          ) : (
            <>
              <h1 className="text-5xl font-extrabold tracking-tight mb-2 text-primary">It's a Draw!</h1>
              <p className="text-xl text-muted-foreground mb-8">{winners.map((w) => w.name).join(" & ")} tied with {maxScore} points!</p>
            </>
          )}

          <div className="space-y-4 mb-10">
            {sortedTeams.map((team, index) => (
              <div key={index} className="flex justify-between items-center bg-muted/30 px-6 py-4 rounded-xl">
                <div className="flex items-center gap-4">
                  <span className="text-xl font-bold text-muted-foreground w-6">{index + 1}.</span>
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-primary/20 bg-primary/5">
                    <img 
                      src={`https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(team.name)}`} 
                      alt={team.name} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-xl font-bold">{team.name}</span>
                </div>
                <span className="text-2xl font-black text-primary">{team.score} pts</span>
              </div>
            ))}
          </div>

          <div className="flex gap-4 justify-center">
            <Button size="lg" variant="outline" onClick={() => window.location.reload()} className="gap-2">
               Play Again
            </Button>
            <Link href="/">
              <Button size="lg" className="gap-2">
                 Back to Home
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  const renderEventIcon = (type: EventType) => {
    switch(type) {
      case "SWAP": return "Swap";
      case "JACKPOT": return "Jackpot";
      case "BANKRUPT": return "Bankrupt";
      case "STEAL": return "Steal";
      case "LOSE": return "Lose";
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 flex flex-col h-[calc(100vh-4rem)]">
      {/* Live Scoreboard */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-8">
        {teams.map((team, index) => (
          <motion.div
            key={index}
            animate={{
              scale: activeTeamIndex === index ? 1.05 : 1,
              y: activeTeamIndex === index ? -5 : 0,
            }}
            className={`p-4 rounded-2xl border-2 transition-all duration-300 flex flex-col items-center justify-center
              ${activeTeamIndex === index ? "border-primary bg-primary/10 shadow-[0_0_20px_rgba(var(--primary),0.3)]" : "border-border/50 bg-card/50"}
            `}
          >
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-primary/20 bg-primary/5">
                <img 
                  src={`https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(team.name)}`} 
                  alt={team.name} 
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="font-bold text-sm text-muted-foreground truncate w-full text-center">
                {team.name} {team.streak >= 2 && '🔥'}
              </span>
            </div>
            <span className="text-2xl font-black mt-1">
              <motion.span>{team.score}</motion.span>
            </span>
          </motion.div>
        ))}
      </div>

      <div className="flex justify-between items-center mb-6 px-2">
        <h2 className="text-2xl font-bold">{game.title}</h2>
        <div className="bg-muted px-4 py-2 rounded-full font-semibold text-sm">
          {completedCount} / {totalCount} Completed
        </div>
      </div>

      {/* Game Board Grid */}
      <div className="flex-1 overflow-y-auto pb-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {questions.map((q, index) => (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.03 }}
              whileHover={q.status === "available" ? { scale: 1.05 } : {}}
              whileTap={q.status === "available" ? { scale: 0.95 } : {}}
              onClick={() => handleCardClick(q)}
              onMouseEnter={() => { if (q.status === "available") sounds.playHoverTick(); }}
              className={`
                aspect-[4/3] rounded-2xl flex items-center justify-center text-3xl font-black cursor-pointer select-none transition-all duration-300
                ${
                  q.status === "completed"
                    ? "bg-muted text-muted-foreground/30 opacity-50 cursor-not-allowed border border-border/50"
                    : "bg-gradient-to-br from-primary/80 to-primary text-primary-foreground shadow-lg hover:shadow-primary/25 border-2 border-primary/20"
                }
              `}
            >
              {q.status === "completed" ? "Done" : `+${q.points}`}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Question / Event Modal */}
      <Dialog open={!!activeQuestion} onOpenChange={(open) => {
        if (!open && !showAnswer && !activeQuestion?.isEvent) {
           // allow closing if not interacting? Actually block it to force play
        }
      }}>
        <DialogContent className="sm:max-w-3xl min-h-[50vh] flex flex-col bg-background/95 backdrop-blur-xl border-border/50 [&>button]:hidden">
          <DialogTitle className="sr-only">Question</DialogTitle>
          
          {activeQuestion?.isEvent ? (
            // EVENT UI
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 gap-8">
              <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring" }}>
                {renderEventIcon(activeQuestion.eventType!)}
              </motion.div>
              <h2 className="text-5xl font-extrabold text-primary">POWER-UP!</h2>
              <p className="text-3xl font-bold">{activeQuestion.eventType}</p>
              
              <Button size="lg" className="h-16 px-12 text-xl font-bold mt-8" onClick={handleEventAction}>
                Apply Effect
              </Button>
            </div>
          ) : (
            // QUESTION UI
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 gap-8 relative">
              
              {useTimer && timerActive && (
                <div className={`absolute top-0 right-0 p-4 text-4xl font-black ${timeLeft <= 5 ? 'text-red-500 animate-pulse' : 'text-primary'}`}>
                  {timeLeft}s
                </div>
              )}

              <div className="bg-primary/10 text-primary px-6 py-2 rounded-full font-bold text-xl mb-4 tracking-widest">
                FOR {activeQuestion?.points} POINTS
              </div>
              
              <h2 className="text-4xl md:text-5xl font-extrabold leading-tight">
                {activeQuestion?.question}
              </h2>

              <AnimatePresence>
                {showAnswer && (
                  <motion.div initial={{ opacity: 0, y: 20, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="mt-8 p-8 bg-muted/50 rounded-2xl border border-border/50 w-full">
                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-2">Correct Answer</p>
                    <p className="text-3xl md:text-4xl font-bold text-primary">{activeQuestion?.answer}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {!activeQuestion?.isEvent && (
            <DialogFooter className="flex-col sm:flex-row gap-4 sm:justify-center w-full mt-auto pt-8">
              {!showAnswer ? (
                <Button size="lg" className="w-full sm:w-auto h-16 px-12 text-xl font-bold" onClick={() => { setShowAnswer(true); setTimerActive(false); }}>
                  Reveal Answer
                </Button>
              ) : (
                <div className="flex w-full gap-4">
                  <Button variant="destructive" size="lg" className="flex-1 h-20 text-2xl font-bold gap-3" onClick={() => handleScore(false)}>
                    "Lose" {canPass ? "Wrong (Pass over)" : "Oops"}
                  </Button>
                  <Button size="lg" className="flex-1 h-20 text-2xl font-bold gap-3 bg-green-500 hover:bg-green-600 text-white" onClick={() => handleScore(true)}>
                     Okay
                  </Button>
                </div>
              )}
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
