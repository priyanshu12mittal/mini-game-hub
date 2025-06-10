import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Home } from "lucide-react"

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="text-6xl mb-4">🎮</div>
      <h1 className="text-4xl font-bold mb-2">404 - Game Not Found</h1>
      <p className="text-muted-foreground mb-6">Looks like this game doesn't exist in our hub yet!</p>
      <Button asChild>
        <Link href="/" className="flex items-center gap-2">
          <Home className="h-4 w-4" />
          Back to Game Hub
        </Link>
      </Button>
    </div>
  )
}
