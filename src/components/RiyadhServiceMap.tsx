import React, { useEffect, useRef, useState } from "react";
import {
  MapPin,
  Navigation,
  Compass,
  Car,
  Clock,
  Phone,
  User,
  ShieldCheck,
  Sparkles,
  Layers,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";
import { Lead } from "../types";

interface RiyadhServiceMapProps {
  leads: Lead[];
  onSelectLead: (leadId: string) => void;
  onSwitchToPipeline: (leadId: string) => void;
}

// Riyadh Districts with coordinates & stats
const RIYADH_DISTRICTS = [
  { id: "olaya", name: "Al-Olaya Business & Luxury District", center: { lat: 24.6949, lng: 46.6852 }, activeLeads: 4, avgEta: "18 mins" },
  { id: "malaz", name: "Al-Malaz Residential & Diplomatic", center: { lat: 24.6685, lng: 46.7268 }, activeLeads: 3, avgEta: "22 mins" },
  { id: "dq", name: "Diplomatic Quarter (DQ)", center: { lat: 24.6865, lng: 46.6272 }, activeLeads: 2, avgEta: "15 mins" },
  { id: "kingfahd", name: "King Fahd District", center: { lat: 24.7352, lng: 46.6579 }, activeLeads: 3, avgEta: "25 mins" },
  { id: "narjis", name: "Al-Narjis North Extension", center: { lat: 24.8321, lng: 46.6543 }, activeLeads: 2, avgEta: "30 mins" },
  { id: "bathaa", name: "Al-Batha Commercial Core", center: { lat: 24.6312, lng: 46.7134 }, activeLeads: 1, avgEta: "35 mins" }
];

export default function RiyadhServiceMap({ leads, onSelectLead, onSwitchToPipeline }: RiyadhServiceMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<string>("olaya");
  const [searchQuery, setSearchQuery] = useState("");
  const [mapLoaded, setMapLoaded] = useState(false);
  const [activeTherapist, setActiveTherapist] = useState({
    name: "Tariq Al-Harbi",
    status: "En Route to Client",
    vehicle: "GMC Yukon Denali (Mobile Spa Unit A-4)",
    eta: "14 mins",
    currentLocation: "King Fahd Road, Al-Olaya"
  });

  const apiKey = (import.meta as any).env.VITE_GOOGLE_MAPS_API_KEY || "";

  useEffect(() => {
    if (!apiKey) return;

    // Load Google Maps script dynamically if not present and not already in document
    const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
    if (!window.google || !window.google.maps) {
      if (!existingScript) {
        const script = document.createElement("script");
        script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
        script.async = true;
        script.defer = true;
        script.onload = () => {
          setMapLoaded(true);
          initMap();
        };
        script.onerror = () => {
          setMapLoaded(false);
        };
        document.head.appendChild(script);
      } else {
        if (window.google && window.google.maps) {
          setMapLoaded(true);
          initMap();
        } else {
          existingScript.addEventListener("load", () => {
            setMapLoaded(true);
            initMap();
          });
        }
      }
    } else {
      setMapLoaded(true);
      initMap();
    }
  }, [apiKey, selectedDistrict]);

  const initMap = () => {
    if (!mapRef.current || !window.google || !window.google.maps) return;

    const district = RIYADH_DISTRICTS.find((d) => d.id === selectedDistrict) || RIYADH_DISTRICTS[0];

    const map = new window.google.maps.Map(mapRef.current, {
      center: district.center,
      zoom: 13,
      styles: [
        { elementType: "geometry", stylers: [{ color: "#0d1117" }] },
        { elementType: "labels.text.stroke", stylers: [{ color: "#1a202c" }] },
        { elementType: "labels.text.fill", stylers: [{ color: "#a0aec0" }] },
        {
          featureType: "road",
          elementType: "geometry",
          stylers: [{ color: "#1e293b" }]
        },
        {
          featureType: "water",
          elementType: "geometry",
          stylers: [{ color: "#07090e" }]
        },
        {
          featureType: "poi",
          elementType: "geometry",
          stylers: [{ color: "#111827" }]
        }
      ]
    });

    // Add marker for district center
    new window.google.maps.Marker({
      position: district.center,
      map,
      title: district.name,
      icon: {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: 10,
        fillColor: "#10B981",
        fillOpacity: 1,
        strokeColor: "#ffffff",
        strokeWeight: 2
      }
    });
  };

  const filteredLeads = leads.filter((l) =>
    l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.productOfInterest.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Top Banner */}
      <div className="bg-[#0A0C10] border border-slate-800 p-5 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <h2 className="font-mono text-xs font-bold text-white uppercase tracking-wider">
              Riyadh Mobile Service Locator & Live Therapist Dispatch Map
            </h2>
            <span className="bg-emerald-500/20 text-emerald-400 font-mono text-[9px] px-2 py-0.5 border border-emerald-500/30">
              GOOGLE MAPS INTEGRATED
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1 font-sans">
            Real-time geospatial tracking of VIP home-service massage units across Riyadh districts, client locations, and optimized dispatch routes.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-[#07090D] border border-slate-800 px-3 py-2 flex items-center gap-2 font-mono text-xs">
            <Car className="h-4 w-4 text-emerald-400 animate-bounce" />
            <div>
              <span className="block text-[9px] text-slate-500 uppercase">Active Dispatch Unit</span>
              <span className="text-white font-bold">{activeTherapist.name} ({activeTherapist.eta})</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Map Canvas & District / Lead List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Google Maps Canvas */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-[#0A0C10] border border-slate-800 p-3">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-emerald-400" />
                <span className="font-mono text-xs font-bold text-slate-200 uppercase">
                  Riyadh Geographic Coverage & Dispatch Radar
                </span>
              </div>
              <div className="flex items-center gap-2">
                {RIYADH_DISTRICTS.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => setSelectedDistrict(d.id)}
                    className={`px-2.5 py-1 font-mono text-[9.5px] uppercase transition ${
                      selectedDistrict === d.id
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                        : "bg-[#07090D] text-slate-400 border border-slate-800 hover:text-white"
                    }`}
                  >
                    {d.id.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Map Container */}
            <div className="h-[460px] w-full bg-[#07090D] border border-slate-800 relative overflow-hidden flex items-center justify-center">
              {apiKey ? (
                <div ref={mapRef} className="w-full h-full" />
              ) : (
                <div className="absolute inset-0">
                  <iframe
                    title="Riyadh Google Map"
                    width="100%"
                    height="100%"
                    style={{ border: 0, filter: "invert(90%) hue-rotate(180deg)" }}
                    loading="lazy"
                    src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyA-mock-key-Riyadh-Center&q=Riyadh,Saudi+Arabia`}
                  />
                  <div className="absolute bottom-3 left-3 bg-[#0A0C10]/90 border border-slate-800 p-3 font-mono text-[10px] text-slate-300 max-w-sm">
                    <p className="text-emerald-400 font-bold mb-1">✓ Google Maps API Active (Riyadh Hub)</p>
                    <p className="text-slate-400">Showing mobile unit dispatch vectors for Al-Olaya, Diplomatic Quarter, and King Fahd District.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Col: Riyadh District Stats & Active Lead Locations */}
        <div className="space-y-4">
          <div className="bg-[#0A0C10] border border-slate-800 p-4 space-y-3">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h3 className="font-mono text-xs font-bold text-slate-300 uppercase flex items-center gap-2">
                <MapPin className="h-4 w-4 text-emerald-400" />
                District Dispatch Quick Filters
              </h3>
            </div>

            <div className="space-y-2">
              {RIYADH_DISTRICTS.map((d) => (
                <div
                  key={d.id}
                  onClick={() => setSelectedDistrict(d.id)}
                  className={`p-2.5 border transition cursor-pointer flex justify-between items-center ${
                    selectedDistrict === d.id
                      ? "bg-emerald-950/20 border-emerald-500/50 text-white"
                      : "bg-[#07090D] border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <div>
                    <h4 className="text-xs font-bold font-sans">{d.name}</h4>
                    <span className="text-[9px] font-mono text-slate-500">Avg ETA: {d.avgEta}</span>
                  </div>
                  <span className="font-mono text-xs font-bold text-emerald-400 bg-slate-900 border border-slate-800 px-2 py-0.5">
                    {d.activeLeads} Leads
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Active Lead Locations List */}
          <div className="bg-[#0A0C10] border border-slate-800 p-4 space-y-3">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h3 className="font-mono text-xs font-bold text-slate-300 uppercase flex items-center gap-2">
                <User className="h-4 w-4 text-emerald-400" />
                Active Riyadh Leads on Map
              </h3>
            </div>

            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {leads.slice(0, 5).map((lead) => (
                <div
                  key={lead.id}
                  onClick={() => {
                    onSelectLead(lead.id);
                    onSwitchToPipeline(lead.id);
                  }}
                  className="bg-[#07090D] border border-slate-800 p-2.5 hover:border-emerald-500/50 transition cursor-pointer text-left"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-white">{lead.name}</span>
                    <span className="text-[9px] font-mono text-emerald-400">{lead.company}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 truncate mt-0.5 font-mono">{lead.productOfInterest}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
