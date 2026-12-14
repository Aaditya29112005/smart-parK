import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { History as HistoryIcon, Car, Calendar, XCircle } from 'lucide-react';
import { MobileLayout } from '@/components/layout/MobileLayout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HistoryCard } from '@/components/parking/HistoryCard';
import { useParking } from '@/contexts/ParkingContext';
import { format } from 'date-fns';

export default function HistoryPage() {
  const navigate = useNavigate();
  const { history, bookings, cancelBooking } = useParking();

  const upcomingBookings = bookings.filter(b => b.status === 'upcoming');

  const totalSpent = history.reduce((acc, s) => acc + (s.amount || 0), 0);
  const totalSessions = history.length;

  return (
    <MobileLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-14 space-y-6">
        {/* Architectural Header + KPI Row */}
        <div className="card-border-beam rounded-3xl gradient-midnight-blue text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border border-blue-950/60 shadow-xl">
          <div>
            <p className="font-spec text-[11px] uppercase tracking-[0.14em] text-blue-200">
              SYS.LEDGER // ACTIVITY
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">Parking History</h1>
            <p className="text-blue-100/80 text-xs sm:text-sm mt-1">
              View past parking receipts and manage upcoming reservations
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 sm:min-w-[260px]">
            <div className="text-center">
              <p className="text-2xl font-extrabold tabular-nums">{totalSessions}</p>
              <p className="text-[11px] font-medium text-blue-200">Total Sessions</p>
            </div>
            <div className="text-center border-l border-white/15 pl-4">
              <p className="text-2xl font-extrabold text-emerald-300 tabular-nums">₹{totalSpent.toFixed(0)}</p>
              <p className="text-[11px] font-medium text-blue-200">Total Spent</p>
            </div>
          </div>
        </div>

        {/* Tabs & 2-Column Content */}
        <Tabs defaultValue="history" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2 mb-6">
            <TabsTrigger value="history">Past Sessions ({history.length})</TabsTrigger>
            <TabsTrigger value="upcoming">Upcoming ({upcomingBookings.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="history">
            {history.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-4">
                {history.map((session, index) => (
                  <HistoryCard key={session.id} session={session} index={index} />
                ))}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="p-8 text-center">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <HistoryIcon className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">No History Yet</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Start parking to see your history here
                  </p>
                  <Button variant="default" onClick={() => navigate('/home')}>
                    <Car className="w-4 h-4 mr-2" />
                    Start Parking
                  </Button>
                </Card>
              </motion.div>
            )}
          </TabsContent>

          <TabsContent value="upcoming">
            {upcomingBookings.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-4">
                {upcomingBookings.map((booking, index) => (
                  <motion.div
                    key={booking.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.06 }}
                  >
                    <Card className="card-border-beam p-4 border-l-4 border-l-primary relative overflow-hidden">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-bold text-lg">{booking.location_name}</h3>
                          <p className="text-xs text-muted-foreground">{booking.location_address}</p>
                        </div>
                        <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                          Upcoming
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 gap-2 my-3 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="w-4 h-4 text-primary" />
                          <span className="text-foreground font-medium">{format(new Date(booking.start_time), 'MMM d, p')}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Car className="w-4 h-4 text-primary" />
                          <span className="text-foreground font-medium">{booking.vehicle_number}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-border/50">
                        <div className="text-sm">
                          <span className="text-muted-foreground">Total: </span>
                          <span className="font-bold">₹{booking.total_price}</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive h-8 px-2"
                          onClick={() => cancelBooking(booking.id)}
                        >
                          <XCircle className="w-4 h-4 mr-1" /> Cancel
                        </Button>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">No Upcoming Bookings</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Schedule a parking spot in advance to save time!
                </p>
                <Button variant="outline" onClick={() => navigate('/find-parking')}>
                  Find Parking
                </Button>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </MobileLayout>
  );
}
