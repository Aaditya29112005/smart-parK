import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Building2,
    Users,
    DollarSign,
    TrendingUp,
    Shield,
    BarChart3,
    Activity,
    LogOut,
    Lock,
    Settings,
    MapPin,
    Plus,
    FileText,
    Percent,
    Sliders,
    Sparkles,
    Briefcase
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useParking } from '@/contexts/ParkingContext';
import { AIPlanner } from '@/components/admin/AIPlanner';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts';

export default function ClientDashboard() {
    const navigate = useNavigate();
    const { toast } = useToast();
    const { parkingLots, updateParkingLot } = useParking();
    const [activeTab, setActiveTab] = useState('overview');

    // State for manager management
    const [managers, setManagers] = useState([
        { id: 'm1', name: 'Rakesh Roshan', email: 'rakesh@smartpark.com', location: 'Phoenix Market City' },
        { id: 'm2', name: 'Sanjay Dutt', email: 'sanjay@smartpark.com', location: 'Seasons Mall' },
    ]);
    const [newManagerName, setNewManagerName] = useState('');
    const [newManagerEmail, setNewManagerEmail] = useState('');
    const [newManagerLocation, setNewManagerLocation] = useState('Phoenix Market City');

    // Pricing rates local edit state
    const [selectedLotId, setSelectedLotId] = useState('loc-1');
    const selectedLot = parkingLots.find(l => l.id === selectedLotId) || parkingLots[0];
    const [editHourly, setEditHourly] = useState(selectedLot?.pricing?.hourly || 40);
    const [editDaily, setEditDaily] = useState(selectedLot?.pricing?.daily || 300);

    // Payout simulator states
    const [withdrawalAmount, setWithdrawalAmount] = useState('15000');
    const [commissionPercent, setCommissionPercent] = useState(15); // Default 15% platform fee

    const handleAddManager = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newManagerName || !newManagerEmail) return;
        const newM = {
            id: `m-${Date.now()}`,
            name: newManagerName,
            email: newManagerEmail,
            location: newManagerLocation
        };
        setManagers([...managers, newM]);
        setNewManagerName('');
        setNewManagerEmail('');
        toast({ title: "Manager Appointed", description: `${newManagerName} has been assigned to ${newManagerLocation}.` });
    };

    const handleUpdatePricing = () => {
        if (!selectedLot) return;
        const updated = {
            ...selectedLot,
            pricing: {
                ...selectedLot.pricing,
                hourly: editHourly,
                daily: editDaily
            }
        };
        updateParkingLot(updated as any);
        toast({ title: "Pricing Updated", description: `Rates for ${selectedLot.name} adjusted successfully.` });
    };

    const handleLogout = () => {
        localStorage.removeItem('is_client');
        toast({ title: "Client Logout", description: "Successfully logged out of business hub." });
        navigate('/admin/login');
    };

    // Payout split calculations
    const amt = parseFloat(withdrawalAmount) || 0;
    const commFee = (amt * commissionPercent) / 100;
    const finalPayout = amt - commFee;

    return (
        <div className="min-h-screen bg-[#f8fafc] flex flex-col md:flex-row">
            {/* Sidebar */}
            <aside className="w-full md:w-72 bg-card border-r border-border flex flex-col z-50">
                <div className="p-8">
                    <div className="flex items-center gap-3 mb-10">
                        <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-md">
                            <Building2 className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-lg font-black tracking-tighter leading-none">BUSINESS HUB</h1>
                            <span className="text-[10px] text-indigo-600 font-bold uppercase tracking-widest leading-none">Owner Dashboard</span>
                        </div>
                    </div>

                    <nav className="space-y-1">
                        {[
                            { id: 'overview', label: 'Business Stats', icon: BarChart3 },
                            { id: 'rental-mgmt', label: 'Rental Management', icon: Briefcase },
                            { id: 'ai-planner', label: 'AI Parking Planner', icon: Sparkles },
                            { id: 'managers', label: 'Manage Managers', icon: Users },
                            { id: 'pricing', label: 'Rates & Pricing', icon: Sliders },
                            { id: 'finance', label: 'Payouts & Settlement', icon: DollarSign },
                        ].map((item) => (
                            <Button
                                key={item.id}
                                variant="ghost"
                                onClick={() => setActiveTab(item.id)}
                                className={`w-full justify-start gap-3 h-12 transition-all ${
                                    activeTab === item.id
                                        ? "bg-indigo-50 text-indigo-600 border-r-4 border-indigo-600 rounded-none font-bold"
                                        : "text-muted-foreground hover:text-foreground font-medium"
                                }`}
                            >
                                <item.icon className="w-5 h-5" />
                                <span>{item.label}</span>
                            </Button>
                        ))}
                    </nav>
                </div>

                <div className="mt-auto p-4 border-t border-border bg-muted/30">
                    <div className="flex items-center gap-3 mb-4 p-2 bg-background rounded-lg border border-border">
                        <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 font-black text-xs">
                            OW
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <p className="text-xs font-black truncate">SmartPark Partner</p>
                            <p className="text-[10px] text-muted-foreground truncate">Client ID: partner_99</p>
                        </div>
                    </div>
                    <Button
                        variant="destructive"
                        size="sm"
                        className="w-full h-10 font-black uppercase tracking-widest text-[10px] bg-red-600 hover:bg-red-700"
                        onClick={handleLogout}
                    >
                        <LogOut className="w-3 h-3 mr-2" />
                        Log out
                    </Button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto">
                <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-border px-8 h-20 flex items-center justify-between">
                    <h2 className="text-xl font-black capitalize tracking-tight text-foreground">
                        {activeTab.replace('-', ' ')} <span className="text-indigo-600 italic">Workstation</span>
                    </h2>
                </header>

                <div className="p-8 max-w-[1600px] mx-auto space-y-8">
                    {activeTab === 'overview' && (
                        <div className="space-y-8">
                            {/* Summary widgets */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <Card className="p-6 bg-white border border-border">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest block mb-1">Company Net Yield</span>
                                            <h3 className="text-3xl font-black text-foreground">₹2,84,500</h3>
                                        </div>
                                        <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center text-green-600">
                                            <TrendingUp className="w-5 h-5" />
                                        </div>
                                    </div>
                                </Card>
                                <Card className="p-6 bg-white border border-border">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest block mb-1">Total Parking Slots</span>
                                            <h3 className="text-3xl font-black text-foreground">1,250</h3>
                                        </div>
                                        <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
                                            <MapPin className="w-5 h-5" />
                                        </div>
                                    </div>
                                </Card>
                                <Card className="p-6 bg-white border border-border">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest block mb-1">Active Managers</span>
                                            <h3 className="text-3xl font-black text-foreground">{managers.length} Assigned</h3>
                                        </div>
                                        <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
                                            <Users className="w-5 h-5" />
                                        </div>
                                    </div>
                                </Card>
                            </div>

                            <Card className="p-8 bg-white border border-border">
                                <h3 className="text-lg font-black tracking-tight uppercase mb-6">Multi-location Performance Analyzer</h3>
                                <div className="h-[350px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={[
                                            { date: 'Mon', phoenix: 24000, seasons: 18000 },
                                            { date: 'Tue', phoenix: 32000, seasons: 21000 },
                                            { date: 'Wed', phoenix: 28000, seasons: 22000 },
                                            { date: 'Thu', phoenix: 38000, seasons: 29000 },
                                            { date: 'Fri', phoenix: 48000, seasons: 36000 },
                                            { date: 'Sat', phoenix: 55000, seasons: 42000 },
                                            { date: 'Sun', phoenix: 46000, seasons: 38000 },
                                        ]}>
                                            <defs>
                                                <linearGradient id="colorPhoenix" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                                </linearGradient>
                                                <linearGradient id="colorSeasons" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                                                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                            <XAxis dataKey="date" fontSize={11} fontWeight="bold" />
                                            <YAxis fontSize={11} fontWeight="bold" />
                                            <Tooltip />
                                            <Area type="monotone" name="Phoenix Market City" dataKey="phoenix" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorPhoenix)" />
                                            <Area type="monotone" name="Seasons Mall" dataKey="seasons" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorSeasons)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </Card>
                        </div>
                    )}

                    {activeTab === 'ai-planner' && <AIPlanner />}

                    {activeTab === 'managers' && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <Card className="lg:col-span-2 p-6 bg-white border border-border">
                                <h3 className="text-lg font-black tracking-tight mb-6 uppercase">Appointed Managers</h3>
                                <div className="space-y-4">
                                    {managers.map(m => (
                                        <div key={m.id} className="p-4 bg-muted/40 rounded-2xl flex items-center justify-between border border-border">
                                            <div>
                                                <h4 className="font-bold text-sm text-foreground">{m.name}</h4>
                                                <p className="text-xs text-muted-foreground">{m.email}</p>
                                            </div>
                                            <div className="text-right">
                                                <span className="bg-indigo-100 text-indigo-700 text-[10px] font-black uppercase px-3 py-1 rounded-full">{m.location}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>

                            <Card className="p-6 bg-white border border-border">
                                <h3 className="text-lg font-black tracking-tight mb-6 uppercase">Appoint New Manager</h3>
                                <form onSubmit={handleAddManager} className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-muted-foreground uppercase">Full Name</label>
                                        <Input
                                            value={newManagerName}
                                            onChange={(e) => setNewManagerName(e.target.value)}
                                            placeholder="Enter full name"
                                            className="rounded-xl"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-muted-foreground uppercase">Email Address</label>
                                        <Input
                                            type="email"
                                            value={newManagerEmail}
                                            onChange={(e) => setNewManagerEmail(e.target.value)}
                                            placeholder="manager@smartpark.com"
                                            className="rounded-xl"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-muted-foreground uppercase">Assigned Location</label>
                                        <select
                                            value={newManagerLocation}
                                            onChange={(e) => setNewManagerLocation(e.target.value)}
                                            className="w-full h-11 px-3 border border-input bg-card rounded-xl text-sm font-bold outline-none"
                                        >
                                            {parkingLots.map(l => (
                                                <option key={l.id} value={l.name}>{l.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <Button type="submit" className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-bold uppercase tracking-widest text-xs text-white">
                                        Appoint Manager
                                    </Button>
                                </form>
                            </Card>
                        </div>
                    )}

                    {activeTab === 'pricing' && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <Card className="lg:col-span-2 p-6 bg-white border border-border">
                                <h3 className="text-lg font-black tracking-tight mb-6 uppercase">Select Parking Zone</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {parkingLots.map(l => (
                                        <div
                                            key={l.id}
                                            onClick={() => {
                                                setSelectedLotId(l.id);
                                                setEditHourly(l.pricing?.hourly || l.price || 30);
                                                setEditDaily(l.pricing?.daily || 200);
                                            }}
                                            className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                                                selectedLotId === l.id
                                                    ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                                                    : 'border-border bg-card'
                                            }`}
                                        >
                                            <h4 className="font-bold text-sm text-foreground">{l.name}</h4>
                                            <p className="text-xs text-muted-foreground mb-3">{l.address}</p>
                                            <div className="flex gap-4 text-xs font-black text-indigo-600">
                                                <span>Hourly: ₹{l.pricing?.hourly || l.price || 30}</span>
                                                <span>Daily: ₹{l.pricing?.daily || 250}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>

                            <Card className="p-6 bg-white border border-border">
                                <h3 className="text-lg font-black tracking-tight mb-6 uppercase">Adjust Rates</h3>
                                <div className="space-y-4">
                                    <div>
                                        <h4 className="font-bold text-xs uppercase text-muted-foreground mb-1">Target Lot</h4>
                                        <p className="font-black text-sm text-foreground">{selectedLot?.name}</p>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-muted-foreground uppercase">Hourly Base Rate (₹)</label>
                                        <Input
                                            type="number"
                                            value={editHourly}
                                            onChange={(e) => setEditHourly(Number(e.target.value))}
                                            className="rounded-xl"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-muted-foreground uppercase">Daily Flat Rate (₹)</label>
                                        <Input
                                            type="number"
                                            value={editDaily}
                                            onChange={(e) => setEditDaily(Number(e.target.value))}
                                            className="rounded-xl"
                                        />
                                    </div>
                                    <Button onClick={handleUpdatePricing} className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-bold uppercase tracking-widest text-xs text-white">
                                        Apply Pricing
                                    </Button>
                                </div>
                            </Card>
                        </div>
                    )}

                    {activeTab === 'rental-mgmt' && (
                        <div className="space-y-6">
                            <Card className="p-8 border-none shadow-sm rounded-3xl bg-card">
                                <div className="flex items-center justify-between mb-6">
                                    <div>
                                        <h3 className="text-xl font-black tracking-tight">Rental Parking Management</h3>
                                        <p className="text-xs text-muted-foreground">Monetize unused commercial spots via the Smart Park Rental Marketplace.</p>
                                    </div>
                                    <Button onClick={() => navigate('/rental-parking/host/create')} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl">
                                        + List New Rental Spot
                                    </Button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                    <div className="p-5 bg-slate-900 text-white rounded-2xl">
                                        <p className="text-[10px] font-bold uppercase text-slate-400">Total Rental Earnings</p>
                                        <p className="text-2xl font-black text-emerald-400 mt-1">₹42,800</p>
                                    </div>
                                    <div className="p-5 bg-slate-900 text-white rounded-2xl">
                                        <p className="text-[10px] font-bold uppercase text-slate-400">Active Listed Spots</p>
                                        <p className="text-2xl font-black text-indigo-400 mt-1">4 Spaces</p>
                                    </div>
                                    <div className="p-5 bg-slate-900 text-white rounded-2xl">
                                        <p className="text-[10px] font-bold uppercase text-slate-400">Average Occupancy</p>
                                        <p className="text-2xl font-black text-amber-400 mt-1">86%</p>
                                    </div>
                                </div>

                                <Button onClick={() => navigate('/rental-parking/host/dashboard')} className="w-full bg-slate-900 text-white hover:bg-slate-800 font-bold text-xs rounded-xl h-11">
                                    Open Full Host Console & Payouts →
                                </Button>
                            </Card>
                        </div>
                    )}

                    {activeTab === 'finance' && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <Card className="lg:col-span-2 p-6 bg-white border border-border">
                                <h3 className="text-lg font-black tracking-tight mb-6 uppercase">Settlement History & Invoices</h3>
                                <div className="space-y-3">
                                    {[
                                        { id: 'set_101', date: '2026-07-15', gross: '₹12,400', platformFee: '₹1,860', net: '₹10,540', status: 'Settled' },
                                        { id: 'set_102', date: '2026-07-22', gross: '₹18,500', platformFee: '₹2,775', net: '₹15,725', status: 'Settled' },
                                        { id: 'set_103', date: '2026-07-25', gross: '₹9,800', platformFee: '₹1,470', net: '₹8,330', status: 'Processing' },
                                    ].map(s => (
                                        <div key={s.id} className="p-4 bg-muted/40 rounded-2xl flex items-center justify-between border border-border text-xs font-bold">
                                            <div>
                                                <h4 className="font-bold text-sm text-foreground">Invoice #{s.id}</h4>
                                                <p className="text-[10px] text-muted-foreground">Generated on {s.date}</p>
                                            </div>
                                            <div className="flex gap-8 text-right">
                                                <div>
                                                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Gross</span>
                                                    <span>{s.gross}</span>
                                                </div>
                                                <div>
                                                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Platform Commission ({commissionPercent}%)</span>
                                                    <span className="text-red-500">{s.platformFee}</span>
                                                </div>
                                                <div>
                                                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Payout Net</span>
                                                    <span className="text-green-600">{s.net}</span>
                                                </div>
                                                <div>
                                                    <Button variant="outline" size="sm" onClick={() => toast({ title: "Invoice Downloaded", description: `PDF invoice for ${s.id} has been saved.` })} className="rounded-lg h-8">PDF</Button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>

                            <Card className="p-6 bg-white border border-border">
                                <h3 className="text-lg font-black tracking-tight mb-6 uppercase flex items-center gap-2"><Percent className="w-5 h-5 text-indigo-600" /> Revenue Split Simulator</h3>
                                <div className="space-y-4 text-xs font-bold">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-muted-foreground uppercase">Platform commission fee (%)</label>
                                        <Input
                                            type="number"
                                            value={commissionPercent}
                                            onChange={(e) => setCommissionPercent(Number(e.target.value))}
                                            max="50"
                                            className="rounded-xl"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-muted-foreground uppercase">Settlement Request Amount (₹)</label>
                                        <Input
                                            type="number"
                                            value={withdrawalAmount}
                                            onChange={(e) => setWithdrawalAmount(e.target.value)}
                                            className="rounded-xl"
                                        />
                                    </div>
                                    
                                    <div className="pt-4 border-t space-y-2 text-sm font-black">
                                        <div className="flex justify-between text-muted-foreground">
                                            <span>Gross Amount:</span> <span className="text-foreground">₹{amt.toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between text-red-500">
                                            <span>Platform Fee ({commissionPercent}%):</span> <span>-₹{commFee.toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between text-green-600 text-base pt-2 border-t border-dashed">
                                            <span>Net Settlement Payout:</span> <span>₹{finalPayout.toLocaleString()}</span>
                                        </div>
                                    </div>

                                    <Button onClick={() => toast({ title: "Settlement Initiated", description: `Transferring ₹${finalPayout} to your linked bank account.` })} className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-bold uppercase tracking-widest text-xs text-white">
                                        Request Transfer
                                    </Button>
                                </div>
                            </Card>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
