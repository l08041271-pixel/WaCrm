import { FollowUpAppointment, Lead } from "../types";

const STORAGE_KEY = "aether_crm_followup_events";

// Initial seed appointments tuned to the Riyadh massage & executive clientele context
export const seedAppointments: FollowUpAppointment[] = [
  {
    id: "evt-01",
    leadId: "lead-01",
    leadName: "Fahad Al-Shammari",
    leadPhone: "+966 50 123 4567",
    title: "VIP Home Service - Deep Tissue (90m)",
    serviceType: "Home Service - Full Body Deep Tissue (90 min)",
    appointmentType: "home_service",
    status: "confirmed",
    date: "2026-09-02",
    startTime: "21:00",
    endTime: "22:30",
    durationMinutes: 90,
    location: "Client Residence, Al-Murooj District, Riyadh",
    therapistOrRep: "Therapist Rayan Al-Harbi (Certified Master)",
    notes: "Client requested organic lavender massage oil and firm muscular pressure. Send arrival alert 15 mins prior.",
    reminderSent: true,
    createdAt: "2026-09-01T14:20:00.000Z",
    updatedAt: "2026-09-02T08:30:00.000Z"
  },
  {
    id: "evt-02",
    leadId: "lead-02",
    leadName: "Yousef Al-Otaibi",
    leadPhone: "+966 55 987 6543",
    title: "Weekend Slot Consultation & Booking Call",
    serviceType: "Swedish Massage & Reflexology Combo (120 min)",
    appointmentType: "whatsapp_call",
    status: "scheduled",
    date: "2026-09-03",
    startTime: "16:30",
    endTime: "17:00",
    durationMinutes: 30,
    location: "WhatsApp Audio Call (+966 55 987 6543)",
    therapistOrRep: "CRM Lead Specialist",
    notes: "Follow-up on 15% first-time promo offer for Swedish + Reflexology combo before Friday evening slots close.",
    reminderSent: false,
    createdAt: "2026-09-01T18:00:00.000Z",
    updatedAt: "2026-09-01T18:00:00.000Z"
  },
  {
    id: "evt-03",
    leadId: "lead-03",
    leadName: "Sultan Al-Dosari",
    leadPhone: "+966 54 321 9876",
    title: "Hot Stone Therapy Follow-Up Session",
    serviceType: "Therapeutic Hot Stone Massage (60 min)",
    appointmentType: "in_person",
    status: "scheduled",
    date: "2026-09-05",
    startTime: "18:00",
    endTime: "19:00",
    durationMinutes: 60,
    location: "Private VIP Suite, Olaya Luxury Spa Center, Riyadh",
    therapistOrRep: "Therapist Karim Mansour",
    notes: "Post-workout recovery appointment. Verify heated basalt stone temperature preference upon check-in.",
    reminderSent: false,
    createdAt: "2026-09-02T09:15:00.000Z",
    updatedAt: "2026-09-02T09:15:00.000Z"
  },
  {
    id: "evt-04",
    leadId: "lead-01",
    leadName: "Fahad Al-Shammari",
    leadPhone: "+966 50 123 4567",
    title: "Weekly Wellness Membership Review",
    serviceType: "VIP Monthly Membership Package",
    appointmentType: "phone_followup",
    status: "scheduled",
    date: "2026-09-08",
    startTime: "11:00",
    endTime: "11:30",
    durationMinutes: 30,
    location: "Direct Phone Call",
    therapistOrRep: "Client Success Manager",
    notes: "Offer recurring 4-session monthly pass with complimentary aromatherapy upgrades.",
    reminderSent: false,
    createdAt: "2026-09-02T10:00:00.000Z",
    updatedAt: "2026-09-02T10:00:00.000Z"
  }
];

export const EVENT_STORE_CHANGE_EVENT = "aether_event_store_changed";

/**
 * Load all appointments from the local JSON event store.
 * Seeds with realistic Riyadh wellness appointments if store is uninitialized.
 */
export function loadEventsFromStore(): FollowUpAppointment[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seedAppointments, null, 2));
      return seedAppointments;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return seedAppointments;
  } catch (err) {
    console.error("Failed to parse local JSON event store:", err);
    return seedAppointments;
  }
}

/**
 * Save all appointments directly to the local JSON event store.
 * Dispatches an event to notify active React subscribers.
 */
export function saveEventsToStore(events: FollowUpAppointment[]): void {
  try {
    const jsonStr = JSON.stringify(events, null, 2);
    localStorage.setItem(STORAGE_KEY, jsonStr);
    window.dispatchEvent(new CustomEvent(EVENT_STORE_CHANGE_EVENT, { detail: events }));
  } catch (err) {
    console.error("Failed to save to local JSON event store:", err);
  }
}

/**
 * Add a new appointment to the local JSON store.
 */
export function addEventToStore(
  eventData: Omit<FollowUpAppointment, "id" | "createdAt" | "updatedAt">
): FollowUpAppointment {
  const currentEvents = loadEventsFromStore();
  const now = new Date().toISOString();
  const newEvent: FollowUpAppointment = {
    ...eventData,
    id: `evt-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    createdAt: now,
    updatedAt: now
  };
  const updatedList = [newEvent, ...currentEvents];
  saveEventsToStore(updatedList);
  return newEvent;
}

/**
 * Update an existing appointment in the local JSON store.
 */
export function updateEventInStore(
  id: string,
  updates: Partial<FollowUpAppointment>
): FollowUpAppointment | null {
  const currentEvents = loadEventsFromStore();
  const now = new Date().toISOString();
  let updatedEvent: FollowUpAppointment | null = null;

  const updatedList = currentEvents.map((evt) => {
    if (evt.id === id) {
      updatedEvent = {
        ...evt,
        ...updates,
        updatedAt: now
      };
      return updatedEvent;
    }
    return evt;
  });

  if (updatedEvent) {
    saveEventsToStore(updatedList);
  }
  return updatedEvent;
}

/**
 * Remove an appointment from the local JSON store.
 */
export function deleteEventFromStore(id: string): boolean {
  const currentEvents = loadEventsFromStore();
  const filtered = currentEvents.filter((evt) => evt.id !== id);
  if (filtered.length !== currentEvents.length) {
    saveEventsToStore(filtered);
    return true;
  }
  return false;
}

/**
 * Return all events associated with a specific lead ID.
 */
export function getEventsForLead(leadId: string): FollowUpAppointment[] {
  const all = loadEventsFromStore();
  return all.filter((e) => e.leadId === leadId);
}

/**
 * Export the full event store as formatted JSON string and trigger file download.
 */
export function exportEventStoreAsFile(): string {
  const events = loadEventsFromStore();
  const jsonString = JSON.stringify(events, null, 2);
  const blob = new Blob([jsonString], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const today = new Date().toISOString().split("T")[0];
  link.href = url;
  link.download = `crm_appointments_event_store_${today}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return jsonString;
}

/**
 * Import a JSON string into the event store (overwrites or merges).
 */
export function importEventStoreFromJSON(jsonString: string, merge: boolean = true): { success: boolean; count: number; error?: string } {
  try {
    const parsed = JSON.parse(jsonString);
    if (!Array.isArray(parsed)) {
      return { success: false, count: 0, error: "JSON payload must be an array of appointment events." };
    }

    // Validate structure
    const validEvents: FollowUpAppointment[] = parsed.filter((item: any) => {
      return item && typeof item === "object" && typeof item.title === "string" && typeof item.date === "string";
    });

    if (validEvents.length === 0) {
      return { success: false, count: 0, error: "No valid appointment objects found in JSON." };
    }

    let finalEvents: FollowUpAppointment[];
    if (merge) {
      const existing = loadEventsFromStore();
      const existingIds = new Set(existing.map((e) => e.id));
      const newItems = validEvents.filter((e) => !existingIds.has(e.id));
      finalEvents = [...existing, ...newItems];
    } else {
      finalEvents = validEvents;
    }

    saveEventsToStore(finalEvents);
    return { success: true, count: validEvents.length };
  } catch (err: any) {
    return { success: false, count: 0, error: err?.message || "Invalid JSON syntax" };
  }
}

/**
 * Reset event store to clean initial seeds.
 */
export function resetEventStore(): FollowUpAppointment[] {
  saveEventsToStore(seedAppointments);
  return seedAppointments;
}
