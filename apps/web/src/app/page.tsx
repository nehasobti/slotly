"use client";

import { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import {
  Heart,
  Star,
  SlidersHorizontal,
  Scissors,
  Stethoscope,
  Trophy,
  GraduationCap,
  Dumbbell,
  Car,
  Sparkles,
  MapPin,
  Clock,
  ChevronRight,
  ShieldCheck,
  Search,
} from "lucide-react";

const CATEGORIES = [
  { id: "all", name: "All Services", icon: Sparkles },
  { id: "salon", name: "Hair & Salons", icon: Scissors },
  { id: "clinics", name: "Clinics & Doctors", icon: Stethoscope },
  { id: "turfs", name: "Turfs & Sports", icon: Trophy },
  { id: "tutors", name: "Tutors & Academics", icon: GraduationCap },
  { id: "fitness", name: "Gym & Yoga", icon: Dumbbell },
  { id: "auto", name: "Auto Detailing", icon: Car },
];

const LISTINGS = [
  {
    id: "aura-luxury-spa",
    name: "Aura Luxury Hair Lounge & Spa",
    area: "Indiranagar, Bangalore",
    distance: "1.2 km away",
    category: "Hair & Salons",
    rating: 4.98,
    reviews: 142,
    price: "₹499",
    nextSlot: "Today at 2:30 PM",
    imageGradient: "from-amber-200 via-rose-200 to-pink-300",
    servicePreview: "Haircut, Keratin, Beard Grooming",
    isGuestFavorite: true,
  },
  {
    id: "dr-rao-dental",
    name: "Dr. Rao's Multi-Specialty Dental Clinic",
    area: "Koramangala 4th Block, Bangalore",
    distance: "2.4 km away",
    category: "Clinics & Doctors",
    rating: 4.95,
    reviews: 318,
    price: "₹650",
    nextSlot: "Today at 4:00 PM",
    imageGradient: "from-cyan-200 via-blue-200 to-indigo-300",
    servicePreview: "Dental Clean, X-Ray, Root Canal",
    isGuestFavorite: true,
  },
  {
    id: "apex-turf",
    name: "Apex FIFA 7v7 Astroturf Arena",
    area: "HSR Layout, Bangalore",
    distance: "3.1 km away",
    category: "Turfs & Sports",
    rating: 4.88,
    reviews: 204,
    price: "₹1,200",
    nextSlot: "Today at 6:00 PM",
    imageGradient: "from-emerald-200 via-green-200 to-teal-300",
    servicePreview: "Full Pitch, Floodlights, Bibs Included",
    isGuestFavorite: false,
  },
  {
    id: "zenith-piano",
    name: "Zenith Master Piano & Vocal Studio",
    area: "Whitefield, Bangalore",
    distance: "4.8 km away",
    category: "Tutors & Academics",
    rating: 5.0,
    reviews: 86,
    price: "₹800",
    nextSlot: "Tomorrow at 10:00 AM",
    imageGradient: "from-purple-200 via-violet-200 to-indigo-300",
    servicePreview: "1-on-1 Classical Piano, Trinity Prep",
    isGuestFavorite: true,
  },
  {
    id: "prana-yoga",
    name: "Prana Ashtanga Yoga & Sound Bath",
    area: "Jayanagar, Bangalore",
    distance: "1.8 km away",
    category: "Gym & Yoga",
    rating: 4.92,
    reviews: 119,
    price: "₹450",
    nextSlot: "Tomorrow at 7:00 AM",
    imageGradient: "from-orange-200 via-amber-200 to-yellow-300",
    servicePreview: "60-min Guided Flow, Breathwork",
    isGuestFavorite: false,
  },
  {
    id: "torque-detailing",
    name: "Torque Ceramic Detailing Studio",
    area: "Bellandur, Bangalore",
    distance: "5.2 km away",
    category: "Auto Detailing",
    rating: 4.96,
    reviews: 167,
    price: "₹1,499",
    nextSlot: "Tomorrow at 11:30 AM",
    imageGradient: "from-slate-300 via-zinc-400 to-slate-500",
    servicePreview: "Foam Wash, Ceramic Wax, Interior Spa",
    isGuestFavorite: true,
  },
  {
    id: "glow-skin",
    name: "Glow & Co. Ayurvedic Skin Clinic",
    area: "Malleshwaram, Bangalore",
    distance: "3.6 km away",
    category: "Clinics & Doctors",
    rating: 4.89,
    reviews: 94,
    price: "₹750",
    nextSlot: "Friday at 1:00 PM",
    imageGradient: "from-lime-200 via-emerald-200 to-green-300",
    servicePreview: "Herbal Facial, Panchakarma Consultation",
    isGuestFavorite: false,
  },
  {
    id: "strike-cricket",
    name: "Strike Zone Cricket Nets & Bowling Machine",
    area: "Sarjapur Road, Bangalore",
    distance: "4.1 km away",
    category: "Turfs & Sports",
    rating: 4.85,
    reviews: 153,
    price: "₹900",
    nextSlot: "Friday at 5:00 PM",
    imageGradient: "from-blue-200 via-sky-200 to-indigo-300",
    servicePreview: "Automated Robopitch Machine, 60 mins",
    isGuestFavorite: false,
  },
];

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchWhere, setSearchWhere] = useState("");
  const [searchService, setSearchService] = useState("");
  const [searchWhen, setSearchWhen] = useState("all");
  const [liked, setLiked] = useState<Record<string, boolean>>({});

  function toggleLike(id: string, e: React.MouseEvent) {
    e.preventDefault();
    setLiked((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleResetFilters() {
    setSelectedCategory("all");
    setSearchWhere("");
    setSearchService("");
    setSearchWhen("all");
  }

  const isFiltered =
    selectedCategory !== "all" ||
    searchWhere.trim() !== "" ||
    searchService.trim() !== "" ||
    searchWhen !== "all";

  const filteredListings = LISTINGS.filter((item) => {
    // 1. Category Filter
    const matchesCat =
      selectedCategory === "all" ||
      item.category.toLowerCase().includes(selectedCategory) ||
      Boolean(CATEGORIES.find((c) => c.id === selectedCategory)?.name.includes(item.category));

    // 2. Where Filter
    const matchesWhere =
      !searchWhere.trim() ||
      item.area.toLowerCase().includes(searchWhere.toLowerCase().trim());

    // 3. Service Filter
    const matchesService =
      !searchService.trim() ||
      item.name.toLowerCase().includes(searchService.toLowerCase().trim()) ||
      item.servicePreview.toLowerCase().includes(searchService.toLowerCase().trim()) ||
      item.category.toLowerCase().includes(searchService.toLowerCase().trim());

    // 4. When Filter
    const matchesWhen =
      searchWhen === "all" ||
      (searchWhen === "today" && item.nextSlot.toLowerCase().includes("today")) ||
      (searchWhen === "tomorrow" && item.nextSlot.toLowerCase().includes("tomorrow"));

    return matchesCat && matchesWhere && matchesService && matchesWhen;
  });

  return (
    <div className="min-h-screen bg-white text-[#222222] font-sans antialiased">
      {/* Airbnb Header */}
      <Navbar />

      {/* Floating Big Search Hero Bar (Mobile & Desktop) */}
      <div className="bg-[#F7F7F7] py-8 px-4 sm:px-8 border-b border-[#EBEBEB]">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-6 space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#222222] tracking-tight">
              Book local services, verified slots only
            </h1>
            <p className="text-xs sm:text-sm text-[#717171]">
              Zero double-bookings with automated slot reservation locks
            </p>
          </div>

          {/* Airbnb Segmented Capsule Search Bar */}
          <div className="bg-white rounded-full p-2 border border-[#DDDDDD] shadow-[0_3px_12px_rgba(0,0,0,0.08)] flex flex-col md:flex-row items-center divide-y md:divide-y-0 md:divide-x divide-[#EBEBEB]">
            {/* Field 1: Where */}
            <div className="w-full md:w-1/3 px-6 py-2.5 hover:bg-[#F7F7F7] rounded-full transition-colors cursor-pointer text-left">
              <label className="text-[10px] uppercase font-extrabold text-[#222222] tracking-wider block">
                Where
              </label>
              <input
                type="text"
                value={searchWhere}
                onChange={(e) => setSearchWhere(e.target.value)}
                placeholder="Indiranagar, Koramangala..."
                className="w-full text-xs font-semibold text-[#222222] bg-transparent outline-none truncate"
              />
            </div>

            {/* Field 2: Service */}
            <div className="w-full md:w-1/3 px-6 py-2.5 hover:bg-[#F7F7F7] rounded-full transition-colors cursor-pointer text-left">
              <label className="text-[10px] uppercase font-extrabold text-[#222222] tracking-wider block">
                Service
              </label>
              <input
                type="text"
                value={searchService}
                onChange={(e) => setSearchService(e.target.value)}
                placeholder="Haircut, Dental, Turf, Piano..."
                className="w-full text-xs font-semibold text-[#222222] placeholder:text-[#717171] bg-transparent outline-none truncate"
              />
            </div>

            {/* Field 3: When + Action */}
            <div className="w-full md:w-1/3 px-6 py-2 flex items-center justify-between hover:bg-[#F7F7F7] rounded-full transition-colors cursor-pointer text-left">
              <div>
                <label className="text-[10px] uppercase font-extrabold text-[#222222] tracking-wider block">
                  When
                </label>
                <select
                  value={searchWhen}
                  onChange={(e) => setSearchWhen(e.target.value)}
                  className="text-xs font-semibold text-[#222222] bg-transparent outline-none cursor-pointer"
                >
                  <option value="all">Any open slot</option>
                  <option value="today">Available Today</option>
                  <option value="tomorrow">Available Tomorrow</option>
                </select>
              </div>

              <button
                type="button"
                className="h-12 w-12 rounded-full bg-[#FF385C] hover:bg-[#E00B41] flex items-center justify-center text-white shadow-md transition-colors cursor-pointer shrink-0 ml-2"
              >
                <Search className="w-5 h-5 stroke-[2.5]" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Airbnb Category Bar Strip */}
      <div className="border-b border-[#EBEBEB] sticky top-20 bg-white/95 backdrop-blur-md z-30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 flex items-center justify-between gap-4">
          <div className="flex items-center gap-8 overflow-x-auto no-scrollbar py-4">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex flex-col items-center gap-2 pb-2 shrink-0 border-b-2 transition-all cursor-pointer group ${
                    isActive
                      ? "border-[#222222] text-[#222222]"
                      : "border-transparent text-[#717171] hover:text-[#222222] hover:border-[#DDDDDD]"
                  }`}
                >
                  <Icon
                    className={`w-6 h-6 transition-transform group-hover:scale-110 ${
                      isActive ? "text-[#222222]" : "text-[#717171]"
                    }`}
                  />
                  <span className="text-xs font-semibold whitespace-nowrap">{cat.name}</span>
                </button>
              );
            })}
          </div>

          {isFiltered && (
            <button
              onClick={handleResetFilters}
              className="text-xs font-bold text-[#FF385C] hover:underline shrink-0 px-2"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Live Counter & Card Grid */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#717171]">
            Showing {filteredListings.length} {filteredListings.length === 1 ? "place" : "places"} available in Bangalore
          </span>
        </div>

        {filteredListings.length === 0 ? (
          <div className="py-20 text-center space-y-4 max-w-md mx-auto">
            <h3 className="text-lg font-extrabold text-[#222222]">No places match your search</h3>
            <p className="text-xs text-[#717171]">
              Try adjusting your neighborhood name, search for another treatment, or clear the search filters.
            </p>
            <button
              onClick={handleResetFilters}
              className="h-10 px-5 rounded-full bg-[#222222] hover:bg-black text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
            {filteredListings.map((listing) => (
            <Link href={`/v/${listing.id}`} key={listing.id} className="group block cursor-pointer">
              {/* Image Aspect Box with Airbnb rounded corners & heart */}
              <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-slate-100 shadow-xs mb-3">
                <div
                  className={`w-full h-full bg-gradient-to-tr ${listing.imageGradient} flex flex-col justify-between p-3.5 group-hover:scale-105 transition-transform duration-300`}
                >
                  <div className="flex items-center justify-between">
                    {listing.isGuestFavorite ? (
                      <span className="bg-white/95 backdrop-blur-xs text-[#222222] text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-xs">
                        Guest favorite
                      </span>
                    ) : (
                      <span className="bg-black/30 backdrop-blur-xs text-white text-[11px] font-semibold px-2 py-0.5 rounded-full">
                        Instant Book
                      </span>
                    )}

                    <button
                      onClick={(e) => toggleLike(listing.id, e)}
                      className="h-8 w-8 rounded-full bg-transparent flex items-center justify-center text-white hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Heart
                        className={`w-6 h-6 stroke-[2] ${
                          liked[listing.id]
                            ? "fill-[#FF385C] stroke-[#FF385C]"
                            : "stroke-white fill-black/20"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex justify-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-white opacity-100" />
                    <span className="h-1.5 w-1.5 rounded-full bg-white/60" />
                    <span className="h-1.5 w-1.5 rounded-full bg-white/60" />
                    <span className="h-1.5 w-1.5 rounded-full bg-white/60" />
                  </div>
                </div>
              </div>

              {/* Listing Details (Exact Airbnb typography hierarchy) */}
              <div className="space-y-1 text-sm">
                {/* Line 1: Title + Star Rating */}
                <div className="flex items-center justify-between font-bold text-[#222222]">
                  <span className="truncate pr-2">{listing.name}</span>
                  <div className="flex items-center gap-1 shrink-0 font-medium text-xs">
                    <Star className="w-3.5 h-3.5 fill-[#222222] text-[#222222]" />
                    <span>{listing.rating.toFixed(2)}</span>
                  </div>
                </div>

                {/* Line 2: Distance & Area */}
                <div className="text-xs text-[#717171] truncate">
                  {listing.area} • {listing.distance}
                </div>

                {/* Line 3: Next Slot Availability */}
                <div className="text-xs font-medium text-emerald-700 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{listing.nextSlot}</span>
                </div>

                {/* Line 4: Price Per Slot */}
                <div className="pt-1 text-sm text-[#222222]">
                  <span className="font-extrabold">{listing.price}</span>
                  <span className="font-normal text-[#717171]"> / slot</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>

      {/* Airbnb Bottom Floating Guarantee Bar */}
      <section className="border-t border-[#EBEBEB] bg-[#F7F7F7] py-12 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-[#222222]">
          <div className="flex gap-4 items-start">
            <div className="h-12 w-12 rounded-full bg-[#FF385C]/10 text-[#FF385C] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 stroke-[2]" />
            </div>
            <div>
              <h3 className="font-bold text-base mb-1">Zero Double-Booking Guarantee</h3>
              <p className="text-xs text-[#717171] leading-relaxed">
                PostgreSQL kernel GiST exclusion constraints ensure no two customers can book the same staff slot at the same time.
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <div className="h-12 w-12 rounded-full bg-[#FF385C]/10 text-[#FF385C] flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6 stroke-[2]" />
            </div>
            <div>
              <h3 className="font-bold text-base mb-1">15-Minute Slot Hold Lock</h3>
              <p className="text-xs text-[#717171] leading-relaxed">
                When you initiate checkout, the slot is locked for 15 minutes and automatically released if payment is not completed.
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <div className="h-12 w-12 rounded-full bg-[#FF385C]/10 text-[#FF385C] flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6 stroke-[2]" />
            </div>
            <div>
              <h3 className="font-bold text-base mb-1">100% Free Cancellations</h3>
              <p className="text-xs text-[#717171] leading-relaxed">
                Cancel free of charge up to 24 hours before your booking with instant automatic refunds to your source payment method.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Airbnb Minimal Footer */}
      <footer className="border-t border-[#EBEBEB] bg-white py-6 px-4 sm:px-8 text-xs text-[#717171]">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span>© 2026 Slotly, Inc.</span>
            <span>•</span>
            <Link href="/" className="hover:underline">Privacy</Link>
            <span>•</span>
            <Link href="/" className="hover:underline">Terms</Link>
            <span>•</span>
            <Link href="/" className="hover:underline">Sitemap</Link>
          </div>

          <div className="flex items-center gap-4 font-semibold text-[#222222]">
            <span>English (IN)</span>
            <span>₹ INR</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
