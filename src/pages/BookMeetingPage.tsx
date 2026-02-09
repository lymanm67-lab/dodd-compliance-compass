import { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { SEOHead } from "@/components/SEOHead";
import { usePublicBusinessCard } from "@/hooks/useBusinessCard";
import {
  usePublicAvailability,
  useBookingsForDate,
  createBooking,
  generateTimeSlots,
  formatTime12h,
} from "@/hooks/useMeetingScheduler";
import { Calendar, Clock, User, Video, MonitorSmartphone, CheckCircle2 } from "lucide-react";
import { format, addDays, isSameDay, startOfToday, getDay } from "date-fns";
import { toast } from "@/hooks/use-toast";

export default function BookMeetingPage() {
  const { userId } = useParams<{ userId: string }>();
  const { data: card, isLoading: cardLoading } = usePublicBusinessCard(userId || null);
  const { data: availability, isLoading: slotsLoading } = usePublicAvailability(userId || null);

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<{ start: string; end: string } | null>(null);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isBooked, setIsBooked] = useState(false);
  const [bookedDetails, setBookedDetails] = useState<{ date: string; time: string; link?: string } | null>(null);

  const { data: existingBookings } = useBookingsForDate(userId || null, selectedDate);

  // Generate next 14 days that have availability
  const availableDates = useMemo(() => {
    if (!availability || availability.length === 0) return [];
    const availDays = new Set(availability.map((s) => s.day_of_week));
    const dates: Date[] = [];
    const today = startOfToday();
    for (let i = 0; i < 30 && dates.length < 14; i++) {
      const d = addDays(today, i);
      if (availDays.has(getDay(d))) dates.push(d);
    }
    return dates;
  }, [availability]);

  // Get slots for selected date
  const slotsForDate = useMemo(() => {
    if (!selectedDate || !availability) return [];
    const dateObj = new Date(selectedDate + "T00:00:00");
    const dayOfWeek = getDay(dateObj);
    const daySlots = availability.filter((s) => s.day_of_week === dayOfWeek);
    const allSlots = daySlots.flatMap((s) =>
      generateTimeSlots(s.start_time, s.end_time, s.slot_duration_minutes)
    );
    // Filter out taken slots
    const taken = new Set((existingBookings || []).map((b) => b.start_time));
    return allSlots.filter((s) => !taken.has(s.start + ":00"));
  }, [selectedDate, availability, existingBookings]);

  const meetingLink = card?.zoom_link || card?.teams_link || null;
  const meetingType = card?.zoom_link ? "zoom" : card?.teams_link ? "teams" : null;

  const handleBook = async () => {
    if (!userId || !selectedDate || !selectedSlot || !guestName.trim() || !guestEmail.trim()) {
      toast({ title: "Please fill all fields", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      await createBooking({
        host_user_id: userId,
        guest_name: guestName.trim(),
        guest_email: guestEmail.trim(),
        meeting_date: selectedDate,
        start_time: selectedSlot.start,
        end_time: selectedSlot.end,
        meeting_type: meetingType || undefined,
        meeting_link: meetingLink || undefined,
        notes: notes.trim() || undefined,
      });
      setIsBooked(true);
      setBookedDetails({
        date: selectedDate,
        time: `${formatTime12h(selectedSlot.start)} – ${formatTime12h(selectedSlot.end)}`,
        link: meetingLink || undefined,
      });
    } catch (e: any) {
      toast({ title: "Booking failed", description: e.message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cardLoading || slotsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading scheduler...</p>
      </div>
    );
  }

  if (!card) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <Card className="max-w-md w-full">
          <CardContent className="text-center py-12">
            <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-lg font-semibold mb-2">Profile not found</h2>
            <p className="text-sm text-muted-foreground">
              This booking link is invalid or the host hasn't set up their profile yet.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isBooked && bookedDetails) {
    return (
      <>
        <SEOHead title={`Booked with ${card.full_name}`} description="Meeting confirmed" />
        <div className="min-h-screen flex items-center justify-center px-4 py-12">
          <Card className="max-w-md w-full">
            <CardContent className="text-center py-10 space-y-4">
              <div className="mx-auto w-14 h-14 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-xl font-semibold">Meeting Booked!</h2>
              <p className="text-sm text-muted-foreground">
                Your meeting with <strong>{card.full_name}</strong> has been confirmed.
              </p>
              <div className="bg-muted/50 rounded-lg p-4 text-left space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>{format(new Date(bookedDetails.date + "T00:00:00"), "EEEE, MMMM d, yyyy")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{bookedDetails.time}</span>
                </div>
                {bookedDetails.link && (
                  <div className="flex items-center gap-2">
                    {meetingType === "zoom" ? (
                      <Video className="h-4 w-4 text-blue-600" />
                    ) : (
                      <MonitorSmartphone className="h-4 w-4 text-indigo-600" />
                    )}
                    <a
                      href={bookedDetails.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      Join {meetingType === "zoom" ? "Zoom" : "Teams"} Meeting
                    </a>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <SEOHead
        title={`Book a Meeting with ${card.full_name}`}
        description={`Schedule a meeting with ${card.full_name}${card.company ? ` at ${card.company}` : ""}`}
      />

      <div className="min-h-screen py-8 px-4">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Host info */}
          <Card>
            <CardHeader className="text-center pb-3">
              <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                <User className="h-8 w-8 text-primary" />
              </div>
              <CardTitle className="text-xl">{card.full_name}</CardTitle>
              {(card.title || card.company) && (
                <CardDescription>
                  {card.title}{card.title && card.company ? " · " : ""}{card.company}
                </CardDescription>
              )}
            </CardHeader>
          </Card>

          {availability && availability.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  {card.full_name} hasn't set up their availability yet.
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Step 1: Pick a date */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    1. Pick a Date
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {availableDates.map((d) => {
                      const dateStr = format(d, "yyyy-MM-dd");
                      const isSelected = selectedDate === dateStr;
                      return (
                        <Button
                          key={dateStr}
                          variant={isSelected ? "default" : "outline"}
                          size="sm"
                          onClick={() => {
                            setSelectedDate(dateStr);
                            setSelectedSlot(null);
                          }}
                          className="text-xs"
                        >
                          <div className="text-center">
                            <div className="font-medium">{format(d, "EEE")}</div>
                            <div>{format(d, "MMM d")}</div>
                          </div>
                        </Button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Step 2: Pick a time */}
              {selectedDate && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      2. Pick a Time
                    </CardTitle>
                    <CardDescription className="text-xs">
                      {format(new Date(selectedDate + "T00:00:00"), "EEEE, MMMM d, yyyy")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {slotsForDate.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No available slots for this date.</p>
                    ) : (
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                        {slotsForDate.map((slot) => {
                          const isSelected = selectedSlot?.start === slot.start;
                          return (
                            <Button
                              key={slot.start}
                              variant={isSelected ? "default" : "outline"}
                              size="sm"
                              onClick={() => setSelectedSlot(slot)}
                              className="text-xs"
                            >
                              {formatTime12h(slot.start)}
                            </Button>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Step 3: Your details */}
              {selectedSlot && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <User className="h-4 w-4" />
                      3. Your Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label className="text-xs">Name *</Label>
                      <Input
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Your full name"
                        className="h-9"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Email *</Label>
                      <Input
                        type="email"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        placeholder="your@email.com"
                        className="h-9"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Notes (optional)</Label>
                      <Textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="What would you like to discuss?"
                        rows={2}
                        className="text-sm"
                      />
                    </div>

                    {meetingLink && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-lg p-2.5">
                        {meetingType === "zoom" ? (
                          <Video className="h-3.5 w-3.5 text-blue-600" />
                        ) : (
                          <MonitorSmartphone className="h-3.5 w-3.5 text-indigo-600" />
                        )}
                        Meeting will be held via {meetingType === "zoom" ? "Zoom" : "Microsoft Teams"}
                      </div>
                    )}

                    <div className="bg-muted/50 rounded-lg p-3 text-sm">
                      <strong>Summary:</strong>{" "}
                      {format(new Date(selectedDate! + "T00:00:00"), "EEE, MMM d")} at{" "}
                      {formatTime12h(selectedSlot.start)} – {formatTime12h(selectedSlot.end)}
                    </div>

                    <Button
                      onClick={handleBook}
                      disabled={isSubmitting || !guestName.trim() || !guestEmail.trim()}
                      className="w-full gap-2"
                    >
                      <Calendar className="h-4 w-4" />
                      {isSubmitting ? "Booking..." : "Confirm Booking"}
                    </Button>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
