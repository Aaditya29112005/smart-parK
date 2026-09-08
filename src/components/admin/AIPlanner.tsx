import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Map, Layers, FileText, CheckCircle2, ChevronRight, AlertCircle, RefreshCw, Zap, Trash2, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';

export function AIPlanner() {
    const { toast } = useToast();
    const [plannerMode, setPlannerMode] = useState<'upload' | 'draw'>('upload');
    const [isProcessing, setIsProcessing] = useState(false);
    const [step, setStep] = useState(1);

    // Option A: Upload states
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [detectionFilters, setDetectionFilters] = useState({
        roads: true,
        gates: true,
        lines: true,
        deadSpace: true
    });

    // Option B: Draw states
    const [points, setPoints] = useState<{ x: number; y: number }[]>([]);
    const [polygonClosed, setPolygonClosed] = useState(false);
    const [polygonArea, setPolygonArea] = useState(0);
    const mapRef = useRef<HTMLDivElement>(null);

    // AI Calculations
    const capacityEstimate = polygonArea > 0 ? {
        car: Math.floor((polygonArea * 0.4) / 12.5),
        bike: Math.floor((polygonArea * 0.15) / 2.5),
        suv: Math.floor((polygonArea * 0.15) / 15),
        ev: Math.floor((polygonArea * 0.1) / 13),
        disabled: Math.floor((polygonArea * 0.05) / 14),
        truck: Math.floor((polygonArea * 0.05) / 30),
        loadingArea: Math.floor(polygonArea * 0.05),
        walkingArea: Math.floor(polygonArea * 0.05),
    } : { car: 120, bike: 60, suv: 40, ev: 15, disabled: 10, truck: 5, loadingArea: 150, walkingArea: 200 };

    const totalCalculatedCapacity = Object.values(capacityEstimate).reduce((a, b) => a + b, 0) - (capacityEstimate.loadingArea || 0) - (capacityEstimate.walkingArea || 0);

    const handleUploadClick = () => {
        // Trigger simulated file selection
        setIsProcessing(true);
        setStep(2);
        toast({ title: "AI Blueprint Engine", description: "Parsing CAD/Image structure... Please hold." });
        setTimeout(() => {
            setSelectedImage("https://images.unsplash.com/photo-1545454675-3531b543be5d?q=80&w=2670&auto=format&fit=crop");
            setIsProcessing(false);
            setStep(3);
            toast({ title: "Processing Complete", description: "AI detected 182 spots, 2 entries, 2 exits, and 14% dead space." });
        }, 3000);
    };

    const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (polygonClosed) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // If clicking close to the first point, close the polygon
        if (points.length >= 3) {
            const first = points[0];
            const dist = Math.sqrt(Math.pow(x - first.x, 2) + Math.pow(y - first.y, 2));
            if (dist < 20) {
                setPolygonClosed(true);
                const area = Math.floor(points.length * 900 + Math.random() * 400); // Simulated area calculation
                setPolygonArea(area);
                toast({ title: "Polygon Closed", description: `Calculated total site area: ${area} sq.m` });
                return;
            }
        }

        setPoints([...points, { x, y }]);
    };

    const resetDraw = () => {
        setPoints([]);
        setPolygonClosed(false);
        setPolygonArea(0);
    };

    return (
        <div className="space-y-8">
            {/* Toggle bar */}
            <div className="flex gap-4 p-1 bg-muted/60 rounded-2xl border w-fit">
                <Button
                    variant={plannerMode === 'upload' ? 'default' : 'ghost'}
                    onClick={() => { setPlannerMode('upload'); setStep(1); }}
                    className="rounded-xl font-bold"
                >
                    <Upload className="w-4 h-4 mr-2" /> Option A: Upload Layout
                </Button>
                <Button
                    variant={plannerMode === 'draw' ? 'default' : 'ghost'}
                    onClick={() => { setPlannerMode('draw'); resetDraw(); }}
                    className="rounded-xl font-bold"
                >
                    <Map className="w-4 h-4 mr-2" /> Option B: Draw on Map
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Visual Canvas Area */}
                <div className="lg:col-span-2 space-y-6">
                    {plannerMode === 'upload' ? (
                        <Card className="p-6 h-[480px] flex flex-col items-center justify-center relative overflow-hidden bg-white border border-border">
                            {step === 1 && (
                                <div className="text-center max-w-sm">
                                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mx-auto mb-6">
                                        <Upload className="w-8 h-8" />
                                    </div>
                                    <h4 className="text-lg font-black tracking-tight mb-2">Upload Architecture Blueprint</h4>
                                    <p className="text-sm text-muted-foreground mb-6">Upload CAD, PNG, JPG, or PDF blueprint file. Smart Park AI will instantly detect parking corridors.</p>
                                    <Button onClick={handleUploadClick} className="gradient-primary text-white px-8 rounded-xl font-bold">
                                        Select Files
                                    </Button>
                                </div>
                            )}

                            {step === 2 && (
                                <div className="text-center space-y-4">
                                    <RefreshCw className="w-10 h-10 text-primary animate-spin mx-auto" />
                                    <h4 className="text-md font-bold tracking-widest uppercase text-muted-foreground animate-pulse">Running Neural Grid Parser...</h4>
                                    <p className="text-xs text-muted-foreground">Detecting lanes, dead zones, height clearances...</p>
                                </div>
                            )}

                            {step === 3 && selectedImage && (
                                <div className="w-full h-full relative flex items-center justify-center">
                                    {/* Image display */}
                                    <img src={selectedImage} alt="detected architecture" className="w-full h-full object-cover rounded-xl" />
                                    
                                    {/* Grid SVG overlay */}
                                    <svg className="absolute inset-0 w-full h-full pointer-events-none">
                                        {/* Entry / Exit Gates */}
                                        {detectionFilters.gates && (
                                            <>
                                                <rect x="10%" y="45%" width="40" height="20" rx="4" fill="none" stroke="#22c55e" strokeWidth="3" className="animate-pulse" />
                                                <text x="10%" y="40%" fill="#22c55e" fontSize="10" fontWeight="900">ENTRY GATE</text>
                                                <rect x="85%" y="45%" width="40" height="20" rx="4" fill="none" stroke="#ef4444" strokeWidth="3" className="animate-pulse" />
                                                <text x="85%" y="40%" fill="#ef4444" fontSize="10" fontWeight="900">EXIT GATE</text>
                                            </>
                                        )}

                                        {/* Road / Traffic Flow Lines */}
                                        {detectionFilters.roads && (
                                            <>
                                                <path d="M 50,230 L 700,230" stroke="#3b82f6" strokeWidth="6" strokeDasharray="10,5" fill="none" />
                                                <path d="M 50,320 L 700,320" stroke="#3b82f6" strokeWidth="6" strokeDasharray="10,5" fill="none" />
                                            </>
                                        )}

                                        {/* Detected Slots lines */}
                                        {detectionFilters.lines && (
                                            <>
                                                {[...Array(12)].map((_, i) => (
                                                    <g key={i}>
                                                        <rect x={100 + i * 45} y="150" width="30" height="60" rx="2" fill="none" stroke="#eab308" strokeWidth="2" />
                                                        <rect x={100 + i * 45} y="260" width="30" height="60" rx="2" fill="none" stroke="#eab308" strokeWidth="2" />
                                                    </g>
                                                ))}
                                            </>
                                        )}

                                        {/* Dead space markers */}
                                        {detectionFilters.deadSpace && (
                                            <>
                                                <rect x="75%" y="10%" width="120" height="80" rx="8" fill="rgba(100,116,139,0.2)" stroke="#64748b" strokeWidth="2" strokeDasharray="5,3" />
                                                <text x="77%" y="20%" fill="#64748b" fontSize="10" fontWeight="bold">DEAD SPACE (14%)</text>
                                            </>
                                        )}
                                    </svg>

                                    {/* Action HUD Panel */}
                                    <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-md rounded-2xl p-4 flex justify-between items-center text-white border border-white/10">
                                        <div className="flex gap-2">
                                            <Button
                                                size="sm"
                                                variant={detectionFilters.roads ? 'default' : 'outline'}
                                                className={`h-8 text-[10px] font-bold uppercase rounded-lg ${detectionFilters.roads ? 'bg-blue-600 text-white' : 'border-white/20'}`}
                                                onClick={() => setDetectionFilters({ ...detectionFilters, roads: !detectionFilters.roads })}
                                            >
                                                Roads
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant={detectionFilters.gates ? 'default' : 'outline'}
                                                className={`h-8 text-[10px] font-bold uppercase rounded-lg ${detectionFilters.gates ? 'bg-green-600 text-white' : 'border-white/20'}`}
                                                onClick={() => setDetectionFilters({ ...detectionFilters, gates: !detectionFilters.gates })}
                                            >
                                                Gates
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant={detectionFilters.lines ? 'default' : 'outline'}
                                                className={`h-8 text-[10px] font-bold uppercase rounded-lg ${detectionFilters.lines ? 'bg-yellow-500 text-black' : 'border-white/20'}`}
                                                onClick={() => setDetectionFilters({ ...detectionFilters, lines: !detectionFilters.lines })}
                                            >
                                                Slots
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant={detectionFilters.deadSpace ? 'default' : 'outline'}
                                                className={`h-8 text-[10px] font-bold uppercase rounded-lg ${detectionFilters.deadSpace ? 'bg-slate-600 text-white' : 'border-white/20'}`}
                                                onClick={() => setDetectionFilters({ ...detectionFilters, deadSpace: !detectionFilters.deadSpace })}
                                            >
                                                Dead space
                                            </Button>
                                        </div>
                                        <Button size="sm" onClick={() => setStep(1)} className="bg-white/20 hover:bg-white/30 h-8 font-bold text-xs rounded-lg text-white">Re-upload</Button>
                                    </div>
                                </div>
                            )}
                        </Card>
                    ) : (
                        <Card className="p-4 space-y-4 bg-white border border-border">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h4 className="text-sm font-black uppercase tracking-wider text-muted-foreground">Google Satellite Sandbox</h4>
                                    <p className="text-xs text-muted-foreground">Click points on satellite canvas to frame custom location polygon.</p>
                                </div>
                                <div className="flex gap-2">
                                    <Button size="sm" variant="outline" onClick={resetDraw} className="h-9 rounded-xl font-bold">
                                        <RefreshCw className="w-3.5 h-3.5 mr-2" /> Reset
                                    </Button>
                                </div>
                            </div>

                            <div
                                ref={mapRef}
                                onClick={handleMapClick}
                                className="h-[380px] w-full rounded-2xl relative cursor-crosshair overflow-hidden border border-border bg-slate-900"
                                style={{
                                    backgroundImage: 'url("https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=2674&auto=format&fit=crop")',
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center'
                                }}
                            >
                                <div className="absolute inset-0 bg-black/30 pointer-events-none" />

                                {/* Draw Lines SVG */}
                                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                                    {points.length > 0 && (
                                        <g>
                                            {/* Draw Polygon Fill */}
                                            {polygonClosed && (
                                                <polygon
                                                    points={points.map(p => `${p.x},${p.y}`).join(' ')}
                                                    fill="rgba(99,102,241,0.25)"
                                                    stroke="#6366f1"
                                                    strokeWidth="3"
                                                />
                                            )}

                                            {/* Draw lines */}
                                            {!polygonClosed && points.map((p, index) => {
                                                if (index === 0) return null;
                                                const prev = points[index - 1];
                                                return (
                                                    <line
                                                        key={index}
                                                        x1={prev.x}
                                                        y1={prev.y}
                                                        x2={p.x}
                                                        y2={p.y}
                                                        stroke="#6366f1"
                                                        strokeWidth="3"
                                                    />
                                                );
                                            })}

                                            {/* Closed path preview */}
                                            {!polygonClosed && points.length >= 3 && (
                                                <line
                                                    x1={points[points.length - 1].x}
                                                    y1={points[points.length - 1].y}
                                                    x2={points[0].x}
                                                    y2={points[0].y}
                                                    stroke="#6366f1"
                                                    strokeWidth="1.5"
                                                    strokeDasharray="4,4"
                                                />
                                            )}

                                            {/* Draw Dots */}
                                            {points.map((p, index) => (
                                                <circle
                                                    key={index}
                                                    cx={p.x}
                                                    cy={p.y}
                                                    r={index === 0 ? "6" : "4"}
                                                    fill={index === 0 ? "#22c55e" : "#6366f1"}
                                                    stroke="#ffffff"
                                                    strokeWidth="2"
                                                />
                                            ))}
                                        </g>
                                    )}
                                </svg>

                                {/* Instruction overlays */}
                                <div className="absolute top-4 left-4 bg-black/85 backdrop-blur-md text-white px-4 py-2 rounded-xl text-xs border border-white/10 font-medium">
                                    {points.length === 0 ? "Click map to draw first node." : polygonClosed ? `Polygon Completed! Area: ${polygonArea} sq.m` : `Clicked Nodes: ${points.length}. Click first (green) dot to complete polygon.`}
                                </div>
                            </div>
                        </Card>
                    )}
                </div>

                {/* AI Suggestions / Reports Panel */}
                <div className="space-y-6">
                    <Card className="p-6 bg-white border border-border shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <h4 className="font-black text-sm tracking-widest text-muted-foreground uppercase flex items-center gap-2">
                                <Zap className="w-5 h-5 text-primary" /> AI Layout Suggestions
                            </h4>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest block">Total Estimated Area</span>
                                <h3 className="text-2xl font-black">{polygonArea > 0 ? `${polygonArea.toLocaleString()} sq.m` : "4,200 sq.m"}</h3>
                            </div>

                            <div>
                                <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest block mb-2">Max Capacity Suggester</span>
                                <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                                    <div className="p-2.5 bg-muted rounded-xl flex items-center justify-between">
                                        <span>🚗 Cars:</span> <span className="text-primary font-black">{capacityEstimate.car}</span>
                                    </div>
                                    <div className="p-2.5 bg-muted rounded-xl flex items-center justify-between">
                                        <span>🏍️ Bikes:</span> <span className="text-primary font-black">{capacityEstimate.bike}</span>
                                    </div>
                                    <div className="p-2.5 bg-muted rounded-xl flex items-center justify-between">
                                        <span>🚙 SUVs:</span> <span className="text-primary font-black">{capacityEstimate.suv}</span>
                                    </div>
                                    <div className="p-2.5 bg-muted rounded-xl flex items-center justify-between">
                                        <span>⚡ EVs:</span> <span className="text-amber-500 font-black">{capacityEstimate.ev}</span>
                                    </div>
                                    <div className="p-2.5 bg-muted rounded-xl flex items-center justify-between col-span-2">
                                        <span>♿ Disabled Spots:</span> <span className="text-primary font-black">{capacityEstimate.disabled}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-4 border-t space-y-2">
                                <div className="flex justify-between text-xs font-bold text-muted-foreground">
                                    <span>Emergency Exits:</span> <span className="text-foreground">2 Points (Optimal)</span>
                                </div>
                                <div className="flex justify-between text-xs font-bold text-muted-foreground">
                                    <span>Turning Radius:</span> <span className="text-foreground">5.8m (SUV Compliant)</span>
                                </div>
                                <div className="flex justify-between text-xs font-bold text-muted-foreground">
                                    <span>Road Corridor:</span> <span className="text-foreground">6.2m wide</span>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* AI Optimization Report */}
                    <Card className="p-6 bg-white border border-border shadow-sm">
                        <h4 className="font-black text-sm tracking-widest text-muted-foreground uppercase flex items-center gap-2 mb-6">
                            <FileText className="w-5 h-5 text-primary" /> AI Optimization Report
                        </h4>
                        
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-3 bg-primary/5 rounded-xl border border-primary/10">
                                <div>
                                    <span className="text-[10px] font-black uppercase text-primary tracking-widest block">Expected Daily Revenue</span>
                                    <h4 className="text-lg font-black text-foreground">₹{(totalCalculatedCapacity * 35 * 6).toLocaleString()}</h4>
                                </div>
                                <CheckCircle2 className="w-6 h-6 text-primary" />
                            </div>

                            <div>
                                <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest block mb-2">Simulated Peak Occupancy</span>
                                <div className="h-[120px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={[
                                            { hour: '08:00', load: 30 },
                                            { hour: '12:00', load: 85 },
                                            { hour: '16:00', load: 60 },
                                            { hour: '20:00', load: 95 },
                                            { hour: '23:00', load: 45 },
                                        ]}>
                                            <Tooltip />
                                            <Area type="monotone" dataKey="load" stroke="hsl(var(--primary))" strokeWidth={2} fill="rgba(99, 102, 241, 0.1)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
