import { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router"
import { useQuery, useMutation } from "convex/react"
import { api } from "@convex/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Logo } from "@/components/logo"
import {
  Calendar,
  ClipboardList,
  Scissors,
  Settings,
  DollarSign,
  Clock,
  Plus,
  X,
  Phone,
  Mail,
  Save,
} from "lucide-react"
import { toast } from "sonner"

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

export function AdminSettingsPage() {
  const navigate = useNavigate()
  const isAdmin = useQuery(api.admin.isAdmin)
  const settings = useQuery(api.settings.get)
  const updateSettings = useMutation(api.settings.update)

  const [depositAmount, setDepositAmount] = useState("")
  const [workingHoursStart, setWorkingHoursStart] = useState("")
  const [workingHoursEnd, setWorkingHoursEnd] = useState("")
  const [timeSlots, setTimeSlots] = useState<string[]>([])
  const [newSlot, setNewSlot] = useState("")
  const [workingDays, setWorkingDays] = useState<number[]>([])
  const [ownerPhone, setOwnerPhone] = useState("")
  const [ownerEmail, setOwnerEmail] = useState("")
  const [hasChanges, setHasChanges] = useState(false)

  useEffect(() => {
    if (isAdmin === false) {
      navigate("/admin")
    }
  }, [isAdmin, navigate])

  useEffect(() => {
    if (settings) {
      setDepositAmount(settings.depositAmount?.toString() || "15")
      setWorkingHoursStart(settings.workingHours?.start || "9:00 AM")
      setWorkingHoursEnd(settings.workingHours?.end || "5:00 PM")
      setTimeSlots(settings.timeSlots || ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"])
      setWorkingDays(settings.workingDays || [1, 2, 3, 4, 5, 6])
      setOwnerPhone(settings.ownerPhone || "")
      setOwnerEmail(settings.ownerEmail || "")
    }
  }, [settings])

  if (isAdmin === undefined || settings === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-primary">Loading...</div>
      </div>
    )
  }

  if (isAdmin === false) {
    return null
  }

  const handleAddSlot = () => {
    if (newSlot && !timeSlots.includes(newSlot)) {
      setTimeSlots([...timeSlots, newSlot])
      setNewSlot("")
      setHasChanges(true)
    }
  }

  const handleRemoveSlot = (slot: string) => {
    setTimeSlots(timeSlots.filter((s) => s !== slot))
    setHasChanges(true)
  }

  const handleToggleDay = (day: number) => {
    if (workingDays.includes(day)) {
      setWorkingDays(workingDays.filter((d) => d !== day))
    } else {
      setWorkingDays([...workingDays, day].sort())
    }
    setHasChanges(true)
  }

  const handleSave = async () => {
    try {
      await updateSettings({
        depositAmount: parseFloat(depositAmount),
        workingHours: { start: workingHoursStart, end: workingHoursEnd },
        timeSlots,
        workingDays,
        ownerPhone,
        ownerEmail,
      })
      toast.success("Settings saved!")
      setHasChanges(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save settings")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md px-4 py-3 border-b border-primary/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo size={40} />
            <div>
              <h1 className="font-bold text-primary">Settings</h1>
              <p className="text-xs text-muted-foreground">Configure your business</p>
            </div>
          </div>
          {hasChanges && (
            <Button
              size="sm"
              onClick={handleSave}
              className="bg-primary text-white rounded-xl"
            >
              <Save className="w-4 h-4 mr-1" />
              Save
            </Button>
          )}
        </div>
      </header>

      <main className="p-4 space-y-4">
        {/* Deposit Amount */}
        <Card className="border-primary/10">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-primary" />
              Deposit Amount
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <span className="text-lg">$</span>
              <Input
                type="number"
                value={depositAmount}
                onChange={(e) => {
                  setDepositAmount(e.target.value)
                  setHasChanges(true)
                }}
                className="rounded-xl w-24"
              />
            </div>
          </CardContent>
        </Card>

        {/* Working Hours */}
        <Card className="border-primary/10">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Working Hours
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <Label className="text-xs text-muted-foreground">Start</Label>
                <Input
                  value={workingHoursStart}
                  onChange={(e) => {
                    setWorkingHoursStart(e.target.value)
                    setHasChanges(true)
                  }}
                  placeholder="9:00 AM"
                  className="rounded-xl"
                />
              </div>
              <div className="flex-1">
                <Label className="text-xs text-muted-foreground">End</Label>
                <Input
                  value={workingHoursEnd}
                  onChange={(e) => {
                    setWorkingHoursEnd(e.target.value)
                    setHasChanges(true)
                  }}
                  placeholder="5:00 PM"
                  className="rounded-xl"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Time Slots */}
        <Card className="border-primary/10">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              Available Time Slots
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {timeSlots.map((slot) => (
                <div
                  key={slot}
                  className="flex items-center gap-1 bg-primary/10 px-3 py-1 rounded-full"
                >
                  <span className="text-sm">{slot}</span>
                  <button
                    onClick={() => handleRemoveSlot(slot)}
                    className="text-primary hover:text-primary/70"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newSlot}
                onChange={(e) => setNewSlot(e.target.value)}
                placeholder="e.g., 10:00 AM"
                className="rounded-xl flex-1"
              />
              <Button onClick={handleAddSlot} size="icon" className="rounded-xl bg-primary">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Working Days */}
        <Card className="border-primary/10">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Working Days</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {DAYS.map((day, index) => (
                <div key={day} className="flex items-center justify-between py-2">
                  <span className="text-sm">{day}</span>
                  <Switch
                    checked={workingDays.includes(index)}
                    onCheckedChange={() => handleToggleDay(index)}
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Owner Notifications */}
        <Card className="border-primary/10">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Notification Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary" />
                Phone (for SMS alerts)
              </Label>
              <Input
                value={ownerPhone}
                onChange={(e) => {
                  setOwnerPhone(e.target.value)
                  setHasChanges(true)
                }}
                placeholder="857-544-3487"
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-primary" />
                Email (for notifications)
              </Label>
              <Input
                type="email"
                value={ownerEmail}
                onChange={(e) => {
                  setOwnerEmail(e.target.value)
                  setHasChanges(true)
                }}
                placeholder="jariah@example.com"
                className="rounded-xl"
              />
            </div>
          </CardContent>
        </Card>

        {hasChanges && (
          <Button onClick={handleSave} className="w-full rounded-xl bg-primary text-white h-12">
            <Save className="w-4 h-4 mr-2" />
            Save All Changes
          </Button>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-background border-t border-primary/10 px-4 py-2 flex justify-around">
        <Link to="/admin/dashboard" className="flex flex-col items-center p-2 text-muted-foreground hover:text-primary">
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
        <Link to="/admin/settings" className="flex flex-col items-center p-2 text-primary">
          <Settings className="w-5 h-5" />
          <span className="text-xs mt-1">Settings</span>
        </Link>
      </nav>
    </div>
  )
}
