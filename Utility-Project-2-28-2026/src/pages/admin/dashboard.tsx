import { useNavigate, Link } from "react-router"
import { useQuery } from "convex/react"
import { useAuthActions } from "@convex-dev/auth/react"
import { api } from "@convex/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Logo } from "@/components/logo"
import { 
  Calendar, 
  DollarSign, 
  CheckCircle, 
  Users, 
  Scissors, 
  Settings, 
  LogOut,
  ClipboardList
} from "lucide-react"
import { useEffect } from "react"

export function AdminDashboardPage() {
  const navigate = useNavigate()
  const { signOut } = useAuthActions()
  const isAdmin = useQuery(api.admin.isAdmin)
  const stats = useQuery(api.bookings.getStats)

  useEffect(() => {
    if (isAdmin === false) {
      navigate("/admin")
    }
  }, [isAdmin, navigate])

  if (isAdmin === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-primary">Loading...</div>
      </div>
    )
  }

  if (isAdmin === false) {
    return null
  }

  const handleLogout = async () => {
    await signOut()
    navigate("/")
  }

  const statCards = [
    {
      title: "Today's Bookings",
      value: stats?.todayCount ?? 0,
      icon: Calendar,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      title: "Pending Deposits",
      value: stats?.pendingDepositsCount ?? 0,
      icon: DollarSign,
      color: "text-yellow-500",
      bg: "bg-yellow-500/10",
    },
    {
      title: "Confirmed",
      value: stats?.confirmedCount ?? 0,
      icon: CheckCircle,
      color: "text-green-500",
      bg: "bg-green-500/10",
    },
    {
      title: "Total Bookings",
      value: stats?.totalCount ?? 0,
      icon: Users,
      color: "text-primary",
      bg: "bg-primary/10",
    },
  ]

  const quickActions = [
    {
      title: "Manage Bookings",
      description: "View and manage all appointments",
      icon: ClipboardList,
      href: "/admin/bookings",
    },
    {
      title: "Edit Styles",
      description: "Add, edit, or remove services",
      icon: Scissors,
      href: "/admin/styles",
    },
    {
      title: "Settings",
      description: "Deposit, hours, notifications",
      icon: Settings,
      href: "/admin/settings",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md px-4 py-3 border-b border-primary/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo size={40} />
            <div>
              <h1 className="font-bold text-primary">Admin Dashboard</h1>
              <p className="text-xs text-muted-foreground">Braided By Jariah</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-muted-foreground"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <main className="p-4 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {statCards.map((stat) => (
            <Card key={stat.title} className="border-primary/10">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.title}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-lg font-semibold mb-3">Quick Actions</h2>
          <div className="space-y-3">
            {quickActions.map((action) => (
              <Link key={action.href} to={action.href}>
                <Card className="border-primary/10 hover:border-primary/30 transition-colors cursor-pointer">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <action.icon className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{action.title}</h3>
                      <p className="text-sm text-muted-foreground">{action.description}</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-background border-t border-primary/10 px-4 py-2 flex justify-around">
        <Link to="/admin/dashboard" className="flex flex-col items-center p-2 text-primary">
          <Calendar className="w-5 h-5" />
          <span className="text-xs mt-1">Dashboard</span>
        </Link>
        <Link to="/admin/bookings" className="flex flex-col items-center p-2 text-muted-foreground hover:text-primary">
          <ClipboardList className="w-5 h-5" />
          <span className="text-xs mt-1">Bookings</span>
        </Link>
        <Link to="/admin/styles" className="flex flex-col items-center p-2 text-muted-foreground hover:text-primary">
          <Scissors className="w-5 h-5" />
          <span className="text-xs mt-1">Styles</span>
        </Link>
        <Link to="/admin/settings" className="flex flex-col items-center p-2 text-muted-foreground hover:text-primary">
          <Settings className="w-5 h-5" />
          <span className="text-xs mt-1">Settings</span>
        </Link>
      </nav>
    </div>
  )
}
