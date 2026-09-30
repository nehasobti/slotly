"use client";

import { useState, use } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import {
  Star,
  Share2,
  Heart,
  MapPin,
  Clock,
  ShieldCheck,
  Calendar as CalendarIcon,
  User,
  X,
  CreditCard,
  Building,
} from "lucide-react";

interface ServiceItem {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  bufferMinutes: number;
  price: number;
}

interface StaffMember {
  id: string;
  name: string;
  role: string;
  rating: string;
}

interface VendorDetail {
  name: string;
  category: string;
  rating: number;
  reviews: number;
  area: string;
  hostName: string;
  gradient: string;
  photos: string[];
  description: string;
  services: ServiceItem[];
  staff: StaffMember[];
  slots: string[];
}

const VENDOR_CATALOG: Record<string, VendorDetail> = {
  "aura-luxury-spa": {
    name: "Aura Luxury Hair Lounge & Spa",
    category: "Hair & Salons",
    rating: 4.98,
    reviews: 142,
    area: "Indiranagar 100ft Road, Bangalore",
    hostName: "Aura Wellness",
    gradient: "from-amber-200 via-rose-200 to-pink-300",
    photos: [
      "Primary Salon Studio",
      "Styling Stations",
      "Spa Suite",
      "Private Lounge",
      "Aromatherapy Bar",
    ],
    description:
      "Premier luxury salon and wellness sanctuary offering bespoke precision styling, haircare, and soothing rejuvenation therapies in an ambient private setting.",
    services: [
      {
        id: "s1",
        name: "Signature Haircut & Blowdry",
        description: "Precision haircut, luxury scalp cleanse, and signature blowdry finish.",
        durationMinutes: 45,
        bufferMinutes: 15,
        price: 499,
      },
      {
        id: "s2",
        name: "Swedish Relaxation Therapy",
        description: "Full body relaxation therapy using aromatic organic herbal oils.",
        durationMinutes: 60,
        bufferMinutes: 15,
        price: 1499,
      },
      {
        id: "s3",
        name: "Beard Sculpting & Hot Towel",
        description: "Custom beard trim with steam hot-towel infusion and organic oil finish.",
        durationMinutes: 30,
        bufferMinutes: 10,
        price: 350,
      },
      {
        id: "s4",
        name: "Hydra Glow Express Facial",
        description:
          "Deep pore ultrasonic extraction, hyaluronic acid hydration, and cooling sheet mask.",
        durationMinutes: 45,
        bufferMinutes: 15,
        price: 899,
      },
    ],
    staff: [
      { id: "st1", name: "Alex Rivera", role: "Master Stylist", rating: "4.98" },
      { id: "st2", name: "Elena Chen", role: "Lead Wellness Therapist", rating: "4.96" },
      { id: "st3", name: "Sara Khan", role: "Senior Colorist", rating: "4.95" },
    ],
    slots: ["10:00 AM", "11:30 AM", "02:00 PM", "03:30 PM", "04:30 PM", "06:00 PM"],
  },

  "dr-rao-dental": {
    name: "Dr. Rao's Multi-Specialty Dental Clinic",
    category: "Clinics & Doctors",
    rating: 4.95,
    reviews: 318,
    area: "Koramangala 4th Block, Bangalore",
    hostName: "Dr. Arvind Rao, MDS",
    gradient: "from-cyan-200 via-blue-200 to-indigo-300",
    photos: [
      "Dental Operatory 1",
      "Digital OPG X-Ray",
      "Sterilization Bay",
      "Consultation Suite",
      "Recovery Lounge",
    ],
    description:
      "Advanced multi-specialty dental practice with microscope-guided endodontics, pain-free laser technology, and comprehensive smile makeovers.",
    services: [
      {
        id: "dr1",
        name: "Comprehensive Checkup & Ultrasonic Scaling",
        description:
          "Complete dental examination, digital intraoral camera tour, and stain removal scaling.",
        durationMinutes: 30,
        bufferMinutes: 10,
        price: 650,
      },
      {
        id: "dr2",
        name: "In-Office Laser Teeth Whitening",
        description:
          "Advanced blue-laser whitening session lightening teeth up to 6 shades safely.",
        durationMinutes: 60,
        bufferMinutes: 15,
        price: 2499,
      },
      {
        id: "dr3",
        name: "Microscope-Guided Root Canal Consultation",
        description:
          "High-magnification diagnosis, digital 3D scans, and personalized single-sitting plan.",
        durationMinutes: 45,
        bufferMinutes: 15,
        price: 1200,
      },
      {
        id: "dr4",
        name: "Clear Aligners 3D Simulation Scan",
        description:
          "Optical intraoral scanning and real-time 3D simulation of teeth straightening.",
        durationMinutes: 45,
        bufferMinutes: 15,
        price: 999,
      },
    ],
    staff: [
      { id: "dr-st1", name: "Dr. Arvind Rao", role: "Chief Endodontist", rating: "4.98" },
      { id: "dr-st2", name: "Dr. Meera Iyer", role: "Cosmetic Dentist", rating: "4.95" },
      { id: "dr-st3", name: "Dr. Sandeep Paul", role: "Orthodontist", rating: "4.93" },
    ],
    slots: ["09:30 AM", "11:00 AM", "01:00 PM", "04:00 PM", "05:30 PM", "07:00 PM"],
  },

  "apex-turf": {
    name: "Apex FIFA 7v7 Astroturf Arena",
    category: "Turfs & Sports",
    rating: 4.88,
    reviews: 204,
    area: "HSR Layout Sector 2, Bangalore",
    hostName: "Apex Sports Management",
    gradient: "from-emerald-200 via-green-200 to-teal-300",
    photos: [
      "Full 7v7 Floodlit Pitch",
      "Dugout & Seating",
      "Warmup Court",
      "Locker & Shower Room",
      "Sports Cafe",
    ],
    description:
      "FIFA-grade artificial astroturf facility equipped with 1000-lux tournament floodlights, European perimeter netting, and full changing amenities.",
    services: [
      {
        id: "ap1",
        name: "60-Min Full Pitch 7v7 Turf Slot",
        description: "Exclusive full turf pitch access, tournament footballs, and team bibs.",
        durationMinutes: 60,
        bufferMinutes: 0,
        price: 1200,
      },
      {
        id: "ap2",
        name: "90-Min Evening Match Slot under Floodlights",
        description: "90 minutes of night football under high-powered professional floodlights.",
        durationMinutes: 90,
        bufferMinutes: 0,
        price: 1800,
      },
      {
        id: "ap3",
        name: "1-on-1 Football Tactical Coaching",
        description: "Private skill training with AFC-certified coach focusing on drills and agility.",
        durationMinutes: 60,
        bufferMinutes: 10,
        price: 750,
      },
      {
        id: "ap4",
        name: "Weekend 2-Hour Tournament Block",
        description: "Extended two-hour pitch reservation with referee services and scorekeeping.",
        durationMinutes: 120,
        bufferMinutes: 15,
        price: 2300,
      },
    ],
    staff: [
      { id: "ap-st1", name: "Coach Vikram Das", role: "AFC Licensed Coach", rating: "4.92" },
      { id: "ap-st2", name: "Rohan Mehta", role: "Pitch Manager & Referee", rating: "4.85" },
      { id: "ap-st3", name: "Karan Nair", role: "Fitness & Conditioning Coach", rating: "4.88" },
    ],
    slots: ["06:00 AM", "08:00 AM", "04:00 PM", "06:00 PM", "08:00 PM", "10:00 PM"],
  },

  "zenith-piano": {
    name: "Zenith Master Piano & Vocal Studio",
    category: "Tutors & Academics",
    rating: 5.0,
    reviews: 86,
    area: "Whitefield Inner Circle, Bangalore",
    hostName: "Maestro David Fernandes",
    gradient: "from-purple-200 via-violet-200 to-indigo-300",
    photos: [
      "Yamaha C3 Grand Piano Room",
      "Vocal Acoustic Studio",
      "Music Theory Desk",
      "Listening Room",
      "Recording Pod",
    ],
    description:
      "Acoustically isolated private studio offering personalized classical and contemporary instruction on handcrafted grand pianos.",
    services: [
      {
        id: "zn1",
        name: "1-on-1 Classical Piano Session",
        description: "Individual master instruction on Yamaha C3 Grand Piano tailored to your level.",
        durationMinutes: 45,
        bufferMinutes: 15,
        price: 800,
      },
      {
        id: "zn2",
        name: "Contemporary Vocal & Voice Culture",
        description: "Breath support, pitch stabilization, and repertoire development.",
        durationMinutes: 45,
        bufferMinutes: 15,
        price: 750,
      },
      {
        id: "zn3",
        name: "Trinity College Grade Exam Prep (60m)",
        description: "Intensive exam coaching including sight-reading, pieces, and aural tests.",
        durationMinutes: 60,
        bufferMinutes: 15,
        price: 1100,
      },
    ],
    staff: [
      { id: "zn-st1", name: "David Fernandes", role: "Concert Pianist & Tutor", rating: "5.00" },
      { id: "zn-st2", name: "Aparna Sen", role: "Vocal Coach & Soprano", rating: "4.97" },
    ],
    slots: ["10:00 AM", "11:30 AM", "02:00 PM", "04:00 PM", "05:30 PM", "07:00 PM"],
  },

  "prana-yoga": {
    name: "Prana Ashtanga Yoga & Sound Bath",
    category: "Gym & Yoga",
    rating: 4.92,
    reviews: 119,
    area: "Jayanagar 4th Block, Bangalore",
    hostName: "Yogini Sunita Rao",
    gradient: "from-orange-200 via-amber-200 to-yellow-300",
    photos: [
      "Teak Wood Yoga Shala",
      "Tibetan Singing Bowl Altar",
      "Pranayama Meditation Hall",
      "Herbal Tea Garden",
      "Sound Pod",
    ],
    description:
      "Serene sanctuary dedicated to traditional Ashtanga Vinyasa, guided pranayama, and healing sound frequency baths.",
    services: [
      {
        id: "py1",
        name: "60-Min Guided Ashtanga Vinyasa Flow",
        description: "Dynamic sequenced flow aligning breath with movement for strength and focus.",
        durationMinutes: 60,
        bufferMinutes: 15,
        price: 450,
      },
      {
        id: "py2",
        name: "Tibetan Singing Bowl Sound Bath",
        description: "Vibrational acoustic sound healing session relieving stress and anxiety.",
        durationMinutes: 45,
        bufferMinutes: 15,
        price: 600,
      },
      {
        id: "py3",
        name: "Private 1-on-1 Therapeutic Yoga",
        description: "Customized therapeutic sequence targeting postural correction and mobility.",
        durationMinutes: 60,
        bufferMinutes: 15,
        price: 950,
      },
    ],
    staff: [
      { id: "py-st1", name: "Sunita Rao", role: "E-RYT 500 Lead Instructor", rating: "4.96" },
      { id: "py-st2", name: "Kabir Joshi", role: "Sound Healer", rating: "4.91" },
    ],
    slots: ["07:00 AM", "08:30 AM", "10:30 AM", "05:00 PM", "06:30 PM", "07:45 PM"],
  },

  "torque-detailing": {
    name: "Torque Ceramic Detailing Studio",
    category: "Auto Detailing",
    rating: 4.96,
    reviews: 167,
    area: "Bellandur ORR, Bangalore",
    hostName: "Torque Automotive Lab",
    gradient: "from-slate-300 via-zinc-400 to-slate-500",
    photos: [
      "Dust-Free Coating Bay",
      "Pressure Wash Station",
      "Interior Steam Spa",
      "Paint Inspection Tunnel",
      "Customer Lounge",
    ],
    description:
      "Automotive laboratory specializing in multi-stage paint correction, 9H ceramic glass coatings, and interior steam sanitation.",
    services: [
      {
        id: "tq1",
        name: "Signature Snow Foam Wash & Carnauba Wax",
        description:
          "pH-neutral foam bath, two-bucket hand wash, wheel de-ironing, and wax seal.",
        durationMinutes: 60,
        bufferMinutes: 15,
        price: 1499,
      },
      {
        id: "tq2",
        name: "Interior Deep Steam Disinfection & Leather Spa",
        description: "High-pressure 140°C steam extraction for upholstery, vents, and roof liner.",
        durationMinutes: 90,
        bufferMinutes: 15,
        price: 2200,
      },
      {
        id: "tq3",
        name: "3-Stage Paint Correction & Swirl Removal",
        description:
          "Rotary and dual-action compounding removing up to 90% of surface scratches.",
        durationMinutes: 180,
        bufferMinutes: 30,
        price: 4500,
      },
    ],
    staff: [
      { id: "tq-st1", name: "Rajesh Kumar", role: "Master Detailer", rating: "4.98" },
      { id: "tq-st2", name: "Imran Sheikh", role: "Paint Correction Specialist", rating: "4.94" },
    ],
    slots: ["09:00 AM", "11:30 AM", "02:00 PM", "04:30 PM"],
  },

  "glow-skin": {
    name: "Glow & Co. Ayurvedic Skin Clinic",
    category: "Clinics & Doctors",
    rating: 4.89,
    reviews: 94,
    area: "Malleshwaram 15th Cross, Bangalore",
    hostName: "Vaidya Shreya Bhat",
    gradient: "from-lime-200 via-emerald-200 to-green-300",
    photos: [
      "Ayurvedic Treatment Room",
      "Herbal Steam Chamber",
      "Nadi Pariksha Desk",
      "Apothecary Dispensary",
      "Relaxation Room",
    ],
    description:
      "Holistic wellness and skin clinic applying classical Ayurvedic herbal formulations, pulse diagnosis, and Panchakarma therapies.",
    services: [
      {
        id: "gl1",
        name: "Mukha Lepam Ayurvedic Herbal Facial",
        description: "Custom herbal paste mask formulated fresh based on your body dosha.",
        durationMinutes: 60,
        bufferMinutes: 15,
        price: 750,
      },
      {
        id: "gl2",
        name: "Ayurvedic Pulse Diagnosis (Nadi Pariksha)",
        description:
          "Comprehensive physical and energetic assessment with tailored herbal diet roadmap.",
        durationMinutes: 30,
        bufferMinutes: 10,
        price: 500,
      },
      {
        id: "gl3",
        name: "Shirodhara Warm Herbal Oil Therapy",
        description: "Continuous stream of medicated herbal oils on the forehead to calm the nervous system.",
        durationMinutes: 60,
        bufferMinutes: 15,
        price: 1800,
      },
    ],
    staff: [
      { id: "gl-st1", name: "Dr. Shreya Bhat", role: "BAMS Senior Physician", rating: "4.95" },
      { id: "gl-st2", name: "Anjali Pillai", role: "Panchakarma Therapist", rating: "4.88" },
    ],
    slots: ["10:00 AM", "11:30 AM", "01:00 PM", "03:30 PM", "05:00 PM"],
  },

  "strike-cricket": {
    name: "Strike Zone Cricket Nets & Bowling Machine",
    category: "Turfs & Sports",
    rating: 4.85,
    reviews: 153,
    area: "Sarjapur Road, Bangalore",
    hostName: "Strike Zone Cricket Academy",
    gradient: "from-blue-200 via-sky-200 to-indigo-300",
    photos: [
      "Robopitch Machine Lane 1",
      "Fast Bowling Turf Net",
      "Spin Bowling Astroturf",
      "Video Analysis Suite",
      "Players Dugout",
    ],
    description:
      "All-weather cricket training arena with programmable Robopitch bowling machines (up to 145 km/h) and professional turf practice wickets.",
    services: [
      {
        id: "sc1",
        name: "60-Min Automated Robopitch Bowling Machine Slot",
        description:
          "Speed, swing, and spin programmable machine with 150 cricket balls included.",
        durationMinutes: 60,
        bufferMinutes: 0,
        price: 900,
      },
      {
        id: "sc2",
        name: "60-Min Standard Astroturf Practice Net",
        description: "Turf-grade practice net for squad training and open net bowling.",
        durationMinutes: 60,
        bufferMinutes: 0,
        price: 500,
      },
      {
        id: "sc3",
        name: "1-on-1 Batting Video Analysis Session",
        description:
          "Slow-motion frame-by-frame bat trajectory review with certified coach.",
        durationMinutes: 60,
        bufferMinutes: 15,
        price: 1200,
      },
    ],
    staff: [
      { id: "sc-st1", name: "Coach Robin Singh", role: "BCA Level 2 Coach", rating: "4.90" },
      { id: "sc-st2", name: "Kunal Sen", role: "Machine Operator & Analyst", rating: "4.82" },
    ],
    slots: ["06:30 AM", "08:00 AM", "04:30 PM", "06:00 PM", "07:30 PM", "09:00 PM"],
  },
};

export default function VendorStorefrontPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const router = useRouter();
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;

  // Retrieve vendor from catalog or generate dynamic fallback from slug
  const vendor: VendorDetail = VENDOR_CATALOG[slug] || {
    name: slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" "),
    category: "Professional Services",
    rating: 4.95,
    reviews: 64,
    area: "Central Business District, Bangalore",
    hostName: "Verified Host",
    gradient: "from-amber-200 via-rose-200 to-pink-300",
    photos: [
      "Main Studio Reception",
      "Service Suite 1",
      "Private Consultation",
      "Executive Lounge",
      "Refreshment Bay",
    ],
    description:
      "Verified local partner on Slotly offering bookable professional services with instant confirmation and automated schedule management.",
    services: [
      {
        id: "def1",
        name: "Standard 45-Min Appointment",
        description: "Comprehensive session with dedicated specialist.",
        durationMinutes: 45,
        bufferMinutes: 15,
        price: 499,
      },
      {
        id: "def2",
        name: "Express 30-Min Quick Slot",
        description: "Targeted quick turnaround consultation.",
        durationMinutes: 30,
        bufferMinutes: 10,
        price: 350,
      },
    ],
    staff: [
      { id: "def-st1", name: "Alex Rivera", role: "Lead Specialist", rating: "4.95" },
      { id: "def-st2", name: "Elena Chen", role: "Senior Consultant", rating: "4.92" },
    ],
    slots: ["10:00 AM", "11:30 AM", "02:00 PM", "04:00 PM", "05:30 PM"],
  };

  const [selectedService, setSelectedService] = useState<ServiceItem>(vendor.services[0]);
  const [selectedStaff, setSelectedStaff] = useState<string>(vendor.staff[0]?.name || "Lead Specialist");
  const [selectedSlot, setSelectedSlot] = useState<string>(vendor.slots[0] || "10:00 AM");
  const [selectedDate, setSelectedDate] = useState<string>("Today, Oct 1");
  const [showCheckout, setShowCheckout] = useState(false);

  // Checkout form
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMode, setPaymentMode] = useState<"online" | "at_venue">("at_venue");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirmBooking(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/bookings/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorSlug: slug,
          serviceName: selectedService.name,
          staffName: selectedStaff,
          date: "2026-10-01",
          timeSlot: selectedSlot,
          priceRupees: selectedService.price,
          paymentMode,
          customerName,
          customerEmail,
          customerPhone,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to confirm reservation");
      } else {
        router.push(`/booking/${data.bookingCode || "SLOT-98421"}`);
      }
    } catch (err: any) {
      setError(err?.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white text-[#222222] font-sans antialiased">
      <Navbar />

      <main className="max-w-[1280px] mx-auto px-4 sm:px-8 py-8 space-y-8">
        {/* Title Header */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#222222]">
              {vendor.name}
            </h1>
            <div className="flex items-center gap-3 text-xs font-semibold text-[#222222]">
              <button className="flex items-center gap-1.5 hover:bg-[#F7F7F7] px-3 py-2 rounded-lg transition-colors cursor-pointer underline">
                <Share2 className="w-3.5 h-3.5" /> Share
              </button>
              <button className="flex items-center gap-1.5 hover:bg-[#F7F7F7] px-3 py-2 rounded-lg transition-colors cursor-pointer underline">
                <Heart className="w-3.5 h-3.5" /> Save
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#717171] flex-wrap">
            <span className="font-extrabold text-[#222222] flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-[#222222] text-[#222222]" /> {vendor.rating.toFixed(2)}
            </span>
            <span>•</span>
            <span className="underline font-semibold text-[#222222]">{vendor.reviews} reviews</span>
            <span>•</span>
            <span className="bg-[#F7F7F7] text-[#222222] font-bold px-2 py-0.5 rounded-md">
              {vendor.category}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> {vendor.area}
            </span>
          </div>
        </div>

        {/* Airbnb 5-Photo Gallery Collage */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 rounded-3xl overflow-hidden h-[340px] sm:h-[420px]">
          <div
            className={`md:col-span-2 relative bg-gradient-to-tr ${vendor.gradient} flex items-end p-6`}
          >
            <span className="bg-white/90 backdrop-blur-xs text-[#222222] text-xs font-bold px-3 py-1.5 rounded-full shadow-xs">
              {vendor.photos[0]}
            </span>
          </div>

          <div className="hidden md:grid grid-rows-2 gap-2">
            <div className="bg-gradient-to-tr from-rose-100 to-amber-100 rounded-lg flex items-end p-4">
              <span className="text-[11px] font-semibold text-[#222222] bg-white/80 px-2 py-0.5 rounded-md">
                {vendor.photos[1]}
              </span>
            </div>
            <div className="bg-gradient-to-tr from-cyan-100 to-blue-200 rounded-lg flex items-end p-4">
              <span className="text-[11px] font-semibold text-[#222222] bg-white/80 px-2 py-0.5 rounded-md">
                {vendor.photos[2]}
              </span>
            </div>
          </div>

          <div className="hidden md:grid grid-rows-2 gap-2">
            <div className="bg-gradient-to-tr from-purple-100 to-pink-200 rounded-lg flex items-end p-4">
              <span className="text-[11px] font-semibold text-[#222222] bg-white/80 px-2 py-0.5 rounded-md">
                {vendor.photos[3]}
              </span>
            </div>
            <div className="bg-gradient-to-tr from-emerald-100 to-teal-200 rounded-lg flex items-end p-4">
              <span className="text-[11px] font-semibold text-[#222222] bg-white/80 px-2 py-0.5 rounded-md">
                {vendor.photos[4] || vendor.photos[0]}
              </span>
            </div>
          </div>
        </div>

        {/* Content & Booking Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-6">
          {/* Left Column: Details & Services */}
          <div className="lg:col-span-2 space-y-8">
            {/* Host Details */}
            <div className="flex items-center justify-between border-b border-[#EBEBEB] pb-6">
              <div>
                <h2 className="text-xl font-bold text-[#222222]">
                  Experience hosted by {vendor.hostName}
                </h2>
                <p className="text-xs text-[#717171] mt-0.5">
                  {vendor.staff.length} verified specialists • Instant confirmation • Protected slot lock
                </p>
              </div>
              <div className="h-14 w-14 rounded-full bg-[#FF385C] text-white flex items-center justify-center font-extrabold text-xl shadow-xs">
                {vendor.name[0]}
              </div>
            </div>

            {/* Description */}
            <div className="border-b border-[#EBEBEB] pb-6">
              <h3 className="text-lg font-extrabold text-[#222222] mb-2">About this destination</h3>
              <p className="text-xs text-[#717171] leading-relaxed">{vendor.description}</p>
            </div>

            {/* Highlights */}
            <div className="space-y-4 border-b border-[#EBEBEB] pb-6">
              <div className="flex items-start gap-4">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-[#222222]">Zero Concurrency Conflict</h4>
                  <p className="text-xs text-[#717171]">
                    Every slot is locked via PostgreSQL btree_gist exclusion constraints to guarantee no double-bookings.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Clock className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-[#222222]">Automated Turnaround Buffers</h4>
                  <p className="text-xs text-[#717171]">
                    Buffer periods are automatically scheduled after every reservation for resets and preparation.
                  </p>
                </div>
              </div>
            </div>

            {/* Services Menu Picker */}
            <div className="space-y-4 border-b border-[#EBEBEB] pb-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-[#222222]">Choose a Service / Option</h3>
                <span className="text-xs text-[#717171]">Select to configure slot</span>
              </div>

              <div className="space-y-3">
                {vendor.services.map((svc) => {
                  const isSelected = selectedService.id === svc.id;
                  return (
                    <div
                      key={svc.id}
                      onClick={() => setSelectedService(svc)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                        isSelected
                          ? "border-[#222222] bg-[#F7F7F7] shadow-xs"
                          : "border-[#DDDDDD] hover:border-[#717171]"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-[#222222]">{svc.name}</span>
                          {isSelected && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#222222] text-white">
                              Selected
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#717171]">{svc.description}</p>
                        <div className="text-[11px] text-[#717171] font-medium flex items-center gap-2 pt-0.5">
                          <span>{svc.durationMinutes} mins</span>
                          {svc.bufferMinutes > 0 && (
                            <>
                              <span>•</span>
                              <span>+{svc.bufferMinutes}m buffer</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-base font-extrabold text-[#222222]">
                          ₹{svc.price}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Staff Specialists */}
            <div className="space-y-4 border-b border-[#EBEBEB] pb-6">
              <h3 className="text-lg font-extrabold text-[#222222]">Assigned Specialists</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {vendor.staff.map((st) => {
                  const isChosen = selectedStaff === st.name;
                  return (
                    <button
                      key={st.id}
                      onClick={() => setSelectedStaff(st.name)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        isChosen
                          ? "border-[#222222] bg-[#F7F7F7] shadow-xs"
                          : "border-[#DDDDDD] hover:border-[#717171]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-[#222222] text-white flex items-center justify-center font-bold text-xs">
                          {st.name[0]}
                        </div>
                        <div>
                          <div className="font-bold text-xs text-[#222222] truncate">{st.name}</div>
                          <div className="text-[10px] text-[#717171] truncate">{st.role}</div>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between text-[11px]">
                        <span className="text-emerald-700 font-bold flex items-center gap-1">
                          <Star className="w-3 h-3 fill-emerald-700" /> {st.rating}
                        </span>
                        {isChosen ? (
                          <span className="text-xs font-bold text-[#222222]">Selected</span>
                        ) : (
                          <span className="text-[10px] text-[#717171]">Select</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Airbnb Floating Sticky Booking Capsule */}
          <div>
            <div className="sticky top-28 bg-white border border-[#DDDDDD] rounded-3xl p-6 shadow-[0_6px_20px_rgba(0,0,0,0.08)] space-y-6">
              {/* Header Price */}
              <div className="flex items-baseline justify-between border-b border-[#EBEBEB] pb-4">
                <div>
                  <span className="text-2xl font-extrabold text-[#222222]">
                    ₹{selectedService.price}
                  </span>
                  <span className="text-xs text-[#717171]"> / slot</span>
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold text-[#222222]">
                  <Star className="w-3.5 h-3.5 fill-[#222222]" /> {vendor.rating.toFixed(2)} • {vendor.reviews} reviews
                </div>
              </div>

              {/* Booking Controls Capsule */}
              <div className="rounded-2xl border border-[#B0B0B0] overflow-hidden text-xs">
                {/* Date Row */}
                <div className="p-3 border-b border-[#B0B0B0] flex items-center justify-between">
                  <div>
                    <label className="text-[9px] font-extrabold uppercase tracking-wider text-[#717171] block">
                      Date
                    </label>
                    <select
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="font-bold text-[#222222] bg-transparent outline-none cursor-pointer mt-0.5"
                    >
                      <option>Today, Oct 1</option>
                      <option>Tomorrow, Oct 2</option>
                      <option>Friday, Oct 3</option>
                      <option>Saturday, Oct 4</option>
                    </select>
                  </div>
                  <CalendarIcon className="w-4 h-4 text-[#717171]" />
                </div>

                {/* Specialist Row */}
                <div className="p-3 border-b border-[#B0B0B0] flex items-center justify-between">
                  <div>
                    <label className="text-[9px] font-extrabold uppercase tracking-wider text-[#717171] block">
                      Specialist
                    </label>
                    <span className="font-bold text-[#222222] block mt-0.5">
                      {selectedStaff}
                    </span>
                  </div>
                  <User className="w-4 h-4 text-[#717171]" />
                </div>

                {/* Time Slot Picker */}
                <div className="p-3 bg-[#F7F7F7]">
                  <label className="text-[9px] font-extrabold uppercase tracking-wider text-[#717171] block mb-2">
                    Available Time Slots
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {vendor.slots.map((slot) => {
                      const isSlotChosen = selectedSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedSlot(slot)}
                          className={`py-1.5 rounded-lg text-center font-mono text-[11px] font-bold transition-all cursor-pointer ${
                            isSlotChosen
                              ? "bg-[#222222] text-white"
                              : "bg-white border border-[#DDDDDD] text-[#222222] hover:border-black"
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <button
                type="button"
                onClick={() => setShowCheckout(true)}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-[#E61E4D] via-[#E31C5F] to-[#D70466] hover:opacity-95 text-white font-extrabold text-sm shadow-md transition-all cursor-pointer"
              >
                Reserve Slot
              </button>

              <p className="text-center text-[11px] text-[#717171]">
                You won&apos;t be charged yet
              </p>

              {/* Price Calculation breakdown */}
              <div className="space-y-2 text-xs text-[#717171] pt-2 border-t border-[#EBEBEB]">
                <div className="flex justify-between">
                  <span className="underline">{selectedService.name}</span>
                  <span className="text-[#222222] font-semibold">₹{selectedService.price}</span>
                </div>
                <div className="flex justify-between">
                  <span className="underline">Slotly Booking Protection</span>
                  <span className="text-emerald-700 font-bold">FREE</span>
                </div>
                <div className="flex justify-between font-extrabold text-sm text-[#222222] pt-2 border-t border-[#EBEBEB]">
                  <span>Total (INR)</span>
                  <span>₹{selectedService.price}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Checkout Modal / Reservation Drawer */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#DDDDDD] w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#EBEBEB] flex items-center justify-between">
              <div>
                <h2 className="font-extrabold text-base text-[#222222]">Confirm your booking</h2>
                <p className="text-[11px] text-[#717171]">
                  {selectedDate} at {selectedSlot} • {selectedStaff}
                </p>
              </div>
              <button
                onClick={() => setShowCheckout(false)}
                className="text-[#717171] hover:text-[#222222] p-1.5 rounded-full hover:bg-[#F7F7F7] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleConfirmBooking} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200">
                  {error}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                  Your Full Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Ananya Sharma"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                  className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-semibold text-[#222222]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="you@domain.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    required
                    className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-semibold text-[#222222]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="9876543210"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    required
                    className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-semibold text-[#222222]"
                  />
                </div>
              </div>

              {/* Payment Mode Selector */}
              <div className="space-y-2 pt-2">
                <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                  Payment Mode
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMode("at_venue")}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                      paymentMode === "at_venue"
                        ? "border-[#222222] bg-[#F7F7F7] font-bold text-[#222222]"
                        : "border-[#DDDDDD] text-[#717171]"
                    }`}
                  >
                    <Building className="w-4 h-4 shrink-0 text-[#222222]" />
                    <div>
                      <div className="text-xs">Pay at Venue</div>
                      <div className="text-[10px] font-normal text-[#717171]">Cash / UPI in store</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMode("online")}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                      paymentMode === "online"
                        ? "border-[#222222] bg-[#F7F7F7] font-bold text-[#222222]"
                        : "border-[#DDDDDD] text-[#717171]"
                    }`}
                  >
                    <CreditCard className="w-4 h-4 shrink-0 text-[#FF385C]" />
                    <div>
                      <div className="text-xs">Pay Online</div>
                      <div className="text-[10px] font-normal text-[#717171]">Instant Razorpay</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Total & Submit */}
              <div className="pt-4 border-t border-[#EBEBEB] flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#717171] block">
                    Amount Payable
                  </span>
                  <span className="text-xl font-extrabold text-[#222222]">
                    ₹{selectedService.price}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCheckout(false)}
                    className="h-10 px-4 rounded-full border border-[#DDDDDD] hover:bg-[#F7F7F7] text-xs font-bold text-[#222222]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="h-11 px-6 rounded-full bg-gradient-to-r from-[#E61E4D] via-[#E31C5F] to-[#D70466] hover:opacity-95 text-white font-extrabold text-xs shadow-md disabled:opacity-50"
                  >
                    {loading ? "Confirming..." : "Confirm Reservation"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
