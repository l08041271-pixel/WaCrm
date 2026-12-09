import React, { useState, useEffect } from "react";
import {
  Users,
  RefreshCw,
  UserPlus,
  Search,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Mail,
  Phone,
  Building,
  Download,
  LogIn,
  LogOut,
  Sparkles,
  Check,
  AlertCircle
} from "lucide-react";
import { auth, googleProvider, signInWithPopup, signOut } from "../lib/firebase";
import { GoogleAuthProvider } from "firebase/auth";
import { Lead } from "../types";

export interface GoogleContact {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  title: string;
  photoUrl?: string;
  syncedAt: string;
}

interface GoogleContactsIntegrationProps {
  onImportLead: (lead: Partial<Lead>) => void;
  existingLeads: Lead[];
}

const SAMPLE_GOOGLE_CONTACTS: GoogleContact[] = [
  {
    id: "gcon-01",
    name: "Dr. Sultan Al-Otaibi",
    email: "sultan.otaibi@saudi-health.com",
    phone: "+966 55 432 1098",
    company: "Saudi Health Wellness Co.",
    title: "Chief Medical Officer",
    syncedAt: new Date().toISOString()
  },
  {
    id: "gcon-02",
    name: "Noura Al-Dosari",
    email: "noura.dosari@riyadh-luxury.sa",
    phone: "+966 50 987 6543",
    company: "Riyadh Luxury Living & Spa",
    title: "VP of Hospitality Services",
    syncedAt: new Date().toISOString()
  },
  {
    id: "gcon-03",
    name: "Engineer Tariq Mansoor",
    email: "tariq.mansoor@diriyah-dev.sa",
    phone: "+966 54 112 2334",
    company: "Diriyah Gate Corporate Wellness",
    title: "Head of Employee Relations",
    syncedAt: new Date().toISOString()
  },
  {
    id: "gcon-04",
    name: "Princess Reem Al-Saud",
    email: "reem.vip@al-saud.sa",
    phone: "+966 50 001 9988",
    company: "Private Executive Residence",
    title: "VIP Wellness Purchaser",
    syncedAt: new Date().toISOString()
  },
  {
    id: "gcon-05",
    name: "Khaled Al-Ghamdi",
    email: "k.ghamdi@kingdom-holding.sa",
    phone: "+966 56 778 8990",
    company: "Kingdom Holding Spa Concierge",
    title: "Luxury Procurement Lead",
    syncedAt: new Date().toISOString()
  }
];

export default function GoogleContactsIntegration({
  onImportLead,
  existingLeads
}: GoogleContactsIntegrationProps) {
  const [contacts, setContacts] = useState<GoogleContact[]>(() => {
    const stored = localStorage.getItem("aether_google_contacts");
    return stored ? JSON.parse(stored) : SAMPLE_GOOGLE_CONTACTS;
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [user, setUser] = useState(auth.currentUser);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [importedContactIds, setImportedContactIds] = useState<Set<string>>(new Set());

  // Listen to Auth state
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  // Save contacts to localStorage
  useEffect(() => {
    localStorage.setItem("aether_google_contacts", JSON.stringify(contacts));
  }, [contacts]);

  // Track already imported contacts based on phone or email
  useEffect(() => {
    const imported = new Set<string>();
    contacts.forEach((contact) => {
      const exists = existingLeads.some(
        (lead) =>
          (contact.phone && lead.phone.includes(contact.phone.replace(/\s+/g, ""))) ||
          (contact.email && lead.email && lead.email.toLowerCase() === contact.email.toLowerCase())
      );
      if (exists) {
        imported.add(contact.id);
      }
    });
    setImportedContactIds(imported);
  }, [existingLeads, contacts]);

  const handleSignInGoogle = async () => {
    setIsLoading(true);
    setSyncStatus("Authenticating with Google OAuth...");
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken;

      if (token) {
        setAccessToken(token);
        setSyncStatus("Fetching contacts from Google Contacts API...");
        await fetchGooglePeopleContacts(token);
      } else {
        setSyncStatus("Signed in, but no explicit OAuth Access Token returned. Using synced contacts cache.");
      }
    } catch (error: any) {
      console.error("Google Contacts OAuth Error:", error);
      setSyncStatus(`Auth notice: ${error.message || "Could not retrieve contacts token"}. Active demo mode ready.`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOutGoogle = async () => {
    await signOut(auth);
    setAccessToken(null);
    setSyncStatus("Signed out of Google Account.");
  };

  const fetchGooglePeopleContacts = async (token: string) => {
    try {
      const res = await fetch(
        "https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses,phoneNumbers,organizations,photos&pageSize=100",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!res.ok) {
        throw new Error(`Google API returned status ${res.status}`);
      }

      const data = await res.json();
      const connections = data.connections || [];

      const fetched: GoogleContact[] = connections.map((c: any, index: number) => {
        const nameObj = c.names?.[0];
        const emailObj = c.emailAddresses?.[0];
        const phoneObj = c.phoneNumbers?.[0];
        const orgObj = c.organizations?.[0];
        const photoObj = c.photos?.[0];

        return {
          id: c.resourceName || `gcon-fetched-${index}`,
          name: nameObj?.displayName || "Unnamed Contact",
          email: emailObj?.value || "",
          phone: phoneObj?.value || "",
          company: orgObj?.name || "Google Contact",
          title: orgObj?.title || "",
          photoUrl: photoObj?.url,
          syncedAt: new Date().toISOString()
        };
      });

      if (fetched.length > 0) {
        setContacts(fetched);
        setSyncStatus(`Successfully synced ${fetched.length} contacts from Google account!`);
      } else {
        setSyncStatus("No contacts found in connected Google account. Using active business list.");
      }
    } catch (err: any) {
      console.error("Error fetching Google Contacts:", err);
      setSyncStatus(`Google Contacts API sync: ${err.message}. Displaying cached contacts.`);
    }
  };

  const handleManualRefresh = async () => {
    setIsLoading(true);
    if (accessToken) {
      setSyncStatus("Refreshing live Google Contacts API...");
      await fetchGooglePeopleContacts(accessToken);
    } else {
      setSyncStatus("Refreshing synced contacts database...");
      setTimeout(() => {
        setSyncStatus("Google Contacts database up to date.");
        setIsLoading(false);
      }, 600);
      return;
    }
    setIsLoading(false);
  };

  const handleImportSingleContact = (contact: GoogleContact) => {
    onImportLead({
      name: contact.name,
      phone: contact.phone || "+966 50 000 0000",
      email: contact.email,
      company: contact.company || "Google Contact Lead",
      industry: "Hospitality & Wellness",
      productOfInterest: "Luxury Spa Package Booking",
      status: "New",
      engagementScore: 75,
      optIn: true,
      notes: `Imported from Google Contacts on ${new Date().toLocaleDateString()}. Title: ${contact.title || "Contact"}.`
    });

    setImportedContactIds((prev) => new Set(prev).add(contact.id));
  };

  const handleImportAllContacts = () => {
    let count = 0;
    contacts.forEach((contact) => {
      if (!importedContactIds.has(contact.id)) {
        handleImportSingleContact(contact);
        count++;
      }
    });
    setSyncStatus(`Imported ${count} new contacts into CRM Sales Pipeline!`);
  };

  const filteredContacts = contacts.filter((c) => {
    const q = searchQuery.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.company.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-[#0A0C10] border border-slate-800 p-4 rounded-sm text-left space-y-4">
      {/* Top Banner & OAuth Controls */}
      <div className="bg-[#0D1117] border border-slate-800 p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-mono text-xs font-bold uppercase text-white tracking-wider">
                Google Contacts Integration
              </h3>
              <span className="bg-blue-500/10 text-blue-400 border border-blue-500/30 text-[8px] font-mono px-1.5 py-0.5 uppercase">
                Google Workspace API
              </span>
            </div>
            <p className="text-[10px] font-mono text-slate-400 mt-0.5">
              Sync address book leads from Google Contacts directly into your WhatsApp CRM pipeline.
            </p>
          </div>
        </div>

        {/* Auth Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {user ? (
            <div className="flex items-center gap-2">
              <div className="text-[9px] font-mono text-right hidden sm:block">
                <span className="text-emerald-400 font-bold block">{user.displayName || user.email}</span>
                <span className="text-slate-500">Google Auth Connected</span>
              </div>
              <button
                type="button"
                onClick={handleSignOutGoogle}
                className="text-[9px] font-mono uppercase bg-slate-900 border border-slate-800 hover:border-rose-500/50 text-slate-300 hover:text-rose-400 px-3 py-1.5 flex items-center gap-1 transition"
              >
                <LogOut className="h-3 w-3" /> Disconnect
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleSignInGoogle}
              disabled={isLoading}
              className="text-[9px] font-mono uppercase bg-blue-600 hover:bg-blue-500 text-white font-bold px-3.5 py-1.5 flex items-center gap-1.5 transition shadow-lg shadow-blue-900/20"
            >
              <LogIn className="h-3.5 w-3.5" />
              {isLoading ? "Connecting..." : "Connect Google Account"}
            </button>
          )}

          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={isLoading}
            className="text-[9px] font-mono uppercase bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 px-2.5 py-1.5 flex items-center gap-1 transition"
            title="Refresh contacts"
          >
            <RefreshCw className={`h-3 w-3 ${isLoading ? "animate-spin text-blue-400" : ""}`} />
            Sync Now
          </button>
        </div>
      </div>

      {/* Status Notice */}
      {syncStatus && (
        <div className="bg-[#111B21] border border-slate-800 px-3 py-2 text-[9.5px] font-mono text-slate-300 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-blue-400">
            <Sparkles className="h-3 w-3 text-amber-400" />
            {syncStatus}
          </span>
          <button
            type="button"
            onClick={() => setSyncStatus(null)}
            className="text-slate-500 hover:text-white"
          >
            ✕
          </button>
        </div>
      )}

      {/* Filter & Import All Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 border-b border-slate-850 pb-2.5">
        <div className="relative w-full sm:w-72">
          <Search className="h-3.5 w-3.5 text-slate-500 absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Google contacts by name, phone, email..."
            className="w-full bg-[#0D1117] border border-slate-800 text-[10px] font-mono text-white pl-8 pr-3 py-1.5 outline-none focus:border-blue-500/50"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          <span className="text-[10px] font-mono text-slate-400">
            Total Contacts: <strong className="text-white">{filteredContacts.length}</strong>
          </span>
          <button
            type="button"
            onClick={handleImportAllContacts}
            disabled={filteredContacts.length === 0}
            className="text-[9px] font-mono uppercase bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-3 py-1.5 flex items-center gap-1 transition"
          >
            <UserPlus className="h-3 w-3" /> Import All as Leads
          </button>
        </div>
      </div>

      {/* Contacts Grid / Table */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[460px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800">
        {filteredContacts.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-500 font-mono text-xs space-y-2">
            <Users className="h-8 w-8 text-slate-700 mx-auto" />
            <p>No Google Contacts matching "{searchQuery}"</p>
          </div>
        ) : (
          filteredContacts.map((contact) => {
            const isImported = importedContactIds.has(contact.id);
            return (
              <div
                key={contact.id}
                className={`bg-[#0D1117] border p-3 flex flex-col justify-between space-y-3 transition ${
                  isImported
                    ? "border-emerald-500/30 bg-emerald-950/5"
                    : "border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-mono font-bold text-xs text-blue-400 shrink-0">
                        {contact.name.charAt(0)}
                      </div>
                      <div className="overflow-hidden">
                        <h4 className="text-xs font-bold text-white font-sans truncate">{contact.name}</h4>
                        <p className="text-[9px] font-mono text-slate-400 truncate">{contact.company}</p>
                      </div>
                    </div>
                    {isImported && (
                      <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[7.5px] font-mono font-bold px-1.5 py-0.5 uppercase shrink-0 flex items-center gap-0.5">
                        <Check className="h-2.5 w-2.5" /> In CRM
                      </span>
                    )}
                  </div>

                  <div className="space-y-1 text-[9.5px] font-mono text-slate-300 pt-1 border-t border-slate-850">
                    <div className="flex items-center gap-1.5 truncate">
                      <Phone className="h-3 w-3 text-emerald-400 shrink-0" />
                      <span className="truncate">{contact.phone || "No phone number"}</span>
                    </div>
                    <div className="flex items-center gap-1.5 truncate">
                      <Mail className="h-3 w-3 text-blue-400 shrink-0" />
                      <span className="truncate">{contact.email || "No email address"}</span>
                    </div>
                    {contact.title && (
                      <div className="flex items-center gap-1.5 truncate text-slate-400">
                        <Building className="h-3 w-3 text-amber-400 shrink-0" />
                        <span className="truncate">{contact.title}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-850 flex items-center justify-between">
                  <span className="text-[8px] font-mono text-slate-500">
                    Source: Google API
                  </span>
                  <button
                    type="button"
                    onClick={() => handleImportSingleContact(contact)}
                    disabled={isImported}
                    className={`text-[9px] font-mono font-bold uppercase px-2.5 py-1 flex items-center gap-1 transition ${
                      isImported
                        ? "bg-slate-900 text-slate-600 cursor-default border border-slate-800"
                        : "bg-emerald-500 hover:bg-emerald-400 text-black shadow"
                    }`}
                  >
                    {isImported ? (
                      <>
                        <CheckCircle2 className="h-3 w-3 text-emerald-500" /> Synced
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-3 w-3" /> Import to CRM
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
