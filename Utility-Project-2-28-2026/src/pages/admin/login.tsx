import { useState, useEffect } from "react"
import { useNavigate } from "react-router"
import { useAuthActions } from "@convex-dev/auth/react"
import { useQuery, useMutation, useConvexAuth } from "convex/react"
import { api } from "@convex/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Logo } from "@/components/logo"
import { toast } from "sonner"
import { Lock, ArrowLeft } from "lucide-react"
import { Link } from "react-router"

export function AdminLoginPage() {
  const navigate = useNavigate()
  const { signIn } = useAuthActions()
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth()
  const isAdmin = useQuery(api.admin.isAdmin)
  const setupAdmin = useMutation(api.admin.setupAdmin)
  
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [pendingSetup, setPendingSetup] = useState<string | null>(null)

  // Handle admin setup after authentication completes
  useEffect(() => {
    const doSetup = async () => {
      if (pendingSetup && isAuthenticated && !authLoading) {
        try {
          await setupAdmin({ email: pendingSetup })
          toast.success("Welcome, Jariah! ✨")
          setPendingSetup(null)
          navigate("/admin/dashboard")
        } catch (error) {
          const message = String(error)
          if (message.includes("Not authorized")) {
            toast.error("This email is not authorized for admin access")
          } else {
            toast.error("Failed to set up admin access")
          }
          setPendingSetup(null)
          setIsLoading(false)
        }
      }
    }
    doSetup()
  }, [isAuthenticated, authLoading, pendingSetup, setupAdmin, navigate])

  // Redirect if already admin
  useEffect(() => {
    if (isAdmin === true) {
      navigate("/admin/dashboard")
    }
  }, [isAdmin, navigate])

  if (isAdmin === true) {
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Try to sign in first
      await signIn("password", { email, password, flow: "signIn" })
      // Set pending setup - the useEffect will handle admin setup when auth is ready
      setPendingSetup(email)
    } catch (error) {
      const message = String(error)
      
      // If account doesn't exist, try to create it
      if (message.includes("InvalidAccountId")) {
        try {
          await signIn("password", { email, password, flow: "signUp" })
          // Set pending setup - the useEffect will handle admin setup when auth is ready
          setPendingSetup(email)
        } catch (signUpError) {
          const signUpMessage = String(signUpError)
          if (signUpMessage.includes("AccountAlreadyExists")) {
            toast.error("Account exists but password is wrong")
          } else {
            toast.error("Failed to create account")
          }
          setIsLoading(false)
        }
      } else if (message.includes("InvalidSecret")) {
        toast.error("Invalid password")
        setIsLoading(false)
      } else {
        toast.error("Login failed")
        setIsLoading(false)
      }
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-b from-primary/5 to-background">
      <Button
        asChild
        variant="ghost"
        size="sm"
        className="absolute top-4 left-4"
      >
        <Link to="/">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Link>
      </Button>

      <Logo size={80} className="mb-6" />
      
      <Card className="w-full max-w-sm border-primary/20">
        <CardHeader className="text-center">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
            <Lock className="w-6 h-6 text-primary" />
          </div>
          <CardTitle className="text-xl text-primary">Owner Login</CardTitle>
          <CardDescription>
            Sign in to manage your business
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="rounded-xl border-primary/20"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="rounded-xl border-primary/20"
              />
            </div>
            <Button
              type="submit"
              className="w-full rounded-xl bg-primary text-white"
              disabled={isLoading}
            >
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </CardContent>
      </Card>
      
      <p className="mt-6 text-xs text-muted-foreground text-center">
        Owner access only
      </p>
    </div>
  )
}
