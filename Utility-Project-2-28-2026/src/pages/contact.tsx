import { Link } from "react-router"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ChevronLeft, Phone, Instagram, MapPin, MessageCircle } from "lucide-react"

export function ContactPage() {
  return (
    <div className="min-h-screen pb-12">
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md px-4 h-16 flex items-center gap-4 border-b border-primary/10">
        <Button asChild variant="ghost" size="icon" className="rounded-full">
          <Link to="/">
            <ChevronLeft className="w-6 h-6" />
          </Link>
        </Button>
        <h1 className="text-xl font-bold text-primary" style={{ fontFamily: "'Quicksand', sans-serif" }}>Contact Us</h1>
      </header>

      <main className="p-6 space-y-6">
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <MessageCircle className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-primary" style={{ fontFamily: "'Quicksand', sans-serif" }}>Get In Touch</h2>
          <p className="text-muted-foreground mt-2">Have questions? We're here to help you look your best!</p>
        </div>

        <div className="space-y-4">
          <a href="tel:8575443487" className="block group">
            <Card className="rounded-2xl border-none pink-shadow group-hover:scale-[1.02] transition-transform">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Phone className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p className="font-bold text-lg">857-544-3487</p>
                </div>
              </CardContent>
            </Card>
          </a>

          <a href="https://instagram.com/braidedbyjariah" target="_blank" rel="noopener noreferrer" className="block group">
            <Card className="rounded-2xl border-none pink-shadow group-hover:scale-[1.02] transition-transform">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Instagram className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Instagram</p>
                  <p className="font-bold text-lg">@braidedbyjariah</p>
                </div>
              </CardContent>
            </Card>
          </a>

          <div className="block group">
            <Card className="rounded-2xl border-none pink-shadow group-hover:scale-[1.02] transition-transform">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Location</p>
                  <p className="font-bold text-lg">Atlanta, GA</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="mt-12 text-center p-8 border-2 border-dashed border-primary/20 rounded-3xl">
          <h3 className="font-bold text-primary mb-2">Hours of Operation</h3>
          <p className="text-sm text-muted-foreground">Mon - Fri: 9am - 5pm</p>
          <p className="text-sm text-muted-foreground">Sat: 10am - 4pm</p>
          <p className="text-sm text-muted-foreground">Sun: Closed</p>
        </div>
      </main>
    </div>
  )
}
