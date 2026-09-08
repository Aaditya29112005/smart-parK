import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PolygonPoint } from '@/types/rental';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { MapPin, RefreshCw, Check, Info, Layers, Car, Maximize } from 'lucide-react';

interface MapPolygonDrawerProps {
  onPointsChange: (points: PolygonPoint[], areaSqFt: number, estimatedCapacity: number) => void;
  initialPoints?: PolygonPoint[];
}

export function MapPolygonDrawer({ onPointsChange, initialPoints = [] }: MapPolygonDrawerProps) {
  const [points, setPoints] = useState<{ x: number; y: number }[]>([
    { x: 120, y: 100 },
    { x: 380, y: 100 },
    { x: 380, y: 280 },
    { x: 120, y: 280 }
  ]);
  const canvasRef = useRef<HTMLDivElement>(null);

  const calculateAreaAndCapacity = (pts: { x: number; y: number }[]) => {
    if (pts.length < 3) return { area: 0, capacity: 0 };
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const j = (i + 1) % pts.length;
      area += pts[i].x * pts[j].y;
      area -= pts[j].x * pts[i].y;
    }
    const pixelArea = Math.abs(area / 2);
    const sqFt = Math.round(pixelArea * 1.8);
    const capacity = Math.max(1, Math.floor(sqFt / 180));
    return { area: sqFt, capacity };
  };

  const { area: currentSqFt, capacity: currentCapacity } = calculateAreaAndCapacity(points);

  useEffect(() => {
    const geoPoints: PolygonPoint[] = points.map(p => ({
      lat: 12.9716 + (p.y / 10000),
      lng: 77.5946 + (p.x / 10000)
    }));
    onPointsChange(geoPoints, currentSqFt, currentCapacity);
  }, [points]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);
    
    if (points.length >= 6) {
      setPoints([{ x, y }]);
    } else {
      setPoints(prev => [...prev, { x, y }]);
    }
  };

  const handleReset = () => {
    setPoints([
      { x: 120, y: 100 },
      { x: 380, y: 100 },
      { x: 380, y: 280 },
      { x: 120, y: 280 }
    ]);
  };

  return (
    <div className="space-y-4">
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 p-3 rounded-2xl shadow-sm">
        <div className="flex items-center gap-3">
          <Badge className="bg-indigo-50 text-indigo-700 border-indigo-200 text-xs font-bold px-2.5 py-1">
            Interactive Polygon Map Drawer
          </Badge>
          <span className="text-xs text-slate-500 font-medium">Click anywhere to place boundary points</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={handleReset}
            className="h-8 text-xs text-slate-600 hover:text-slate-900"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1" /> Reset Polygon
          </Button>
        </div>
      </div>

      {/* Canvas Map Surface */}
      <div
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="relative w-full h-[320px] bg-slate-100 border border-slate-200 rounded-3xl overflow-hidden cursor-crosshair group shadow-inner"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(0,0,0,0.06) 1px, transparent 0)`,
          backgroundSize: '24px 24px'
        }}
      >
        {/* Map Grid Background Simulation */}
        <div className="absolute inset-0 opacity-30 pointer-events-none bg-[url('https://images.unsplash.com/photo-1524661135-423995f22d0b?w=1200&auto=format&fit=crop&q=80')] bg-cover bg-center" />

        {/* SVG Drawing Polygon */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {points.length > 1 && (
            <polygon
              points={points.map(p => `${p.x},${p.y}`).join(' ')}
              fill="rgba(16, 185, 129, 0.2)"
              stroke="#059669"
              strokeWidth="2.5"
              strokeDasharray="6,4"
            />
          )}

          {points.length >= 4 && (
            <line
              x1={points[0].x + (points[1].x - points[0].x) / 2}
              y1={points[0].y + (points[1].y - points[0].y) / 2}
              x2={points[3].x + (points[2].x - points[3].x) / 2}
              y2={points[3].y + (points[2].y - points[3].y) / 2}
              stroke="rgba(0,0,0,0.3)"
              strokeWidth="1.5"
              strokeDasharray="4,4"
            />
          )}
        </svg>

        {/* Interactive Point Markers */}
        {points.map((p, idx) => (
          <motion.div
            key={idx}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute w-6 h-6 -ml-3 -mt-3 rounded-full bg-emerald-600 text-white font-black text-[10px] flex items-center justify-center border-2 border-white shadow-md pointer-events-none z-10"
            style={{ left: p.x, top: p.y }}
          >
            {idx + 1}
          </motion.div>
        ))}

        {/* Entry / Exit Point Indicator */}
        {points.length >= 2 && (
          <div
            className="absolute px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-extrabold shadow-md pointer-events-none z-10 -ml-8 -mt-6"
            style={{ left: (points[0].x + points[1].x) / 2, top: (points[0].y + points[1].y) / 2 }}
          >
            🚪 Entry & Exit
          </div>
        )}
      </div>

      {/* Realtime Calculated Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <Card className="p-3.5 bg-white border-slate-200 rounded-2xl shadow-sm">
          <p className="text-[10px] uppercase font-bold text-slate-500">Total Calculated Area</p>
          <p className="text-base font-black text-emerald-600 mt-0.5">{currentSqFt} sq.ft</p>
        </Card>

        <Card className="p-3.5 bg-white border-slate-200 rounded-2xl shadow-sm">
          <p className="text-[10px] uppercase font-bold text-slate-500">Estimated Vehicle Capacity</p>
          <p className="text-base font-black text-indigo-600 mt-0.5 flex items-center gap-1.5">
            <Car className="w-4 h-4" />
            {currentCapacity} Vehicles
          </p>
        </Card>

        <Card className="col-span-2 sm:col-span-1 p-3.5 bg-white border-slate-200 rounded-2xl shadow-sm flex items-center gap-2">
          <Info className="w-4 h-4 text-indigo-600 shrink-0" />
          <p className="text-[11px] text-slate-600 font-medium">Boundary automatically maps onto Smart Park GPS grid.</p>
        </Card>
      </div>
    </div>
  );
}
