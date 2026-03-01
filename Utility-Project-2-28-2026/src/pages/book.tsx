import { useState } from "react"
import { Link, useSearchParams } from "react-router"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useQuery, useMutation } from "convex/react"
import { api } from "@convex/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChevronLeft, Calendar as CalendarIcon, Clock, CheckCircle2, Info } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { Id } from "@convex/dataModel"

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  styleId: z.string().min(1, "Please select a style"),
  date: z.string().min(1, "Please select a date"),
  time: z.string().min(1, "Please select a time"),
})

type FormValues = z.infer<typeof formSchema>

export function BookingPage() {
  const [searchParams] = useSearchParams()
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [bookingDetails, setBookingDetails] = useState<FormValues & { styleName: string } | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const styles = useQuery(api.styles.listActive)
  const settings = useQuery(api.settings.getPublic)
  const createBooking = useMutation(api.bookings.create)

  const preselectedStyle = searchParams.get("style")
  const preselectedStyleId = searchParams.get("styleId")

  const timeSlots = settings?.timeSlots || ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"]
  const depositAmount = settings?.depositAmount || 15

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      styleId: preselectedStyleId || "",
      date: new Date().toISOString().split('T')[0],
      time: ""
    }
  })

  const selectedTime = watch("time")

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true)
    try {
      await createBooking({
        clientName: data.name,
        phone: data.phone,
        styleId: data.styleId as Id<"styles">,
        date: data.date,
        time: data.time,
      })
      
      const selectedStyle = styles?.find(s => s._id === data.styleId)
      setBookingDetails({ ...data, styleName: selectedStyle?.name || preselectedStyle || "Unknown" })
      setShowConfirmation(true)
    } catch (error) {
      toast.error("Failed to create booking. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (styles === undefined || settings === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-primary">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-12">
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md px-4 h-16 flex items-center gap-4 border-b border-primary/10">
        <Button asChild variant="ghost" size="icon" className="rounded-full">
          <Link to="/">
            <ChevronLeft className="w-6 h-6" />
          </Link>
        </Button>
        <h1 className="text-xl font-bold text-primary" style={{ fontFamily: "'Quicksand', sans-serif" }}>Book Appointment</h1>
      </header>

      <main className="p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 animate-in fade-in duration-700">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input 
              id="name" 
              placeholder="Your Name" 
              {...register("name")}
              className={cn("rounded-xl border-primary/20 focus:border-primary", errors.name && "border-destructive")}
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input 
              id="phone" 
              type="tel" 
              placeholder="(555) 000-0000" 
              {...register("phone")}
              className={cn("rounded-xl border-primary/20 focus:border-primary", errors.phone && "border-destructive")}
            />
            {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Select Style</Label>
            <Select 
              onValueChange={(value) => setValue("styleId", value)} 
              defaultValue={preselectedStyleId || undefined}
            >
              <SelectTrigger className={cn("rounded-xl border-primary/20", errors.styleId && "border-destructive")}>
                <SelectValue placeholder="Choose a style" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {styles.map(s => (
                  <SelectItem key={s._id} value={s._id}>{s.name} - ${s.price}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.styleId && <p className="text-xs text-destructive">{errors.styleId.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Appointment Date</Label>
            <div className="relative">
              <Input 
                id="date" 
                type="date" 
                {...register("date")}
                className={cn("rounded-xl border-primary/20 focus:border-primary pl-10", errors.date && "border-destructive")}
              />
              <CalendarIcon className="absolute left-3 top-2.5 w-5 h-5 text-primary/50" />
            </div>
            {errors.date && <p className="text-xs text-destructive">{errors.date.message}</p>}
          </div>

          <div className="space-y-3">
            <Label>Select Time</Label>
            <div className="grid grid-cols-2 gap-3">
              {timeSlots.map((slot) => (
                <Button
                  key={slot}
                  type="button"
                  variant={selectedTime === slot ? "default" : "outline"}
                  className={cn(
                    "rounded-xl h-12 border-primary/20",
                    selectedTime === slot ? "bg-primary text-white" : "hover:border-primary/50"
                  )}
                  onClick={() => setValue("time", slot)}
                >
                  <Clock className="w-4 h-4 mr-2" />
                  {slot}
                </Button>
              ))}
            </div>
            {errors.time && <p className="text-xs text-destructive">{errors.time.message}</p>}
          </div>

          <div className="p-4 bg-primary/5 rounded-2xl flex gap-3 items-start border border-primary/10">
            <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <p className="text-sm text-muted-foreground">
              <span className="font-bold text-primary">${depositAmount} deposit</span> required to confirm your appointment. The remaining balance is due at the time of service.
            </p>
          </div>

          <Button 
            type="submit" 
            className="w-full h-14 text-lg rounded-2xl pink-shadow bg-primary text-white"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Booking..." : "Confirm & Pay Deposit"}
          </Button>
        </form>
      </main>

      <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <DialogContent className="sm:max-w-md rounded-3xl">
          <DialogHeader className="flex flex-col items-center pt-6">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 className="w-12 h-12 text-primary" />
            </div>
            <DialogTitle className="text-2xl font-bold text-primary text-center">Booking Confirmed!</DialogTitle>
            <DialogDescription className="text-center">
              We've received your booking request. You'll receive a confirmation soon.
            </DialogDescription>
          </DialogHeader>
          
          {bookingDetails && (
            <div className="bg-muted/50 p-4 rounded-2xl space-y-3 my-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Service:</span>
                <span className="font-semibold">{bookingDetails.styleName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Date:</span>
                <span className="font-semibold">{bookingDetails.date}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Time:</span>
                <span className="font-semibold">{bookingDetails.time}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Client:</span>
                <span className="font-semibold">{bookingDetails.name}</span>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button asChild className="w-full h-12 rounded-xl bg-primary text-white">
              <Link to="/">Back to Home</Link>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
