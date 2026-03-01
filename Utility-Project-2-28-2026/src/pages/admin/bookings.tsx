import { useState, useEffect, useMemo } from "react"
import { useNavigate, Link } from "react-router"
import { useQuery, useMutation } from "convex/react"
import { api } from "@convex/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Logo } from "@/components/logo"
import {
  Calendar,
  ClipboardList,
  Scissors,
  Settings,
  MoreVertical,
  CheckCircle,
  XCircle,
  Clock,
  Phone,
  User,
  CalendarDays,
} from "lucide-react"
import { toast } from "sonner"
import { Id } from "@convex/dataModel"
import { cn } from "@/lib/utils"

type DateFilter = "all" | "today" | "week"

export function AdminBookingsPage() {
  const navigate = useNavigate()
  const isAdmin = useQuery(api.admin.isAdmin)
  const bookings = useQuery(api.bookings.list, {})
  
  const updateStatus = useMutation(api.bookings.updateStatus)
  const updateDepositStatus = useMutation(api.bookings.updateDepositStatus)
  const rescheduleBooking = useMutation(api.bookings.reschedule)
  const removeBooking = useMutation(api.bookings.remove)

  const [dateFilter, setDateFilter] = useState<DateFilter>("all")
  const [rejectDialog, setRejectDialog] = useState<{ open: boolean; bookingId: Id<"bookings"> | null }>({
    open: false,
    bookingId: null,
  })
  const [rejectReason, setRejectReason] = useState("")
  
  const [rescheduleDialog, setRescheduleDialog] = useState<{ open: boolean; bookingId: Id<"bookings"> | null }>({
    open: false,
    bookingId: null,
  })
  const [newDate, setNewDate] = useState("")
  const [newTime, setNewTime] = useState("")

  useEffect(() => {
    if (isAdmin === false) {
      navigate("/admin")
    }
  }, [isAdmin, navigate])

  const filteredBookings = useMemo(() => {
    if (!bookings) return []
    
    const now = new Date()
    const todayStr = now.toISOString().split('T')[0]
    
    // Simple week calculation (next 7 days)
    const nextWeek = new Date()
    nextWeek.setDate(now.getDate() + 7)
    
    return bookings.filter(booking => {
      if (dateFilter === "all") return true
      if (dateFilter === "today") return booking.date === todayStr
      if (dateFilter === "week") {
        const bookingDate = new Date(booking.date)
        return bookingDate >= new Date(todayStr) && bookingDate <= nextWeek
      }
      return true
    })
  }, [bookings, dateFilter])

  if (isAdmin === undefined || bookings === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-primary font-medium">Loading bookings...</div>
      </div>
    )
  }

  if (isAdmin === false) {
    return null
  }

  const handleConfirmDeposit = async (bookingId: Id<"bookings">) => {
    try {
      await updateDepositStatus({ bookingId, depositStatus: "confirmed" })
      toast.success("Deposit confirmed!")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to confirm deposit")
    }
  }

  const handleRejectDeposit = async () => {
    if (!rejectDialog.bookingId) return
    try {
      await updateDepositStatus({
        bookingId: rejectDialog.bookingId,
        depositStatus: "rejected",
        rejectionReason: rejectReason,
      })
      toast.success("Deposit rejected")
      setRejectDialog({ open: false, bookingId: null })
      setRejectReason("")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to reject deposit")
    }
  }

  const handleReschedule = async () => {
    if (!rescheduleDialog.bookingId || !newDate || !newTime) return
    try {
      await rescheduleBooking({
        bookingId: rescheduleDialog.bookingId,
        date: newDate,
        time: newTime,
      })
      toast.success("Booking rescheduled!")
      setRescheduleDialog({ open: false, bookingId: null })
      setNewDate("")
      setNewTime("")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to reschedule")
    }
  }

  const handleCancel = async (bookingId: Id<"bookings">) => {
    try {
      await updateStatus({ bookingId, status: "cancelled" })
      toast.success("Booking cancelled")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to cancel booking")
    }
  }

  const handleComplete = async (bookingId: Id<"bookings">) => {
    try {
      await updateStatus({ bookingId, status: "completed" })
      toast.success("Marked as completed!")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update booking")
    }
  }

  const handleDelete = async (bookingId: Id<"bookings">) => {
    if (!confirm("Are you sure you want to delete this booking?")) return
    try {
      await removeBooking({ bookingId })
      toast.success("Booking deleted")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete booking")
    }
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      confirmed: "bg-green-100 text-green-800 border-green-200",
      completed: "bg-blue-100 text-blue-800 border-blue-200",
      cancelled: "bg-red-100 text-red-800 border-red-200",
    }
    return <Badge variant="outline" className={cn("capitalize text-[10px]", styles[status] || "")}>{status}</Badge>
  }

  const getDepositBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: "bg-yellow-50 text-yellow-700 border-yellow-100",
      confirmed: "bg-green-50 text-green-700 border-green-100",
      rejected: "bg-red-50 text-red-700 border-red-100",
    }
    return <Badge variant="outline" className={cn("text-[10px] uppercase tracking-wider", styles[status] || "")}>Deposit: {status}</Badge>
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md px-4 py-3 border-b border-primary/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo size={40} />
            <div>
              <h1 className="font-bold text-primary leading-tight">Bookings</h1>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">
                {filteredBookings.length} {dateFilter !== "all" ? dateFilter : ""} appointments
              </p>
            </div>
          </div>
          <div className="flex gap-1 bg-muted p-1 rounded-lg">
            {(["all", "today", "week"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setDateFilter(f)}
                className={cn(
                  "px-3 py-1 text-[10px] font-bold uppercase tracking-tight rounded-md transition-all",
                  dateFilter === f 
                    ? "bg-background text-primary shadow-sm" 
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="p-4 space-y-3">
        {filteredBookings.length === 0 ? (
          <Card className="border-primary/10 bg-card/50">
            <CardContent className="p-12 text-center">
              <div className="w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-4">
                <ClipboardList className="w-8 h-8 text-primary/20" />
              </div>
              <p className="text-muted-foreground font-medium">No bookings found</p>
              <Button 
                variant="link" 
                onClick={() => setDateFilter("all")}
                className="text-primary text-xs mt-2"
              >
                Clear filters
              </Button>
            </CardContent>
          </Card>
        ) : (
          filteredBookings.map((booking) => (
            <Card key={booking._id} className="border-primary/10 overflow-hidden bg-card/50 hover:border-primary/20 transition-colors">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="w-3 h-3 text-primary" />
                      </div>
                      <span className="font-bold text-sm">{booking.clientName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Phone className="w-3 h-3" />
                      <a href={`tel:${booking.phone}`} className="hover:text-primary transition-colors">
                        {booking.phone}
                      </a>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/5">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      {booking.depositStatus === "pending" && (
                        <>
                          <DropdownMenuItem onClick={() => handleConfirmDeposit(booking._id)}>
                            <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
                            Confirm Deposit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setRejectDialog({ open: true, bookingId: booking._id })}>
                            <XCircle className="w-4 h-4 mr-2 text-red-500" />
                            Reject Deposit
                          </DropdownMenuItem>
                        </>
                      )}
                      <DropdownMenuItem onClick={() => setRescheduleDialog({ open: true, bookingId: booking._id })}>
                        <CalendarDays className="w-4 h-4 mr-2" />
                        Reschedule
                      </DropdownMenuItem>
                      {booking.status !== "completed" && (
                        <DropdownMenuItem onClick={() => handleComplete(booking._id)}>
                          <CheckCircle className="w-4 h-4 mr-2 text-blue-500" />
                          Mark Completed
                        </DropdownMenuItem>
                      )}
                      {booking.status !== "cancelled" && (
                        <DropdownMenuItem onClick={() => handleCancel(booking._id)}>
                          <XCircle className="w-4 h-4 mr-2 text-orange-500" />
                          Cancel Booking
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => handleDelete(booking._id)} className="text-red-600 focus:text-red-600 focus:bg-red-50">
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="flex items-center gap-4 text-xs mb-4">
                  <div className="flex items-center gap-1.5 bg-primary/5 px-2 py-1 rounded-md">
                    <Calendar className="w-3 h-3 text-primary" />
                    <span className="font-semibold">{booking.date}</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-primary/5 px-2 py-1 rounded-md">
                    <Clock className="w-3 h-3 text-primary" />
                    <span className="font-semibold">{booking.time}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-primary/5">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{booking.style?.name || "Unknown Style"}</p>
                    <p className="text-sm text-primary font-black">
                      ${booking.style?.price || 0}
                    </p>
                  </div>
                  <div className="flex flex-col gap-1.5 items-end">
                    {getStatusBadge(booking.status)}
                    {getDepositBadge(booking.depositStatus)}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </main>

      {/* Reject Dialog */}
      <Dialog open={rejectDialog.open} onOpenChange={(open) => setRejectDialog({ open, bookingId: open ? rejectDialog.bookingId : null })}>
        <DialogContent className="sm:max-w-[425px] rounded-3xl">
          <DialogHeader>
            <DialogTitle>Reject Deposit</DialogTitle>
            <DialogDescription>
              Provide a reason for rejecting this deposit. This helps the client understand what went wrong.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reason">Reason</Label>
              <Input
                id="reason"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g., Payment not received / Incorrect amount"
                className="rounded-xl border-primary/10 focus:border-primary/30"
              />
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setRejectDialog({ open: false, bookingId: null })} className="rounded-xl">
              Cancel
            </Button>
            <Button onClick={handleRejectDeposit} className="bg-red-600 hover:bg-red-700 text-white rounded-xl">
              Reject Deposit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reschedule Dialog */}
      <Dialog open={rescheduleDialog.open} onOpenChange={(open) => setRescheduleDialog({ open, bookingId: open ? rescheduleDialog.bookingId : null })}>
        <DialogContent className="sm:max-w-[425px] rounded-3xl">
          <DialogHeader>
            <DialogTitle>Reschedule Booking</DialogTitle>
            <DialogDescription>
              Select a new date and time for this appointment.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="newDate">New Date</Label>
              <Input
                id="newDate"
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="rounded-xl border-primary/10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newTime">New Time</Label>
              <Input
                id="newTime"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                placeholder="e.g., 2:00 PM"
                className="rounded-xl border-primary/10"
              />
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setRescheduleDialog({ open: false, bookingId: null })} className="rounded-xl">
              Cancel
            </Button>
            <Button onClick={handleReschedule} className="bg-primary hover:bg-primary/90 text-white rounded-xl">
              Update Appointment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-lg border-t border-primary/10 px-4 py-2 flex justify-around items-center pb-safe">
        <Link to="/admin/dashboard" className="flex flex-col items-center p-2 text-muted-foreground hover:text-primary transition-colors">
          <Calendar className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-medium">Dashboard</span>
        </Link>
        <Link to="/admin/bookings" className="flex flex-col items-center p-2 text-primary transition-colors">
          <ClipboardList className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-bold">Bookings</span>
        </Link>
        <Link to="/admin/styles" className="flex flex-col items-center p-2 text-muted-foreground hover:text-primary transition-colors">
          <Scissors className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-medium">Styles</span>
        </Link>
        <Link to="/admin/settings" className="flex flex-col items-center p-2 text-muted-foreground hover:text-primary transition-colors">
          <Settings className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-medium">Settings</span>
        </Link>
      </nav>
    </div>
  )
}
