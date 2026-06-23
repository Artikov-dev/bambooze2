"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { sounds } from "@/lib/sounds";

export function Header() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isBgmPlaying, setIsBgmPlaying] = useState(false);

  useEffect(() => {
    setMounted(true);
    // sync initial state if needed
    setIsBgmPlaying(sounds.isBgmPlaying);
  }, []);

  const handleMuteToggle = () => {
    const newState = !isMuted;
    setIsMuted(newState);
    sounds.isMuted = newState;
  };

  const handleBgmToggle = () => {
    sounds.toggleBGM();
    setIsBgmPlaying(sounds.isBgmPlaying);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-2xl tracking-tighter text-primary">
          
          <span>EduQuiz</span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-4">
          <Button variant="ghost"  onClick={handleBgmToggle} title="Toggle Background Music">
             {isBgmPlaying ? "Music ON" : "Music OFF"} 
          </Button>
          <Button variant="ghost"  onClick={handleMuteToggle} title="Toggle Sound">
             {isMuted ? "Sound OFF" : "Sound ON"} 
          </Button>
          {mounted && (
            <Button
              variant="ghost"
              
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              title="Toggle Theme"
            >
               {theme === "dark" ? "Light Mode" : "Dark Mode"} 
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
