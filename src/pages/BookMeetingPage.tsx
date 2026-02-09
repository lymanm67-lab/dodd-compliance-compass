import { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SEOHead } from "@/components/SEOHead";
import { usePublicBusinessCard } from "@/hooks/useBusinessCard";
import {
  usePublicAvailability,
  useBookingsForDate,
  createBooking,
  generateTimeSlots,
  formatTime12h,
} from "@/hooks/useMeetingScheduler";
import { Calendar as CalendarIcon, Clock, User, Video, MonitorSmartphone, CheckCircle2, Globe, ChevronLeft, ChevronRight, ArrowLeft } from "lucide-react";
import {
  format,
  addDays,
  startOfToday,
  getDay,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isBefore,
} from "date-fns";
import { toast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

type Step = "datetime" | "details" | "confirmed";

export default function BookMeetingPage() {
  const { userId } = useParams<{ userId: string }>();
  const { data: card, isLoading: cardLoading } = usePublicBusinessCard(userId || null);
  const { data: availability, isLoading: slotsLoading } = usePublicAvailability(userId || null);

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<{ start: string; end: string } | null>(null);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState<Step>("datetime");
  const [confirmedMeetingLink, setConfirmedMeetingLink] = useState<string | null>(null);
  const [confirmedMeetingType, setConfirmedMeetingType] = useState<string | null>(null);

  const selectedDateStr = selectedDate ? format(selectedDate, "yyyy-MM-dd") : null;
  const { data: existingBookings } = useBookingsForDate(userId || null, selectedDateStr);

  // Which days of week have availability
  const availableDaysOfWeek = useMemo(() => {
    if (!availability || availability.length === 0) return new Set<number>();
    return new Set(availability.map((s) => s.day_of_week));
  }, [availability]);

  // Calendar grid
  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const start = startOfWeek(monthStart);
    const end = endOfWeek(monthEnd);
    const days: Date[] = [];
    let day = start;
    while (day <= end) {
      days.push(day);
      day = addDays(day, 1);
    }
    return days;
  }, [currentMonth]);

  // Time slots for selected date
  const slotsForDate = useMemo(() => {
    if (!selectedDate || !availability) return [];
    const dayOfWeek = getDay(selectedDate);
    const daySlots = availability.filter((s) => s.day_of_week === dayOfWeek);
    const allSlots = daySlots.flatMap((s) =>
      generateTimeSlots(s.start_time, s.end_time, s.slot_duration_minutes)
    );
    const taken = new Set((existingBookings || []).map((b) => b.start_time));
    return allSlots.filter((s) => !taken.has(s.start + ":00"));
  }, [selectedDate, availability, existingBookings]);

  const meetingLink = card?.zoom_link || card?.teams_link || null;
  const meetingType = card?.zoom_link ? "zoom" : card?.teams_link ? "teams" : null;
  const displayMeetingLink = confirmedMeetingLink || meetingLink;
  const displayMeetingType = confirmedMeetingType || meetingType;
  const slotDuration = availability?.[0]?.slot_duration_minutes || 30;

  const today = startOfToday();

  const isDateAvailable = (date: Date) => {
    if (isBefore(date, today)) return false;
    return availableDaysOfWeek.has(getDay(date)) && isSameMonth(date, currentMonth);
  };

  const handleDateClick = (date: Date) => {
    if (!isDateAvailable(date)) return;
    setSelectedDate(date);
    setSelectedSlot(null);
  };

  const handleSlotClick = (slot: { start: string; end: string }) => {
    setSelectedSlot(slot);
  };

  const handleConfirmTime = () => {
    if (selectedDate && selectedSlot) {
      setStep("details");
    }
  };

  const handleBook = async () => {
    if (!userId || !selectedDateStr || !selectedSlot || !guestName.trim() || !guestEmail.trim()) {
      toast({ title: "Please fill all fields", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      const useAutoZoom = !meetingLink; // Auto-create Zoom if no static link configured
      const result = await createBooking({
        host_user_id: userId,
        guest_name: guestName.trim(),
        guest_email: guestEmail.trim(),
        meeting_date: selectedDateStr,
        start_time: selectedSlot.start,
        end_time: selectedSlot.end,
        meeting_type: meetingType || undefined,
        meeting_link: meetingLink || undefined,
        notes: notes.trim() || undefined,
        auto_zoom: useAutoZoom,
        zoom_topic: `Meeting: ${card?.full_name} & ${guestName.trim()}`,
      });
      // Store the meeting link from the result for the confirmation screen
      if (result?.meeting_link) {
        setConfirmedMeetingLink(result.meeting_link);
        setConfirmedMeetingType(result.meeting_type || "zoom");
      }
      setStep("confirmed");
    } catch (e: any) {
      toast({ title: "Booking failed", description: e.message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cardLoading || slotsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading scheduler...</p>
        </div>
      </div>
    );
  }

  if (!card) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
            <User className="h-8 w-8 text-muted-foreground" />
          </div>
          <h2 className="text-lg font-semibold mb-2">Profile not found</h2>
          <p className="text-sm text-muted-foreground">
            This booking link is invalid or the host hasn't set up their profile yet.
          </p>
        </div>
      </div>
    );
  }

  // Confirmed view
  if (step === "confirmed") {
    return (
      <>
        <SEOHead title={`Booked with ${card.full_name}`} description="Meeting confirmed" />
        <div className="min-h-screen flex items-center justify-center bg-background px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md w-full"
          >
            <div className="border rounded-2xl p-8 text-center bg-card shadow-lg">
              <div className="mx-auto w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-5">
                <CheckCircle2 className="h-9 w-9 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold mb-1">You are scheduled</h2>
              <p className="text-muted-foreground mb-6">
                A meeting with <strong>{card.full_name}</strong> has been booked.
              </p>

              <div className="bg-muted/40 rounded-xl p-5 text-left space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <CalendarIcon className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium">
                      {selectedDate && format(selectedDate, "EEEE, MMMM d, yyyy")}
                    </p>
                    <p className="text-muted-foreground">
                      {selectedSlot && `${formatTime12h(selectedSlot.start)} – ${formatTime12h(selectedSlot.end)}`}
                    </p>
                  </div>
                </div>
                {displayMeetingLink && (
                  <div className="flex items-start gap-3">
                    {displayMeetingType === "zoom" ? (
                      <Video className="h-4 w-4 text-blue-600 mt-0.5" />
                    ) : (
                      <MonitorSmartphone className="h-4 w-4 text-indigo-600 mt-0.5" />
                    )}
                    <div>
                      <p className="font-medium">{displayMeetingType === "zoom" ? "Zoom Meeting" : "Teams Meeting"}</p>
                      <a
                        href={displayMeetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline text-xs"
                      >
                        Join Meeting →
                      </a>
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <Globe className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <p className="text-muted-foreground">Eastern Time (US & Canada)</p>
                </div>
              </div>
            </div>
          </motion.div>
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

      <div className="min-h-screen bg-background flex items-start justify-center py-6 sm:py-12 px-4">
        <div className="w-full max-w-4xl">
          <div className="border rounded-2xl overflow-hidden bg-card shadow-lg">
            <AnimatePresence mode="wait">
              {step === "datetime" ? (
                <motion.div
                  key="datetime"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex flex-col md:flex-row"
                >
                  {/* Left sidebar — Host info */}
                  <div className="md:w-72 lg:w-80 border-b md:border-b-0 md:border-r p-6 flex flex-col">
                    <div className="mb-6">
                      <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                        <User className="h-7 w-7 text-primary" />
                      </div>
                      <p className="text-sm text-muted-foreground">{card.full_name}</p>
                      <h1 className="text-xl font-bold mt-1">{slotDuration} Minute Meeting</h1>
                    </div>

                    <div className="space-y-3 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2.5">
                        <Clock className="h-4 w-4" />
                        <span>{slotDuration} min</span>
                      </div>
                      {meetingType && (
                        <div className="flex items-center gap-2.5">
                          {meetingType === "zoom" ? (
                            <Video className="h-4 w-4 text-blue-600" />
                          ) : (
                            <MonitorSmartphone className="h-4 w-4 text-indigo-600" />
                          )}
                          <span>{meetingType === "zoom" ? "Zoom" : "Microsoft Teams"}</span>
                        </div>
                      )}
                      {(card.title || card.company) && (
                        <div className="flex items-center gap-2.5">
                          <Globe className="h-4 w-4" />
                          <span>{card.title}{card.title && card.company ? ", " : ""}{card.company}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right content — Calendar + Time */}
                  <div className="flex-1 p-6">
                    <h2 className="font-semibold mb-4">Select a Date & Time</h2>

                    <div className="flex flex-col lg:flex-row gap-6">
                      {/* Calendar */}
                      <div className="flex-1">
                        {/* Month navigation */}
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-medium text-sm">
                            {format(currentMonth, "MMMM yyyy")}
                          </h3>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                              disabled={isSameMonth(currentMonth, today)}
                            >
                              <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                            >
                              <ChevronRight className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        {/* Day headers */}
                        <div className="grid grid-cols-7 gap-0 mb-1">
                          {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((d) => (
                            <div key={d} className="text-center text-[10px] font-medium text-muted-foreground py-1.5">
                              {d}
                            </div>
                          ))}
                        </div>

                        {/* Calendar grid */}
                        <div className="grid grid-cols-7 gap-0">
                          {calendarDays.map((day, i) => {
                            const available = isDateAvailable(day);
                            const isSelected = selectedDate && isSameDay(day, selectedDate);
                            const isCurrentMonth = isSameMonth(day, currentMonth);
                            const isToday = isSameDay(day, today);

                            return (
                              <button
                                key={i}
                                onClick={() => handleDateClick(day)}
                                disabled={!available}
                                className={`
                                  relative h-10 w-full text-sm font-medium rounded-full transition-colors
                                  ${!isCurrentMonth ? "text-muted-foreground/30" : ""}
                                  ${available && !isSelected ? "text-primary hover:bg-primary/10 cursor-pointer" : ""}
                                  ${!available && isCurrentMonth ? "text-muted-foreground/40" : ""}
                                  ${isSelected ? "bg-primary text-primary-foreground" : ""}
                                  ${isToday && !isSelected ? "font-bold" : ""}
                                  disabled:cursor-default
                                `}
                              >
                                {format(day, "d")}
                                {isToday && !isSelected && (
                                  <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Time slots — only show when date selected */}
                      {selectedDate && (
                        <motion.div
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="lg:w-48 flex-shrink-0"
                        >
                          <p className="text-sm font-medium mb-3">
                            {format(selectedDate, "EEE, MMM d")}
                          </p>
                          <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                            {slotsForDate.length === 0 ? (
                              <p className="text-xs text-muted-foreground py-4">No available times</p>
                            ) : (
                              slotsForDate.map((slot) => {
                                const isSelected = selectedSlot?.start === slot.start;
                                return (
                                  <div key={slot.start} className="flex gap-1.5">
                                    <Button
                                      variant={isSelected ? "default" : "outline"}
                                      size="sm"
                                      onClick={() => handleSlotClick(slot)}
                                      className={`flex-1 text-xs font-medium h-10 transition-all ${
                                        !isSelected ? "border-primary text-primary hover:bg-primary/5" : ""
                                      }`}
                                    >
                                      {formatTime12h(slot.start)}
                                    </Button>
                                    {isSelected && (
                                      <motion.div
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                      >
                                        <Button
                                          size="sm"
                                          className="h-10 text-xs font-medium"
                                          onClick={handleConfirmTime}
                                        >
                                          Next
                                        </Button>
                                      </motion.div>
                                    )}
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ) : step === "details" ? (
                <motion.div
                  key="details"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex flex-col md:flex-row"
                >
                  {/* Left sidebar — Summary */}
                  <div className="md:w-72 lg:w-80 border-b md:border-b-0 md:border-r p-6">
                    <button
                      onClick={() => setStep("datetime")}
                      className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-5 transition-colors"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Back
                    </button>

                    <div className="mb-6">
                      <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                        <User className="h-7 w-7 text-primary" />
                      </div>
                      <p className="text-sm text-muted-foreground">{card.full_name}</p>
                      <h1 className="text-xl font-bold mt-1">{slotDuration} Minute Meeting</h1>
                    </div>

                    <div className="space-y-3 text-sm">
                      <div className="flex items-center gap-2.5">
                        <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">
                          {selectedDate && format(selectedDate, "EEE, MMMM d, yyyy")}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {selectedSlot && `${formatTime12h(selectedSlot.start)} – ${formatTime12h(selectedSlot.end)}`}
                        </span>
                      </div>
                      {meetingType && (
                        <div className="flex items-center gap-2.5 text-muted-foreground">
                          {meetingType === "zoom" ? (
                            <Video className="h-4 w-4 text-blue-600" />
                          ) : (
                            <MonitorSmartphone className="h-4 w-4 text-indigo-600" />
                          )}
                          <span>{meetingType === "zoom" ? "Zoom" : "Microsoft Teams"}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right — Form */}
                  <div className="flex-1 p-6">
                    <h2 className="font-semibold text-lg mb-5">Enter Details</h2>

                    <div className="space-y-4 max-w-md">
                      <div>
                        <Label className="text-sm font-medium">Name *</Label>
                        <Input
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          placeholder="Your full name"
                          className="mt-1.5"
                        />
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Email *</Label>
                        <Input
                          type="email"
                          value={guestEmail}
                          onChange={(e) => setGuestEmail(e.target.value)}
                          placeholder="your@email.com"
                          className="mt-1.5"
                        />
                      </div>
                      <div>
                        <Label className="text-sm font-medium">
                          Please share anything that will help prepare for our meeting
                        </Label>
                        <Textarea
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="What would you like to discuss?"
                          rows={3}
                          className="mt-1.5"
                        />
                      </div>

                      <Button
                        onClick={handleBook}
                        disabled={isSubmitting || !guestName.trim() || !guestEmail.trim()}
                        size="lg"
                        className="w-full mt-2 font-semibold text-base h-12"
                      >
                        {isSubmitting ? "Scheduling..." : "Schedule Event"}
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          {/* Branding footer */}
          <p className="text-center text-xs text-muted-foreground/50 mt-4">
            Powered by FocusOS Connect
          </p>
        </div>
      </div>
    </>
  );
}
