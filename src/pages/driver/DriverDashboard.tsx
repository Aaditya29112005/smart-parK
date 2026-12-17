import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Car,
  MapPin,
  Clock,
  CheckCircle2,
  ChevronRight,
  Navigation,
  User,
  Star,
  LogOut,
  Trophy,
  Activity,
  ArrowRightLeft,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BrandLogo } from "@/components/BrandLogo";
import { useParking } from "@/contexts/ParkingContext";
import { useToast } from "@/hooks/use-toast";

type DriverStatus = "active" | "inactive" | "busy" | "offline";
type JobStep =
  | "none"
  | "accepted"
  | "navigating"
  | "pickup"
  | "parking"
  | "parked"
  | "returning"
  | "completed";
type DriverTab = "assignments" | "history" | "profile";

export default function DriverDashboard() {
  const { toast } = useToast();
  const { valetAssignments, updateValetStatus, user, logout } = useParking();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<DriverTab>("assignments");

  const [driverStatus, setDriverStatus] = useState<DriverStatus>("active");
  const [jobStep, setJobStep] = useState<JobStep>("none");
  const [activeJobId, setActiveJobId] = useState<string | null>(null);

  const driverId = user?.id || "d1";
  const pendingJob = valetAssignments.find((a) => a.status === "pending");

  const handleAcceptJob = (id: string) => {
    updateValetStatus(id, "accepted", driverId);
    setActiveJobId(id);
    setJobStep("accepted");
    setActiveTab("assignments");
    toast({ title: "Job Accepted", description: "Navigate to pickup point." });
  };

  const myCurrentJob =
    valetAssignments.find((a) => a.id === activeJobId) ||
    valetAssignments.find(
      (a) => a.driver_id === driverId && ["accepted", "in-progress", "parked"].includes(a.status)
    );
  const completedJobs = valetAssignments.filter(
    (a) => a.driver_id === driverId && a.status === "completed"
  );

  const handleLogout = async () => {
    await logout();
    navigate("/driver/auth");
  };

  const statusColors: Record<DriverStatus, { dot: string; label: string }> = {
    active: { dot: "bg-emerald-400", label: "Active" },
    inactive: { dot: "bg-slate-400", label: "Inactive" },
    busy: { dot: "bg-amber-400", label: "Busy" },
    offline: { dot: "bg-rose-500", label: "Offline" },
  };

  const driverName = user?.name || user?.email?.split("@")[0] || "Rajesh Kumar";
  const shiftEarnings = (450 + completedJobs.length * 12.5).toFixed(2);

  return (
    <div className="min-h-screen bg-background text-foreground pb-28 font-sans">
      {/* Top Bar matching Smart Park architecture */}
      <header className="nav-bottom-beam sticky top-0 z-40 bg-background/90 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveTab("assignments")}
            className="flex items-center gap-2.5 text-left rounded-lg"
          >
            <BrandLogo size="sm" />
            <Badge
              variant="secondary"
              className="hidden sm:inline-flex bg-primary/10 text-primary border border-primary/20 text-[10px] font-bold uppercase tracking-wider"
            >
              Valet Pro
            </Badge>
          </button>

          <div className="flex items-center gap-2">
            <div className="bg-muted border border-border rounded-full px-2.5 py-1 flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${statusColors[driverStatus].dot} animate-pulse shrink-0`}
              />
              <select
                aria-label="Driver availability status"
                value={driverStatus}
                onChange={(e) => {
                  const next = e.target.value as DriverStatus;
                  setDriverStatus(next);
                  if (next === "offline") {
                    toast({
                      title: "Offline Mode",
                      description: "You will not receive new valet orders.",
                    });
                  }
                }}
                className="bg-transparent border-0 text-foreground font-bold text-[11px] uppercase outline-none cursor-pointer pr-1"
              >
                <option value="active" className="bg-card text-foreground">Active</option>
                <option value="inactive" className="bg-card text-foreground">Inactive</option>
                <option value="busy" className="bg-card text-foreground">Busy</option>
                <option value="offline" className="bg-card text-foreground">Offline</option>
              </select>
            </div>

            <ThemeToggle />

            <Button
              size="icon"
              variant="outline"
              aria-label="Sign out"
              onClick={handleLogout}
              className="w-9 h-9 rounded-full shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 space-y-6">
        {/* Architectural Dark-Blue Driver Header Card */}
        <section className="card-border-beam card-border-beam-slow relative rounded-[1.75rem] gradient-midnight-blue text-white overflow-hidden border border-blue-950/60 dark:border-white/15 p-5 sm:p-8 shadow-xl">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-25 pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
              backgroundSize: "42px 42px",
            }}
          />

          <div className="relative z-10 grid lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 space-y-2 min-w-0">
              <p className="font-spec text-[11px] uppercase tracking-[0.14em] text-blue-200 font-semibold">
                ELITE VALET SERVICE · {statusColors[driverStatus].label.toUpperCase()}
              </p>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight break-words">
                Awaiting Orders, <br className="hidden sm:inline" />
                {driverName}
              </h1>
              <p className="text-xs sm:text-sm text-blue-100/80">
                Real-time lobby handovers, guided corridor parking, and instant shift payouts.
              </p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-3 gap-3">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 sm:p-4 border border-white/15 min-w-0">
                <div className="flex items-center gap-1.5 mb-1">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
                  <span className="text-[10px] text-blue-200 font-bold uppercase truncate">
                    Rating
                  </span>
                </div>
                <p className="text-xl sm:text-2xl font-black text-white tabular-nums">4.92</p>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 sm:p-4 border border-white/15 min-w-0">
                <div className="flex items-center gap-1.5 mb-1">
                  <Trophy className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="text-[10px] text-blue-200 font-bold uppercase truncate">
                    Jobs Done
                  </span>
                </div>
                <p className="text-xl sm:text-2xl font-black text-white tabular-nums">
                  {128 + completedJobs.length}
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 sm:p-4 border border-white/15 min-w-0">
                <div className="flex items-center gap-1.5 mb-1">
                  <Wallet className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                  <span className="text-[10px] text-blue-200 font-bold uppercase truncate">
                    Bonus
                  </span>
                </div>
                <p className="text-xl sm:text-2xl font-black text-white tabular-nums">
                  ₹{shiftEarnings}
                </p>
              </div>
            </div>
          </div>
        </section>

        {activeTab === "assignments" && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* Left / Main Operations Column */}
            <div className="lg:col-span-7 space-y-6">
              {/* Real-time Order Alert */}
              <AnimatePresence>
                {pendingJob && jobStep === "none" && driverStatus === "active" && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                  >
                    <Card className="card-border-beam p-5 sm:p-6 border border-primary/30 bg-card text-card-foreground shadow-lg rounded-3xl overflow-hidden space-y-5">
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <div className="bg-primary/10 text-primary px-3 py-1 rounded-full inline-flex items-center gap-2 border border-primary/20">
                          <Activity className="w-3.5 h-3.5 animate-pulse" />
                          <span className="text-[11px] font-extrabold uppercase">
                            New Request Nearby
                          </span>
                        </div>
                        <span className="text-[11px] text-muted-foreground font-bold">
                          2 MINS AGO
                        </span>
                      </div>

                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center border border-primary/20 shrink-0">
                          <Car className="w-7 h-7 sm:w-8 sm:h-8" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h2 className="font-extrabold text-foreground text-lg leading-tight truncate">
                            {pendingJob.vehicle_details}
                          </h2>
                          <p className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5 mt-1 truncate">
                            <User className="w-3.5 h-3.5 shrink-0" />
                            {pendingJob.customer_name} • Premium Member
                          </p>
                          <div className="mt-2">
                            <Badge
                              variant="outline"
                              className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25 text-[10px] font-bold uppercase"
                            >
                              {pendingJob.type === "park" ? "Pick-up & Park" : "Retrieve & Return"}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-muted/60 border border-border">
                        <div className="flex items-center gap-2.5 text-xs min-w-0">
                          <MapPin className="w-4 h-4 text-primary shrink-0" />
                          <span className="font-semibold text-foreground truncate">
                            {pendingJob.location}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                          <Clock className="w-4 h-4 shrink-0" />
                          <span className="font-medium">Est. Service Time: 12 mins</span>
                        </div>
                      </div>

                      <Button
                        className="w-full h-12 rounded-2xl font-extrabold uppercase tracking-wider text-xs sm:text-sm"
                        onClick={() => handleAcceptJob(pendingJob.id)}
                      >
                        Accept Assignment
                        <ChevronRight className="w-4 h-4 ml-1.5" />
                      </Button>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Current Active Assignment */}
              <div className="space-y-3">
                <div className="flex justify-between items-center gap-2">
                  <h2 className="font-spec text-xs font-bold text-muted-foreground uppercase tracking-[0.16em]">
                    Active Operation
                  </h2>
                  {jobStep !== "none" && (
                    <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-[10px] font-bold uppercase">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse mr-1.5" />
                      Live Tracking
                    </Badge>
                  )}
                </div>

                {jobStep !== "none" && myCurrentJob ? (
                  <Card className="card-border-beam card-border-beam-emerald overflow-hidden p-5 sm:p-6 bg-card text-card-foreground border border-border border-l-4 border-l-emerald-500 rounded-3xl shadow-lg space-y-5">
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                        <Navigation className="w-5 h-5 animate-pulse" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] text-muted-foreground font-bold uppercase tracking-wider">
                          Operations Tracker
                        </p>
                        <p className="text-base font-extrabold text-foreground uppercase tracking-tight">
                          {jobStep === "accepted" && "Job Accepted"}
                          {jobStep === "navigating" && "Navigating to Client"}
                          {jobStep === "pickup" && "Client Handover / Receiving Keys"}
                          {jobStep === "parking" && "Corridor Routing / Parking Vehicle"}
                          {jobStep === "parked" &&
                            `Spot Secured (${myCurrentJob.slot_name || "B-102"})`}
                          {jobStep === "returning" && "Retrieval Request / Returning Keys"}
                          {jobStep === "completed" && "Operation Completed"}
                        </p>
                      </div>
                    </div>

                    {/* High-Contrast Operation Details Table */}
                    <div className="bg-muted/60 rounded-2xl p-4 border border-border text-xs space-y-3">
                      <div className="flex items-center justify-between gap-4 border-b border-border pb-2.5">
                        <span className="text-muted-foreground font-semibold uppercase shrink-0">
                          Customer
                        </span>
                        <span className="text-foreground font-bold text-right truncate">
                          {myCurrentJob.customer_name}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4 border-b border-border pb-2.5">
                        <span className="text-muted-foreground font-semibold uppercase shrink-0">
                          Vehicle
                        </span>
                        <span className="text-foreground font-bold text-right truncate">
                          {myCurrentJob.vehicle_details}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-muted-foreground font-semibold uppercase shrink-0">
                          Point Location
                        </span>
                        <span className="text-foreground font-bold text-right truncate">
                          {myCurrentJob.location}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {jobStep === "accepted" && (
                        <Button
                          className="w-full h-12 rounded-2xl font-extrabold uppercase tracking-wide text-xs sm:text-sm"
                          onClick={() => {
                            setJobStep("navigating");
                            updateValetStatus(myCurrentJob.id, "in-progress", driverId);
                            toast({
                              title: "Live GPS active",
                              description: "Mapping route to mall lobby...",
                            });
                          }}
                        >
                          Start Navigation
                        </Button>
                      )}
                      {jobStep === "navigating" && (
                        <Button
                          variant="success"
                          className="w-full h-12 rounded-2xl font-extrabold uppercase tracking-wide text-xs sm:text-sm"
                          onClick={() => {
                            setJobStep("pickup");
                            toast({
                              title: "Arrived",
                              description: "Obtain vehicle keys from customer.",
                            });
                          }}
                        >
                          Arrived at Customer Lobby
                        </Button>
                      )}
                      {jobStep === "pickup" && (
                        <Button
                          variant="success"
                          className="w-full h-12 rounded-2xl font-extrabold uppercase tracking-wide text-xs sm:text-sm"
                          onClick={() => {
                            setJobStep("parking");
                            toast({
                              title: "Securing Vehicle",
                              description: `Drive safely to slot ${
                                myCurrentJob.slot_name || "B-102"
                              }.`,
                            });
                          }}
                        >
                          Confirm Keys Received &amp; Start Parking
                        </Button>
                      )}
                      {jobStep === "parking" && (
                        <Button
                          className="w-full h-12 rounded-2xl font-extrabold uppercase tracking-wide text-xs sm:text-sm"
                          onClick={() => {
                            setJobStep("parked");
                            updateValetStatus(
                              myCurrentJob.id,
                              "parked",
                              driverId,
                              myCurrentJob.slot_id || "slot-123",
                              myCurrentJob.slot_name || "B-102"
                            );
                            toast({
                              title: "Spot Secured",
                              description: `Vehicle parked at ${
                                myCurrentJob.slot_name || "B-102"
                              }.`,
                            });
                          }}
                        >
                          Confirm Slot Secured ({myCurrentJob.slot_name || "B-102"})
                        </Button>
                      )}
                      {jobStep === "parked" && (
                        <div className="space-y-2.5">
                          <div className="p-3 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-center font-bold text-xs uppercase rounded-xl border border-emerald-500/20">
                            Parking Completed • Live Timer Active
                          </div>
                          <Button
                            className="w-full h-12 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-extrabold uppercase tracking-wide text-xs sm:text-sm"
                            onClick={() => {
                              setJobStep("returning");
                              toast({
                                title: "Retrieval Alert",
                                description: "Retrieve car and return to Mall portico.",
                              });
                            }}
                          >
                            Initiate Retrieval (Customer Requested)
                          </Button>
                        </div>
                      )}
                      {jobStep === "returning" && (
                        <Button
                          variant="success"
                          className="w-full h-12 rounded-2xl font-extrabold uppercase tracking-wide text-xs sm:text-sm"
                          onClick={() => {
                            setJobStep("completed");
                            updateValetStatus(
                              myCurrentJob.id,
                              "completed",
                              driverId,
                              myCurrentJob.slot_id || "slot-123",
                              myCurrentJob.slot_name || "B-102"
                            );
                          }}
                        >
                          Handover Keys (Complete Order)
                        </Button>
                      )}
                      {jobStep === "completed" && (
                        <div className="text-center space-y-4">
                          <div className="p-4 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 rounded-2xl border border-emerald-500/25">
                            <h3 className="font-extrabold text-sm uppercase">
                              Job Completed Successfully!
                            </h3>
                            <div className="flex justify-center gap-1 my-2 text-amber-400">
                              {Array.from({ length: 5 }).map((_, idx) => (
                                <Star key={idx} className="w-5 h-5 fill-current" />
                              ))}
                            </div>
                            <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                              Customer Rated You 5/5 Stars
                            </p>
                          </div>
                          <Button
                            variant="outline"
                            className="w-full h-11 rounded-2xl font-bold"
                            onClick={() => {
                              setJobStep("none");
                              setActiveJobId(null);
                            }}
                          >
                            Return to Console
                          </Button>
                        </div>
                      )}
                    </div>
                  </Card>
                ) : (
                  <Card className="card-border-beam py-14 px-6 flex flex-col items-center justify-center text-center bg-card text-card-foreground rounded-3xl border border-border shadow-sm">
                    <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
                      <Car className="w-9 h-9 text-muted-foreground animate-pulse" />
                    </div>
                    <h3 className="text-base font-extrabold text-foreground mb-1">
                      SCANNING FOR JOBS
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground max-w-sm">
                      Position yourself near high-traffic pickup zones for faster valet assignments.
                    </p>
                  </Card>
                )}
              </div>
            </div>

            {/* Right Column: Mission History Snapshot */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-spec text-xs font-bold text-muted-foreground uppercase tracking-[0.16em]">
                  Mission History
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveTab("history")}
                  className="text-primary text-xs font-bold gap-1 h-8"
                >
                  View Full Logs
                  <ChevronRight className="w-3.5 h-3.5" />
                </Button>
              </div>

              <div className="space-y-3">
                {completedJobs.slice(0, 4).map((job) => (
                  <Card
                    key={job.id}
                    className="card-border-beam bg-card text-card-foreground p-4 rounded-2xl flex items-center justify-between gap-3 border border-border shadow-sm"
                  >
                    <div className="flex gap-3 items-center min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-foreground truncate">
                          {job.vehicle_details}
                        </p>
                        <p className="text-[11px] font-medium text-muted-foreground mt-0.5 truncate">
                          {new Date(job.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          • Slot {job.slot_name || "B-34"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                        +₹12.50
                      </p>
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase">
                        Credited
                      </p>
                    </div>
                  </Card>
                ))}

                {completedJobs.length === 0 && (
                  <Card className="p-6 text-center rounded-2xl bg-muted/30 border border-border">
                    <p className="text-xs text-muted-foreground">
                      Completed valet handovers for this shift will appear here.
                    </p>
                  </Card>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "history" && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-foreground">Shift Ledger &amp; Logs</h2>
                <p className="text-xs text-muted-foreground">
                  All completed valet handovers and shift payouts
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setActiveTab("assignments")}>
                Back to Mission
              </Button>
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              {completedJobs.map((job) => (
                <Card
                  key={job.id}
                  className="card-border-beam p-4 rounded-2xl bg-card text-card-foreground border border-border flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-foreground truncate">
                        {job.vehicle_details}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {job.customer_name} • {job.location}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      +₹12.50
                    </p>
                    <p className="text-[11px] text-muted-foreground">Slot {job.slot_name || "B-34"}</p>
                  </div>
                </Card>
              ))}
            </div>

            {completedJobs.length === 0 && (
              <Card className="p-8 text-center rounded-2xl bg-muted/30 border border-border">
                <p className="text-sm text-muted-foreground">No completed shift missions yet.</p>
              </Card>
            )}
          </section>
        )}

        {activeTab === "profile" && (
          <section className="max-w-xl mx-auto">
            <Card className="card-border-beam p-6 rounded-3xl bg-card text-card-foreground border border-border space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl gradient-primary text-white flex items-center justify-center text-xl font-extrabold shrink-0">
                  {driverName.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-extrabold text-foreground truncate">{driverName}</h2>
                  <p className="text-xs text-muted-foreground truncate">
                    {user?.email || "driver@smartpark.com"}
                  </p>
                </div>
                <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-0 gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified
                </Badge>
              </div>

              <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-muted/60 border border-border text-center">
                <div>
                  <p className="text-lg font-extrabold text-foreground">4.92</p>
                  <p className="text-[11px] text-muted-foreground">Rating</p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-foreground">{128 + completedJobs.length}</p>
                  <p className="text-[11px] text-muted-foreground">Completed</p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                    ₹{shiftEarnings}
                  </p>
                  <p className="text-[11px] text-muted-foreground">Shift Bonus</p>
                </div>
              </div>

              <Button
                variant="outline"
                onClick={handleLogout}
                className="w-full rounded-2xl text-destructive border-destructive/30 hover:bg-destructive/10"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out of Valet Console
              </Button>
            </Card>
          </section>
        )}
      </main>

      {/* Clean Centered Bottom Navigation */}
      <nav
        aria-label="Valet navigation"
        className="nav-top-beam fixed bottom-0 left-0 right-0 h-20 bg-card/95 backdrop-blur-xl border-t border-border z-50 pb-[env(safe-area-inset-bottom,0px)]"
      >
        <div className="max-w-lg mx-auto h-full px-6 flex justify-around items-center">
          <button
            type="button"
            onClick={() => setActiveTab("assignments")}
            className={`flex flex-col items-center gap-1 px-4 py-1.5 rounded-xl transition-colors ${
              activeTab === "assignments"
                ? "text-primary bg-primary/10"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Navigation className="w-5 h-5" />
            <span className="text-[11px] font-bold uppercase tracking-tight">Mission</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={`flex flex-col items-center gap-1 px-4 py-1.5 rounded-xl transition-colors ${
              activeTab === "history"
                ? "text-primary bg-primary/10"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <ArrowRightLeft className="w-5 h-5" />
            <span className="text-[11px] font-bold uppercase tracking-tight">Ledger</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`flex flex-col items-center gap-1 px-4 py-1.5 rounded-xl transition-colors ${
              activeTab === "profile"
                ? "text-primary bg-primary/10"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-[11px] font-bold uppercase tracking-tight">Profile</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
