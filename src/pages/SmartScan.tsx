import { useNavigate } from 'react-router-dom';
import { LPRScanner } from '@/components/parking/LPRScanner';
import { useParking } from '@/contexts/ParkingContext';
import { useToast } from '@/hooks/use-toast';

export default function SmartScan() {
    const navigate = useNavigate();
    const { toast } = useToast();
    const { setVehicles, setSelectedVehicle, user } = useParking();

    const handleScan = (plateNumber: string) => {
        const newVehicle = {
            id: `veh_${Date.now()}`,
            user_id: user?.id || 'demo',
            number: plateNumber,
            type: 'car' as const,
            created_at: new Date().toISOString()
        };

        setVehicles((prev) => [newVehicle, ...prev]);
        setSelectedVehicle(newVehicle);

        toast({
            title: "Vehicle Link Successful",
            description: `${plateNumber} has been added to your profile.`,
        });

        // Navigate to Find Parking so they can book immediately
        navigate('/find-parking');
    };

    return (
        <LPRScanner
            onScan={handleScan}
            onClose={() => navigate(-1)}
        />
    );
}
