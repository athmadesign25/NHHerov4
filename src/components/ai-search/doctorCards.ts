export interface DoctorCard {
  id: string;
  name: string;
  speciality: string;
  hospital: string;
  city: string;
  experience: string;
  rating: number;
  available: string;
  fee: string;
  img: string;
}

export const mockDoctors: DoctorCard[] = [
  { id: "d1", name: "Dr. Rajiv Menon", speciality: "Cardiology", hospital: "NH Bangalore", city: "Bangalore", experience: "22 Years", rating: 4.9, available: "Available Today", fee: "₹1,500", img: "/assets/doctor_1.png" },
  { id: "d2", name: "Dr. Priya Sharma", speciality: "Neurology", hospital: "NH Kolkata", city: "Kolkata", experience: "15 Years", rating: 4.8, available: "Tomorrow", fee: "₹1,200", img: "/assets/doctor_2.png" },
  { id: "d3", name: "Dr. Arun Krishnan", speciality: "Oncology", hospital: "NH Bangalore", city: "Bangalore", experience: "28 Years", rating: 4.9, available: "Available Today", fee: "₹2,000", img: "/assets/doctor_3.png" },
  { id: "d4", name: "Dr. Shalini Singh", speciality: "General Medicine", hospital: "NH Mumbai", city: "Mumbai", experience: "14 Years", rating: 4.9, available: "Available Today", fee: "₹900", img: "/assets/hero_doctor.png" },
];
