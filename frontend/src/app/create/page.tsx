"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { gameService } from "@/services/api.service";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";

export default function CreateGame() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState([
    { question: "", answer: "", points: 100 },
  ]);
  const [isSaving, setIsSaving] = useState(false);

  const handleAddQuestion = () => {
    setQuestions([...questions, { question: "", answer: "", points: 100 }]);
  };

  const handleRemoveQuestion = (index: number) => {
    if (questions.length === 1) {
      toast.error("You need at least one question");
      return;
    }
    const newQuestions = [...questions];
    newQuestions.splice(index, 1);
    setQuestions(newQuestions);
  };

  const handleChange = (index: number, field: string, value: string | number) => {
    const newQuestions = [...questions];
    newQuestions[index] = { ...newQuestions[index], [field]: value };
    setQuestions(newQuestions);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error("Game title is required");
      return;
    }

    const invalidQuestions = questions.some(
      (q) => !q.question.trim() || !q.answer.trim() || q.points <= 0
    );

    if (invalidQuestions) {
      toast.error("All questions must have text, an answer, and points > 0");
      return;
    }

    try {
      setIsSaving(true);
      const questionsWithIds = questions.map(q => ({
        ...q,
        id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substr(2, 9)
      }));
      await gameService.createGame({ title, questions: questionsWithIds });
      toast.success("Game created successfully!");
      router.push("/");
    } catch (error) {
      toast.error("Failed to save the game");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
         Back to Games
      </Link>
      
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-extrabold tracking-tight">Create New Game</h1>
        <Button onClick={handleSave} disabled={isSaving} className="gap-2 shadow-md">
          
          {isSaving ? "Saving..." : "Save Game"}
        </Button>
      </div>

      <Card className="mb-8 border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
        <CardHeader>
          <CardTitle>Game Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="title">Game Title</Label>
            <Input
              id="title"
              placeholder="e.g., Ultimate Science Quiz"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-lg py-6"
            />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold tracking-tight">Questions ({questions.length})</h2>
          <Button onClick={handleAddQuestion} variant="outline" className="gap-2">
             Add Question
          </Button>
        </div>

        <AnimatePresence>
          {questions.map((q, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              <Card className="border-border/50 shadow-sm overflow-hidden group">
                <div className="bg-muted/30 px-6 py-3 border-b flex justify-between items-center">
                  <span className="font-semibold text-sm text-muted-foreground">
                    Question {index + 1}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive transition-colors"
                    onClick={() => handleRemoveQuestion(index)}
                  >
                    
                  </Button>
                </div>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    <div className="md:col-span-12 space-y-2">
                      <Label>Question Text</Label>
                      <Input
                        placeholder="What is the capital of France?"
                        value={q.question}
                        onChange={(e) => handleChange(index, "question", e.target.value)}
                      />
                    </div>
                    <div className="md:col-span-8 space-y-2">
                      <Label>Correct Answer</Label>
                      <Input
                        placeholder="Paris"
                        value={q.answer}
                        onChange={(e) => handleChange(index, "answer", e.target.value)}
                      />
                    </div>
                    <div className="md:col-span-4 space-y-2">
                      <Label>Points</Label>
                      <Input
                        type="number"
                        min="10"
                        step="10"
                        value={q.points}
                        onChange={(e) => handleChange(index, "points", parseInt(e.target.value) || 0)}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>

        <Button onClick={handleAddQuestion} variant="outline" className="w-full gap-2 py-8 border-dashed">
           Add Another Question
        </Button>
      </div>
    </div>
  );
}
