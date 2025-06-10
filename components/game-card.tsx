"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { useSound } from "./sound-provider";
import { useGameState } from "@/lib/use-game-state";
import { Trophy } from "lucide-react";

interface GameCardProps {
  id: string;
  title: string;
  description: string;
  image: string;
}

export function GameCard({ id, title, description, image }: GameCardProps) {
  const { playSound } = useSound();
  const { getGameStats } = useGameState();
  const stats = getGameStats(id);

  return (
    <Card className="overflow-hidden transition-all hover:shadow-lg">
      <CardHeader className="p-0">
        <div className="relative h-48 w-full">
          <Image
            src={image || "/placeholder.svg"}
            alt={title}
            fill
            className=" object-contain"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <CardTitle className="mb-2">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardContent>
      <CardFooter className="flex justify-between items-center p-6 pt-0 border-t">
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-yellow-500" />
          <span className="text-sm">Wins: {stats.wins}</span>
        </div>
        <Button asChild>
          <Link href={`/games/${id}`} onClick={() => playSound("click")}>
            Play Now
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
