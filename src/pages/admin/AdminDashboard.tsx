import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    MapPin,
    DollarSign,
    Users,
    LogOut,
    TrendingUp,
    Shield,
    Zap,
    BarChart3,
    Activity,
    Bell,
    Settings,
    Search,
    BrainCircuit,
    ChevronRight,
    ArrowUpRight,
    Ticket,
    XCircle,
    CheckCircle2,
    Calendar,
    HandCoins,
    Filter,
    Edit2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';
import { LiveMonitor } from '@/components/admin/LiveMonitor';
import { useParking } from '@/contexts/ParkingContext';
import DriverManagement from './DriverManagement';
import { Badge } from '@/components/ui/badge';

const REVENUE_DATA = [
    { name: '08:00', revenue: 4500 },
    { name: '10:00', revenue: 12000 },
    { name: '12:00', revenue: 18000 },
    { name: '14:00', revenue: 16500 },
    { name: '16:00', revenue: 22000 },
    { name: '18:00', revenue: 28000 },
    { name: '20:00', revenue: 15000 },
];

import { AIPlanner } from '@/components/admin/AIPlanner';

export default function AdminDashboard() {
    const navigate = useNavigate();
    const { toast } = useToast();
    const { parkingLots, history, activeSession, setHistory, user, addLog, logout } = useParking();
    const [activeTab, setActiveTab] = useState('overview');

    // State for Search and Filters (Module 5)
    const [ticketSearchQuery, setTicketSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [vehicleFilter, setVehicleFilter] = useState('all');
    const [paymentFilter, setPaymentFilter] = useState('all');

    // State for OTP Confirmation of Dangerous Actions (Module 5)
    const [showOtpModal, setShowOtpModal] = useState(false);
    const [otpCode, setOtpCode] = useState('');
    const [ticketToCancel, setTicketToCancel] = useState<string | null>(null);

    // Active Parking Timers with Overstay Alert (Module 5)
    const [activeTimers, setActiveTimers] = useState([
        { id: 't1', vehicle: 'MH 12 AB 1234', timeIn: '15:10', durationMinutes: 165, limitMinutes: 180, isEV: true },
        { id: 't2', vehicle: 'MH 14 CD 5678', timeIn: '14:20', durationMinutes: 195, limitMinutes: 180, isEV: false }, // Overstaying!
        { id: 't3', vehicle: 'MH 12 EF 9012', timeIn: '16:45', durationMinutes: 30, limitMinutes: 120, isEV: false },
    ]);

    // For Demo: Assume Admin manages Phoenix Market City (ID: 1)
    const managedLotId = user?.managedLocationId || '1';
    const currentLot = parkingLots.find(l => l.id === managedLotId) || parkingLots[0];

    const lotHistory = useMemo(() => {
        let list = history.filter(s => s.slot?.id?.startsWith('a') || s.slot?.id?.startsWith('b')); // Mock filter
        if (ticketSearchQuery) {
            list = list.filter(h => 
                h.id.toLowerCase().includes(ticketSearchQuery.toLowerCase()) ||
                h.vehicle?.number.toLowerCase().includes(ticketSearchQuery.toLowerCase())
            );
        }
        if (statusFilter !== 'all') {
            list = list.filter(h => h.status === statusFilter);
        }
        if (vehicleFilter !== 'all') {
            list = list.filter(h => h.vehicle?.type === vehicleFilter);
        }
        return list;
    }, [history, ticketSearchQuery, statusFilter, vehicleFilter]);

    const totalRevenue = lotHistory.reduce((acc, curr) => acc + (curr.amount || 0), 0) + 42000;

    const ADMIN_STATS = [
        { label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString()}`, icon: DollarSign, trend: '+12.5%', color: 'text-primary' },
        { label: 'Active Sessions', value: activeSession ? '1' : '18', icon: Activity, trend: '+5.2%', color: 'text-success' },
        { label: 'Occupancy', value: '84%', icon: MapPin, trend: 'High', color: 'text-amber-500' },
        { label: 'System Health', value: '99.9%', icon: Shield, trend: 'Secure', color: 'text-primary' },
    ];

    const handleLogout = async () => {
        addLog({ user: user?.email || 'admin', action: 'Admin Logout', severity: 'low' });
        await logout();
        toast({ title: "Admin Logout", description: "Securely signed out of Command Center" });
        navigate('/admin/login');
    };

    const handleCancelTicket = (id: string) => {
        setTicketToCancel(id);
        setOtpCode('');
        setShowOtpModal(true);
    };

    const handleVerifyOtp = () => {
        if (otpCode !== '1234') {
            toast({ title: "OTP Rejected", description: "Invalid verification code entered. Access Denied.", variant: "destructive" });
            return;
        }
        if (ticketToCancel) {
            const ticket = history.find(h => h.id === ticketToCancel);
            if (ticket) {
                setHistory(history.filter(h => h.id !== ticketToCancel));
                addLog({
                    user: 'admin',
                    action: `Soft Archived / Cancelled Ticket #${ticketToCancel.slice(-6)}`,
                    location: currentLot?.name,
                    severity: 'medium'
                });
                toast({ title: "Session Terminated", description: "Dangerous action confirmed. Soft delete executed. Session archived." });
            }
        }
        setShowOtpModal(false);
        setTicketToCancel(null);
    };

    const handleExtendTimer = (timerId: string) => {
        setActiveTimers(activeTimers.map(t => 
            t.id === timerId 
                ? { ...t, limitMinutes: t.limitMinutes + 60 } 
                : t
        ));
        toast({ title: "Parking Extended", description: "Time allowance increased by +60 minutes. Overstay warning cleared." });
    };

    return (
        <div className="min-h-screen bg-[#f8fafc] flex flex-col md:flex-row">
            {/* Nav Sidebar */}
            <aside className="w-full md:w-72 bg-card border-r border-border flex flex-col z-50">
                <div className="p-8">
                    <div className="flex items-center gap-3 mb-10">
                        <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center shadow-glow-sm">
                            <Shield className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-lg font-black tracking-tighter leading-none">COMMAND</h1>
                            <span className="text-[10px] text-primary font-bold uppercase tracking-widest leading-none">Node Manager v4.2</span>
                        </div>
                    </div>

                    <nav className="space-y-1">
                        {[
                            { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
                            { id: 'monitoring', label: 'Live Monitor', icon: Activity },
                            { id: 'planner', label: 'AI Planner', icon: BrainCircuit },
                            { id: 'tickets', label: 'Ticket Hub', icon: Ticket },
                            { id: 'personnel', label: 'Personnel', icon: Users },
                            { id: 'finance', label: 'Financials', icon: HandCoins },
                        ].map((item) => (
                            <Button
                                key={item.id}
                                variant="ghost"
                                onClick={() => setActiveTab(item.id)}
                                className={cn(
                                    "w-full justify-start gap-3 h-12 transition-all group",
                                    activeTab === item.id
                                        ? "bg-primary/10 text-primary border-r-4 border-primary rounded-none"
                                        : "text-muted-foreground hover:text-foreground"
                                )}
                            >
                                <item.icon className={cn("w-5 h-5", activeTab === item.id ? "text-primary" : "group-hover:text-primary transition-colors")} />
                                <span className="font-bold text-sm tracking-tight">{item.label}</span>
                            </Button>
                        ))}
                    </nav>
                </div>

                <div className="mt-auto p-4 border-t border-border bg-muted/30">
                    <div className="flex items-center gap-3 mb-4 p-2 bg-background rounded-lg border border-border">
                        <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center text-white font-black text-xs">
                            AD
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <p className="text-xs font-black truncate">Main Admin</p>
                            <p className="text-[10px] text-muted-foreground truncate uppercase">{currentLot.name}</p>
                        </div>
                        <Settings className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <Button
                        variant="destructive"
                        size="sm"
                        className="w-full h-10 font-black uppercase tracking-widest text-[10px]"
                        onClick={handleLogout}
                    >
                        <LogOut className="w-3 h-3 mr-2" />
                        Terminate Link
                    </Button>
                </div>
            </aside>

            {/* Main Content Hub */}
            <main className="flex-1 overflow-y-auto">
                {/* Header HUD */}
                <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-border px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <h2 className="text-xl font-black capitalize tracking-tight text-foreground">
                            {activeTab} <span className="text-primary italic">Console</span>
                        </h2>
                        <div className="hidden lg:flex items-center gap-2 bg-muted/50 px-4 py-2 rounded-xl border border-border">
                            <Search className="w-4 h-4 text-muted-foreground" />
                            <input
                                value={ticketSearchQuery}
                                onChange={(e) => {
                                    setTicketSearchQuery(e.target.value);
                                    if (activeTab !== 'tickets' && e.target.value) setActiveTab('tickets');
                                }}
                                className="bg-transparent border-0 text-sm focus:ring-0 w-64 placeholder:text-muted-foreground font-medium text-foreground outline-none"
                                placeholder={`Search ${activeTab}...`}
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-tighter text-muted-foreground">
                            <span className="flex w-2 h-2 rounded-full bg-success animate-pulse" />
                            Local Node: Online
                        </div>
                        <Button
                            variant="outline"
                            size="icon"
                            className="rounded-full relative"
                            onClick={() =>
                                toast({
                                    title: 'System Notifications',
                                    description: `${activeTimers.filter(t => t.durationMinutes > t.limitMinutes).length} overstay alert(s) require attention.`,
                                })
                            }
                        >
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-0 right-0 w-2 h-2 bg-primary rounded-full border-2 border-white" />
                        </Button>
                    </div>
                </header>

                <div className="p-8 max-w-[1600px] mx-auto space-y-8">
                    {activeTab === 'overview' && (
                        <div className="space-y-8">
                            {/* Hero Welcome */}
                            <motion.div
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-8 rounded-3xl gradient-hero text-white shadow-glow relative overflow-hidden"
                            >
                                <div className="relative z-10">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Zap className="w-5 h-5 text-amber-300 fill-amber-300" />
                                        <span className="text-xs font-black tracking-[0.3em] uppercase opacity-80">Local Yield Active</span>
                                    </div>
                                    <h1 className="text-3xl font-black tracking-tighter mb-2">Welcome Back, Manager.</h1>
                                    <p className="text-white/70 max-w-lg text-sm font-medium">
                                        Occupancy at <span className="font-black text-white">{currentLot?.name || 'Smart Park Hub'}</span> is peak at <span className="text-white font-black underline">84%</span>. Suggested price correction: <span className="text-white font-black underline">+₹10</span>.
                                    </p>
                                </div>
                                <div className="flex gap-3">
                                    <Button
                                        variant="glass"
                                        onClick={() => navigate('/admin/spots')}
                                        className="bg-white/20 hover:bg-white/30 text-white border-white/20 h-14 px-8 rounded-2xl group"
                                    >
                                        Correct Pricing <ArrowUpRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </Button>
                                </div>
                            </motion.div>

                            {/* Stats HUD Nodes */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {ADMIN_STATS.map((stat, index) => (
                                    <motion.div key={index} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.1 }}>
                                        <Card className="p-6 border-border hover:border-primary/50 transition-all hover:shadow-card group relative overflow-hidden bg-white">
                                            <div className="flex flex-col gap-4">
                                                <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center bg-muted group-hover:gradient-primary group-hover:text-white transition-all duration-500", stat.color)}>
                                                    <stat.icon className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-black text-muted-foreground uppercase tracking-widest mb-1">{stat.label}</p>
                                                    <div className="flex items-baseline gap-2">
                                                        <h3 className="text-2xl font-black tracking-tighter">{stat.value}</h3>
                                                        <span className="text-xs font-bold text-success flex items-center gap-1 bg-success/10 px-2 py-0.5 rounded-full">
                                                            <TrendingUp className="w-3 h-3" /> {stat.trend}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </Card>
                                    </motion.div>
                                ))}
                            </div>

                            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                                <Card className="xl:col-span-2 p-8 border-border bg-white">
                                    <div className="flex items-center justify-between mb-8">
                                        <h3 className="text-xl font-black tracking-tight flex items-center gap-2 uppercase">
                                            <BrainCircuit className="w-6 h-6 text-primary" />
                                            Daily Revenue Velocity
                                        </h3>
                                    </div>
                                    <div className="h-[350px]">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={REVENUE_DATA}>
                                                <defs>
                                                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                                                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                                                <XAxis dataKey="name" fontSize={11} fontWeight="800" tickLine={false} axisLine={false} dy={10} />
                                                <YAxis fontSize={11} fontWeight="800" tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                                                <Tooltip />
                                                <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                </Card>
                                <div className="space-y-8">
                                    <Card className="p-8 border-border bg-white shadow-sm overflow-hidden relative">
                                        <h3 className="text-xl font-black tracking-tight mb-6 uppercase">Admin Shortcuts</h3>
                                        <div className="space-y-3 relative z-10">
                                            <Button variant="outline" className="w-full justify-between h-14 rounded-xl border-2 hover:bg-primary/5 hover:border-primary/30 group">
                                                <div className="flex items-center gap-3">
                                                    <Shield className="w-5 h-5 text-primary" />
                                                    <span className="font-black text-xs uppercase tracking-widest text-muted-foreground group-hover:text-primary">System Logs</span>
                                                </div>
                                                <ChevronRight className="w-4 h-4 text-muted-foreground" />
                                            </Button>
                                            <Button variant="outline" className="w-full justify-between h-14 rounded-xl border-2 hover:bg-primary/5 hover:border-primary/30 group" onClick={() => navigate('/admin/spots')}>
                                                <div className="flex items-center gap-3">
                                                    <MapPin className="w-5 h-5 text-primary" />
                                                    <span className="font-black text-xs uppercase tracking-widest text-muted-foreground group-hover:text-primary">Adjust Slots</span>
                                                </div>
                                                <ChevronRight className="w-4 h-4 text-muted-foreground" />
                                            </Button>
                                        </div>
                                    </Card>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'monitoring' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <LiveMonitor />
                            
                            {/* Active Parking Ticker Timer for Module 5 */}
                            <Card className="p-8 bg-white border border-border shadow-sm rounded-3xl">
                                <h3 className="text-xl font-black tracking-tight mb-6 uppercase flex items-center gap-2">
                                    <span className="flex h-3 w-3 rounded-full bg-red-500 animate-pulse" />
                                    Active Parking Ticker timers
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {activeTimers.map(timer => {
                                        const isOverstay = timer.durationMinutes > timer.limitMinutes;
                                        const remaining = timer.limitMinutes - timer.durationMinutes;
                                        
                                        return (
                                            <div
                                                key={timer.id}
                                                className={cn(
                                                    "p-5 rounded-2xl border transition-all flex flex-col justify-between relative overflow-hidden",
                                                    isOverstay ? "bg-red-500/10 border-red-500/30" : "bg-muted/40 border-border"
                                                )}
                                            >
                                                {isOverstay && (
                                                    <div className="absolute top-2 right-2 bg-red-500 text-white font-black uppercase text-[8px] tracking-widest px-2 py-0.5 rounded-full animate-bounce">
                                                        OVERSTAY ALERT
                                                    </div>
                                                )}
                                                <div className="space-y-3">
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-black text-sm text-foreground">{timer.vehicle}</span>
                                                        <span className="text-[10px] font-bold text-muted-foreground uppercase">{timer.isEV ? '⚡ EV Spot' : 'Standard'}</span>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-2 text-[10px] font-bold text-muted-foreground uppercase">
                                                        <div>Time In: <span className="text-foreground">{timer.timeIn}</span></div>
                                                        <div>Duration: <span className="text-foreground">{Math.floor(timer.durationMinutes/60)}h {timer.durationMinutes%60}m</span></div>
                                                        <div className="col-span-2">Limit: <span className="text-foreground">{Math.floor(timer.limitMinutes/60)}h</span></div>
                                                    </div>
                                                </div>

                                                <div className="mt-4 pt-4 border-t flex items-center justify-between">
                                                    <span className={cn("text-xs font-black", isOverstay ? "text-red-500" : "text-primary")}>
                                                        {isOverstay ? `Overstay: +${Math.abs(remaining)}m` : `${remaining}m left`}
                                                    </span>
                                                    <Button
                                                        size="sm"
                                                        onClick={() => handleExtendTimer(timer.id)}
                                                        className="h-8 text-[9px] uppercase font-black tracking-widest px-3 rounded-lg"
                                                    >
                                                        +60 Min
                                                    </Button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </Card>
                        </div>
                    )}

                    {activeTab === 'planner' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 bg-white p-8 rounded-3xl border border-border shadow-sm">
                            <h3 className="text-2xl font-black tracking-tight uppercase">AI Spatial Planner</h3>
                            <AIPlanner />
                        </div>
                    )}

                    {activeTab === 'tickets' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div>
                                    <h3 className="text-2xl font-black tracking-tight uppercase">Ticket Control Hub</h3>
                                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Global ticket correction & dispute resolution</p>
                                </div>
                                <Button className="h-10 rounded-xl font-black uppercase text-[10px] tracking-widest bg-primary text-white hover:bg-primary/95">Export Tickets <Filter className="w-3 h-3 ml-2" /></Button>
                            </header>

                            {/* Ticket filters (Module 5) */}
                            <Card className="p-5 bg-white border border-border grid grid-cols-1 sm:grid-cols-3 gap-4 shadow-sm rounded-2xl">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Search Query</label>
                                    <Input
                                        placeholder="Search by Vehicle or Booking ID..."
                                        value={ticketSearchQuery}
                                        onChange={(e) => setTicketSearchQuery(e.target.value)}
                                        className="h-10 rounded-xl"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Status Filter</label>
                                    <select
                                        value={statusFilter}
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                        className="w-full h-10 px-3 border border-input bg-card rounded-xl text-xs font-bold outline-none"
                                    >
                                        <option value="all">All statuses</option>
                                        <option value="completed">Completed</option>
                                        <option value="upcoming">Upcoming</option>
                                        <option value="cancelled">Cancelled</option>
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Vehicle Type</label>
                                    <select
                                        value={vehicleFilter}
                                        onChange={(e) => setVehicleFilter(e.target.value)}
                                        className="w-full h-10 px-3 border border-input bg-card rounded-xl text-xs font-bold outline-none"
                                    >
                                        <option value="all">All Vehicles</option>
                                        <option value="car">Cars Only</option>
                                        <option value="bike">Bikes Only</option>
                                    </select>
                                </div>
                            </Card>

                            <div className="grid grid-cols-1 gap-4">
                                {lotHistory.slice().reverse().map((ticket) => (
                                    <Card key={ticket.id} className="p-4 border-border hover:border-primary/30 transition-all flex flex-col md:flex-row items-center justify-between gap-4 group bg-white">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center text-primary group-hover:bg-primary/10 transition-colors">
                                                <Ticket className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-black text-sm uppercase">#{ticket.id.slice(-6).toUpperCase()}</span>
                                                    <Badge variant="secondary" className="text-[10px] font-black uppercase bg-success/10 text-success border-0">Paid</Badge>
                                                </div>
                                                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                                                    {ticket.vehicle?.number} • {ticket.slot?.name}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-10">
                                            <div className="text-right">
                                                <p className="text-[10px] font-black text-muted-foreground uppercase">Amount</p>
                                                <p className="font-black text-primary">₹{ticket.amount?.toFixed(2)}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[10px] font-black text-muted-foreground uppercase">Start Time</p>
                                                <p className="text-xs font-bold">{new Date(ticket.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button size="icon" variant="outline" className="rounded-xl border-2 hover:border-destructive hover:text-destructive" onClick={() => handleCancelTicket(ticket.id)}>
                                                    <XCircle className="w-4 h-4" />
                                                </Button>
                                                <Button size="icon" variant="outline" className="rounded-xl border-2 hover:border-success hover:text-success">
                                                    <Edit2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'personnel' && <DriverManagement />}

                    {activeTab === 'finance' && (
                        <div className="space-y-8 bg-white p-8 rounded-3xl border border-border">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-xl font-black tracking-tight uppercase">Live Yield Control</h3>
                                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest mt-1">Real-time revenue monitoring per node</p>
                                </div>
                                <div className="p-3 bg-primary/5 border border-primary/20 rounded-2xl flex items-center gap-4">
                                    <div className="text-right">
                                        <p className="text-[10px] font-black text-gray-400 uppercase">Today's Revenue</p>
                                        <p className="text-xl font-black text-primary">₹{totalRevenue.toLocaleString()}</p>
                                    </div>
                                    <TrendingUp className="w-6 h-6 text-success" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <Card className="p-6 border-2 bg-slate-900 text-white space-y-4 shadow-2xl overflow-hidden relative group">
                                    <div className="flex items-center gap-2 mb-2">
                                        <ArrowUpRight className="w-4 h-4 text-success" />
                                        <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Revenue Target</span>
                                    </div>
                                    <h4 className="text-4xl font-black tracking-tighter">84%</h4>
                                    <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                                        <motion.div initial={{ width: 0 }} animate={{ width: '84%' }} className="h-full bg-success" />
                                    </div>
                                    <p className="text-[10px] font-bold opacity-60">₹1,42,000 / ₹1,70,000 goal</p>
                                    <DollarSign className="absolute -bottom-10 -right-10 w-32 h-32 opacity-10 group-hover:scale-110 transition-transform" />
                                </Card>

                                <Card className="p-6 border-border bg-white flex flex-col justify-between">
                                    <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-4">Unpaid Disputes</h4>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-3xl font-black text-destructive">04</span>
                                        <span className="text-[10px] font-bold text-muted-foreground">tickets flagged</span>
                                    </div>
                                    <Button variant="link" onClick={() => setActiveTab('tickets')} className="text-primary font-black uppercase text-[10px] tracking-widest p-0 h-auto justify-start mt-4">Resolve Now <ChevronRight className="w-3 h-3 ml-1" /></Button>
                                </Card>

                                <Card className="p-6 border-border bg-white flex flex-col justify-between">
                                    <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-4">Refund Requests</h4>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-3xl font-black text-amber-500">01</span>
                                        <span className="text-[10px] font-bold text-muted-foreground">Awaiting approval</span>
                                    </div>
                                    <Button variant="link" onClick={() => setActiveTab('tickets')} className="text-primary font-black uppercase text-[10px] tracking-widest p-0 h-auto justify-start mt-4">Open Ledger <ChevronRight className="w-3 h-3 ml-1" /></Button>
                                </Card>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* OTP Confirmation Modal for Dangerous Actions (Module 5) */}
            <AnimatePresence>
                {showOtpModal && (
                    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                            onClick={() => setShowOtpModal(false)}
                        />
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="relative w-full max-w-sm bg-white border border-border rounded-3xl p-6 shadow-2xl z-10 space-y-4 text-center"
                        >
                            <div className="space-y-2">
                                <span className="bg-red-500/10 text-red-600 text-xs font-black px-3 py-1 rounded-full uppercase tracking-widest">Security override</span>
                                <h3 className="text-lg font-black tracking-tight pt-2">Soft Delete Confirmation</h3>
                                <p className="text-xs text-muted-foreground">
                                    To confirm terminating parking slot #{ticketToCancel?.slice(-6).toUpperCase()}, please enter the manager security override OTP.
                                </p>
                                <p className="text-xs font-bold text-primary animate-pulse">
                                    (DEMO CODE: Enter <span className="underline">1234</span> to authenticate)
                                </p>
                            </div>

                            <div className="space-y-4">
                                <Input
                                    type="text"
                                    placeholder="Enter 4-digit code"
                                    value={otpCode}
                                    onChange={(e) => setOtpCode(e.target.value)}
                                    maxLength={4}
                                    className="h-12 text-center text-lg font-mono tracking-widest rounded-xl"
                                />

                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        onClick={() => setShowOtpModal(false)}
                                        className="flex-1 h-12 font-bold rounded-xl text-xs uppercase"
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleVerifyOtp}
                                        className="flex-1 h-12 font-bold rounded-xl text-xs uppercase bg-red-600 text-white hover:bg-red-700"
                                    >
                                        Verify & Terminate
                                    </Button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

const cn = (...classes: any[]) => classes.filter(Boolean).join(' ');
