import { lazy, Suspense } from "react";
import { Loader2 } from "lucide-react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ParkingProvider } from "@/contexts/ParkingContext";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import AdminProtectedRoute from "./components/auth/AdminProtectedRoute";
import DriverProtectedRoute from "./components/auth/DriverProtectedRoute";
import { OAuthCallbackHandler } from "./components/auth/OAuthCallbackHandler";
import { AIChatbot } from "@/components/ai/AIChatbot";

// Route-level code splitting for fast initial load and lean bundles
const Landing = lazy(() => import("./pages/Landing"));
const BusinessProfile = lazy(() => import("./pages/BusinessProfile"));
const Auth = lazy(() => import("./pages/Auth"));
const Home = lazy(() => import("./pages/Home"));
const AddVehicle = lazy(() => import("./pages/AddVehicle"));
const SmartScan = lazy(() => import("./pages/SmartScan"));
const FindParking = lazy(() => import("./pages/FindParking"));
const AdvancedSearch = lazy(() => import("./pages/AdvancedSearch"));
const SlotSelection = lazy(() => import("./pages/SlotSelection"));
const ActiveParking = lazy(() => import("./pages/ActiveParking"));
const Bill = lazy(() => import("./pages/Bill"));
const History = lazy(() => import("./pages/History"));
const Settings = lazy(() => import("./pages/Settings"));
const Profile = lazy(() => import("./pages/settings/Profile"));
const Notifications = lazy(() => import("./pages/settings/Notifications"));
const Support = lazy(() => import("./pages/settings/Support"));
const Wallet = lazy(() => import("./pages/Wallet"));
const NotFound = lazy(() => import("./pages/NotFound"));

const DriverAuth = lazy(() => import("./pages/driver/Auth"));
const DriverDashboard = lazy(() => import("./pages/driver/DriverDashboard"));

const AdminAuth = lazy(() => import("./pages/admin/AdminAuth"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const ManageSpots = lazy(() => import("./pages/admin/ManageSpots"));
const SuperAdminDashboard = lazy(() => import("./pages/admin/SuperAdminDashboard"));
const ClientDashboard = lazy(() => import("./pages/admin/ClientDashboard"));

const RentalLanding = lazy(() => import("./pages/rental/RentalLanding"));
const RentalAuth = lazy(() => import("./pages/rental/RentalAuth"));
const RentalHostDashboard = lazy(() => import("./pages/rental/RentalHostDashboard"));
const RentalListSpace = lazy(() => import("./pages/rental/RentalListSpace"));
const RentalSearch = lazy(() => import("./pages/rental/RentalSearch"));
const RentalListingDetail = lazy(() => import("./pages/rental/RentalListingDetail"));
const EventParkingHub = lazy(() => import("./pages/rental/EventParkingHub"));
const MonthlyParkingHub = lazy(() => import("./pages/rental/MonthlyParkingHub"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

function RouteLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );
}

const App = () => (
  <ErrorBoundary>
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ParkingProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <OAuthCallbackHandler />
              <Suspense fallback={<RouteLoader />}>
                <Routes>
                  <Route path="/" element={<Landing />} />
                  <Route path="/business" element={<BusinessProfile />} />
                  <Route path="/auth" element={<Auth />} />
                  <Route path="/driver/auth" element={<DriverAuth />} />
                  <Route
                    path="/driver/dashboard"
                    element={
                      <DriverProtectedRoute>
                        <DriverDashboard />
                      </DriverProtectedRoute>
                    }
                  />
                  <Route path="/admin/login" element={<AdminAuth />} />

                  {/* Rental Parking Marketplace Routes */}
                  <Route path="/rental-parking" element={<RentalLanding />} />
                  <Route path="/rental-parking/auth" element={<RentalAuth />} />
                  <Route path="/rental-parking/host/dashboard" element={<ProtectedRoute><RentalHostDashboard /></ProtectedRoute>} />
                  <Route path="/rental-parking/host/create" element={<ProtectedRoute><RentalListSpace /></ProtectedRoute>} />
                  <Route path="/rental-parking/search" element={<RentalSearch />} />
                  <Route path="/rental-parking/listing/:id" element={<RentalListingDetail />} />
                  <Route path="/rental-parking/events" element={<EventParkingHub />} />
                  <Route path="/rental-parking/monthly" element={<MonthlyParkingHub />} />

                  {/* Public Explore Routes (browse freely; sign in on booking) */}
                  <Route path="/find-parking" element={<FindParking />} />
                  <Route path="/search" element={<AdvancedSearch />} />

                  {/* Protected Routes */}
                  <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
                  <Route path="/smart-scan" element={<ProtectedRoute><SmartScan /></ProtectedRoute>} />
                  <Route path="/add-vehicle" element={<ProtectedRoute><AddVehicle /></ProtectedRoute>} />
                  <Route path="/slots" element={<ProtectedRoute><SlotSelection /></ProtectedRoute>} />
                  <Route path="/parking" element={<ProtectedRoute><ActiveParking /></ProtectedRoute>} />
                  <Route path="/bill" element={<ProtectedRoute><Bill /></ProtectedRoute>} />
                  <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
                  <Route path="/wallet" element={<ProtectedRoute><Wallet /></ProtectedRoute>} />
                  <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                  <Route path="/settings/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                  <Route path="/settings/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
                  <Route path="/settings/support" element={<ProtectedRoute><Support /></ProtectedRoute>} />

                  {/* Admin Routes */}
                  <Route path="/admin" element={<AdminProtectedRoute><AdminDashboard /></AdminProtectedRoute>} />
                  <Route path="/super-admin" element={<AdminProtectedRoute requireSuperAdmin><SuperAdminDashboard /></AdminProtectedRoute>} />
                  <Route path="/client" element={<AdminProtectedRoute><ClientDashboard /></AdminProtectedRoute>} />
                  <Route path="/admin/spots" element={<AdminProtectedRoute><ManageSpots /></AdminProtectedRoute>} />

                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
              <AIChatbot />
            </BrowserRouter>
          </ParkingProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  </ErrorBoundary>
);

export default App;
