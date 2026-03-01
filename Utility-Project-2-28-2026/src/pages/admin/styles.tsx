import { useState } from "react"
import { useNavigate, Link } from "react-router"
import { useQuery, useMutation } from "convex/react"
import { api } from "@convex/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Logo } from "@/components/logo"
import {
  Calendar,
  ClipboardList,
  Scissors,
  Settings,
  Plus,
  Pencil,
  Trash2,
  Clock,
  DollarSign,
} from "lucide-react"
import { toast } from "sonner"
import { useEffect } from "react"
import { Id } from "@convex/dataModel"

interface StyleForm {
  name: string
  price: string
  duration: string
}

export function AdminStylesPage() {
  const navigate = useNavigate()
  const isAdmin = useQuery(api.admin.isAdmin)
  const styles = useQuery(api.styles.listAll)
  
  const createStyle = useMutation(api.styles.create)
  const updateStyle = useMutation(api.styles.update)
  const removeStyle = useMutation(api.styles.remove)

  const [addDialog, setAddDialog] = useState(false)
  const [editDialog, setEditDialog] = useState<{ open: boolean; styleId: Id<"styles"> | null }>({
    open: false,
    styleId: null,
  })
  const [form, setForm] = useState<StyleForm>({ name: "", price: "", duration: "" })

  useEffect(() => {
    if (isAdmin === false) {
      navigate("/admin")
    }
  }, [isAdmin, navigate])

  if (isAdmin === undefined || styles === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-primary">Loading...</div>
      </div>
    )
  }

  if (isAdmin === false) {
    return null
  }

  const handleAdd = async () => {
    if (!form.name || !form.price || !form.duration) {
      toast.error("Please fill all fields")
      return
    }
    try {
      await createStyle({
        name: form.name,
        price: parseFloat(form.price),
        duration: form.duration,
      })
      toast.success("Style added!")
      setAddDialog(false)
      setForm({ name: "", price: "", duration: "" })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to add style")
    }
  }

  const handleEdit = async () => {
    if (!editDialog.styleId || !form.name || !form.price || !form.duration) {
      toast.error("Please fill all fields")
      return
    }
    try {
      await updateStyle({
        styleId: editDialog.styleId,
        name: form.name,
        price: parseFloat(form.price),
        duration: form.duration,
      })
      toast.success("Style updated!")
      setEditDialog({ open: false, styleId: null })
      setForm({ name: "", price: "", duration: "" })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update style")
    }
  }

  const handleToggleActive = async (styleId: Id<"styles">, currentActive: boolean) => {
    try {
      await updateStyle({ styleId, isActive: !currentActive })
      toast.success(currentActive ? "Style hidden" : "Style visible")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update style")
    }
  }

  const handleDelete = async (styleId: Id<"styles">) => {
    if (!confirm("Are you sure you want to delete this style?")) return
    try {
      await removeStyle({ styleId })
      toast.success("Style deleted")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete style")
    }
  }

  const openEditDialog = (style: typeof styles[0]) => {
    setForm({
      name: style.name,
      price: style.price.toString(),
      duration: style.duration,
    })
    setEditDialog({ open: true, styleId: style._id })
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md px-4 py-3 border-b border-primary/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo size={40} />
            <div>
              <h1 className="font-bold text-primary">Styles</h1>
              <p className="text-xs text-muted-foreground">{styles.length} services</p>
            </div>
          </div>
          <Button
            size="sm"
            onClick={() => {
              setForm({ name: "", price: "", duration: "" })
              setAddDialog(true)
            }}
            className="bg-primary text-white rounded-xl"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add
          </Button>
        </div>
      </header>

      <main className="p-4 space-y-3">
        {styles.length === 0 ? (
          <Card className="border-primary/10">
            <CardContent className="p-8 text-center">
              <Scissors className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No styles yet</p>
              <Button
                onClick={() => setAddDialog(true)}
                className="mt-4 bg-primary text-white rounded-xl"
              >
                Add Your First Style
              </Button>
            </CardContent>
          </Card>
        ) : (
          styles.map((style) => (
            <Card key={style._id} className={`border-primary/10 ${!style.isActive ? "opacity-50" : ""}`}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-semibold text-lg">{style.name}</h3>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4 text-primary" />
                        ${style.price}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4 text-primary" />
                        {style.duration}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={style.isActive}
                      onCheckedChange={() => handleToggleActive(style._id, style.isActive)}
                    />
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditDialog(style)}
                    className="flex-1 rounded-xl"
                  >
                    <Pencil className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(style._id)}
                    className="rounded-xl text-red-500 hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </main>

      {/* Add Dialog */}
      <Dialog open={addDialog} onOpenChange={setAddDialog}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>Add New Style</DialogTitle>
            <DialogDescription>
              Create a new service offering.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Style Name</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Goddess Locs"
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Price ($)</Label>
              <Input
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="e.g., 200"
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Duration</Label>
              <Input
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="e.g., 4-6 hours"
                className="rounded-xl"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAdd} className="bg-primary">
              Add Style
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialog.open} onOpenChange={(open) => setEditDialog({ open, styleId: open ? editDialog.styleId : null })}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>Edit Style</DialogTitle>
            <DialogDescription>
              Update this service.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Style Name</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Price ($)</Label>
              <Input
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Duration</Label>
              <Input
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="rounded-xl"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialog({ open: false, styleId: null })}>
              Cancel
            </Button>
            <Button onClick={handleEdit} className="bg-primary">
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
        <Link to="/admin/styles" className="flex flex-col items-center p-2 text-primary">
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
