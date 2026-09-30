export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  bufferMinutes: number;
  price: number;
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  rating: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  date: string;
  rating: number;
  comment: string;
  avatarBg: string;
}

export interface VendorDetail {
  id: string;
  name: string;
  category: string;
  rating: number;
  reviews: number;
  area: string;
  city: string;
  hostName: string;
  gradient: string;
  photos: string[];
  description: string;
  services: ServiceItem[];
  staff: StaffMember[];
  slots: string[];
  customerReviews: ReviewItem[];
}

export const VENDOR_CATALOG: Record<string, VendorDetail> = {
  "aura-luxury-spa": {
    id: "aura-luxury-spa",
    name: "Aura Luxury Hair Lounge & Spa",
    category: "Hair & Salons",
    rating: 4.98,
    reviews: 142,
    area: "Indiranagar 100ft Road",
    city: "Bangalore",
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
    customerReviews: [
      {
        id: "rev-1",
        author: "Pooja Hegde",
        date: "2 days ago",
        rating: 5,
        comment: "Alex is phenomenal! The haircut was sharp, and the organic scalp cleanse was like a mini vacation. Booking through Slotly was seamless with instant lock.",
        avatarBg: "bg-rose-500",
      },
      {
        id: "rev-2",
        author: "Karthik Verma",
        date: "1 week ago",
        rating: 5,
        comment: "Extremely hygienic, serene ambiance, and zero wait time because of their buffer management. Truly a 5-star experience.",
        avatarBg: "bg-indigo-500",
      },
      {
        id: "rev-3",
        author: "Meera Sen",
        date: "2 weeks ago",
        rating: 5,
        comment: "The Hydra Glow facial worked wonders on my skin before my sister's wedding. Elena took great care of every detail.",
        avatarBg: "bg-emerald-500",
      },
    ],
  },

  "dr-rao-dental": {
    id: "dr-rao-dental",
    name: "Dr. Rao's Multi-Specialty Dental Clinic",
    category: "Clinics & Doctors",
    rating: 4.95,
    reviews: 318,
    area: "Koramangala 4th Block",
    city: "Bangalore",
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
    customerReviews: [
      {
        id: "rev-dr1",
        author: "Deepak Krishnan",
        date: "3 days ago",
        rating: 5,
        comment: "Laser whitening was completely painless! Dr. Arvind explains everything clearly and the sterilization protocols are hospital-grade.",
        avatarBg: "bg-blue-600",
      },
      {
        id: "rev-dr2",
        author: "Shweta Raman",
        date: "Last week",
        rating: 5,
        comment: "I always had dental anxiety, but Dr. Meera made ultrasonic scaling so quick and comfortable. Highest recommendation!",
        avatarBg: "bg-teal-600",
      },
    ],
  },

  "apex-turf": {
    id: "apex-turf",
    name: "Apex FIFA 7v7 Astroturf Arena",
    category: "Turfs & Sports",
    rating: 4.88,
    reviews: 204,
    area: "HSR Layout Sector 2",
    city: "Bangalore",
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
    customerReviews: [
      {
        id: "rev-ap1",
        author: "Rahul Nair",
        date: "Yesterday",
        rating: 5,
        comment: "Best turf in HSR! Turf grass quality is soft on the knees and the 1000-lux floodlights make late night games a blast.",
        avatarBg: "bg-emerald-600",
      },
      {
        id: "rev-ap2",
        author: "Aman Chopra",
        date: "5 days ago",
        rating: 5,
        comment: "Zero overlap with previous teams thanks to their strict schedule lock. Water station and clean showers on site.",
        avatarBg: "bg-amber-600",
      },
    ],
  },

  "zenith-piano": {
    id: "zenith-piano",
    name: "Zenith Master Piano & Vocal Studio",
    category: "Tutors & Academics",
    rating: 5.0,
    reviews: 86,
    area: "Whitefield Inner Circle",
    city: "Bangalore",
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
    customerReviews: [
      {
        id: "rev-zn1",
        author: "Natasha Roy",
        date: "4 days ago",
        rating: 5,
        comment: "Maestro David is a rare gem of an instructor. The acoustic isolation and Yamaha C3 grand piano make every lesson inspiring.",
        avatarBg: "bg-purple-600",
      },
    ],
  },

  "prana-yoga": {
    id: "prana-yoga",
    name: "Prana Ashtanga Yoga & Sound Bath",
    category: "Gym & Yoga",
    rating: 4.92,
    reviews: 119,
    area: "Jayanagar 4th Block",
    city: "Bangalore",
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
    customerReviews: [
      {
        id: "rev-py1",
        author: "Devika Menon",
        date: "3 days ago",
        rating: 5,
        comment: "The Tibetan sound bath vibration was transcendent! I felt a profound release of week-long tension. Authentic wooden shala atmosphere.",
        avatarBg: "bg-amber-600",
      },
    ],
  },

  "torque-detailing": {
    id: "torque-detailing",
    name: "Torque Ceramic Detailing Studio",
    category: "Auto Detailing",
    rating: 4.96,
    reviews: 167,
    area: "Bellandur ORR",
    city: "Bangalore",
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
    customerReviews: [
      {
        id: "rev-tq1",
        author: "Aditya Hegde",
        date: "Last week",
        rating: 5,
        comment: "Rajesh treated my car with extreme surgical precision. All swirl marks from Bangalore traffic were eliminated. Outstanding gloss!",
        avatarBg: "bg-slate-700",
      },
    ],
  },

  "glow-skin": {
    id: "glow-skin",
    name: "Glow & Co. Ayurvedic Skin Clinic",
    category: "Clinics & Doctors",
    rating: 4.89,
    reviews: 94,
    area: "Malleshwaram 15th Cross",
    city: "Bangalore",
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
    customerReviews: [
      {
        id: "rev-gl1",
        author: "Padma Lakshmi",
        date: "1 week ago",
        rating: 5,
        comment: "Authentic Nadi Pariksha diagnosis by Dr. Shreya. The warm herbal Shirodhara cured my persistent sleep issues.",
        avatarBg: "bg-lime-700",
      },
    ],
  },

  "strike-cricket": {
    id: "strike-cricket",
    name: "Strike Zone Cricket Nets & Bowling Machine",
    category: "Turfs & Sports",
    rating: 4.85,
    reviews: 153,
    area: "Sarjapur Road",
    city: "Bangalore",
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
      "High-tech cricket training center with programmable 145km/h bowling machines, video speed tracking, and professional synthetic pitch surfaces.",
    services: [
      {
        id: "sc1",
        name: "60-Min Automated Bowling Machine Lane",
        description: "Speed adjustable from 80-145 km/h, swing and spin variations with 100 balls.",
        durationMinutes: 60,
        bufferMinutes: 5,
        price: 650,
      },
      {
        id: "sc2",
        name: "1-on-1 Batting Video Stance Analysis",
        description: "High-speed camera session with stance, footwork, and bat speed breakdown.",
        durationMinutes: 45,
        bufferMinutes: 15,
        price: 1100,
      },
      {
        id: "sc3",
        name: "Team Turf Net Practice Slot (90m)",
        description: "Full enclosed match-condition turf net reserved for squad net practice.",
        durationMinutes: 90,
        bufferMinutes: 10,
        price: 1400,
      },
    ],
    staff: [
      { id: "sc-st1", name: "Coach Rakesh Sen", role: "BCCI Level-2 Coach", rating: "4.90" },
      { id: "sc-st2", name: "Suraj Reddy", role: "Bowling Machine Operator", rating: "4.82" },
    ],
    slots: ["06:30 AM", "08:00 AM", "04:30 PM", "06:00 PM", "07:30 PM", "09:00 PM"],
    customerReviews: [
      {
        id: "rev-sc1",
        author: "Sanjay Singhania",
        date: "2 days ago",
        rating: 5,
        comment: "The Robopitch machine throws realistic outswing at 130kph! Excellent practice facility with high quality turf bounce.",
        avatarBg: "bg-blue-700",
      },
    ],
  },
};
