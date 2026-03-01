import { Link } from "react-router"
import { Logo } from "@/components/logo"
import { Button } from "@/components/ui/button"
import { Sparkles, Calendar, Scissors, Phone } from "lucide-react"

export function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[90vh] px-6 text-center py-12">
      <div className="mb-8 animate-in fade-in zoom-in duration-1000">
        <Logo size={140} enableAdminAccess={true} />
      </div>

      <h1 className="text-4xl font-bold tracking-tight text-primary mb-2" style={{ fontFamily: "'Quicksand', sans-serif" }}>
        Braided By Jariah
      </h1>
      <p className="text-lg text-muted-foreground mb-12 flex items-center justify-center gap-2">
        Your Braids, Your Style <Sparkles className="w-5 h-5 text-primary animate-pulse" />
      </p>

      <div className="flex flex-col w-full max-w-xs gap-4 animate-in slide-in-from-bottom-10 duration-700">
        <Button asChild size="lg" className="h-16 text-lg rounded-2xl pink-shadow hover:scale-105 transition-transform bg-primary text-white">
          <Link to="/book" className="flex items-center gap-3">
            <Calendar className="w-5 h-5" />
            Book Your Appointment
          </Link>
        </Button>

        <Button asChild variant="secondary" size="lg" className="h-16 text-lg rounded-2xl border-2 border-primary/20 hover:bg-primary/10 hover:scale-105 transition-transform">
          <Link to="/styles" className="flex items-center gap-3">
            <Scissors className="w-5 h-5" />
            View Styles
          </Link>
        </Button>

        <Button asChild variant="secondary" size="lg" className="h-16 text-lg rounded-2xl border-2 border-primary/20 hover:bg-primary/10 hover:scale-105 transition-transform">
          <Link to="/contact" className="flex items-center gap-3">
            <Phone className="w-5 h-5" />
            Contact
          </Link>
        </Button>
      </div>

      <div className="mt-16 text-sm text-muted-foreground/60 italic">
        Serving teens with style in Atlanta ✨
      </div>
    </div>
  )
}
