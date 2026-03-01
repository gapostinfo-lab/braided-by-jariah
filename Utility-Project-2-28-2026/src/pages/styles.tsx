import { Link } from "react-router"
import { useQuery } from "convex/react"
import { api } from "@convex/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ChevronLeft, Clock, DollarSign } from "lucide-react"

export function StylesPage() {
  const styles = useQuery(api.styles.listActive)

  return (
    <div className="min-h-screen pb-12">
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md px-4 h-16 flex items-center gap-4 border-b border-primary/10">
        <Button asChild variant="ghost" size="icon" className="rounded-full">
          <Link to="/">
            <ChevronLeft className="w-6 h-6" />
          </Link>
        </Button>
        <h1 className="text-xl font-bold text-primary" style={{ fontFamily: "'Quicksand', sans-serif" }}>Our Styles</h1>
      </header>

      <main className="p-4 space-y-4 animate-in fade-in duration-700">
        {styles === undefined ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-pulse text-primary">Loading styles...</div>
          </div>
        ) : styles.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            No styles available yet
          </div>
        ) : (
          styles.map((style) => (
            <Card key={style._id} className="overflow-hidden border-primary/10 rounded-2xl">
              <div className="h-40 bg-gradient-to-br from-primary/30 via-primary/20 to-pink-200 flex items-center justify-center">
                <span className="text-4xl">💇‍♀️</span>
              </div>
              <CardContent className="p-4">
                <h3 className="text-lg font-bold mb-2">{style.name}</h3>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  <span className="flex items-center gap-1">
                    <DollarSign className="w-4 h-4 text-primary" />
                    ${style.price}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4 text-primary" />
                    {style.duration}
                  </span>
                </div>
                <Button asChild className="w-full rounded-xl bg-primary text-white pink-shadow">
                  <Link to={`/book?style=${encodeURIComponent(style.name)}&styleId=${style._id}`}>
                    Book Now
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </main>
    </div>
  )
}
