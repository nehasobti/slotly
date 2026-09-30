import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const categories = [
    {
      id: "cat_hair_salons",
      name: "Hair & Salons",
      slug: "hair-salons",
      icon: "Scissors",
      count: 8,
    },
    {
      id: "cat_spa_wellness",
      name: "Spa & Wellness",
      slug: "spa-wellness",
      icon: "Sparkles",
      count: 6,
    },
    {
      id: "cat_clinics_therapy",
      name: "Clinics & Therapy",
      slug: "clinics-therapy",
      icon: "Stethoscope",
      count: 4,
    },
    {
      id: "cat_tutors_coaching",
      name: "Tutors & Coaching",
      slug: "tutors-coaching",
      icon: "GraduationCap",
      count: 5,
    },
    {
      id: "cat_turfs_sports",
      name: "Turf Grounds & Sports",
      slug: "turfs-sports",
      icon: "Trophy",
      count: 3,
    },
  ];

  return NextResponse.json({ categories });
}
