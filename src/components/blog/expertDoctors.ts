interface ExpertDoctor {
  name: string;
  speciality: string;
  experience: string;
  hospital: string;
  image: string;
  articlesCount: number;
}

export const EXPERT_DOCTORS: ExpertDoctor[] = [
  {
    name: "Dr. Devi Prasad Shetty",
    speciality: "Chairman & Senior Cardiac Surgeon",
    experience: "35+ Years Experience",
    hospital: "Narayana Institute of Cardiac Sciences, Bangalore",
    image: "/doctor_patient.png",
    articlesCount: 14,
  },
  {
    name: "Dr. Arun Krishnan",
    speciality: "Director - Medical Oncology",
    experience: "18+ Years Experience",
    hospital: "Mazumdar Shaw Medical Centre, Bangalore",
    image: "/assets/doctor_1.png",
    articlesCount: 11,
  },
  {
    name: "Dr. Gourav Goyal",
    speciality: "Consultant Neurologist & Stroke Specialist",
    experience: "15+ Years Experience",
    hospital: "Narayana Multispeciality Hospital, Bangalore",
    image: "/assets/doctor_1.png",
    articlesCount: 9,
  },
  {
    name: "Dr. Kavita Reddy",
    speciality: "Senior Consultant - Nephrology & Renal Care",
    experience: "16+ Years Experience",
    hospital: "Narayana Health City, Bangalore",
    image: "/assets/doctor_1.png",
    articlesCount: 8,
  },
];
