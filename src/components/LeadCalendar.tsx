import React, { useState, useEffect } from "react";
import {
  Calendar as CalendarIcon,
  CalendarDays,
  Clock,
  MapPin,
  User,
  Plus,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Trash2,
  Edit3,
  Send,
  Download,
  Upload,
  FileJson,
  X,
  Phone,
  Sparkles,
  RefreshCw,
  ExternalLink,
  Copy,
  Check
} from "lucide-react";
import { Lead, FollowUpAppointment } from "../types";
import {
  loadEventsFromStore,
  saveEventsToStore,
  addEventToStore,
  updateEventInStore,
  deleteEventFromStore,
  exportEventStoreAsFile,
  importEventStoreFromJSON,
  resetEventStore,
  EVENT_STORE_CHANGE_EVENT
} from "../lib/eventStore";

interface LeadCalendarProps {
  activeLead: Lead;
  onSendChatMessage?: (leadId: string, text: string, sender: "lead" | "agent") => void;
  onSwitchToChat?: () => void;
}

const SERVICE_PRESETS = [
  { name: "Home Service Deep Tissue (90 min)", duration: 90, type: "home_service" as const },
  { name: "Swedish & Reflexology Combo (120 min)", duration: 120, type: "in_person" as const },
  { name: "Therapeutic Hot Stone Session (60 min)", duration: 60, type: "in_person" as const },
  { name: "WhatsApp Follow-up Call (30 min)", duration: 30, type: "whatsapp_call" as const },
  { name: "VIP Wellness Consultation (45 min)", duration: 45, type: "phone_followup" as const },
];

export default function LeadCalendar({
  activeLead,
  onSendChatMessage,
  onSwitchToChat
}: LeadCalendarProps) {
  // Calendar View Date: defaults to September 2026 (app baseline) or current system date
  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(() => {
    // September 2026 matches the CRM demo timeline and current timestamp
    return new Date(2026, 8, 2); // Month 8 is September (0-indexed)
  });

  const [selectedDateStr, setSelectedDateStr] = useState<string>("2026-09-02");
  const [events, setEvents] = useState<FollowUpAppointment[]>(() => loadEventsFromStore());
  const [filterMode, setFilterMode] = useState<"current_lead" | "all_leads">("current_lead");

  // Modal states
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [isRawJsonModalOpen, setIsRawJsonModalOpen] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form states for scheduling/editing
  const [formTitle, setFormTitle] = useState("");
  const [formService, setFormService] = useState("Home Service - Full Body Deep Tissue (90 min)");
  const [formType, setFormType] = useState<FollowUpAppointment["appointmentType"]>("home_service");
  const [formDate, setFormDate] = useState("2026-09-02");
  const [formStartTime, setFormStartTime] = useState("21:00");
  const [formDuration, setFormDuration] = useState<number>(90);
  const [formLocation, setFormLocation] = useState("Client Residence, Al-Murooj, Riyadh");
  const [formTherapist, setFormTherapist] = useState("Therapist Rayan Al-Harbi");
  const [formNotes, setFormNotes] = useState("");
  const [formStatus, setFormStatus] = useState<FollowUpAppointment["status"]>("scheduled");
  const [autoNotifyWhatsApp, setAutoNotifyWhatsApp] = useState(true);

  // Listen to external changes or syncs in event store
  useEffect(() => {
    const handleStoreChange = (e: any) => {
      if (e.detail) {
        setEvents(e.detail);
      } else {
        setEvents(loadEventsFromStore());
      }
    };
    window.addEventListener(EVENT_STORE_CHANGE_EVENT, handleStoreChange);
    return () => {
      window.removeEventListener(EVENT_STORE_CHANGE_EVENT, handleStoreChange);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Filter events based on mode
  const displayedEvents = events.filter((evt) => {
    if (filterMode === "current_lead") {
      return evt.leadId === activeLead.id;
    }
    return true;
  });

  // Selected date appointments
  const selectedDateEvents = displayedEvents.filter((evt) => evt.date === selectedDateStr);

  // Calendar calculations
  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);

  const startDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sunday
  const totalDays = lastDayOfMonth.getDate();

  const prevMonth = () => {
    setCurrentMonthDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonthDate(new Date(year, month + 1, 1));
  };

  const jumpToToday = () => {
    const now = new Date(2026, 8, 2);
    setCurrentMonthDate(now);
    setSelectedDateStr("2026-09-02");
  };

  // Helper to format date string YYYY-MM-DD
  const formatDateKey = (d: number) => {
    const mm = String(month + 1).padStart(2, "0");
    const dd = String(d).padStart(2, "0");
    return `${year}-${mm}-${dd}`;
  };

  // Open schedule modal
  const handleOpenScheduleModal = (initialDate?: string) => {
    setEditingEventId(null);
    const targetDate = initialDate || selectedDateStr;
    setFormDate(targetDate);
    setFormTitle(`Follow-up Session with ${activeLead.name}`);
    setFormService(activeLead.productOfInterest || "Home Service - Full Body Deep Tissue (90 min)");
    setFormType("home_service");
    setFormStartTime("20:00");
    setFormDuration(90);
    setFormLocation(
      activeLead.notes.includes("Riyadh")
        ? "Client Residence, Riyadh"
        : "Olaya Luxury Spa Center, Riyadh"
    );
    setFormTherapist("Assigned Specialist");
    setFormNotes(`Follow-up regarding ${activeLead.productOfInterest}. Lead status: ${activeLead.status}.`);
    setFormStatus("scheduled");
    setAutoNotifyWhatsApp(true);
    setIsScheduleModalOpen(true);
  };

  // Open edit modal
  const handleOpenEditModal = (evt: FollowUpAppointment) => {
    setEditingEventId(evt.id);
    setFormDate(evt.date);
    setFormTitle(evt.title);
    setFormService(evt.serviceType);
    setFormType(evt.appointmentType);
    setFormStartTime(evt.startTime);
    setFormDuration(evt.durationMinutes);
    setFormLocation(evt.location);
    setFormTherapist(evt.therapistOrRep);
    setFormNotes(evt.notes);
    setFormStatus(evt.status);
    setAutoNotifyWhatsApp(false);
    setIsScheduleModalOpen(true);
  };

  // Calculate End Time based on duration
  const calculateEndTime = (start: string, durationMin: number) => {
    try {
      const [h, m] = start.split(":").map(Number);
      const totalMin = h * 60 + m + durationMin;
      const endH = Math.floor((totalMin % 1440) / 60);
      const endM = totalMin % 60;
      return `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`;
    } catch {
      return start;
    }
  };

  // Handle Save Appointment
  const handleSaveAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    const calculatedEndTime = calculateEndTime(formStartTime, formDuration);

    if (editingEventId) {
      // Update existing
      updateEventInStore(editingEventId, {
        title: formTitle,
        serviceType: formService,
        appointmentType: formType,
        date: formDate,
        startTime: formStartTime,
        endTime: calculatedEndTime,
        durationMinutes: formDuration,
        location: formLocation,
        therapistOrRep: formTherapist,
        notes: formNotes,
        status: formStatus
      });
      showToast("Appointment updated in local JSON event store.");
    } else {
      // Create new
      const created = addEventToStore({
        leadId: activeLead.id,
        leadName: activeLead.name,
        leadPhone: activeLead.phone,
        title: formTitle,
        serviceType: formService,
        appointmentType: formType,
        status: formStatus,
        date: formDate,
        startTime: formStartTime,
        endTime: calculatedEndTime,
        durationMinutes: formDuration,
        location: formLocation,
        therapistOrRep: formTherapist,
        notes: formNotes,
        reminderSent: autoNotifyWhatsApp
      });

      // Optionally dispatch WhatsApp confirmation
      if (autoNotifyWhatsApp && onSendChatMessage) {
        const confirmMsg = `🗓️ *Booking Confirmation - Riyadh Men's Wellness*
Dear ${activeLead.name}, your appointment for "${formService}" is confirmed:
📅 Date: ${formDate}
⏰ Time: ${formStartTime} (${formDuration} mins)
📍 Location: ${formLocation}
Specialist: ${formTherapist}

Please let us know if you need to make any adjustments!`;
        onSendChatMessage(activeLead.id, confirmMsg, "agent");
      }

      showToast(`Appointment scheduled & synced to JSON store for ${activeLead.name}!`);
    }

    setEvents(loadEventsFromStore());
    setIsScheduleModalOpen(false);
  };

  // Quick action: Confirm
  const handleConfirmEvent = (evt: FollowUpAppointment) => {
    updateEventInStore(evt.id, { status: "confirmed" });
    setEvents(loadEventsFromStore());
    showToast(`Appointment status updated to 'Confirmed'.`);
  };

  // Quick action: Complete
  const handleCompleteEvent = (evt: FollowUpAppointment) => {
    updateEventInStore(evt.id, { status: "completed" });
    setEvents(loadEventsFromStore());
    showToast(`Appointment marked as 'Completed'.`);
  };

  // Quick action: Delete
  const handleDeleteEvent = (id: string) => {
    deleteEventFromStore(id);
    setEvents(loadEventsFromStore());
    showToast(`Appointment removed from local JSON store.`);
  };

  // Quick action: Send WhatsApp Reminder
  const handleSendReminder = (evt: FollowUpAppointment) => {
    if (onSendChatMessage) {
      const reminderMsg = `🔔 *Appointment Reminder - Riyadh Wellness Service*
Hi ${evt.leadName}, this is a gentle reminder of your upcoming session:
• Service: ${evt.serviceType}
• Date: ${evt.date} at ${evt.startTime}
• Location: ${evt.location}
Looking forward to serving you!`;
      onSendChatMessage(evt.leadId, reminderMsg, "agent");
      updateEventInStore(evt.id, { reminderSent: true });
      setEvents(loadEventsFromStore());
      showToast(`Reminder sent to ${evt.leadName} via WhatsApp.`);
    }
  };

  // Export JSON file
  const handleExportJSON = () => {
    exportEventStoreAsFile();
    showToast("JSON Event Store downloaded successfully.");
  };

  // Import JSON file
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const res = importEventStoreFromJSON(content, true);
        if (res.success) {
          setEvents(loadEventsFromStore());
          showToast(`Successfully synced ${res.count} appointments from JSON file.`);
        } else {
          showToast(`Import error: ${res.error}`);
        }
      }
    };
    reader.readAsText(file);
  };

  const handleCopyJSON = () => {
    navigator.clipboard.writeText(JSON.stringify(events, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const currentLeadEventsCount = events.filter((e) => e.leadId === activeLead.id).length;

  return (
    <div className="flex-1 flex flex-col justify-between overflow-hidden bg-[#0A0C10] text-left">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="absolute top-16 right-4 z-50 bg-emerald-500 text-black text-[10px] font-mono font-bold px-3 py-1.5 shadow-xl border border-emerald-400 flex items-center gap-1.5 animate-fadeIn">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {toastMessage}
        </div>
      )}

      {/* Top Header / Context Banner */}
      <div className="bg-[#111B21] border-b border-slate-800 p-2.5 space-y-2 shrink-0">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-4 w-4 text-emerald-400 shrink-0" />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10.5px] font-mono font-bold uppercase text-white tracking-wider">
                  Follow-up Appointments
                </span>
                <span className="bg-emerald-500/20 text-emerald-400 text-[8.5px] font-mono px-1.5 py-0.2 border border-emerald-500/30 rounded-full">
                  {currentLeadEventsCount} for {activeLead.name.split(" ")[0]}
                </span>
              </div>
              <p className="text-[8.5px] font-mono text-slate-500">
                Synced to Local JSON Event Store • Riyadh Men's Wellness CRM
              </p>
            </div>
          </div>

          {/* Top Actions */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleOpenScheduleModal()}
              className="bg-emerald-500 hover:bg-emerald-400 text-black text-[9px] font-mono font-bold uppercase px-2.5 py-1 transition flex items-center gap-1 shadow-sm"
              title="Schedule a new follow-up appointment for this lead"
            >
              <Plus className="h-3 w-3" /> Schedule
            </button>

            {/* JSON Store Tools Dropdown / Buttons */}
            <button
              type="button"
              onClick={() => setIsRawJsonModalOpen(true)}
              className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 hover:border-emerald-500/40 text-[9px] font-mono font-bold uppercase px-2 py-1 transition flex items-center gap-1"
              title="Inspect or edit raw JSON Event Store"
            >
              <FileJson className="h-3 w-3 text-emerald-400" />
              JSON Store
            </button>

            <button
              type="button"
              onClick={handleExportJSON}
              className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 hover:border-emerald-500/40 text-[9px] font-mono font-bold uppercase px-1.5 py-1 transition flex items-center gap-1"
              title="Export all events to .json file"
            >
              <Download className="h-3 w-3 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Lead Focus Pill & Filter Mode Switch */}
        <div className="flex items-center justify-between pt-1 border-t border-slate-850 text-[8.5px] font-mono">
          <div className="flex items-center gap-2 text-slate-400">
            <span>Lead:</span>
            <span className="text-emerald-400 font-bold">{activeLead.name}</span>
            <span className="text-slate-600">({activeLead.phone})</span>
          </div>

          {/* Filter toggle */}
          <div className="flex bg-[#0A0C10] border border-slate-800 p-0.5 rounded-sm">
            <button
              type="button"
              onClick={() => setFilterMode("current_lead")}
              className={`px-2 py-0.5 uppercase transition ${
                filterMode === "current_lead"
                  ? "bg-emerald-500 text-black font-bold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              This Lead ({currentLeadEventsCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode("all_leads")}
              className={`px-2 py-0.5 uppercase transition ${
                filterMode === "all_leads"
                  ? "bg-slate-800 text-emerald-400 font-bold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              All Pipeline ({events.length})
            </button>
          </div>
        </div>
      </div>

      {/* Main Calendar Body: Scrollable area with Month Grid & Day Agenda */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3.5 scrollbar-thin scrollbar-thumb-slate-800">
        {/* Month Navigation & Grid Card */}
        <div className="bg-[#0D1117] border border-slate-800 p-2.5 rounded-sm">
          {/* Calendar Header Navigation */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                {monthNames[month]} {year}
              </span>
              <button
                type="button"
                onClick={jumpToToday}
                className="text-[8px] font-mono uppercase bg-slate-900 text-slate-400 hover:text-white border border-slate-800 px-1.5 py-0.5 transition"
              >
                Today
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={prevMonth}
                className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white transition"
                title="Previous Month"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={nextMonth}
                className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white transition"
                title="Next Month"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Weekday Labels */}
          <div className="grid grid-cols-7 gap-1 text-center font-mono text-[8.5px] uppercase text-slate-500 mb-1 border-b border-slate-850 pb-1">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {/* Month Days Grid */}
          <div className="grid grid-cols-7 gap-1 font-mono text-[9.5px]">
            {/* Blank offset days */}
            {Array.from({ length: startDayOfWeek }).map((_, idx) => (
              <div key={`empty-${idx}`} className="h-8 bg-transparent" />
            ))}

            {/* Actual Month Days */}
            {Array.from({ length: totalDays }).map((_, idx) => {
              const dayNum = idx + 1;
              const dateKey = formatDateKey(dayNum);
              const isSelected = selectedDateStr === dateKey;
              const isToday = dateKey === "2026-09-02";

              // Events on this day
              const dayEvents = displayedEvents.filter((e) => e.date === dateKey);
              const hasEvents = dayEvents.length > 0;
              const hasCurrentLeadEvent = dayEvents.some((e) => e.leadId === activeLead.id);

              return (
                <button
                  key={dateKey}
                  type="button"
                  onClick={() => setSelectedDateStr(dateKey)}
                  className={`h-9 p-0.5 border flex flex-col justify-between items-center transition relative rounded-xs ${
                    isSelected
                      ? "border-emerald-500 bg-emerald-500/15 text-white"
                      : isToday
                      ? "border-amber-500/60 bg-amber-500/10 text-amber-300"
                      : "border-slate-850/60 bg-[#07090E] hover:border-slate-700 text-slate-300"
                  }`}
                >
                  <div className="w-full flex justify-between items-center px-1 text-[8.5px]">
                    <span className={isSelected ? "font-bold text-emerald-400" : ""}>{dayNum}</span>
                    {isToday && (
                      <span className="h-1 w-1 rounded-full bg-amber-400"></span>
                    )}
                  </div>

                  {/* Appointment indicator pill or dots */}
                  {hasEvents && (
                    <div className="w-full px-0.5 flex justify-center items-center gap-0.5 overflow-hidden">
                      {hasCurrentLeadEvent ? (
                        <div className="w-full text-center bg-emerald-500 text-black text-[7px] font-bold px-0.5 py-0.2 rounded-2xs truncate">
                          {dayEvents.length} Appt{dayEvents.length > 1 ? "s" : ""}
                        </div>
                      ) : (
                        <div className="w-full text-center bg-slate-800 text-slate-400 text-[7px] px-0.5 py-0.2 rounded-2xs truncate">
                          {dayEvents.length}
                        </div>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Header & Action Bar */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <span className="text-[10.5px] font-mono font-bold uppercase text-white flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 text-emerald-400" />
              Schedule for {selectedDateStr}
            </span>
            <span className="text-[9px] font-mono text-slate-500">
              ({selectedDateEvents.length} scheduled)
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleOpenScheduleModal(selectedDateStr)}
            className="text-[9px] font-mono uppercase bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 transition flex items-center gap-1"
          >
            <Plus className="h-3 w-3" /> Book This Day
          </button>
        </div>

        {/* List of Appointments for Selected Date */}
        <div className="space-y-2">
          {selectedDateEvents.length === 0 ? (
            <div className="bg-[#0D1117] border border-dashed border-slate-800 p-5 text-center space-y-2 rounded-sm">
              <Clock className="h-5 w-5 text-slate-600 mx-auto" />
              <p className="text-[10px] font-mono text-slate-400">
                No appointments booked for <span className="text-white font-bold">{selectedDateStr}</span>.
              </p>
              <button
                type="button"
                onClick={() => handleOpenScheduleModal(selectedDateStr)}
                className="bg-emerald-500 hover:bg-emerald-400 text-black text-[9px] font-mono font-bold uppercase px-3 py-1 transition inline-flex items-center gap-1"
              >
                <Plus className="h-3 w-3" /> Book Follow-Up for {activeLead.name}
              </button>
            </div>
          ) : (
            selectedDateEvents.map((evt) => {
              const isCurrentLead = evt.leadId === activeLead.id;

              // Color classes by status
              let statusStyle = "bg-amber-500/15 text-amber-400 border-amber-500/30";
              if (evt.status === "confirmed") {
                statusStyle = "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
              } else if (evt.status === "completed") {
                statusStyle = "bg-blue-500/15 text-blue-400 border-blue-500/30";
              } else if (evt.status === "cancelled") {
                statusStyle = "bg-rose-500/15 text-rose-400 border-rose-500/30";
              }

              return (
                <div
                  key={evt.id}
                  className={`border p-3 space-y-2.5 transition rounded-sm ${
                    isCurrentLead
                      ? "bg-[#0D1117] border-slate-800 hover:border-slate-700"
                      : "bg-[#07090E] border-slate-850 opacity-80"
                  }`}
                >
                  {/* Appointment Title & Status Bar */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-mono font-bold text-white">
                          {evt.title}
                        </span>
                        <span className={`text-[8px] font-mono font-bold uppercase px-1.5 py-0.2 border rounded-full ${statusStyle}`}>
                          {evt.status}
                        </span>
                        {isCurrentLead ? (
                          <span className="text-[7.5px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-1 py-0.2 rounded-2xs">
                            Active Lead
                          </span>
                        ) : (
                          <span className="text-[7.5px] font-mono bg-slate-800 text-slate-400 px-1 py-0.2 rounded-2xs">
                            {evt.leadName}
                          </span>
                        )}
                      </div>
                      <p className="text-[9.5px] font-mono text-emerald-400/90 flex items-center gap-1">
                        <Sparkles className="h-2.5 w-2.5 text-amber-400" />
                        {evt.serviceType}
                      </p>
                    </div>

                    {/* Time pill */}
                    <div className="bg-[#05070A] border border-slate-800 px-2 py-1 text-right shrink-0">
                      <div className="text-[10px] font-mono font-bold text-white flex items-center gap-1">
                        <Clock className="h-3 w-3 text-slate-500" />
                        {evt.startTime} - {evt.endTime}
                      </div>
                      <span className="text-[8px] font-mono text-slate-500">
                        {evt.durationMinutes} minutes
                      </span>
                    </div>
                  </div>

                  {/* Metadata Row: Location, Rep/Therapist */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[9px] font-mono text-slate-400 bg-[#05070A] p-2 border border-slate-850">
                    <div className="flex items-center gap-1.5 truncate">
                      <MapPin className="h-3 w-3 text-slate-500 shrink-0" />
                      <span className="truncate">{evt.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5 truncate">
                      <User className="h-3 w-3 text-slate-500 shrink-0" />
                      <span className="truncate">{evt.therapistOrRep}</span>
                    </div>
                  </div>

                  {/* Notes snippet if any */}
                  {evt.notes && (
                    <div className="text-[9px] font-mono text-slate-400 bg-[#0A0C10] p-1.5 border-l-2 border-amber-500/60 leading-relaxed">
                      {evt.notes}
                    </div>
                  )}

                  {/* Action Bar */}
                  <div className="flex items-center justify-between pt-1 border-t border-slate-850 text-[8.5px] font-mono flex-wrap gap-1">
                    <div className="flex items-center gap-1 text-slate-500">
                      <span>ID: {evt.id}</span>
                      {evt.reminderSent && (
                        <span className="text-emerald-400 flex items-center gap-0.5">
                          • <CheckCircle2 className="h-2.5 w-2.5" /> Reminder Logged
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* Confirm button if not confirmed */}
                      {evt.status !== "confirmed" && evt.status !== "completed" && (
                        <button
                          type="button"
                          onClick={() => handleConfirmEvent(evt)}
                          className="text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-1.5 py-0.5 transition flex items-center gap-0.5"
                          title="Mark as Confirmed in JSON store"
                        >
                          <Check className="h-2.5 w-2.5" /> Confirm
                        </button>
                      )}

                      {/* Complete button */}
                      {evt.status !== "completed" && (
                        <button
                          type="button"
                          onClick={() => handleCompleteEvent(evt)}
                          className="text-blue-400 hover:text-blue-300 bg-blue-500/10 border border-blue-500/30 px-1.5 py-0.5 transition flex items-center gap-0.5"
                          title="Mark as Completed in JSON store"
                        >
                          <CheckCircle2 className="h-2.5 w-2.5" /> Complete
                        </button>
                      )}

                      {/* Send WhatsApp confirmation */}
                      <button
                        type="button"
                        onClick={() => handleSendReminder(evt)}
                        className="text-amber-400 hover:text-amber-300 bg-amber-500/10 border border-amber-500/30 px-1.5 py-0.5 transition flex items-center gap-0.5"
                        title="Send WhatsApp Reminder message to client"
                      >
                        <Send className="h-2.5 w-2.5" /> WhatsApp Alert
                      </button>

                      {/* Edit */}
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(evt)}
                        className="text-slate-400 hover:text-white bg-slate-900 border border-slate-800 px-1.5 py-0.5 transition flex items-center gap-0.5"
                        title="Edit appointment"
                      >
                        <Edit3 className="h-2.5 w-2.5" /> Edit
                      </button>

                      {/* Delete */}
                      <button
                        type="button"
                        onClick={() => handleDeleteEvent(evt.id)}
                        className="text-slate-500 hover:text-rose-400 p-0.5 transition"
                        title="Delete from JSON event store"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* FOOTER SYNC STATUS BAR */}
      <div className="bg-[#111B21] border-t border-slate-800 px-3 py-1.5 flex items-center justify-between text-[8.5px] font-mono text-slate-500 shrink-0">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>JSON Event Store: Active ({events.length} records)</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              resetEventStore();
              setEvents(loadEventsFromStore());
              showToast("Event store reset to seed data.");
            }}
            className="hover:text-slate-300 transition"
            title="Reset store to initial Riyadh seed appointments"
          >
            Reset Seeds
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => setIsRawJsonModalOpen(true)}
            className="text-emerald-400 hover:underline flex items-center gap-0.5"
          >
            <FileJson className="h-2.5 w-2.5" /> View JSON Store
          </button>
        </div>
      </div>

      {/* SCHEDULE / EDIT MODAL */}
      {isScheduleModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#0D1117] border border-slate-800 w-full max-w-lg shadow-2xl p-4 space-y-3 font-mono text-left animate-fadeIn max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-1.5">
                <CalendarIcon className="h-4 w-4 text-emerald-400" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  {editingEventId ? "Edit Appointment" : "Schedule Follow-up Appointment"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsScheduleModalOpen(false)}
                className="text-slate-500 hover:text-white p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Quick Service Presets */}
            <div className="space-y-1">
              <label className="text-[8.5px] uppercase text-slate-400 block">Quick Service Presets</label>
              <div className="flex flex-wrap gap-1">
                {SERVICE_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => {
                      setFormTitle(preset.name);
                      setFormService(preset.name);
                      setFormDuration(preset.duration);
                      setFormType(preset.type);
                    }}
                    className="text-[8px] bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-emerald-400 border border-slate-800 px-2 py-0.5 transition"
                  >
                    + {preset.name.split("(")[0].trim()}
                  </button>
                ))}
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveAppointment} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[8.5px] uppercase text-slate-400 block">Appointment Title *</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. VIP Home Service - Full Body Session"
                  className="w-full bg-[#0A0C10] border border-slate-800 text-xs px-2.5 py-1.5 text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[8.5px] uppercase text-slate-400 block">Service Type</label>
                  <input
                    type="text"
                    required
                    value={formService}
                    onChange={(e) => setFormService(e.target.value)}
                    className="w-full bg-[#0A0C10] border border-slate-800 text-xs px-2 py-1 text-white outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[8.5px] uppercase text-slate-400 block">Appointment Type</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as any)}
                    className="w-full bg-[#0A0C10] border border-slate-800 text-xs px-2 py-1 text-white outline-none"
                  >
                    <option value="home_service">Home Service (Client Location)</option>
                    <option value="in_person">In-Person (Olaya Spa Suite)</option>
                    <option value="whatsapp_call">WhatsApp Audio Call</option>
                    <option value="phone_followup">Direct Phone Follow-up</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-[8.5px] uppercase text-slate-400 block">Date *</label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full bg-[#0A0C10] border border-slate-800 text-xs px-2 py-1 text-white outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[8.5px] uppercase text-slate-400 block">Start Time *</label>
                  <input
                    type="time"
                    required
                    value={formStartTime}
                    onChange={(e) => setFormStartTime(e.target.value)}
                    className="w-full bg-[#0A0C10] border border-slate-800 text-xs px-2 py-1 text-white outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[8.5px] uppercase text-slate-400 block">Duration (min)</label>
                  <select
                    value={formDuration}
                    onChange={(e) => setFormDuration(Number(e.target.value))}
                    className="w-full bg-[#0A0C10] border border-slate-800 text-xs px-2 py-1 text-white outline-none"
                  >
                    <option value={30}>30 mins</option>
                    <option value={45}>45 mins</option>
                    <option value={60}>60 mins</option>
                    <option value={90}>90 mins</option>
                    <option value={120}>120 mins</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[8.5px] uppercase text-slate-400 block">Location / Address</label>
                  <input
                    type="text"
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    placeholder="e.g. Al-Murooj District, Riyadh"
                    className="w-full bg-[#0A0C10] border border-slate-800 text-xs px-2 py-1 text-white outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[8.5px] uppercase text-slate-400 block">Therapist / Representative</label>
                  <input
                    type="text"
                    value={formTherapist}
                    onChange={(e) => setFormTherapist(e.target.value)}
                    placeholder="e.g. Therapist Rayan Al-Harbi"
                    className="w-full bg-[#0A0C10] border border-slate-800 text-xs px-2 py-1 text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[8.5px] uppercase text-slate-400 block">Initial Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full bg-[#0A0C10] border border-slate-800 text-xs px-2 py-1 text-white outline-none"
                  >
                    <option value="scheduled">Scheduled</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="rescheduled">Rescheduled</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="space-y-1 flex flex-col justify-end">
                  <label className="flex items-center gap-2 cursor-pointer text-[9.5px] text-slate-300">
                    <input
                      type="checkbox"
                      checked={autoNotifyWhatsApp}
                      onChange={(e) => setAutoNotifyWhatsApp(e.target.checked)}
                      className="accent-emerald-500 h-3.5 w-3.5"
                    />
                    <span>Post Confirmation to WhatsApp</span>
                  </label>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[8.5px] uppercase text-slate-400 block">Session Notes & Instructions</label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Special requests, aromatic oil choices, gated compound security codes..."
                  className="w-full bg-[#0A0C10] border border-slate-800 text-xs p-2 text-white outline-none resize-none"
                />
              </div>

              <div className="pt-2 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsScheduleModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-400 hover:text-white transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-500 hover:bg-emerald-400 text-black px-4 py-1.5 text-xs font-bold uppercase transition flex items-center gap-1.5"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {editingEventId ? "Update in Event Store" : "Schedule & Sync to JSON Store"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RAW JSON EVENT STORE INSPECTOR MODAL */}
      {isRawJsonModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#0D1117] border border-slate-800 w-full max-w-2xl shadow-2xl p-4 space-y-3 font-mono text-left animate-fadeIn max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 shrink-0">
              <div className="flex items-center gap-2">
                <FileJson className="h-4 w-4 text-emerald-400" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Local JSON Event Store (`aether_crm_followup_events`)
                </span>
                <span className="text-[9px] bg-slate-800 text-emerald-400 px-1.5 py-0.2 rounded-full border border-slate-700">
                  {events.length} records
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsRawJsonModalOpen(false)}
                className="text-slate-500 hover:text-white p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center justify-between text-[9px] text-slate-400 shrink-0">
              <span>Real-time local JSON storage synced with follow-up appointments.</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyJSON}
                  className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 px-2 py-1 transition flex items-center gap-1"
                >
                  {copiedJson ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" /> Copy JSON
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleExportJSON}
                  className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-2 py-1 transition flex items-center gap-1"
                >
                  <Download className="h-3 w-3" /> Export .json
                </button>
                <label className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 px-2 py-1 transition flex items-center gap-1 cursor-pointer">
                  <Upload className="h-3 w-3 text-emerald-400" /> Import .json
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={handleImportJSON}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Scrollable JSON Text view */}
            <div className="flex-1 bg-[#05070A] border border-slate-800 p-3 overflow-y-auto rounded-sm">
              <pre className="text-[9.5px] font-mono text-emerald-400/90 whitespace-pre leading-relaxed">
                {JSON.stringify(events, null, 2)}
              </pre>
            </div>

            <div className="border-t border-slate-800 pt-2 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setIsRawJsonModalOpen(false)}
                className="bg-slate-800 hover:bg-slate-700 text-white text-xs px-4 py-1 font-mono uppercase transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
