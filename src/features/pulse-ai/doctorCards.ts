export interface Doctor {
  id: string; name: string; qualification: string;
  speciality: string; hospital: string; plusHospitals?: number;
  slot: string; price: string; rating: number; photo: string;
}

export const MOCK_DOCTORS: Doctor[] = [
  {
    id: "d1", name: "Dr. Pradeep R Kumar", qualification: "MBBS, MD",
    speciality: "General Physician", hospital: "Mazumdar Shaw Medical Centre",
    plusHospitals: 1, slot: "Tomorrow, 02:30 PM", price: "₹800",
    rating: 4.9, photo: "/assets/doctor_1.png",
  },
  {
    id: "d2", name: "Dr. Ananya Krishnan", qualification: "MBBS, DM (Cardiology)",
    speciality: "Cardiologist", hospital: "Narayana Institute of Cardiac Sciences",
    slot: "Today, 05:00 PM", price: "₹1,200",
    rating: 4.8, photo: "/assets/doctor_2.png",
  },
  {
    id: "d3", name: "Dr. Rajiv Menon", qualification: "MBBS, MS, MCh",
    speciality: "Cardiac Surgeon", hospital: "Mazumdar Shaw Medical Centre",
    plusHospitals: 2, slot: "Thu, 10:00 AM", price: "₹1,500",
    rating: 4.95, photo: "/assets/doctor_1.png",
  },
  {
    id: "d4", name: "Dr. Vikas Yadav", qualification: "MBBS, MD (Nephrology)",
    speciality: "Nephrologist", hospital: "Mazumdar Shaw Medical Centre",
    slot: "Today, 04:00 PM", price: "₹1,000",
    rating: 4.85, photo: "/assets/doctor_1.png",
  },
  {
    id: "d5", name: "Dr. Rammaya Murthey", qualification: "MBBS, MD, FNB",
    speciality: "General Physician", hospital: "Narayana Institute of Cardiac Sciences",
    slot: "Tomorrow, 11:30 AM", price: "₹900",
    rating: 4.9, photo: "/assets/doctor_2.png",
  },
  {
    id: "d6", name: "Dr. Sonakshi Sinha", qualification: "MBBS, MD, DM (Cardiology)",
    speciality: "Cardiologist", hospital: "Narayana Institute of Cardiac Sciences",
    slot: "Tomorrow, 02:00 PM", price: "₹1,100",
    rating: 4.85, photo: "/assets/doctor_2.png",
  },
];
