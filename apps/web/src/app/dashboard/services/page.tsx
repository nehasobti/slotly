"use client";

import { useState, useEffect } from "react";
import { HostNavbar } from "@/components/host-navbar";
import {
  Plus,
  Clock,
  Trash2,
  Layers,
  X,
  AlertCircle,
} from "lucide-react";

interface ServiceItem {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  bufferMinutes: number;
  pricePaise: number;
  isActive: boolean;
}

const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: "demo-1",
    name: "Signature Haircut & Blowdry",
    description: "Precision haircut, luxury scalp cleanse, and signature blowdry finish.",
    durationMinutes: 45,
    bufferMinutes: 15,
    pricePaise: 49900,
    isActive: true,
  },
  {
    id: "demo-2",
    name: "Swedish Relaxation Therapy",
    description: "Full body relaxation therapy using aromatic organic herbal oils.",
    durationMinutes: 60,
    bufferMinutes: 15,
    pricePaise: 149900,
    isActive: true,
  },
  {
    id: "demo-3",
    name: "Beard Sculpting & Hot Towel",
    description: "Custom beard trim with steam hot-towel infusion and organic oil finish.",
    durationMinutes: 30,
    bufferMinutes: 10,
    pricePaise: 35000,
    isActive: true,
  },
  {
    id: "demo-4",
    name: "Hydra Glow Express Facial",
    description: "Deep pore ultrasonic extraction, hyaluronic acid hydration, and cooling sheet mask.",
    durationMinutes: 45,
    bufferMinutes: 15,
    pricePaise: 89900,
    isActive: true,
  },
];

export default function ServicesPage() {
  const [servicesList, setServicesList] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [bufferMinutes, setBufferMinutes] = useState(10);
  const [priceRupees, setPriceRupees] = useState(500);

  useEffect(() => {
    fetchServices();
  }, []);

  async function fetchServices() {
    try {
      const res = await fetch("/api/vendor/services");
      const data = await res.json();
      if (data.services && data.services.length > 0) {
        setServicesList(data.services);
      }
    } catch (err) {
      console.error("Failed to load services", err);
    }
  }

  async function handleCreateService(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/vendor/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description: description || undefined,
          durationMinutes: Number(durationMinutes),
          bufferMinutes: Number(bufferMinutes),
          priceRupees: Number(priceRupees),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create service");
      } else {
        setShowModal(false);
        setName("");
        setDescription("");
        setDurationMinutes(30);
        setBufferMinutes(10);
        setPriceRupees(500);
        fetchServices();
      }
    } catch (err: any) {
      setError(err?.message || "An unexpected error occurred");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this service?")) return;

    try {
      await fetch(`/api/vendor/services?id=${id}`, {
        method: "DELETE",
      });
      setServicesList((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      console.error("Failed to delete service", err);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7] text-[#222222] font-sans antialiased">
      <HostNavbar />

      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-[#222222] tracking-tight">
              Services Catalog
            </h1>
            <p className="text-xs text-[#717171] mt-1 font-medium">
              Manage treatments, duration windows, buffer time, and pricing
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="h-11 px-6 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white text-xs font-bold transition-all shadow-md shadow-[#FF385C]/20 cursor-pointer flex items-center gap-2 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 stroke-[3]" /> Add New Service
          </button>
        </div>

        {/* Services List / Grid */}
        {servicesList.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#DDDDDD] p-12 text-center max-w-lg mx-auto space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#F7F7F7] border border-[#EBEBEB] mx-auto flex items-center justify-center text-[#717171]">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-[#222222]">No services created yet</h3>
            <p className="text-xs text-[#717171] max-w-xs mx-auto">
              Add your first bookable service to start accepting appointments from customers.
            </p>
            <div className="flex items-center justify-center pt-2">
              <button
                onClick={() => setShowModal(true)}
                className="h-10 px-5 rounded-full bg-[#222222] hover:bg-black text-white text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-2"
              >
                <Plus className="w-3.5 h-3.5" /> Create Service
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {servicesList.map((svc) => (
              <div
                key={svc.id}
                className="bg-white rounded-3xl border border-[#DDDDDD] p-6 hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-extrabold text-base text-[#222222] leading-snug">
                      {svc.name}
                    </h3>
                    <button
                      onClick={() => handleDelete(svc.id)}
                      className="text-[#717171] hover:text-red-600 p-1.5 rounded-full hover:bg-red-50 transition-colors"
                      title="Delete service"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {svc.description && (
                    <p className="text-xs text-[#717171] mt-2 line-clamp-2 leading-relaxed">
                      {svc.description}
                    </p>
                  )}
                </div>

                <div className="space-y-3 pt-4 border-t border-[#EBEBEB]">
                  <div className="flex items-center justify-between text-xs text-[#717171]">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      {svc.durationMinutes} mins
                      {svc.bufferMinutes > 0 && ` (+${svc.bufferMinutes}m buffer)`}
                    </span>
                    <span className="text-sm font-extrabold text-[#222222]">
                      ₹{(svc.pricePaise / 100).toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      Active
                    </span>
                    <span className="text-[11px] text-[#717171]">Bookable online</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Airbnb-style Modal for Add Service */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#DDDDDD] w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#EBEBEB] flex items-center justify-between">
              <h2 className="font-extrabold text-base text-[#222222]">Add New Service</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-[#717171] hover:text-[#222222] p-1.5 rounded-full hover:bg-[#F7F7F7] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateService} className="p-6 space-y-5">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-extrabold uppercase tracking-wider text-[#717171] block">
                  Service Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Signature Haircut & Blowdry"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-semibold text-[#222222]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-extrabold uppercase tracking-wider text-[#717171] block">
                  Description (Optional)
                </label>
                <textarea
                  placeholder="Details of the treatment, what's included..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className="w-full p-3 rounded-xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-normal text-[#222222] resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-[#717171] block">
                    Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={480}
                    step={5}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    required
                    className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-semibold text-[#222222]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-[#717171] block">
                    Buffer Time (Minutes)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    step={5}
                    value={bufferMinutes}
                    onChange={(e) => setBufferMinutes(Number(e.target.value))}
                    required
                    className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-semibold text-[#222222]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-extrabold uppercase tracking-wider text-[#717171] block">
                  Price (₹ INR)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#717171]">
                    ₹
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={10}
                    value={priceRupees}
                    onChange={(e) => setPriceRupees(Number(e.target.value))}
                    required
                    className="w-full h-11 pl-8 pr-4 rounded-xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-bold text-[#222222]"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#EBEBEB]">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="h-10 px-5 rounded-full border border-[#DDDDDD] hover:bg-[#F7F7F7] text-xs font-bold text-[#222222] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 px-6 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white text-xs font-bold transition-all shadow-md shadow-[#FF385C]/20 disabled:opacity-50"
                >
                  {submitting ? "Saving..." : "Save Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
