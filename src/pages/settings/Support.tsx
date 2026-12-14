import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useToast } from '@/hooks/use-toast';

export default function SupportPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    toast({
      title: 'Message Sent',
      description: 'Our support team will respond within 24 hours.',
    });
    setTopic('');
    setMessage('');
  };

  return (
    <div className="min-h-screen bg-background pb-12">
      <div className="gradient-hero text-white px-4 sm:px-6 pt-6 pb-8">
        <div className="max-w-xl mx-auto">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Go back"
            onClick={() => navigate(-1)}
            className="mb-3 text-white hover:bg-white/15 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-extrabold tracking-tight">Help &amp; Support</h1>
          <p className="text-white/80 text-sm mt-1">Answers to common questions or direct support</p>
        </div>
      </div>

      <div className="max-w-xl mx-auto px-4 sm:px-6 -mt-4 space-y-6">
        <section>
          <Card className="px-4 py-1 rounded-2xl shadow-card">
            <Accordion type="single" collapsible>
              <AccordionItem value="item-1">
                <AccordionTrigger className="text-sm font-semibold">How are parking rates calculated?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm">
                  Rates are calculated hourly based on vehicle type (Car: ₹40/hr, Bike: ₹20/hr, SUV/Van: ₹60/hr). Rental bays display their exact hourly, daily, and monthly rates upfront.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger className="text-sm font-semibold">Is my vehicle safe?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm">
                  Yes, all verified partner lots and host spaces include security details such as CCTV, gated entry, or on-site attendants.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3" className="border-b-0">
                <AccordionTrigger className="text-sm font-semibold">How do I request a refund?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm">
                  Send us a message below with your Receipt ID from History and our support team will process it promptly.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </Card>
        </section>

        <section>
          <h2 className="text-base font-extrabold mb-3 text-foreground">Contact Support</h2>
          <Card className="p-5 rounded-2xl shadow-card">
            <form onSubmit={handleSendMessage} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="support-topic" className="text-xs font-semibold text-foreground">
                  Topic
                </label>
                <Input
                  id="support-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Billing, Gate Access, or General Inquiry"
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="support-message" className="text-xs font-semibold text-foreground">
                  Message
                </label>
                <Textarea
                  id="support-message"
                  placeholder="Describe your issue..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="min-h-[100px] rounded-xl"
                  required
                />
              </div>
              <Button type="submit" className="w-full h-11 rounded-xl font-bold">
                <Send className="w-4 h-4 mr-2" aria-hidden="true" />
                Send Message
              </Button>
            </form>
          </Card>
        </section>
      </div>
    </div>
  );
}
