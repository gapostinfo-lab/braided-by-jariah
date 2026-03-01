import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { createBrowserRouter, RouterProvider } from "react-router"
import { ConvexReactClient } from "convex/react"
import { ConvexAuthProvider } from "@convex-dev/auth/react"
import { Toaster } from "sonner"
import { HomePage } from "@/pages/home"
import { StylesPage } from "@/pages/styles"
import { BookingPage } from "@/pages/book"
import { ContactPage } from "@/pages/contact"
import { AdminLoginPage } from "@/pages/admin/login"
import { AdminDashboardPage } from "@/pages/admin/dashboard"
import { AdminBookingsPage } from "@/pages/admin/bookings"
import { AdminSettingsPage } from "@/pages/admin/settings"
import { AdminStylesPage } from "@/pages/admin/styles"
import { RouteErrorBoundary } from "@/components/error/route-error-boundary"
import { ErrorBoundary } from '@/components/error/boundary'
import "./index.css"

const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL as string)

const router = createBrowserRouter([
  {
    path: "/",
    element: <HomePage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/styles",
    element: <StylesPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/book",
    element: <BookingPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/contact",
    element: <ContactPage />,
    errorElement: <RouteErrorBoundary />,
  },
  // Hidden admin routes
  {
    path: "/admin",
    element: <AdminLoginPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/admin/dashboard",
    element: <AdminDashboardPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/admin/bookings",
    element: <AdminBookingsPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/admin/styles",
    element: <AdminStylesPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/admin/settings",
    element: <AdminSettingsPage />,
    errorElement: <RouteErrorBoundary />,
  },
])

// Handle module load failures (e.g., after deployment with stale chunks)
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  window.location.reload();
});

// Signal to parent frame that app is ready
const notifyParentReady = () => {
  if (window.parent && window.parent !== window) {
    window.parent.postMessage({ type: 'preview-ready', url: location.href }, '*')
  }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ConvexAuthProvider client={convex}>
      <ErrorBoundary>
        <RouterProvider router={router} />
      </ErrorBoundary>
      <Toaster position="top-center" richColors />
    </ConvexAuthProvider>
  </StrictMode>
)

// Notify after initial render completes (with fallbacks)
if ('requestIdleCallback' in window) {
  window.requestIdleCallback(notifyParentReady)
} else {
  setTimeout(notifyParentReady, 0)
}
window.addEventListener('load', notifyParentReady, { once: true })
