"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useMotionValue } from "framer-motion";
import { ChevronRight, ChevronLeft, ChevronDown, Check, Shield, Star, Clock, MapPin, ArrowUpRight, ArrowRight, Stethoscope, Home } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import TextSweepEffect from "@/components/ui/TextSweepEffect";
import RollingNumber from "@/components/ui/RollingNumber";
import { MetricValueReveal } from "@/components/sections/hero/Hero";
import styles from "./SpecialityDesign2.module.css";
import { Button } from "@/components/ui/Button";
import SpecialityPatientStories from "@/components/sections/patient-stories/SpecialityPatientStories";
import WhyChooseNHBento from "@/components/sections/why-choose-nh/WhyChooseNHBento";
import FloatingTOC, { TOCItem } from "@/components/ui/FloatingTOC";
import SpecialityFAQ from "@/components/ui/SpecialityFAQ";
import HospitalCarousel from "@/components/ui/HospitalCarousel";
import AdvanceTechnology from "@/components/sections/advance-technology/AdvanceTechnology";
import AdvanceTestsCarousel from "@/components/ui/AdvanceTestsCarousel";
import DoctorOverviewCarousel from "@/components/ui/DoctorOverviewCarousel";
import MedicallyReviewedBand from "@/components/ui/MedicallyReviewedBand";
import ClinicalFloatingSideActions from "@/components/ui/ClinicalFloatingSideActions";
import AboutSpecialitySection from "./AboutSpecialitySection";
import SpecialityMobileBookingFAB from "./SpecialityMobileBookingFAB";
import { getSpecialityFeaturedDoctors } from "@/data/specialityFeaturedDoctors";
import { duration, ease } from "@/lib/motion";
import { HOSPITALS_DATA } from "@/data/hospitalsData";
import { ALL_SPECIALITIES, normalizeSpecialitySlug } from "@/data/specialities";
import {
  cardiacBannerData,
  cardiacStatsData,
  cardiacMilestoneData,
  cardiacAdultCategories,
  cardiacPaediatricCategories,
  cardiacResearchCare,
  cardiacRealStories,
  cardiacFaqs,
  cardiacProceduresData,
  cardiacTestsData,
  cardiacDoctorsData,
  cardiacDoctorVideosList,
} from "@/data/cardiacSciencesData";

const COE_TOC_ITEMS: TOCItem[] = [
  { id: "overview", label: "Overview" },
  { id: "treatments", label: "Conditions We Treat" },
  { id: "procedures", label: "Procedures & Surgeries" },
  { id: "technology", label: "Advance Technology" },
  { id: "tests", label: "Advance Tests" },
  { id: "patient-stories", label: "Patient Stories" },
  { id: "hospitals", label: "Hospitals & Clinics" },
];

const NON_COE_TOC_ITEMS: TOCItem[] = [
  { id: "overview", label: "Overview" },
  { id: "featured-doctors", label: "Featured Doctors" },
  { id: "about-speciality", label: "About Speciality" },
  { id: "related-treatments", label: "Related Treatments" },
  { id: "doctors", label: "Our Doctors" },
  { id: "doctor-overview", label: "Doctor Video Insights" },
  { id: "related-tests", label: "Related Tests" },
  { id: "why-us", label: "Why Choose Us" },
  { id: "patient-stories", label: "Patient Stories" },
  { id: "hospitals", label: "Hospitals & Clinics" },
  { id: "faqs", label: "FAQs" },
];

function formatStatNumber(value: number, suffix: string = ""): string {
  if (value >= 100000) {
    const num = value / 100000;
    return `${num % 1 === 0 ? num : num.toFixed(1)}L${suffix}`;
  }
  if (value >= 1000) {
    const num = value / 1000;
    return `${num % 1 === 0 ? num : num.toFixed(1)}K${suffix}`;
  }
  return `${value}${suffix}`;
}

export interface RelatedTreatmentItem {
  title: string;
  desc: string;
}

export function getSpecialityRelatedTreatments(
  slug: string,
  isCardiac: boolean,
  currentSpec?: any
): RelatedTreatmentItem[] {
  if (isCardiac) {
    return cardiacAdultCategories[0]?.subConditions || [
      {
        title: "Coronary Artery Disease (CAD)",
        desc: "Narrowing or blockage of coronary arteries reducing blood flow to the heart muscle.",
      },
      {
        title: "Heart Failure & Cardiomyopathy",
        desc: "Weakened heart muscle function managed with guideline-directed medical therapies.",
      },
      {
        title: "Arrhythmias & Palpitations",
        desc: "Irregular heart rhythms, atrial fibrillation, and electrical conduction abnormalities.",
      },
      {
        title: "Valvular Heart Disease",
        desc: "Stenosis or regurgitation in aortic, mitral, or tricuspid valves.",
      },
      {
        title: "Hypertensive Heart Disease",
        desc: "Long-standing high blood pressure leading to left ventricular hypertrophy and vascular damage.",
      },
      {
        title: "Pericardial & Myocardial Disorders",
        desc: "Inflammation or infection of the pericardial sac or heart muscle tissue.",
      },
    ];
  }

  if (slug === "pulmonology") {
    return [
      {
        title: "Asthma & Airway Disorders",
        desc: "Comprehensive management of chronic bronchial asthma, acute bronchospasm, and allergic airway inflammation.",
      },
      {
        title: "Chronic Obstructive Pulmonary Disease (COPD)",
        desc: "Advanced pulmonary rehabilitation, bronchodilator optimization, and smoking cessation support.",
      },
      {
        title: "Interventional Bronchoscopy & EBUS",
        desc: "Minimally invasive diagnostic and therapeutic airway interventions and lymph node biopsies.",
      },
      {
        title: "Sleep Apnea & Sleep-Related Breathing",
        desc: "Overnight sleep study analysis, CPAP titration, and airway obstruction corrective therapies.",
      },
      {
        title: "Interstitial Lung Disease (ILD)",
        desc: "Precision diagnosis and biologic therapy for pulmonary fibrosis and autoimmune lung diseases.",
      },
      {
        title: "Pneumonia & Respiratory Infections",
        desc: "Targeted antimicrobial therapy, oxygen therapy, and respiratory care for acute lung infections.",
      },
    ];
  }

  if (slug === "neurology") {
    return [
      {
        title: "Stroke & Cerebrovascular Care",
        desc: "Rapid acute thrombolysis, mechanical thrombectomy, and comprehensive stroke rehabilitation.",
      },
      {
        title: "Epilepsy & Seizure Disorders",
        desc: "Advanced video EEG monitoring, antiepileptic drug optimization, and ketogenic diet protocols.",
      },
      {
        title: "Movement Disorders & Parkinson's",
        desc: "Deep brain stimulation (DBS) evaluation, botulinum toxin therapy, and functional therapies.",
      },
      {
        title: "Headache & Migraine Management",
        desc: "Targeted CGRP inhibitors, nerve blocks, and preventive neuro-lifestyle therapies.",
      },
      {
        title: "Neuromuscular & Neuropathy Care",
        desc: "Electromyography (EMG) diagnosis and immunotherapy for myasthenia gravis and neuropathy.",
      },
      {
        title: "Memory & Cognitive Disorders",
        desc: "Comprehensive neuropsychological evaluation and personalized dementia and Alzheimer's care.",
      },
    ];
  }

  if (currentSpec?.keyConditions?.length) {
    return currentSpec.keyConditions.slice(0, 6).map((kc: string) => ({
      title: kc,
      desc: `Specialized clinical evaluation, evidence-based management, and targeted interventions for ${kc.toLowerCase()}.`,
    }));
  }

  return [
    {
      title: "Comprehensive Clinical Assessment",
      desc: "Specialized multi-point clinical evaluations and advanced diagnostic protocols.",
    },
    {
      title: "Targeted Medical Therapies",
      desc: "Guideline-directed medical regimens customized to individual patient health profiles.",
    },
    {
      title: "Minimally Invasive Interventions",
      desc: "Cutting-edge endoscopic and catheter-based interventions with rapid post-procedure recovery.",
    },
    {
      title: "Preventive & Maintenance Care",
      desc: "Structured lifestyle guidance, periodic monitoring, and long-term risk reduction programs.",
    },
  ];
}

// Add specific images manually (using generic assets or Next.js Image fallbacks)
const heroImage = "/assets/hero_bg.png"; // Placeholder
const gastroImage = "/assets/doctor_1.png"; // Placeholder
const breastImage = "/assets/doctor_2.png"; // Placeholder
const neuroImage = "/assets/doctor_3.png"; // Placeholder

export interface SpecialityCategoryItem {
  id: string;
  title: string;
  programmeTitle?: string;
  icon?: string;
  bg?: string;
  desc?: string;
  subConditions?: { title: string; desc: string }[];
}

const adultCancerCategories: SpecialityCategoryItem[] = [
  {
    id: "breast",
    title: "Breast Cancer & Oncoplasty Treatment",
    programmeTitle: "Breast Cancer & Oncoplasty Treatment Programme",
    icon: "/assets/breast_cancer.png",
    bg: "/assets/breast_cancer.png",
    desc: "Breast cancer care follows a clear plan with accurate diagnosis, tumour profiling, stage-wise treatment and support through recovery and follow-up.",
    subConditions: [
      { title: "Breast cancer", desc: "A cancer that starts in the cells of the breast, most often in the milk ducts or milk-producing glands." }
    ]
  },
  {
    id: "gastro",
    title: "Gastrointestinal (GI) Cancer Treatment",
    programmeTitle: "Gastrointestinal (GI) Cancer Treatment Programme",
    icon: "/assets/patient_in_1.png",
    bg: "/assets/patient_in_1.png",
    desc: "Gastrointestinal cancer refers to the development of cancer in any organ of the digestive tract, such as the stomach, liver, pancreas, and related organs.",
    subConditions: [
      { title: "Stomach Cancer", desc: "Gastrointestinal cancers affect the digestive system" },
      { title: "Oesophagus Cancer", desc: "Gastrointestinal cancers affect the digestive system" },
      { title: "HPB Cancer", desc: "Gastrointestinal cancers affect the digestive system" },
      { title: "Intestine Cancer", desc: "Gastrointestinal cancers affect the digestive system" },
      { title: "Colon Cancer", desc: "Gastrointestinal cancers affect the digestive system" },
      { title: "Pancreatic Cancer", desc: "Gastrointestinal cancers affect the digestive system" },
      { title: "Anal Cancer", desc: "Gastrointestinal cancers affect the digestive system" },
    ]
  },
  {
    id: "genitourinary",
    title: "Genitourinary Cancer Treatment",
    programmeTitle: "Genitourinary Cancer Treatment Programme",
    icon: "/assets/patient_in_2.png",
    bg: "/assets/patient_in_2.png",
    desc: "Advanced treatment and personalized care for cancers affecting the urinary tract and the male reproductive system.",
    subConditions: []
  },
  {
    id: "gynaecologic",
    title: "Gynaecologic Cancer Treatment",
    programmeTitle: "Gynaecologic Cancer Treatment Programme",
    icon: "/assets/gynaecologic_cancer.png",
    bg: "/assets/gynaecologic_cancer.png",
    desc: "Comprehensive diagnosis and treatment for cancers of the female reproductive system.",
    subConditions: []
  },
  {
    id: "headneck",
    title: "Head & Neck Cancer Treatment",
    programmeTitle: "Head & Neck Cancer Treatment Programme",
    icon: "/assets/hospital_1.png",
    bg: "/assets/hospital_1.png",
    desc: "Specialized care for cancers of the mouth, throat, voice box, and thyroid with a focus on preserving function.",
    subConditions: []
  },
  {
    id: "haematologic",
    title: "Haematologic-Oncology (Blood Cancer) Treatment",
    programmeTitle: "Haematologic-Oncology (Blood Cancer) Treatment Programme",
    icon: "/assets/hero_modern.png",
    bg: "/assets/hero_modern.png",
    desc: "Expert care for leukemia, lymphoma, myeloma, and other blood-related disorders, featuring advanced cellular therapies.",
    subConditions: []
  },
  {
    id: "neuro",
    title: "Neuro Oncology Treatment",
    programmeTitle: "Neuro Oncology Treatment Programme",
    icon: "/assets/neuro_cancer.png",
    bg: "/assets/neuro_cancer.png",
    desc: "Advanced treatment for brain and spinal cord tumors using cutting edge neuro-navigation and radiosurgery.",
    subConditions: []
  },
  {
    id: "musculoskeletal",
    title: "Musculoskeletal Oncology",
    programmeTitle: "Musculoskeletal Oncology Programme",
    icon: "/assets/patient_in_3.png",
    bg: "/assets/patient_in_3.png",
    desc: "Specialized care targeting bone and soft tissue sarcomas with a focus on limb salvage and function preservation.",
    subConditions: []
  },
  {
    id: "thoracic",
    title: "Thoracic (Lung) Cancer Treatment",
    programmeTitle: "Thoracic (Lung) Cancer Treatment Programme",
    icon: "/assets/patient_in_4.png",
    bg: "/assets/patient_in_4.png",
    desc: "Comprehensive diagnostic and therapeutic approaches for lung cancer and other malignancies of the chest cavity.",
    subConditions: []
  }
];

const paediatricCancerCategories: SpecialityCategoryItem[] = [
  {
    id: "paed-blood-disorders",
    title: "Paediatric Blood Disorders",
    programmeTitle: "Paediatric Blood Disorders Programme",
    icon: "https://stgaccinwbsprdlrs02.blob.core.windows.net/corporatewebsite/symptoms/January2026/2v70sJfGlQ4DODbvIqdV.webp",
    bg: "/assets/hero_modern.png",
    desc: "Comprehensive diagnostic and therapeutic care for children with benign blood conditions, including thalassaemia, sickle cell disease, haemophilia, and aplastic anaemia.",
    subConditions: [
      { title: "Thalassaemia Major", desc: "Genetic blood disorder affecting haemoglobin production in children." },
      { title: "Sickle Cell Disease", desc: "Inherited red blood cell condition causing pain crises and anaemia." },
      { title: "Aplastic Anaemia", desc: "Bone marrow failure leading to deficiency of all blood cell types." },
      { title: "Bleeding Disorders & Haemophilia", desc: "Clotting factor deficiencies treated with factor replacement therapy." }
    ]
  },
  {
    id: "paed-blood-cancers",
    title: "Paediatric Blood Cancers",
    programmeTitle: "Paediatric Blood Cancers Programme",
    icon: "https://stgaccinwbsprdlrs02.blob.core.windows.net/corporatewebsite/symptoms/January2026/gFWCGpcgxgt6RRgpP1QS.webp",
    bg: "/assets/patient_in_1.png",
    desc: "Dedicated childhood leukaemia and lymphoma programmes delivering advanced multi-agent chemotherapy, immunotherapy, and bone marrow transplants with world-class survival rates.",
    subConditions: [
      { title: "Acute Lymphoblastic Leukaemia (ALL)", desc: "Most common childhood cancer, treated with tailored risk-adapted protocols." },
      { title: "Acute Myeloid Leukaemia (AML)", desc: "Aggressive leukaemia treated with intensive chemotherapy and BMT." },
      { title: "Hodgkin & Non-Hodgkin Lymphoma", desc: "Lymph node malignancies managed with precision staging and systemic therapies." }
    ]
  },
  {
    id: "paed-brain-tumours",
    title: "Paediatric Brain Tumours",
    programmeTitle: "Paediatric Brain Tumours Programme",
    icon: "https://stgaccinwbsprdlrs02.blob.core.windows.net/corporatewebsite/symptoms/January2026/3DRjQiYG4tICdZ8nuWJ9.webp",
    bg: "/assets/neuro_cancer.png",
    desc: "Multidisciplinary neuro-oncology care combining paediatric neurosurgeons, radiation oncologists, and oncologists utilizing neuronavigation, proton therapy, and targeted treatment.",
    subConditions: [
      { title: "Medulloblastoma", desc: "Fast-growing high-grade embryonal brain tumour in the cerebellum." },
      { title: "Ependymoma", desc: "Tumours arising from the ependymal cells lining ventricles and spinal cord." },
      { title: "Low & High-Grade Gliomas", desc: "Glial cell tumours managed with microsurgery and targeted biologic therapies." },
      { title: "Craniopharyngioma", desc: "Benign suprasellar tumours requiring neuro-endoscopic sparing surgery." }
    ]
  },
  {
    id: "paed-solid-tumours",
    title: "Paediatric Solid Tumours",
    programmeTitle: "Paediatric Solid Tumours Programme",
    icon: "https://stgaccinwbsprdlrs02.blob.core.windows.net/corporatewebsite/symptoms/January2026/4iPN1V0pzmJ9qb0Rvxth.webp",
    bg: "/assets/patient_in_2.png",
    desc: "Specialized treatment protocols for kidney, liver, bone, muscle, and nerve tumours in children with limb preservation and organ-sparing surgical focus.",
    subConditions: [
      { title: "Neuroblastoma", desc: "Tumour arising from immature nerve cells, frequently in the adrenal glands." },
      { title: "Wilms' Tumour (Nephroblastoma)", desc: "Primary kidney cancer in children with high cure rates using combined therapy." },
      { title: "Osteosarcoma & Ewing Sarcoma", desc: "Bone cancers managed with limb-salvage surgery and chemotherapy." },
      { title: "Rhabdomyosarcoma", desc: "Soft-tissue sarcoma treated with multimodal therapy and surgery." }
    ]
  }
];

const cancerCategories = adultCancerCategories;

const proceduresData = [
  {
    id: "chemo",
    title: "Chemotherapy",
    slug: "chemotherapy-medical-oncology",
    bg: "/images/procedures/chemotherapy_hd.jpg",
    desc: "Systemic anti-cancer drug treatment in planned cycles. Helps shrink tumours, control spread, and support surgery/radiation plans.",
    stat: {
      value: "300+",
      label: "Bone marrow transplants yearly,<br />delivered with specialized care."
    }
  },
  {
    id: "radiation",
    title: "Radiation Oncology",
    slug: "radiation-therapy-imrt",
    bg: "/images/procedures/radiation_oncology_hd.jpg",
    desc: "Advanced targeted radiation therapies including IMRT, IGRT, and stereotactic radiosurgery for precise tumor targeting.",
    stat: {
      value: "10,000+",
      label: "Precision radiation sessions yearly<br />with sub-millimetre tumour targeting."
    }
  },
  {
    id: "immuno",
    title: "Immunotherapy",
    slug: "immunotherapy",
    bg: "/images/procedures/immunotherapy_hd.jpg",
    desc: "Utilizing the body's immune system to identify and fight cancer cells effectively.",
    stat: {
      value: "85%+",
      label: "Improved therapeutic response rate<br />with personalised biomarker matching."
    }
  },
  {
    id: "targeted",
    title: "Targeted Therapy",
    slug: "targeted-therapy",
    bg: "/advanced-technology.png",
    desc: "Drugs designed to specifically target cancer cells while minimizing damage to normal cells.",
    stat: {
      value: "95%+",
      label: "Preservation of healthy tissue,<br />minimizing systemic toxic side effects."
    }
  },
  {
    id: "surgery",
    title: "Cancer Surgeries",
    slug: "cancer-surgeries",
    bg: "/images/procedures/procedure_surgery.png",
    desc: "Surgical removal of tumors and surrounding tissues with precision and advanced techniques.",
    stat: {
      value: "12,500+",
      label: "Complex oncology surgeries performed<br />by multi-disciplinary surgical teams."
    }
  },
  {
    id: "intra-arterial",
    title: "Intra-Arterial Chemotherapy: Targeted Cancer Treatment",
    slug: "intra-arterial-chemotherapy",
    bg: "/images/procedures/procedure_mri.png",
    desc: "Delivering chemotherapy directly into the tumor's blood supply for maximum effect while minimizing systemic toxicity.",
    stat: {
      value: "4x",
      label: "Higher local drug concentration<br />directly delivered at the tumor site."
    }
  },
  {
    id: "ttf",
    title: "Tumor Treating Fields (TTF): A Non-Invasive Cancer Therapy Using Electric Fields",
    slug: "tumor-treating-fields-ttf",
    bg: "/bento-advanced-technology.jpg",
    desc: "Using electric fields to disrupt cancer cell division and slow tumor growth in a completely non-invasive manner.",
    stat: {
      value: "24/7",
      label: "Continuous non-invasive therapy<br />inhibiting active cancer cell division."
    }
  }
];

const categoryDoctorInfoMap: Record<string, { title: string; desc: string; specialty: string }> = {
  gastro: {
    title: "Our Experts for Gastrointestinal Cancer Treatment",
    desc: "Meet our senior surgical gastroenterologists, medical oncologists, and GI specialists delivering advanced digestive tract cancer care.",
    specialty: "Gastrointestinal Oncology",
  },
  breast: {
    title: "Our Experts for Breast Cancer & Oncoplasty Treatment",
    desc: "Consult our specialized breast surgical oncologists, reconstructive surgeons, and oncology teams offering precision, stage-wise care.",
    specialty: "Breast Oncoplastic Surgery",
  },
  genitourinary: {
    title: "Our Experts for Genitourinary Cancer Treatment",
    desc: "Meet our distinguished urologic oncologists specializing in robotic surgery, kidney, bladder, and prostate cancer care.",
    specialty: "Urologic Oncology",
  },
  gynaecologic: {
    title: "Our Experts for Gynaecologic Cancer Treatment",
    desc: "Consult our experienced gynaecologic oncologists delivering comprehensive diagnostics, fertility-sparing surgery, and targeted therapies.",
    specialty: "Gynaecologic Oncology",
  },
  headneck: {
    title: "Our Experts for Head & Neck Cancer Treatment",
    desc: "Meet our renowned head and neck surgeons, reconstructive specialists, and oncology experts committed to functional preservation and cure.",
    specialty: "Head & Neck Surgical Oncology",
  },
  haematologic: {
    title: "Our Experts for Blood Cancer & Haematologic Oncology",
    desc: "Consult our senior haematologists and bone marrow transplant experts pioneering cellular therapies and targeted treatments.",
    specialty: "Haemato-Oncology & BMT",
  },
  neuro: {
    title: "Our Experts for Neuro Oncology Treatment",
    desc: "Meet our elite neurosurgeons and neuro-oncologists specializing in precision stereotactic radiosurgery and complex brain tumour care.",
    specialty: "Neuro-Oncology & Neurosurgery",
  },
  musculoskeletal: {
    title: "Our Experts for Musculoskeletal Oncology Treatment",
    desc: "Consult our specialized orthopaedic oncologists dedicated to bone and soft-tissue sarcomas with limb-salvage expertise.",
    specialty: "Orthopaedic Oncology",
  },
  thoracic: {
    title: "Our Experts for Thoracic & Lung Cancer Treatment",
    desc: "Meet our dedicated thoracic surgeons and pulmonology oncologists delivering cutting-edge minimally invasive lung cancer treatments.",
    specialty: "Thoracic Surgical Oncology",
  },
  "paed-blood-disorders": {
    title: "Our Experts for Paediatric Blood Disorders",
    desc: "Compassionate paediatric haematologists providing specialized management for thalassaemia, sickle cell disease, and complex blood conditions.",
    specialty: "Paediatric Haematology",
  },
  "paed-blood-cancers": {
    title: "Our Experts for Paediatric Blood Cancers",
    desc: "World-class paediatric oncologists and BMT specialists offering evidence-based leukaemia and lymphoma protocols for children.",
    specialty: "Paediatric Haemato-Oncology",
  },
  "paed-brain-tumours": {
    title: "Our Experts for Paediatric Brain Tumours",
    desc: "Specialized paediatric neuro-oncology teams combining gentle micro-neurosurgery, neuronavigation, and supportive child care.",
    specialty: "Paediatric Neuro-Oncology",
  },
  "paed-solid-tumours": {
    title: "Our Experts for Paediatric Solid Tumours",
    desc: "Dedicated paediatric surgical oncologists focused on child-friendly protocols, organ-sparing techniques, and lifelong survivorship.",
    specialty: "Paediatric Surgical Oncology",
  },
};

function getCategoryDoctorInfo(cat?: { id: string; title: string; programmeTitle?: string }) {
  if (!cat) {
    return {
      title: "Our Doctors & Specialists",
      desc: "At Narayana Health, we're dedicated to providing advanced cancer care with expert doctors, modern technology, and compassionate support at every step of your journey.",
      specialty: "Oncology Specialist",
    };
  }

  if (categoryDoctorInfoMap[cat.id]) {
    return categoryDoctorInfoMap[cat.id];
  }

  const cleanTitle = cat.title.replace(/\s*\([^)]*\)/g, "").replace(/\s*Treatment\s*$/i, "").trim();
  return {
    title: `Our Experts for ${cleanTitle} Treatment`,
    desc: `Consult our multidisciplinary team of senior specialists delivering advanced, personalized care for ${cleanTitle.toLowerCase()}.`,
    specialty: `${cleanTitle} Specialist`,
  };
}

const categoryProcedureInfoMap: Record<string, { title: string; desc: string }> = {
  gastro: {
    title: "Procedures & Surgeries for Gastrointestinal Cancer",
    desc: "Advanced minimally invasive laparoscopic surgery, robotic GI resection, HIPEC, and precision multimodality therapies.",
  },
  breast: {
    title: "Procedures & Surgeries for Breast Cancer & Oncoplasty",
    desc: "Breast-conserving lumpectomy, oncoplastic breast reconstruction, sentinel lymph node biopsy, and targeted stereotactic radiation.",
  },
  genitourinary: {
    title: "Procedures & Surgeries for Genitourinary Cancer",
    desc: "Robotic radical prostatectomy, partial nephrectomy with nephron preservation, cystectomy with neobladder reconstruction, and targeted radiotherapy.",
  },
  gynaecologic: {
    title: "Procedures & Surgeries for Gynaecologic Cancer",
    desc: "Minimally invasive laparoscopic hysterectomy, cytoreductive surgery with HIPEC, fertility-sparing procedures, and precision brachytherapy.",
  },
  headneck: {
    title: "Procedures & Surgeries for Head & Neck Cancer",
    desc: "Microvascular free flap reconstruction, transoral robotic surgery (TORS), skull base surgery, and organ-preserving IMRT radiation.",
  },
  haematologic: {
    title: "Procedures & Advanced Therapies for Blood Cancers",
    desc: "Autologous and allogeneic stem cell transplants, CAR-T cellular therapy, targeted molecular inhibitors, and high-dose consolidation chemotherapy.",
  },
  neuro: {
    title: "Procedures & Surgeries for Neuro-Oncology",
    desc: "Neuronavigation-guided microsurgical tumour excision, awake craniotomy with functional mapping, CyberKnife radiosurgery, and TTFields.",
  },
  musculoskeletal: {
    title: "Procedures & Surgeries for Musculoskeletal Oncology",
    desc: "Complex limb-salvage sarcoma resections, custom 3D-printed modular megaprosthetic reconstructions, and intraoperative frozen-section margins.",
  },
  thoracic: {
    title: "Procedures & Surgeries for Thoracic & Lung Cancer",
    desc: "Minimally invasive VATS and robotic lobectomies, bronchoscopic airway stenting, sleeve resections, and stereotactic body radiotherapy (SBRT).",
  },
  "paed-blood-disorders": {
    title: "Procedures & Therapies for Paediatric Blood Disorders",
    desc: "Bone marrow transplantation, regular precision transfusion programmes, iron chelation regimens, and gene-informed cellular therapies.",
  },
  "paed-blood-cancers": {
    title: "Procedures & Therapies for Paediatric Blood Cancers",
    desc: "Multi-agent pediatric induction chemotherapy protocols, haploidentical BMT, targeted antibody therapies, and comprehensive supportive care.",
  },
  "paed-brain-tumours": {
    title: "Procedures & Surgeries for Paediatric Brain Tumours",
    desc: "Minimally invasive neuro-endoscopy, intraoperative brain mapping, ventricular shunting, and conformal radiation designed to protect growth and learning.",
  },
  "paed-solid-tumours": {
    title: "Procedures & Surgeries for Paediatric Solid Tumours",
    desc: "Organ-sparing tumour resections, limb-preservation oncology surgery, and customized paediatric multimodal systemic regimens.",
  },
};

function getCategoryProcedureInfo(cat?: { id: string; title: string; programmeTitle?: string }) {
  if (!cat) {
    return {
      title: "Procedures & Surgeries",
      desc: "Discover our comprehensive range of specialized procedures and surgeries designed for optimal patient outcomes.",
    };
  }

  if (categoryProcedureInfoMap[cat.id]) {
    return categoryProcedureInfoMap[cat.id];
  }

  const cleanTitle = cat.title.replace(/\s*\([^)]*\)/g, "").replace(/\s*Treatment\s*$/i, "").trim();
  return {
    title: `Procedures & Surgeries for ${cleanTitle}`,
    desc: `Discover our comprehensive range of specialized surgical procedures and advanced interventions for ${cleanTitle.toLowerCase()}.`,
  };
}

const categoryTechnologyInfoMap: Record<string, { title: string; desc: string }> = {
  gastro: {
    title: "Advanced Technology for Gastrointestinal Cancer",
    desc: "Cutting-edge robotic da Vinci surgical systems, intraoperative 3D endoscopy, and high-definition molecular imaging engineered for precision digestive tract care.",
  },
  breast: {
    title: "Advanced Technology for Breast Cancer Care",
    desc: "3D digital mammography with tomosynthesis, automated breast ultrasound (ABUS), prone breast radiation, and robotic oncoplastic reconstruction systems.",
  },
  genitourinary: {
    title: "Advanced Technology for Genitourinary Cancer",
    desc: "Da Vinci robotic surgical platforms, high-resolution multiparametric 3T prostate MRI, and image-guided stereotactic radiation equipment.",
  },
  gynaecologic: {
    title: "Advanced Technology for Gynaecologic Cancer",
    desc: "Robotic laparoscopic consoles, 3D high-dose-rate (HDR) brachytherapy, and heated intraperitoneal chemotherapy delivery systems.",
  },
  headneck: {
    title: "Advanced Technology for Head & Neck Cancer",
    desc: "TransOral Robotic Surgery (TORS), intraoperative neuromonitoring, optical fluorescence imaging, and CyberKnife precision stereotactic radiation.",
  },
  haematologic: {
    title: "Advanced Technology for Blood Cancers & BMT",
    desc: "HEPA-filtered cleanroom stem cell processing suites, automated apheresis systems, flow cytometry, and next-generation genomic sequencing.",
  },
  neuro: {
    title: "Advanced Technology for Neuro-Oncology",
    desc: "CyberKnife® S7 stereotactic radiosurgery, intraoperative brain mapping, stealth neuronavigation, and non-invasive Tumour Treating Fields (TTFields).",
  },
  musculoskeletal: {
    title: "Advanced Technology for Musculoskeletal Oncology",
    desc: "Computer-assisted surgical navigation, custom 3D implant modeling, intraoperative frozen section pathology, and radiofrequency tumour ablation.",
  },
  thoracic: {
    title: "Advanced Technology for Thoracic & Lung Cancer",
    desc: "Low-dose 4D CT navigation, robotic thoracic surgery consoles, electromagnetic navigation bronchoscopy, and TrueBeam SBRT linear accelerators.",
  },
  "paed-blood-disorders": {
    title: "Advanced Technology for Paediatric Blood Disorders",
    desc: "Specialized paediatric stem cell cryopreservation units, automated cell counters, and micro-volume genetic testing platforms.",
  },
  "paed-blood-cancers": {
    title: "Advanced Technology for Paediatric Blood Cancers",
    desc: "State-of-the-art positive-pressure laminar airflow BMT suites, targeted cellular apheresis, and real-time minimal residual disease (MRD) tracking.",
  },
  "paed-brain-tumours": {
    title: "Advanced Technology for Paediatric Brain Tumours",
    desc: "Microscopic neuro-endoscopy, intraoperative brain mapping, ventricular shunting, and conformal radiation designed to protect cognitive development.",
  },
  "paed-solid-tumours": {
    title: "Advanced Technology for Paediatric Solid Tumours",
    desc: "High-resolution contrast-enhanced pediatric imaging, 3D virtual surgical planning, and delicate microsurgical instrumentation for children.",
  },
};

function getCategoryTechnologyInfo(cat?: { id: string; title: string; programmeTitle?: string }) {
  if (!cat) {
    return {
      title: "Advance Technology",
      desc: "We utilize cutting-edge medical equipment and technology to ensure precision, safety, and faster recovery.",
    };
  }

  if (categoryTechnologyInfoMap[cat.id]) {
    return categoryTechnologyInfoMap[cat.id];
  }

  const cleanTitle = cat.title.replace(/\s*\([^)]*\)/g, "").replace(/\s*Treatment\s*$/i, "").trim();
  return {
    title: `Advanced Technology for ${cleanTitle}`,
    desc: `We utilize cutting-edge medical equipment, robotic systems, and precision technologies engineered for ${cleanTitle.toLowerCase()}.`,
  };
}

const categoryTestsInfoMap: Record<string, { title: string; desc: string }> = {
  gastro: {
    title: "Advanced Diagnostics & Tests for Gastrointestinal Cancer",
    desc: "High-resolution endoscopic ultrasound (EUS), multiphase GI CT enterography, and liquid ctDNA biopsy for precision digestive tract tumour staging.",
  },
  breast: {
    title: "Advanced Diagnostics & Tests for Breast Cancer",
    desc: "Digital breast tomosynthesis, automated breast ultrasound (ABUS), breast MRI, and multigene expression assays (Oncotype DX) for personalized care.",
  },
  genitourinary: {
    title: "Advanced Diagnostics & Tests for Genitourinary Cancer",
    desc: "Multiparametric 3T prostate MRI, MRI-ultrasound fusion biopsy, and PSMA PET-CT scans providing precise staging for urinary and reproductive cancers.",
  },
  gynaecologic: {
    title: "Advanced Diagnostics & Tests for Gynaecologic Cancer",
    desc: "Pelvic multiparametric MRI, specialized transvaginal Doppler sonography, CA-125 kinetics, and comprehensive germline HRD/BRCA genomic screening.",
  },
  headneck: {
    title: "Advanced Diagnostics & Tests for Head & Neck Cancer",
    desc: "Narrow-band imaging (NBI) flexible endoscopy, high-resolution neck CT/MRI, HPV/p16 biomolecular testing, and fine-needle aspiration cytology.",
  },
  haematologic: {
    title: "Advanced Diagnostics & Tests for Blood Cancers",
    desc: "Multiparameter flow cytometry, cytogenetics, FISH chromosomal analysis, and NGS panels identifying actionable mutations with ultra-sensitive MRD tracking.",
  },
  neuro: {
    title: "Advanced Diagnostics & Tests for Neuro-Oncology",
    desc: "Functional MRI (fMRI), MR tractography/spectroscopy, neuro-endoscopic biopsy, and comprehensive IDH1/2 and MGMT methylation molecular profiling.",
  },
  musculoskeletal: {
    title: "Advanced Diagnostics & Tests for Musculoskeletal Oncology",
    desc: "Whole-body bone scintigraphy, dedicated limb MRI protocols, core needle image-guided biopsies, and cytogenetic translocation analysis for sarcomas.",
  },
  thoracic: {
    title: "Advanced Diagnostics & Tests for Thoracic & Lung Cancer",
    desc: "Endobronchial ultrasound (EBUS-TBNA), low-dose 4D spiral CT, and comprehensive NGS panel testing for EGFR, ALK, ROS1, and PD-L1 expression.",
  },
  "paed-blood-disorders": {
    title: "Advanced Diagnostics & Tests for Paediatric Blood Disorders",
    desc: "High-performance liquid chromatography (HPLC), haemoglobin electrophoresis, automated flow cytometric assays, and molecular genetic testing for children.",
  },
  "paed-blood-cancers": {
    title: "Advanced Diagnostics & Tests for Paediatric Blood Cancers",
    desc: "Rapid 10-color flow cytometric immunophenotyping, high-sensitivity minimal residual disease (MRD) assays, and pediatric cytogenomic microarrays.",
  },
  "paed-brain-tumours": {
    title: "Advanced Diagnostics & Tests for Paediatric Brain Tumours",
    desc: "Child-friendly 3T neuro-imaging, stereotactic molecular biopsy, and comprehensive methylation profiling tailored to pediatric central nervous system tumors.",
  },
  "paed-solid-tumours": {
    title: "Advanced Diagnostics & Tests for Paediatric Solid Tumours",
    desc: "Pediatric contrast-enhanced ultrasound, urinary catecholamine/metabolite testing, and histology-fusion genetic assays for childhood solid tumors.",
  },
};

function getCategoryTestsInfo(cat?: { id: string; title: string; programmeTitle?: string }) {
  if (!cat) {
    return {
      title: "Advance Tests",
      desc: "State-of-the-art diagnostic testing facilities offering accurate and rapid results for informed treatment plans.",
    };
  }

  if (categoryTestsInfoMap[cat.id]) {
    return categoryTestsInfoMap[cat.id];
  }

  const cleanTitle = cat.title.replace(/\s*\([^)]*\)/g, "").replace(/\s*Treatment\s*$/i, "").trim();
  return {
    title: `Advanced Diagnostics & Tests for ${cleanTitle}`,
    desc: `State-of-the-art diagnostic testing and biomarker profiling facilities offering accurate and rapid results for ${cleanTitle.toLowerCase()}.`,
  };
}

const categoryDoctorVideosInfoMap: Record<string, { title: string; desc: string }> = {
  gastro: {
    title: "Doctor Video Insights on Gastrointestinal Cancer",
    desc: "Watch our senior gastroenterologists and surgical oncologists explain complex GI procedures, recovery pathways, and clinical breakthroughs.",
  },
  breast: {
    title: "Doctor Video Insights on Breast Cancer & Oncoplasty",
    desc: "Watch leading breast onco-surgeons and specialists discuss tumour profiling, oncoplastic reconstruction, and personalised survivorship care.",
  },
  genitourinary: {
    title: "Doctor Video Insights on Genitourinary Cancer",
    desc: "Watch renowned uro-oncologists discuss robotic prostate surgery, bladder reconstruction, and precision radiation techniques.",
  },
  gynaecologic: {
    title: "Doctor Video Insights on Gynaecologic Cancer",
    desc: "Watch experienced gynaecologic oncologists share perspectives on fertility preservation, cytoreductive surgery, and innovative therapies.",
  },
  headneck: {
    title: "Doctor Video Insights on Head & Neck Cancer",
    desc: "Watch leading head and neck surgical oncologists detail organ-preservation protocols, microvascular reconstruction, and rehabilitation.",
  },
  haematologic: {
    title: "Doctor Video Insights on Blood Cancer & BMT",
    desc: "Watch distinguished haematologists and cellular therapy experts discuss bone marrow transplants, targeted therapies, and leukaemia care.",
  },
  neuro: {
    title: "Doctor Video Insights on Neuro-Oncology",
    desc: "Watch senior neurosurgeons and neuro-oncologists explain stereotactic radiosurgery, awake craniotomy, and brain tumour therapies.",
  },
  musculoskeletal: {
    title: "Doctor Video Insights on Musculoskeletal Oncology",
    desc: "Watch specialized orthopaedic oncologists explain complex bone sarcoma surgeries, limb-salvage reconstruction, and multidisciplinary care.",
  },
  thoracic: {
    title: "Doctor Video Insights on Thoracic & Lung Cancer",
    desc: "Watch expert thoracic surgeons discuss minimally invasive VATS, robotic lung resections, and targeted therapies for chest malignancies.",
  },
  "paed-blood-disorders": {
    title: "Doctor Video Insights on Paediatric Blood Disorders",
    desc: "Watch compassionate paediatric haematologists discuss advanced thalassaemia management, BMT cures, and specialized child care.",
  },
  "paed-blood-cancers": {
    title: "Doctor Video Insights on Paediatric Blood Cancers",
    desc: "Watch leading paediatric oncologists explain risk-adapted leukaemia treatments, stem cell transplants, and family-centered care.",
  },
  "paed-brain-tumours": {
    title: "Doctor Video Insights on Paediatric Brain Tumours",
    desc: "Watch paediatric neurosurgeons share insights on gentle micro-neurosurgery, brain mapping, and cognitive preservation in children.",
  },
  "paed-solid-tumours": {
    title: "Doctor Video Insights on Paediatric Solid Tumours",
    desc: "Watch specialized paediatric surgical oncologists discuss organ-preserving tumour resections and supportive rehabilitation for kids.",
  },
};

function getCategoryDoctorVideosInfo(cat?: { id: string; title: string; programmeTitle?: string }) {
  if (!cat) {
    return {
      title: "Doctor Video Insights",
      desc: "Watch our leading specialists discuss advanced treatments, patient outcomes, and innovative surgical care.",
    };
  }

  if (categoryDoctorVideosInfoMap[cat.id]) {
    return categoryDoctorVideosInfoMap[cat.id];
  }

  const cleanTitle = cat.title.replace(/\s*\([^)]*\)/g, "").replace(/\s*Treatment\s*$/i, "").trim();
  return {
    title: `Doctor Video Insights on ${cleanTitle}`,
    desc: `Watch our leading specialists discuss advanced treatments, patient outcomes, and clinical care for ${cleanTitle.toLowerCase()}.`,
  };
}

const categoryWhyUsInfoMap: Record<string, { title: string; desc: string }> = {
  gastro: {
    title: "Why Choose Us for Gastrointestinal Cancer Care",
    desc: "Experience world-class clinical outcomes, multidisciplinary tumour boards, robotic surgical precision, and compassionate digestive tract oncology care.",
  },
  breast: {
    title: "Why Choose Us for Breast Cancer Care",
    desc: "Comprehensive care with dual-certified oncoplastic surgeons, personalized genetic risk evaluation, and dedicated breast health navigators.",
  },
  genitourinary: {
    title: "Why Choose Us for Genitourinary Cancer Care",
    desc: "Pioneering robotic surgery platforms, nerve-sparing techniques, and personalized radiation protocols focused on preserving quality of life.",
  },
  gynaecologic: {
    title: "Why Choose Us for Gynaecologic Cancer Care",
    desc: "Dedicated women's oncology wing, organ-sparing and fertility-preserving surgical mastery, and compassionate comprehensive rehabilitation.",
  },
  headneck: {
    title: "Why Choose Us for Head & Neck Cancer Care",
    desc: "High-volume microvascular reconstruction excellence, organ-preservation strategies, and comprehensive speech and swallow therapy teams.",
  },
  haematologic: {
    title: "Why Choose Us for Blood Cancer & BMT",
    desc: "Over 300 bone marrow transplants performed annually, state-of-the-art HEPA-filtered units, and pioneering access to advanced cellular therapies.",
  },
  neuro: {
    title: "Why Choose Us for Neuro-Oncology Care",
    desc: "High-precision CyberKnife® S7 radiosurgery, intraoperative functional brain mapping, and integrated rehabilitation for complex nervous system tumors.",
  },
  musculoskeletal: {
    title: "Why Choose Us for Musculoskeletal Oncology",
    desc: "Specialized orthopaedic onco-surgeons with limb-salvage rates exceeding 90%, 3D-printed custom endoprosthetics, and holistic recovery pathways.",
  },
  thoracic: {
    title: "Why Choose Us for Thoracic & Lung Cancer Care",
    desc: "Leading minimally invasive VATS expertise, rapid-access multi-specialty lung clinics, and biomarker-guided targeted immunotherapies.",
  },
  "paed-blood-disorders": {
    title: "Why Choose Us for Paediatric Blood Disorders",
    desc: "Dedicated child-friendly hematology wards, high-volume curative stem cell transplant protocols, and lifetime comprehensive supportive care.",
  },
  "paed-blood-cancers": {
    title: "Why Choose Us for Paediatric Blood Cancers",
    desc: "Outstanding childhood leukemia survival rates, dedicated pediatric ICUs, and compassionate family-centered multidisciplinary oncology teams.",
  },
  "paed-brain-tumours": {
    title: "Why Choose Us for Paediatric Brain Tumours",
    desc: "Specialized pediatric neuro-navigation, conformal tissue-sparing radiotherapy, and integrated neuro-cognitive rehabilitation for children.",
  },
  "paed-solid-tumours": {
    title: "Why Choose Us for Paediatric Solid Tumours",
    desc: "Pioneering limb-salvage protocols, child-specific organ-sparing surgical interventions, and dedicated post-treatment survivorship clinics.",
  },
};

function getCategoryWhyUsInfo(cat?: { id: string; title: string; programmeTitle?: string }) {
  if (!cat) {
    return {
      title: "Why Choose Us",
      desc: "Experience world-class healthcare with our team of expert specialists, compassionate care, and evidence-based treatments.",
    };
  }

  if (categoryWhyUsInfoMap[cat.id]) {
    return categoryWhyUsInfoMap[cat.id];
  }

  const cleanTitle = cat.title.replace(/\s*\([^)]*\)/g, "").replace(/\s*Treatment\s*$/i, "").trim();
  return {
    title: `Why Choose Us for ${cleanTitle} Care`,
    desc: `Experience world-class healthcare with our team of expert specialists, compassionate care, and evidence-based treatments for ${cleanTitle.toLowerCase()}.`,
  };
}

const categoryPatientStoriesInfoMap: Record<string, { title: string; desc: string }> = {
  gastro: {
    title: "Patient Stories: Recovery in Gastrointestinal Cancer",
    desc: "Real patients share their journeys of healing, advanced GI surgical care, and renewed vitality.",
  },
  breast: {
    title: "Patient Stories: Courage & Hope in Breast Cancer",
    desc: "Inspiring recovery journeys of women who conquered breast cancer with advanced oncoplastic and targeted therapies.",
  },
  genitourinary: {
    title: "Patient Stories: Restored Health in Genitourinary Cancer",
    desc: "Real journeys of patients reclaiming life and wellness through minimally invasive robotic urologic care.",
  },
  gynaecologic: {
    title: "Patient Stories: Healing Journeys in Gynaecologic Cancer",
    desc: "Inspiring journeys of women treated with advanced organ-preserving and comprehensive oncology protocols.",
  },
  headneck: {
    title: "Patient Stories: Triumphs in Head & Neck Cancer",
    desc: "Real survivors share their recovery, restored smiles, and rehabilitation through expert multidisciplinary care.",
  },
  haematologic: {
    title: "Patient Stories: Conquering Blood Cancers & BMT",
    desc: "Inspiring journeys of patients gifted a new lease on life through bone marrow transplants and precision cellular therapy.",
  },
  neuro: {
    title: "Patient Stories: Courage & Healing in Neuro-Oncology",
    desc: "Personal stories of patients overcoming complex brain and spinal tumours through precision radiosurgery and care.",
  },
  musculoskeletal: {
    title: "Patient Stories: Restored Mobility in Bone & Soft-Tissue Oncology",
    desc: "Real journeys of patients who regained mobility and strength through limb-salvage sarcoma surgeries.",
  },
  thoracic: {
    title: "Patient Stories: Breathing Easy After Lung & Thoracic Care",
    desc: "Inspiring stories of recovery and renewed vitality after minimally invasive thoracic lung cancer treatments.",
  },
  "paed-blood-disorders": {
    title: "Little Champions: Triumphs Over Paediatric Blood Disorders",
    desc: "Heartfelt stories of brave young children overcoming thalassaemia, aplastic anaemia, and complex blood disorders.",
  },
  "paed-blood-cancers": {
    title: "Brave Hearts: Inspiring Recoveries in Paediatric Blood Cancers",
    desc: "Uplifting journeys of children who defeated leukaemia and lymphoma with tender care and curative protocols.",
  },
  "paed-brain-tumours": {
    title: "Little Champions: Healing After Paediatric Brain Tumour Care",
    desc: "Inspiring stories of children and families reclaiming joyful childhoods after complex neuro-oncology treatment.",
  },
  "paed-solid-tumours": {
    title: "Stories of Resilience: Beating Paediatric Solid Tumours",
    desc: "Inspiring recoveries of brave young patients treated with compassionate, organ-sparing paediatric surgical care.",
  },
};

function getCategoryPatientStoriesInfo(cat?: { id: string; title: string; programmeTitle?: string }) {
  if (!cat) {
    return {
      title: "Patient Stories & Recovery",
      desc: "Hear directly from our patients about their journey to recovery and from our doctors about their approach to care.",
    };
  }

  if (categoryPatientStoriesInfoMap[cat.id]) {
    return categoryPatientStoriesInfoMap[cat.id];
  }

  const cleanTitle = cat.title.replace(/\s*\([^)]*\)/g, "").replace(/\s*Treatment\s*$/i, "").trim();
  return {
    title: `Patient Stories: Hope & Recovery in ${cleanTitle}`,
    desc: `Real patients share their inspiring recovery journeys and return to healthy living through expert care in ${cleanTitle.toLowerCase()}.`,
  };
}

const categoryHospitalsInfoMap: Record<string, { title: string; desc: string }> = {
  gastro: {
    title: "Hospitals & Centres of Excellence for Gastrointestinal Cancer",
    desc: "Find our premier cancer institutes equipped with advanced gastrointestinal robotic surgery suites, endotherapy units, and specialized GI ICU infrastructure.",
  },
  breast: {
    title: "Hospitals & Dedicated Breast Cancer Centres",
    desc: "Locate our specialized breast health facilities offering comprehensive mammography, oncoplastic surgery theatres, and personalized multidisciplinary cancer clinics.",
  },
  genitourinary: {
    title: "Hospitals & Advanced Uro-Oncology Centres",
    desc: "Find our state-of-the-art hospitals featuring da Vinci robotic surgical systems, specialized prostate suites, and dedicated uro-oncology intensive care.",
  },
  gynaecologic: {
    title: "Hospitals & Dedicated Gynaecologic Oncology Centres",
    desc: "Explore our world-class women's cancer centres offering minimally invasive surgical suites, advanced HIPEC infrastructure, and compassionate supportive care.",
  },
  headneck: {
    title: "Hospitals & Advanced Head & Neck Cancer Centres",
    desc: "Locate our tertiary hospitals featuring dedicated microvascular reconstruction theatres, speech rehabilitation facilities, and precision head and neck radiation units.",
  },
  haematologic: {
    title: "Hospitals & Advanced Bone Marrow Transplant (BMT) Centres",
    desc: "Find our internationally accredited hospital networks featuring state-of-the-art HEPA-filtered BMT units, cellular therapy labs, and 24/7 stem cell processing.",
  },
  neuro: {
    title: "Hospitals & Advanced Neuro-Oncology Centres",
    desc: "Locate our premier neurosurgical centres equipped with CyberKnife® S7, intraoperative MRI, neuro-navigation suites, and dedicated neuro-ICU care.",
  },
  musculoskeletal: {
    title: "Hospitals & Musculoskeletal Sarcoma Centres",
    desc: "Discover our specialized orthopaedic oncology hospitals equipped with 3D-printing implant suites, limb-salvage surgical infrastructure, and recovery wards.",
  },
  thoracic: {
    title: "Hospitals & Advanced Thoracic Cancer Centres",
    desc: "Find our specialized hospitals featuring hybrid thoracic operating theatres, endobronchial ultrasound suites, and high-dependency pulmonary care units.",
  },
  "paed-blood-disorders": {
    title: "Hospitals & Child-Friendly Haematology Centres",
    desc: "Locate our dedicated paediatric healthcare facilities with child-centric day care wards, specialized thalassaemia suites, and compassionate family-supportive care.",
  },
  "paed-blood-cancers": {
    title: "Hospitals & Paediatric Oncology Centres of Excellence",
    desc: "Find our specialized children's hospitals featuring sterile paediatric BMT units, family-centred cancer wards, and round-the-clock paediatric intensive care.",
  },
  "paed-brain-tumours": {
    title: "Hospitals & Paediatric Neuro-Oncology Centres",
    desc: "Discover our elite children's neurosurgical hospitals equipped with child-specific neuro-navigation, gentle anaesthesia protocols, and cognitive therapy units.",
  },
  "paed-solid-tumours": {
    title: "Hospitals & Paediatric Surgical Oncology Centres",
    desc: "Locate our premier paediatric surgical centres featuring child-friendly operating rooms, specialized organ-sparing technology, and dedicated post-op survivorship wings.",
  },
};

function getCategoryHospitalsInfo(cat?: { id: string; title: string; programmeTitle?: string }) {
  if (!cat) {
    return {
      title: "Hospitals & Clinics",
      desc: "Find our state-of-the-art facilities conveniently located to serve you with the highest standards of medical care.",
    };
  }

  if (categoryHospitalsInfoMap[cat.id]) {
    return categoryHospitalsInfoMap[cat.id];
  }

  const cleanTitle = cat.title.replace(/\s*\([^)]*\)/g, "").replace(/\s*Treatment\s*$/i, "").trim();
  return {
    title: `Hospitals & Centres for ${cleanTitle}`,
    desc: `Find our state-of-the-art facilities and dedicated medical centres delivering world-class care for ${cleanTitle.toLowerCase()}.`,
  };
}

const doctors = [
  {
    id: "dr-arun-krishnan",
    name: "Dr. Arun Krishnan",
    spec: "Haemato-Oncology & BMT",
    exp: "20 years of experience",
    loc: "Mazumdar Shaw Medical Centre, Bengaluru",
    img: "/assets/hero_doctor.png"
  },
  {
    id: "dr-akshita-singh",
    name: "Dr. Akshita Singh",
    spec: "Breast Oncology & Oncoplastic Surgery",
    exp: "16 years of experience",
    loc: "Narayana Multispeciality Hospital, HSR Layout, Bengaluru",
    img: "/assets/doctor_1.png"
  },
  {
    id: "dr-rajiv-menon",
    name: "Dr. Rajiv Menon",
    spec: "Gastrointestinal Oncology",
    exp: "22 years of experience",
    loc: "Narayana Health City, Bommasandra, Bengaluru",
    img: "/assets/doctor_2.png"
  },
  {
    id: "dr-priya-sharma",
    name: "Dr. Priya Sharma",
    spec: "Radiation Oncology",
    exp: "15 years of experience",
    loc: "Narayana Multispeciality Hospital, Whitefield, Bengaluru",
    img: "/assets/doctor_3.png"
  },
  {
    id: "dr-abhinandan-s-punit",
    name: "Dr. Abhinandan S. Punit",
    spec: "Surgical Oncology & Reconstruction",
    exp: "28+ years of experience",
    loc: "Mazumdar Shaw Cancer Centre, Bengaluru",
    img: "/doctors/doc_vivek.jpg"
  },
  {
    id: "dr-bagirath-raghuraman",
    name: "Dr. Bagirath Raghuraman",
    spec: "Senior Consultant Medical Services",
    exp: "24 years of experience",
    loc: "Narayana Health City, Bengaluru",
    img: "/assets/doctor_2.png"
  }
];

const faqData = [
  {
    question: "What types of cancer does Narayana Health treat?",
    answer: "Narayana Health offers comprehensive cancer care across all major cancer types including breast, gastrointestinal, genitourinary, gynaecologic, head & neck, haematologic (blood cancers), neuro-oncology, musculoskeletal, and thoracic (lung) cancers. Our multidisciplinary teams provide personalised treatment plans for each patient."
  },
  {
    question: "What treatment options are available for cancer patients?",
    answer: "We offer a full spectrum of cancer treatments including surgery, chemotherapy, radiation oncology (IMRT, IGRT, stereotactic radiosurgery), immunotherapy, targeted therapy, bone marrow transplants, intra-arterial chemotherapy, and Tumour Treating Fields (TTF). Treatment is customised based on cancer type, stage, and individual patient profile."
  },
  {
    question: "How do I get a second opinion at Narayana Health?",
    answer: "You can request a second opinion by booking an appointment online or visiting any of our cancer centres. Our tumour board — a multidisciplinary team of oncologists, surgeons, radiologists, and pathologists — reviews complex cases together to recommend the most appropriate treatment plan."
  },
  {
    question: "Does Narayana Health offer bone marrow transplants?",
    answer: "Yes. Our haematology and bone marrow transplant units perform over 300 bone marrow transplants every year. We offer both autologous and allogeneic transplants for leukaemia, lymphoma, myeloma, and other blood disorders, supported by dedicated BMT wards and post-transplant care teams."
  },
  {
    question: "What should I bring to my first oncology appointment?",
    answer: "Please bring all previous medical records including biopsy reports, imaging scans (CT, MRI, PET), blood test results, and a list of current medications. If you have had prior treatment at another hospital, a discharge summary and operative notes are also helpful. This allows our doctors to review your full history and advise without delays."
  },
  {
    question: "Are insurance and cashless treatments available?",
    answer: "Narayana Health is empanelled with most major insurance providers and TPAs for cashless treatment. Our patient services team can assist you in verifying your coverage, initiating pre-authorisation, and managing the insurance documentation process so you can focus entirely on your recovery."
  },
  {
    question: "How can I find the right cancer specialist at Narayana Health?",
    answer: "You can search for specialists by cancer type, location, or doctor name on our website. Alternatively, call our helpline or use the online appointment booking system to be matched with the appropriate oncologist based on your diagnosis and location."
  },
];

export default function SpecialityDesign2({ slug, isCoE: propIsCoE }: { slug: string; isCoE?: boolean }) {
  const resolvedSlug = normalizeSpecialitySlug(slug);
  const isCardiac = resolvedSlug === "cardiology";
  const currentSpec = ALL_SPECIALITIES.find(s => s.slug === resolvedSlug);
  const isCoE = propIsCoE !== undefined ? propIsCoE : false;
  const tocItems = isCoE ? COE_TOC_ITEMS : NON_COE_TOC_ITEMS;
  const title = isCardiac ? "Cardiology & Cardiac Surgery" : (currentSpec?.name || 'Cancer Care');
  const videoSrc = isCardiac ? "/Specialities icons/Cardiology.mp4" : (currentSpec?.detailVideo || currentSpec?.video || "/videos/Hero-Video-New.mp4");

  const adultCategories: SpecialityCategoryItem[] = isCardiac ? cardiacAdultCategories : adultCancerCategories;
  const paediatricCategories: SpecialityCategoryItem[] = isCardiac ? cardiacPaediatricCategories : paediatricCancerCategories;

  const [patientType, setPatientType] = useState<"Adult" | "Paediatric">("Adult");

  const currentCategories: SpecialityCategoryItem[] = patientType === "Adult" ? adultCategories : paediatricCategories;
  const defaultCategory = isCardiac ? "cardiology-adult" : "gastro";

  const [activeCategory, setActiveCategory] = useState(defaultCategory);
  const [prevCategory, setPrevCategory] = useState(defaultCategory);
  const [isWiping, setIsWiping] = useState(false);
  const [wipeDirection, setWipeDirection] = useState<"leftToRight" | "rightToLeft">("leftToRight");
  const [activeProcedure, setActiveProcedure] = useState(isCardiac ? "cabg" : "chemo");

  useEffect(() => {
    const newDefault = isCardiac ? "cardiology-adult" : "gastro";
    setActiveCategory(newDefault);
    setPrevCategory(newDefault);
    setActiveProcedure(isCardiac ? "cabg" : "chemo");
  }, [slug, isCardiac]);

  const selectedCat = currentCategories.find(c => c.id === activeCategory) || currentCategories[0];
  const activeDoctorInfo = getCategoryDoctorInfo(selectedCat);
  const activeProcedureInfo = getCategoryProcedureInfo(selectedCat);
  const activeTechnologyInfo = getCategoryTechnologyInfo(selectedCat);
  const activeTestsInfo = getCategoryTestsInfo(selectedCat);
  const activeDoctorVideosInfo = getCategoryDoctorVideosInfo(selectedCat);
  const activeWhyUsInfo = getCategoryWhyUsInfo(selectedCat);
  const activePatientStoriesInfo = getCategoryPatientStoriesInfo(selectedCat);
  const activeHospitalsInfo = getCategoryHospitalsInfo(selectedCat);
  const relatedTreatments = getSpecialityRelatedTreatments(slug, isCardiac, currentSpec);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen]);

  const handlePatientTypeChange = (type: "Adult" | "Paediatric", keepDropdownOpen = false) => {
    if (type === patientType) return;
    setPatientType(type);
    const targetCategories = type === "Adult" ? adultCategories : paediatricCategories;
    const defaultCat = targetCategories[0]?.id || "";
    setPrevCategory(activeCategory);
    setActiveCategory(defaultCat);
    setIsWiping(true);
    if (!keepDropdownOpen) {
      setIsDropdownOpen(false);
    }
  };

  const handleCategorySelect = (newId: string) => {
    if (newId === activeCategory) return;
    const oldIdx = currentCategories.findIndex(c => c.id === activeCategory);
    const newIdx = currentCategories.findIndex(c => c.id === newId);
    setWipeDirection(newIdx >= oldIdx ? "leftToRight" : "rightToLeft");
    setPrevCategory(activeCategory);
    setActiveCategory(newId);
    setIsWiping(true);
  };

  const [isTabsPinned, setIsTabsPinned] = useState(false);
  const [isBreadcrumbExpanded, setIsBreadcrumbExpanded] = useState(false);
  const [isNearFooter, setIsNearFooter] = useState(false);
  const tabsSentinelRef = useRef<HTMLDivElement>(null);
  const heroEndSentinelRef = useRef<HTMLDivElement>(null);
  const footerSentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const getSentinel = () => (isCoE ? tabsSentinelRef.current : heroEndSentinelRef.current);

    const checkPinned = () => {
      const sentinel = getSentinel();
      if (!sentinel) return;
      const rect = sentinel.getBoundingClientRect();
      setIsTabsPinned(rect.top <= 72);
    };

    checkPinned();

    const sentinel = getSentinel();
    let observer: IntersectionObserver | null = null;
    if (sentinel) {
      observer = new IntersectionObserver(
        ([entry]) => {
          const isPastTop = !entry.isIntersecting && entry.boundingClientRect.top <= 72;
          setIsTabsPinned(isPastTop);
        },
        { root: null, rootMargin: "-72px 0px 0px 0px", threshold: 0 }
      );
      observer.observe(sentinel);
    }

    window.addEventListener("scroll", checkPinned, { passive: true });
    window.addEventListener("resize", checkPinned, { passive: true });
    const lenis = (window as unknown as { lenis?: { on?: (evt: string, fn: () => void) => void; off?: (evt: string, fn: () => void) => void } }).lenis;
    if (lenis && typeof lenis.on === "function") {
      lenis.on("scroll", checkPinned);
    }

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener("scroll", checkPinned);
      window.removeEventListener("resize", checkPinned);
      if (lenis && typeof lenis.off === "function") {
        lenis.off("scroll", checkPinned);
      }
    };
  }, [isCoE]);

  // Track active navbar theme ("light" | "dark") from document.documentElement
  const [navTheme, setNavTheme] = useState<"light" | "dark">("dark");

  // Track whether navbar is visible on screen so pinned bar can smoothly dock below it when scrolled up
  const [navVisible, setNavVisible] = useState(true);
  useEffect(() => {
    if (typeof document === "undefined") return;

    let lastY = window.scrollY;

    const updateNavVisible = () => {
      const attr = document.documentElement.getAttribute("data-nav-visible");
      if (attr !== null) {
        setNavVisible(attr !== "false");
        return;
      }
      // Fallback scroll detection if attribute is not yet populated
      const currentY = window.scrollY;
      if (currentY < 120) {
        setNavVisible(true);
      } else if (Math.abs(currentY - lastY) >= 12) {
        setNavVisible(currentY < lastY);
      }
      lastY = currentY;
    };

    updateNavVisible();

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "attributes" && m.attributeName === "data-nav-visible") {
          updateNavVisible();
        }
      }
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-nav-visible"],
    });

    window.addEventListener("scroll", updateNavVisible, { passive: true });
    const lenis = (window as unknown as { lenis?: { on?: (evt: string, fn: () => void) => void; off?: (evt: string, fn: () => void) => void } }).lenis;
    if (lenis && typeof lenis.on === "function") {
      lenis.on("scroll", updateNavVisible);
    }

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateNavVisible);
      if (lenis && typeof lenis.off === "function") {
        lenis.off("scroll", updateNavVisible);
      }
    };
  }, []);
  useEffect(() => {
    if (typeof document === "undefined") return;

    const updateTheme = () => {
      const active = document.documentElement.getAttribute("data-nav-theme-active");
      if (active === "light" || active === "dark") {
        setNavTheme(active);
        return;
      }

      const probeX = window.innerWidth / 2;
      const probeY = 100;
      const elements = document.elementsFromPoint(probeX, probeY);
      for (const el of elements) {
        if (el.closest("nav") || el.closest('[class*="programmeTabsWrapper"]') || el.closest("footer")) continue;
        const themeEl = el.closest("[data-nav-theme]");
        if (themeEl) {
          const t = themeEl.getAttribute("data-nav-theme");
          if (t === "light" || t === "dark") {
            setNavTheme(t);
            return;
          }
        }
      }
    };

    updateTheme();

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "attributes" && m.attributeName === "data-nav-theme-active") {
          updateTheme();
        }
      }
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-nav-theme-active"]
    });

    window.addEventListener("scroll", updateTheme, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateTheme);
    };
  }, []);

  useEffect(() => {
    const footerSentinel = footerSentinelRef.current;
    if (!footerSentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsNearFooter(entry.isIntersecting);
      },
      { root: null, threshold: 0, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(footerSentinel);
    return () => observer.disconnect();
  }, []);

  const [isPastHero, setIsPastHero] = useState(false);

  useEffect(() => {
    const checkTrigger = () => {
      const sentinel = heroEndSentinelRef.current;
      if (!sentinel) return;
      const rect = sentinel.getBoundingClientRect();
      // Show FAB as soon as user scrolls past the hero section
      setIsPastHero(rect.top <= 80);
    };

    checkTrigger();

    window.addEventListener("scroll", checkTrigger, { passive: true });
    const lenis = (window as unknown as { lenis?: { on?: (evt: string, fn: () => void) => void; off?: (evt: string, fn: () => void) => void } }).lenis;
    if (lenis && typeof lenis.on === "function") {
      lenis.on("scroll", checkTrigger);
    }

    return () => {
      window.removeEventListener("scroll", checkTrigger);
      if (lenis && typeof lenis.off === "function") {
        lenis.off("scroll", checkTrigger);
      }
    };
  }, []);

  const isFabVisible = isPastHero && !isNearFooter;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash;
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        setTimeout(() => {
          target.scrollIntoView({ behavior: "instant" });
        }, 200);
      }
    }
  }, []);



  // Stats Carousel for responsive viewport (< 1100px)
  const [activeStatIndex, setActiveStatIndex] = useState(0);
  const statsTrackRef = useRef<HTMLDivElement>(null);
  const statCardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const handleStatsScroll = () => {
    const track = statsTrackRef.current;
    if (!track) return;
    const scrollLeft = track.scrollLeft;
    let closestIndex = 0;
    let minDiff = Infinity;
    statCardRefs.current.forEach((card, idx) => {
      if (!card) return;
      const cardLeft = card.offsetLeft - track.offsetLeft;
      const diff = Math.abs(cardLeft - scrollLeft);
      if (diff < minDiff) {
        minDiff = diff;
        closestIndex = idx;
      }
    });
    setActiveStatIndex(closestIndex);
  };

  const scrollToStat = (index: number) => {
    const track = statsTrackRef.current;
    const card = statCardRefs.current[index];
    if (track && card) {
      const leftPos = card.offsetLeft - track.offsetLeft;
      track.scrollTo({ left: leftPos, behavior: "smooth" });
      setActiveStatIndex(index);
    }
  };

  // Doctors Carousel for responsive mweb (< 768px)
  const [activeDoctorIndex, setActiveDoctorIndex] = useState(0);
  const doctorsTrackRef = useRef<HTMLDivElement>(null);
  const doctorCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const isMouseDownRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragScrollLeftRef = useRef(0);
  const hasDraggedRef = useRef(false);
  const touchStartXRef = useRef<number | null>(null);

  // Featured Doctors Carousel for responsive mweb (< 768px) and desktop edge fade
  const [activeFeaturedDoctorIndex, setActiveFeaturedDoctorIndex] = useState(0);
  const [canScrollFeaturedLeft, setCanScrollFeaturedLeft] = useState(false);
  const [canScrollFeaturedRight, setCanScrollFeaturedRight] = useState(true);
  const featuredDoctorTrackRef = useRef<HTMLDivElement>(null);
  const featuredDoctorCardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const updateFeaturedDoctorEdges = () => {
    const track = featuredDoctorTrackRef.current;
    if (!track) return;
    setCanScrollFeaturedLeft(track.scrollLeft > 10);
    setCanScrollFeaturedRight(track.scrollLeft < track.scrollWidth - track.clientWidth - 10);
  };

  useEffect(() => {
    const raf = window.requestAnimationFrame(updateFeaturedDoctorEdges);
    const timer = window.setTimeout(updateFeaturedDoctorEdges, 180);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateFeaturedDoctorEdges) : null;
    if (ro && featuredDoctorTrackRef.current) ro.observe(featuredDoctorTrackRef.current);
    window.addEventListener("resize", updateFeaturedDoctorEdges, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      ro?.disconnect();
      window.removeEventListener("resize", updateFeaturedDoctorEdges);
    };
  }, [slug]);

  const handleFeaturedDoctorScroll = () => {
    const track = featuredDoctorTrackRef.current;
    if (!track) return;
    updateFeaturedDoctorEdges();
    const trackRect = track.getBoundingClientRect();
    const trackPaddingLeft = typeof window !== "undefined" ? (parseFloat(window.getComputedStyle(track).paddingLeft) || 0) : 0;
    const targetLeft = trackRect.left + trackPaddingLeft;
    let closestIndex = 0;
    let minDiff = Infinity;
    featuredDoctorCardRefs.current.forEach((card, idx) => {
      if (!card) return;
      const cardRect = card.getBoundingClientRect();
      const diff = Math.abs(cardRect.left - targetLeft);
      if (diff < minDiff) {
        minDiff = diff;
        closestIndex = idx;
      }
    });
    setActiveFeaturedDoctorIndex(closestIndex);
  };

  const scrollToFeaturedDoctor = (index: number) => {
    setActiveFeaturedDoctorIndex(index);
    const card = featuredDoctorCardRefs.current[index];
    if (card) {
      card.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "start",
      });
    }
  };

  const scrollFeaturedDoctorPrev = () => {
    const nextIdx = Math.max(0, activeFeaturedDoctorIndex - 1);
    scrollToFeaturedDoctor(nextIdx);
  };

  const scrollFeaturedDoctorNext = (total: number) => {
    const nextIdx = Math.min(total - 1, activeFeaturedDoctorIndex + 1);
    scrollToFeaturedDoctor(nextIdx);
  };

  const handleDoctorScroll = () => {
    const track = doctorsTrackRef.current;
    if (!track) return;
    const trackCenter = track.scrollLeft + track.offsetWidth / 2;
    let closestIndex = 0;
    let minDiff = Infinity;
    doctorCardRefs.current.forEach((card, idx) => {
      if (!card) return;
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const diff = Math.abs(cardCenter - trackCenter);
      if (diff < minDiff) {
        minDiff = diff;
        closestIndex = idx;
      }
    });
    setActiveDoctorIndex(closestIndex);
  };

  const scrollToDoctor = (index: number) => {
    setActiveDoctorIndex(index);
    const card = doctorCardRefs.current[index];
    if (card) {
      card.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!doctorsTrackRef.current) return;
    isMouseDownRef.current = true;
    hasDraggedRef.current = false;
    dragStartXRef.current = e.pageX - doctorsTrackRef.current.offsetLeft;
    dragScrollLeftRef.current = doctorsTrackRef.current.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isMouseDownRef.current || !doctorsTrackRef.current) return;
    const x = e.pageX - doctorsTrackRef.current.offsetLeft;
    const walk = x - dragStartXRef.current;
    if (Math.abs(walk) > 6) {
      hasDraggedRef.current = true;
    }
    doctorsTrackRef.current.scrollLeft = dragScrollLeftRef.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    if (isMouseDownRef.current && hasDraggedRef.current) {
      handleDoctorScroll();
    }
    isMouseDownRef.current = false;
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    const doctorList = isCardiac ? cardiacDoctorsData : doctors;
    if (deltaX < -45) {
      scrollToDoctor(Math.min(doctorList.length - 1, activeDoctorIndex + 1));
    } else if (deltaX > 45) {
      scrollToDoctor(Math.max(0, activeDoctorIndex - 1));
    }
    touchStartXRef.current = null;
  };

  const bgHandoffRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: bgHandoffProgress } = useScroll({
    target: bgHandoffRef,
    offset: ["start end", "start 65%"]
  });
  const pageBgColor = useTransform(bgHandoffProgress, [0, 1], ["#031224", "#ffffff"]);
  const pageTextColor = useTransform(bgHandoffProgress, [0, 1], ["#ffffff", "#0f172a"]);
  const subCardBg = useTransform(bgHandoffProgress, [0, 1], ["rgba(255, 255, 255, 0.05)", "#ffffff"]);
  const subCardBorder = useTransform(bgHandoffProgress, [0, 1], ["rgba(255, 255, 255, 0.1)", "rgba(15, 23, 42, 0.08)"]);
  const subCardShadow = useTransform(bgHandoffProgress, [0, 1], ["0 0 0 rgba(0, 0, 0, 0)", "0 4px 16px rgba(0, 0, 0, 0.06)"]);
  const subTitleColor = useTransform(bgHandoffProgress, [0, 1], ["#ffffff", "#1A1A2E"]);
  const subDescColor = useTransform(bgHandoffProgress, [0, 1], ["rgba(255, 255, 255, 0.7)", "#4A5568"]);
  const subArrowColor = useTransform(bgHandoffProgress, [0, 1], ["#ffffff", "#034EA2"]);

  // Smooth scroll-driven scale down for specialty detail page hero (!isCoE)
  const heroContainerRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();

  // Dynamically adapt target scale: on mweb (<= 768px), scales down so left/right margins are exactly 16px: (W - 32) / W
  // On desktop, scales down to align with the 1240px centered content container
  const targetScaleVal = useMotionValue(0.86);

  useEffect(() => {
    const updateScale = () => {
      if (typeof window === "undefined") return;
      if (window.innerWidth <= 768) {
        targetScaleVal.set((window.innerWidth - 32) / window.innerWidth);
      } else {
        const desktopScale = Math.min(0.92, Math.max(0.84, 1240 / window.innerWidth));
        targetScaleVal.set(desktopScale);
      }
    };
    updateScale();
    window.addEventListener("resize", updateScale, { passive: true });
    return () => window.removeEventListener("resize", updateScale);
  }, [targetScaleVal]);

  const heroScale = useTransform([scrollY, targetScaleVal], ([latestY, target]: number[]) => {
    const progress = Math.min(1, Math.max(0, latestY / 400));
    return 1 - (1 - target) * progress;
  });

  const heroRadius = useTransform([scrollY, targetScaleVal], ([latestY, target]: number[]) => {
    const progress = Math.min(1, Math.max(0, latestY / 400));
    const maxRadius = target > 0.90 ? 16 : 24;
    return `${progress * maxRadius}px`;
  });

  const registerFeaturedDoctorCard = (index: number, element: HTMLDivElement | null) => {
    featuredDoctorCardRefs.current[index] = element;
  };
  const registerDoctorCard = (index: number, element: HTMLDivElement | null) => {
    doctorCardRefs.current[index] = element;
  };
  const preventDraggedDoctorClick = (event: React.MouseEvent) => {
    if (hasDraggedRef.current) event.preventDefault();
  };

  return (
    <div className={styles.pageContainer} style={{ backgroundColor: isCoE ? "#031224" : undefined }}>

      {/* Pinned breadcrumb & dropdown bar (when isTabsPinned is true) */}
      <AnimatePresence>
        {isTabsPinned && (
          <motion.div
            key="pinned-programme-bar"
            data-theme={navTheme}
            data-nav-visible={navVisible ? "true" : "false"}
            className={`${styles.programmeTabsWrapper} ${styles.programmeTabsWrapperPinned} ${navTheme === "light" ? styles.programmeTabsWrapperLight : styles.programmeTabsWrapperDark} ${isNearFooter ? styles.programmeTabsWrapperHidden : ""}`}
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            style={{
              transition: "top 0.6s cubic-bezier(0.16, 1, 0.3, 1), background 0.4s ease, border-color 0.4s ease, box-shadow 0.4s ease",
            }}
          >
            <div className={styles.programmeTabsContainerPinned}>
              <div className={`${styles.pinnedBreadcrumbRow} ${isCoE ? styles.pinnedBreadcrumbRowHasDropdown : styles.pinnedBreadcrumbRowSpeciality}`}>
                {/* 1. Home Link (Always visible: icon on mobile, icon + text on desktop) */}
                <Link
                  href="/"
                  className={`${styles.breadcrumbLink} ${styles.breadcrumbHomeLink}`}
                  title="Home"
                  aria-label="Back to Narayana Health Home"
                >
                  <Home size={14} className={styles.breadcrumbHomeIcon} aria-hidden="true" />
                  <span className={styles.breadcrumbHomeText}>Home</span>
                </Link>

                <ChevronRight size={14} className={styles.breadcrumbChevron} aria-hidden="true" />
                <span className={styles.breadcrumbSlash} aria-hidden="true">/</span>

                {isCoE ? (
                  <>
                    {/* First category level: Centres of Excellence (always visible, matching "Settings" in spec) */}
                    <Link
                      href="/centre-of-excellence"
                      className={styles.breadcrumbLink}
                      title="Centres of Excellence"
                      aria-label="View all centres of excellence"
                    >
                      Centres of Excellence
                    </Link>

                    <ChevronRight size={14} className={styles.breadcrumbChevron} aria-hidden="true" />
                    <span className={styles.breadcrumbSlash} aria-hidden="true">/</span>

                    {/* Collapsed Ellipsis Button on Mobile when not expanded */}
                    {!isBreadcrumbExpanded && (
                      <span className={styles.breadcrumbEllipsisWrap}>
                        <button
                          type="button"
                          className={styles.breadcrumbEllipsisBtn}
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsBreadcrumbExpanded(true);
                          }}
                          aria-expanded={false}
                          aria-label="Expand full breadcrumb trail"
                          title="Show more"
                        >
                          ...
                        </button>
                        <ChevronRight size={14} className={`${styles.breadcrumbChevron} ${styles.breadcrumbEllipsisChevron}`} aria-hidden="true" />
                      </span>
                    )}

                    {/* Middle Items (Desktop always visible, Mobile visible when expanded) */}
                    <span className={`${styles.breadcrumbMiddleGroup} ${isBreadcrumbExpanded ? styles.breadcrumbMiddleGroupExpanded : ""}`}>
                      <button
                        type="button"
                        className={styles.breadcrumbSpecialityBtn}
                        onClick={() => {
                          const hero = document.getElementById("overview");
                          if (hero) hero.scrollIntoView({ behavior: "smooth" });
                        }}
                        title={`Scroll to ${title} overview`}
                        aria-label={`Scroll to ${title} overview`}
                      >
                        {title}
                      </button>

                      <ChevronRight size={14} className={styles.breadcrumbChevron} aria-hidden="true" />
                      <span className={styles.breadcrumbSlash} aria-hidden="true">/</span>
                    </span>

                    {/* 2 & 3. Patient Type + Sub-Specialty Programme Dropdown */}
                    <div className={styles.programmeDropdownWrapper} ref={dropdownRef}>
                      <div className={styles.breadcrumbCombinedDropdown}>
                        <button
                          type="button"
                          className={`${styles.breadcrumbTypeBtn} ${isDropdownOpen ? styles.breadcrumbTypeBtnOpen : ""}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsDropdownOpen((prev) => !prev);
                          }}
                          title={`Patient type: ${patientType}. Click to change programme or patient type.`}
                          aria-haspopup="listbox"
                          aria-expanded={isDropdownOpen}
                          aria-label={`Current patient type: ${patientType}. Click to change.`}
                        >
                          <span>{patientType}</span>
                        </button>

                        <ChevronRight size={14} className={styles.breadcrumbChevron} aria-hidden="true" />
                        <span className={styles.breadcrumbSlash} aria-hidden="true">/</span>

                        <button
                          type="button"
                          className={`${styles.breadcrumbSelectedTabTrigger} ${isDropdownOpen ? styles.breadcrumbSelectedTabTriggerOpen : ""}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsDropdownOpen((prev) => !prev);
                          }}
                          aria-haspopup="listbox"
                          aria-expanded={isDropdownOpen}
                          aria-label={`Selected programme: ${(selectedCat?.title || "").replace(/\s+(Treatment|Programme).*$/, "")} (${patientType}). Click to change programme.`}
                        >
                          <span className={styles.breadcrumbSelectedTabTitle}>
                            {(selectedCat?.title || "").replace(/\s+(Treatment|Programme).*$/, "")}
                          </span>
                          <ChevronDown
                            size={14}
                            className={`${styles.breadcrumbChevronDown} ${isDropdownOpen ? styles.breadcrumbChevronDownOpen : ""}`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      <AnimatePresence>
                        {isDropdownOpen && (
                          <motion.div
                            className={styles.programmeDropdownMenu}
                            role="listbox"
                            aria-label="Cancer Treatment Programmes Selection"
                            data-lenis-prevent="true"
                            onWheel={(e) => e.stopPropagation()}
                            initial={{ opacity: 0, y: -6, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -6, scale: 0.98 }}
                            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                          >
                            {/* Left side: Patient Type Segregated Sidebar */}
                            <div className={styles.dropdownSidebar} role="tablist" aria-label="Patient Type">
                              <div className={styles.dropdownSidebarHeader}>
                                <span className={styles.dropdownSectionLabel}>Patient Type</span>
                              </div>
                              <div className={styles.dropdownTypeOptions}>
                                {(["Adult", "Paediatric"] as const).map((type) => {
                                  const isSelected = patientType === type;
                                  const count = type === "Adult" ? adultCategories.length : paediatricCategories.length;
                                  return (
                                    <button
                                      key={type}
                                      type="button"
                                      role="tab"
                                      aria-selected={isSelected}
                                      className={`${styles.dropdownTypeOptionBtn} ${isSelected ? styles.dropdownTypeOptionBtnActive : ""}`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handlePatientTypeChange(type, true);
                                      }}
                                    >
                                      <span className={styles.dropdownTypeOptionIndicator} aria-hidden="true" />
                                      <span className={styles.dropdownTypeOptionName}>{type}</span>
                                      <span className={styles.dropdownTypeOptionCount}>{count}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Right side: Cancer Programmes List */}
                            <div className={styles.dropdownListPanel} data-lenis-prevent="true">
                              <div className={styles.dropdownListHeader}>
                                <span className={styles.dropdownSectionLabel}>
                                  {patientType} Programmes ({currentCategories.length})
                                </span>
                              </div>
                              <div
                                className={styles.dropdownScrollList}
                                data-lenis-prevent="true"
                                onWheel={(e) => e.stopPropagation()}
                              >
                                {currentCategories.map((cat) => {
                                  const isActive = cat.id === activeCategory;
                                  const displayTitle = (cat.title || "").replace(/\s+(Treatment|Programme).*$/, "");
                                  return (
                                    <button
                                      key={cat.id}
                                      type="button"
                                      role="option"
                                      aria-selected={isActive}
                                      className={`${styles.programmeDropdownItem} ${isActive ? styles.programmeDropdownItemActive : ""}`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleCategorySelect(cat.id);
                                        setIsDropdownOpen(false);
                                      }}
                                    >
                                      <span className={styles.programmeDropdownItemImageWrap}>
                                        <img
                                          src={cat.icon}
                                          alt={cat.programmeTitle || cat.title}
                                          className={styles.programmeDropdownItemImage}
                                          loading="lazy"
                                          width={26}
                                          height={26}
                                        />
                                      </span>
                                      <span className={styles.programmeDropdownItemText}>
                                        <span className={styles.programmeDropdownItemTitle}>
                                          {displayTitle}
                                        </span>
                                      </span>
                                      {isActive && (
                                        <Check size={15} className={styles.programmeDropdownCheck} aria-hidden="true" />
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </>
                ) : (
                  <>
                    <Link
                      href="/specialities"
                      className={`${styles.breadcrumbLink} ${styles.specialityBreadcrumbLink}`}
                      title="All Specialities"
                      aria-label="View all medical specialities"
                    >
                      Specialities
                    </Link>

                    <ChevronRight size={14} className={styles.breadcrumbChevron} aria-hidden="true" />
                    <span className={styles.breadcrumbSlash} aria-hidden="true">/</span>

                    <button
                      type="button"
                      className={`${styles.breadcrumbSpecialityBtn} ${styles.specialityActiveBreadcrumbBtn}`}
                      onClick={() => {
                        const hero = document.getElementById("overview");
                        if (hero) hero.scrollIntoView({ behavior: "smooth" });
                      }}
                      title={`Scroll to ${title} overview`}
                      aria-label={`Scroll to ${title} overview`}
                    >
                      <span>{title}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
            <FloatingTOC items={tocItems} theme={navTheme} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section Container */}
      <div
        ref={heroContainerRef}
        data-nav-theme="light"
        style={{
          position: "relative",
          background: !isCoE ? "#ffffff" : "#031224",
          width: "100%",
        }}
      >
        <motion.section
          id="overview"
          className={styles.hero}
          data-nav-theme="dark"
          style={{
            position: "relative",
            zIndex: 1,
            scale: !isCoE ? heroScale : 1,
            borderRadius: !isCoE ? heroRadius : "0px",
            boxShadow: !isCoE ? "0 20px 48px -12px rgba(0, 0, 0, 0.3)" : undefined,
            overflow: "hidden",
            transformOrigin: "center top",
            willChange: !isCoE ? "transform" : undefined,
          }}
        >
        <div className={styles.heroBg}>
          <video
            src={videoSrc}
            autoPlay
            loop
            muted
            playsInline
          />
          <div className={styles.heroBottomFade} />
          {isCoE && <div className={styles.coeHeroBottomOverlay} aria-hidden="true" />}
        </div>

        <div className={styles.heroInner}>
          <div className={styles.heroSplitLayout}>
            <div className={styles.heroContent}>
              <motion.div
                className={styles.heroBreadcrumbs}
                style={{ marginBottom: "-8px", opacity: 0.6 }}
                initial={{ opacity: 0, y: -16, filter: "blur(12px)" }}
                animate={{ opacity: 0.6, y: 0, filter: "blur(0px)" }}
                transition={{ delay: 0.1, duration: 0.5, ease: "easeOut" }}
              >
                <Breadcrumbs
                  hideOnMobile
                  items={[
                    { label: "Home", href: "/" },
                    isCoE
                      ? { label: "Centres of Excellence", href: "/centre-of-excellence" }
                      : { label: "Specialities", href: "/specialities" },
                    { label: title }
                  ]}
                />
              </motion.div>
              <h1 className={styles.heroTitle}>
                <TextSweepEffect words={[title]} sweepMs={1200} delayMs={80} finalColor="#FFFFFF" />
              </h1>
              <motion.p
                className={styles.heroDesc}
                initial={{ opacity: 0, y: -16, filter: "blur(12px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ delay: 0.6, duration: 0.5, ease: "easeOut" }}
              >
                {isCardiac
                  ? cardiacBannerData.subtitle
                  : "At Narayana Health, we're dedicated to providing advanced cancer care with expert doctors, modern technology, and compassionate support at every step of your journey."}
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 16, filter: "blur(12px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ delay: 0.75, duration: 0.5, ease: "easeOut" }}
                style={{ display: "inline-flex" }}
              >
                <Link href="/doctors" className={styles.heroButton}>
                  Find a specialist
                </Link>
              </motion.div>

              {/* Desktop Horizontal Stats Grid below CTA Button (> 1100px) */}
              <motion.div
                className={styles.desktopStatsContainer}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.85, duration: 0.5, ease: "easeOut" }}
              >
                <div className={styles.desktopStatsGrid}>
                  {(isCardiac
                    ? cardiacStatsData
                    : [
                        { value: 300, suffix: "+", label: "Bone marrow transplants yearly,\ndelivered with specialized care." },
                        { value: 6000, suffix: "+", label: "Cancer surgeries performed every year\nwith precision and care." },
                        { value: 74000, suffix: "+", label: "Yearly chemotherapies, enabling\ncomplete patient treatment access." },
                        { value: 100000, suffix: "+", label: "Radiation fractions yearly, enabled by\nadvanced expertise." },
                      ]
                  ).map((stat, i) => (
                    <div className={styles.desktopMetricItem} key={i}>
                      <div style={{ display: "flex", flexDirection: "column", minWidth: 0, width: "100%", overflow: "hidden" }}>
                        <div className={styles.desktopMetricValue}>
                          <RollingNumber
                            value={formatStatNumber(stat.value, stat.suffix)}
                            delay={0.15 + i * 0.08}
                            duration={1.2}
                          />
                        </div>
                        <div className={styles.desktopMetricLabel}>
                          {stat.label.split("\n").map((line, idx) => (
                            <React.Fragment key={idx}>
                              {line}
                              {idx !== stat.label.split("\n").length - 1 && (
                                <>
                                  <br className={styles.metricBreak} />
                                  <span className={styles.metricSpace}> </span>
                                </>
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className={`${styles.desktopMetricItem} ${styles.desktopMilestoneItem}`}>
                    <div style={{ display: "flex", flexDirection: "column", minWidth: 0, width: "100%", overflow: "hidden" }}>
                      <h3 className={styles.desktopMilestoneTitle}>
                        {isCardiac ? cardiacMilestoneData.title : "First CAR T-Cell Therapy in South India"}
                      </h3>
                      <p className={styles.desktopMilestoneDesc}>
                        {isCardiac ? (
                          cardiacMilestoneData.desc
                        ) : (
                          <>
                            India&apos;s first CAR T-cell therapy
                            <br className={styles.metricBreak} />
                            <span className={styles.metricSpace}> </span>
                            for relapsed lymphoma.
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Right side panel adjacent to hero title (Responsive mweb <= 1100px) */}
            <div className={styles.heroSidePanelWrap}>
              <motion.div
                className={styles.statsGlassContainer}
                initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                {/* Responsive mweb continuous auto-scrolling ticker (<= 1100px) */}
                <div className={styles.mobileTickerContainer}>
                  <div className={styles.mobileTickerTrack}>
                    {[1, 2].map((setNum) => (
                      <div
                        key={setNum}
                        className={styles.mobileTickerGroup}
                        aria-hidden={setNum === 2 ? "true" : undefined}
                      >
                        {(isCardiac
                          ? cardiacStatsData
                          : [
                              { value: 300, suffix: "+", label: "Bone marrow transplants yearly,\ndelivered with specialized care." },
                              { value: 6000, suffix: "+", label: "Cancer surgeries performed every year\nwith precision and care." },
                              { value: 74000, suffix: "+", label: "Yearly chemotherapies, enabling\ncomplete patient treatment access." },
                              { value: 100000, suffix: "+", label: "Radiation fractions yearly, enabled by\nadvanced expertise." },
                            ]
                        ).map((stat, i) => (
                          <div className={styles.metricItem} key={`ticker-${setNum}-${i}`}>
                            <div style={{ display: "flex", flexDirection: "column", minWidth: 0, width: "100%", overflow: "hidden" }}>
                              <div className={styles.metricValue}>
                                <MetricValueReveal value={stat.value} suffix={stat.suffix} />
                              </div>
                              <div className={styles.metricLabel}>
                                {stat.label.split("\n").map((line, idx) => (
                                  <React.Fragment key={idx}>
                                    {line}
                                    {idx !== stat.label.split("\n").length - 1 && (
                                      <>
                                        <br className={styles.metricBreak} />
                                        <span className={styles.metricSpace}> </span>
                                      </>
                                    )}
                                  </React.Fragment>
                                ))}
                              </div>
                            </div>
                          </div>
                        ))}

                        <div className={styles.milestoneSection} key={`ticker-${setNum}-milestone`}>
                          <h3 className={styles.milestoneTitle}>
                            {isCardiac ? cardiacMilestoneData.title : "First CAR T-Cell Therapy in South India"}
                          </h3>
                          <p className={styles.milestoneDesc}>
                            {isCardiac ? (
                              cardiacMilestoneData.desc
                            ) : (
                              <>
                                India&apos;s first CAR T-cell therapy
                                <br className={styles.metricBreak} />
                                <span className={styles.metricSpace}> </span>
                                for relapsed lymphoma.
                              </>
                            )}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Responsive Carousel Controls (< 1100px) */}
                <div className={styles.statsCarouselControls}>
                  <button
                    type="button"
                    className={styles.statsCarouselArrow}
                    onClick={() => scrollToStat(Math.max(0, activeStatIndex - 1))}
                    disabled={activeStatIndex === 0}
                    aria-label="Previous statistic"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <div className={styles.statsCarouselDots} role="tablist" aria-label="Statistics carousel pagination">
                    {[0, 1, 2, 3, 4].map((idx) => (
                      <button
                        key={idx}
                        type="button"
                        role="tab"
                        aria-selected={activeStatIndex === idx}
                        aria-label={`Slide ${idx + 1} of 5`}
                        className={`${styles.statsCarouselDot} ${activeStatIndex === idx ? styles.activeDot : ""}`}
                        onClick={() => scrollToStat(idx)}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    className={styles.statsCarouselArrow}
                    onClick={() => scrollToStat(Math.min(4, activeStatIndex + 1))}
                    disabled={activeStatIndex === 4}
                    aria-label="Next statistic"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.section>
      </div>
      <div ref={heroEndSentinelRef} style={{ height: "0px", width: "100%", pointerEvents: "none", overflow: "hidden" }} />
      {/* Scroll-animated background wrapper for seamless blue-to-white transition */}
      <motion.div style={{ backgroundColor: isCoE ? pageBgColor : "#ffffff", color: isCoE ? pageTextColor : "#0f172a", marginTop: isCoE ? "-2px" : undefined }}>
        {/* Treatments Section - Only on Centre of Excellence */}
        {isCoE && (
        <section id="treatments" className={styles.treatmentsSection} data-nav-theme="dark">
        <div className="container">
          <div className={styles.sectionHeader}>
            <motion.h2
              className={styles.sectionTitle}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <TextSweepEffect
                words={[isCardiac ? "Conditions & Heart Care Programmes" : "Cancer We Treat"]}
                sweepMs={1200}
                delayMs={80}
                finalColor="#FFFFFF"
              />
            </motion.h2>
            <motion.p
              className={styles.sectionDesc}
              initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, delay: 0.6, ease: "easeOut" }}
            >
              {isCardiac
                ? "Since 2000, we’ve pioneered heart care for adults and children at Narayana Health, with expert cardiologists and cardiac surgeons treating the entire spectrum of heart conditions."
                : "At Narayana Health, we're dedicated to providing advanced cancer care with expert doctors, modern technology, and compassionate support at every step of your journey."}
            </motion.p>
          </div>

          <motion.div
            className={styles.toggleContainer}
            initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, delay: 0.75, ease: "easeOut" }}
          >
            <div className={styles.toggleGroup}>
              {(["Adult", "Paediatric"] as const).map((type) => {
                const isSelected = patientType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    className={`${styles.toggleBtn} ${isSelected ? styles.active : ""}`}
                    onClick={() => handlePatientTypeChange(type)}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="activeTogglePillMain"
                        className={styles.toggleActivePill}
                        transition={{ type: "spring", stiffness: 450, damping: 35 }}
                      />
                    )}
                    <span className={styles.toggleBtnText}>{type}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Circular Programme Navigation Tabs - Visible in page flow; smoothly hides when top bar appears */}
        <motion.div
          className={styles.programmeTabsWrapper}
          animate={{
            opacity: isTabsPinned ? 0 : 1,
            pointerEvents: isTabsPinned ? "none" : "auto",
          }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          <div className={styles.programmeTabsScroll} role="tablist" aria-label="Cancer Treatment Programmes">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={patientType}
                className={styles.programmeTabsRow}
                initial={{ opacity: 0, x: patientType === "Adult" ? -16 : 16, filter: "blur(4px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: patientType === "Adult" ? 16 : -16, filter: "blur(4px)" }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                {currentCategories.map((cat) => {
                  const isActive = cat.id === activeCategory;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`${styles.programmeTab} ${isActive ? styles.programmeTabActive : ""}`}
                      onClick={() => handleCategorySelect(cat.id)}
                    >
                      <span className={styles.programmeTabImageWrap}>
                        <img
                          src={cat.icon}
                          alt={cat.programmeTitle || cat.title}
                          className={styles.programmeTabImage}
                          loading="lazy"
                          width={72}
                          height={72}
                        />
                      </span>
                      <span className={styles.programmeTabTitle}>
                        {cat.programmeTitle || cat.title}
                      </span>
                    </button>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Sentinel placed immediately after circular tabs: triggers pinned top bar smoothly once circular tabs scroll past the navbar */}
        <div ref={tabsSentinelRef} style={{ height: "1px", width: "100%", pointerEvents: "none" }} />


        {/* Full-width Selected Programme Showcase Banner */}
        {(() => {
          const selectedCat = currentCategories.find(c => c.id === activeCategory) || currentCategories[0];
          const prevCat = currentCategories.find(c => c.id === prevCategory) || selectedCat;
          return (
            <motion.div
              className={styles.accordionContainerFullWidth}
              initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className={styles.selectedProgrammeHero}>
                {/* HeroWipeSlideshow mask-wipe transition between background images */}
                <div
                  className={styles.selectedProgrammeBgImage}
                  style={{ backgroundImage: `url("${prevCat.bg}")`, zIndex: 1 }}
                />
                {isWiping && (
                  <motion.div
                    key={`${prevCategory}->${activeCategory}`}
                    className={styles.selectedProgrammeBgImage}
                    style={{
                      backgroundImage: `url("${selectedCat.bg}")`,
                      zIndex: 2,
                      transformOrigin: "50% 50%",
                      WebkitBackfaceVisibility: "hidden",
                      backfaceVisibility: "hidden"
                    }}
                    initial={{
                      clipPath: wipeDirection === "rightToLeft"
                        ? "inset(0% 0% 0% 100%)"
                        : "inset(0% 100% 0% 0%)",
                      scale: 1.025
                    }}
                    animate={{
                      clipPath: "inset(0% 0% 0% 0%)",
                      scale: 1
                    }}
                    transition={{
                      duration: 1.15,
                      ease: [0.16, 1, 0.3, 1]
                    }}
                    onAnimationComplete={() => {
                      setPrevCategory(activeCategory);
                      setIsWiping(false);
                    }}
                  />
                )}

                <div className={styles.selectedProgrammeOverlay} />

                {/* Right / Main Programme Details */}
                <AnimatePresence initial={false}>
                  <motion.div
                    key={selectedCat.id}
                    className={styles.selectedProgrammeContent}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, position: "absolute" }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className={styles.selectedProgrammeInner}>
                      <Link href="#overview" className={styles.knowMoreAction}>
                        Know more
                        <span className={styles.actionUnderline} aria-hidden="true" />
                      </Link>
                      <h3 className={styles.selectedProgrammeTitle}>
                        {selectedCat.programmeTitle || selectedCat.title}
                      </h3>
                      <p className={styles.selectedProgrammeDesc}>
                        {selectedCat.desc}
                      </p>
                      <div className={styles.selectedProgrammeActions}>
                        <Link href="/doctors" className={styles.heroButton}>
                          Find a specialist
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })()}

        {/* Sentinel for seamless dark navy to white background transition as sub-conditions come into view */}
        <div ref={bgHandoffRef} style={{ position: "relative", height: "1px", width: "100%", pointerEvents: "none" }} />

        <div className={styles.subConditionsContainer} data-nav-theme="light">
          <AnimatePresence mode="wait">
            {currentCategories.find(c => c.id === activeCategory)?.subConditions?.length ? (
              <motion.div
                key={activeCategory}
                className={styles.subConditionsGrid}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-60px" }}
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: {
                      staggerChildren: 0.08,
                      delayChildren: 0.1,
                    }
                  }
                }}
                exit={{ opacity: 0, y: -16, filter: "blur(6px)", transition: { duration: 0.25 } }}
              >
                {currentCategories.find(c => c.id === activeCategory)?.subConditions?.map((cond, i) => {
                  const condSlug = (cond as any).slug || cond.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
                  const diseaseUrl = `/diseases/${condSlug}`;
                  return (
                    <Link
                      key={i}
                      href={diseaseUrl}
                      style={{ textDecoration: "none", display: "block" }}
                    >
                      <motion.div 
                        className={styles.subConditionCard}
                        style={{
                          backgroundColor: subCardBg,
                          borderColor: subCardBorder,
                          boxShadow: subCardShadow,
                        }}
                        variants={{
                          hidden: { opacity: 0, y: 28, filter: "blur(10px)", scale: 0.96 },
                          visible: {
                            opacity: 1,
                            y: 0,
                            filter: "blur(0px)",
                            scale: 1,
                            transition: {
                              duration: 0.55,
                              ease: [0.16, 1, 0.3, 1],
                            }
                          }
                        }}
                        whileHover={{ y: -6, scale: 1.015, transition: { duration: 0.2 } }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className={styles.subConditionIcon}>
                          <Stethoscope size={14} color="#ffffff" stroke="#ffffff" aria-hidden="true" />
                        </div>
                        <div className={styles.subConditionContent}>
                          <motion.div className={styles.subConditionTitle} style={{ color: subTitleColor }}>
                            {cond.title}
                          </motion.div>
                          <motion.div className={styles.subConditionDesc} style={{ color: subDescColor }}>
                            {cond.desc}
                          </motion.div>
                        </div>
                        <motion.div className={styles.subConditionArrowWrap} style={{ color: subArrowColor }}>
                          <ChevronRight size={14} className={styles.subConditionArrow} />
                        </motion.div>
                      </motion.div>
                    </Link>
                  );
                })}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </section>
      )}

      {/* Pinned Procedures & Surgeries Section - Only on Centre of Excellence */}
      {isCoE && (
        <div id="procedures" className={styles.pinnedProceduresTrack} data-nav-theme="light">
          <section className={styles.pinnedProceduresSticky}>
            <div className="container">
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle} style={{ color: "var(--color-text)" }}>
                  <TextSweepEffect
                    key={activeCategory}
                    words={[activeProcedureInfo.title]}
                    sweepMs={1200}
                    delayMs={80}
                    finalColor="var(--color-text)"
                  />
                </h2>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={activeCategory}
                    className={styles.sectionDesc}
                    style={{ color: "var(--color-text-secondary)" }}
                    initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                    transition={{ duration: 0.4, delay: 0.5, ease: "easeOut" }}
                  >
                    {activeProcedureInfo.desc}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            <div
              style={{
                width: "100%",
                maxWidth: "100%",
                overflow: "hidden",
                margin: "0 auto",
                boxSizing: "border-box",
              }}
            >
              <div className={styles.edgeFadeWrap}>
                <AdvanceTestsCarousel
                tests={(isCardiac ? cardiacProceduresData : proceduresData).map(proc => {
                  const procSlug = (proc as any).slug || (proc as any).id;
                  return {
                    id: proc.id,
                    name: proc.title,
                    desc: proc.desc,
                    image: (proc as any).bg || (proc as any).image || "/images/procedures/chemotherapy_hd.jpg",
                    link: `/procedures/${procSlug}`,
                  };
                })}
                theme="light"
                />
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Dynamic Sections as per design sequence & CoE logic */}
      {(isCoE
        ? [
            { id: "technology", title: activeTechnologyInfo.title, desc: activeTechnologyInfo.desc },
            { id: "tests", title: activeTestsInfo.title, desc: activeTestsInfo.desc },
            { id: "patient-stories", title: activePatientStoriesInfo.title, desc: activePatientStoriesInfo.desc },
            { id: "hospitals", title: activeHospitalsInfo.title, desc: activeHospitalsInfo.desc },
          ]
        : [
            {
              id: "featured-doctors",
              title: "Featured Doctors",
              desc: `Meet our renowned clinical directors, department chairs, and senior pioneer specialists for ${title.toLowerCase()}.`
            },
            { id: "about-speciality", title: "About Speciality", desc: `Comprehensive guide to clinical conditions, modern treatment indications, and patient pathways for ${title}.` },
            {
              id: "related-treatments",
              title: "Related Treatments",
              desc: `Specialized treatment procedures, medical therapies, and targeted interventions available for ${title.toLowerCase()}.`
            },
            { id: "doctors", title: `Our Doctors & Specialists for ${title}`, desc: `Consult our multidisciplinary team of senior specialists delivering advanced, personalized care for ${title.toLowerCase()}.` },
            { id: "doctor-overview", title: activeDoctorVideosInfo.title, desc: activeDoctorVideosInfo.desc },
            {
              id: "related-tests",
              title: `Related Tests for ${title}`,
              desc: `Comprehensive diagnostic evaluations, specialized laboratory assays, and advanced imaging protocols for accurate assessment and targeted management of ${title.toLowerCase()}.`
            },
            { id: "why-us", title: activeWhyUsInfo.title, desc: activeWhyUsInfo.desc },
            { id: "patient-stories", title: activePatientStoriesInfo.title, desc: activePatientStoriesInfo.desc },
            { id: "hospitals", title: activeHospitalsInfo.title, desc: activeHospitalsInfo.desc },
            { id: "faqs", title: "FAQs", desc: "Find answers to common questions about our specialities, treatments, and patient care processes." }
          ]
      // eslint-disable-next-line react-hooks/refs -- Ref access below is deferred to React ref callbacks and user event handlers.
      ).map((section, idx) => {
        if (section.id === "patient-stories") {
          return (
            <div id={section.id} key={idx} data-nav-theme="light" style={{ width: "100%", maxWidth: "100%", overflow: "hidden", background: "var(--white)" }}>
              <div className={styles.edgeFadeWrap}>
<SpecialityPatientStories
                title={section.title}
                subtitle={section.desc}
                activeCategory={activeCategory}
                theme="light"
              />
</div>
            </div>
          );
        }
        const isWhyUs = section.id === "why-us";
        const isHospitals = section.id === "hospitals";
        const isFaqs = section.id === "faqs";
        const isDarkTheme = isWhyUs;

        let sectionBg = "var(--white)";
        if (section.id === "about-speciality") {
          sectionBg = "transparent";
        } else if (isHospitals || isFaqs) {
          sectionBg = "var(--white)";
        }

        const isDarkSection = false;
        const titleColor = isDarkSection ? "var(--white)" : "var(--color-text)";
        const descColor = isDarkSection ? "rgba(var(--white-rgb), 0.75)" : "var(--color-text-secondary)";

        return (
        <section
          key={idx}
          id={section.id}
          className={`${styles.doctorsSection} ${isFaqs ? styles.faqSection : ""} ${isHospitals ? styles.hospitalsSection : ""}`}
          data-nav-theme={isDarkTheme ? "dark" : "light"}
          style={{
            background: sectionBg,
            position: "relative"
          }}
        >
          <div className="container">
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle} style={{ color: titleColor }}>
                <TextSweepEffect
                  key={
                    section.id === "technology" || section.id === "tests" || section.id === "related-tests" || section.id === "doctor-overview" || section.id === "why-us" || section.id === "hospitals"
                      ? `${section.id}-${activeCategory}`
                      : section.title
                  }
                  words={[section.title]}
                  sweepMs={1200}
                  delayMs={80}
                  finalColor={titleColor}
                />
              </h2>
              {section.id === "technology" || section.id === "tests" || section.id === "doctor-overview" || section.id === "why-us" || section.id === "hospitals" ? (
                <AnimatePresence mode="wait">
                  <motion.p
                    key={activeCategory}
                    className={styles.sectionDesc}
                    style={{ color: descColor }}
                    initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                    transition={{ duration: 0.4, delay: 0.5, ease: "easeOut" }}
                  >
                    {section.desc}
                  </motion.p>
                </AnimatePresence>
              ) : (
                <motion.p
                  className={styles.sectionDesc}
                  style={{ color: descColor }}
                  initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
                  whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.6, delay: 0.6, ease: "easeOut" }}
                >
                  {section.desc}
                </motion.p>
              )}
            </div>
          </div>
          {section.id === "featured-doctors" ? (
            (() => {
              const featuredDoctors = getSpecialityFeaturedDoctors(slug, isCardiac);
              const isSingle = featuredDoctors.length === 1;
              const isMulti = featuredDoctors.length > 2;
              return (
                <>
                  <div className={`${styles.featuredDoctorsCarouselWrapper} ${isMulti ? styles.edgeFadeWrap : ""}`}>
                    {isMulti && (
                      <>
                        <div
                          className={`${styles.featuredEdgeFadeLeft} ${canScrollFeaturedLeft ? styles.featuredEdgeFadeVisible : ""}`}
                          aria-hidden="true"
                        />
                        <button
                          type="button"
                          className={`${styles.arrowBtn} ${styles.arrowBtnLeft} ${styles.desktopOnly}`}
                          onClick={() => scrollFeaturedDoctorPrev()}
                          disabled={!canScrollFeaturedLeft && activeFeaturedDoctorIndex === 0}
                          aria-label="Previous featured doctors"
                        >
                          <ChevronLeft size={22} strokeWidth={2} />
                        </button>
                      </>
                    )}

                    <div
                      className={`${styles.featuredDoctorsContainer} ${isSingle ? styles.featuredDoctorsContainerSingle : ""} ${isMulti ? styles.featuredDoctorsContainerCarousel : ""}`}
                      ref={featuredDoctorTrackRef}
                      onScroll={handleFeaturedDoctorScroll}
                      data-fade-left={canScrollFeaturedLeft ? "true" : "false"}
                      data-fade-right={canScrollFeaturedRight ? "true" : "false"}
                    >
                      <div className={`${styles.topDoctorsGrid} ${isSingle ? styles.topDoctorsGridSingle : ""} ${isMulti ? styles.topDoctorsGridCarousel : ""}`}>
                        {featuredDoctors.map((doc, idx) => (
                          <motion.div
                            key={idx}
                            ref={(element) => registerFeaturedDoctorCard(idx, element)}
                            className={`${styles.doctorBlendCard} ${isSingle ? styles.doctorBlendCardSingle : ""}`}
                            initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                            viewport={{ once: true, margin: "-60px" }}
                            transition={{
                              duration: duration.slower,
                              delay: 0.72 + idx * 0.1,
                              ease: ease.spring,
                            }}
                          >
                            {/* Left: Image Container inside Card */}
                            <Link
                              href={`/doctors/${doc.profileSlug || doc.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                              className={styles.doctorImageBlendCol}
                              aria-label={`View profile of ${doc.name}`}
                            >
                              <Image
                                src={doc.image}
                                alt={doc.name}
                                fill
                                sizes="(max-width: 640px) 260px, (max-width: 1024px) 340px, 420px"
                                className={styles.doctorBlendImg}
                              />
                            </Link>

                            {/* Right: Text Col */}
                            <div className={styles.doctorTextCol}>
                              <div className={styles.doctorTextTop}>
                                {doc.bio && (
                                  <div className={styles.doctorCardBioWrapper}>
                                    {doc.bio.split("\n\n").map((para, pIdx) => (
                                      <p key={pIdx} className={styles.doctorCardBio}>
                                        {para}
                                      </p>
                                    ))}
                                  </div>
                                )}
                              </div>

                              <div className={styles.identityText}>
                                <h2 className={styles.name} aria-label={doc.name}>
                                  <span>{doc.name}</span>
                                </h2>
                                <div className={styles.identityMeta}>
                                  <div className={styles.specialityGroup}>
                                    <span className={styles.speciality}>{doc.speciality || doc.designation}</span>
                                  </div>
                                  {(() => {
                                    const experience = doc.experience?.trim()
                                      || (doc.profileSlug === "dr-devi-prasad-shetty" ? "40+ yrs" : "");
                                    if (!experience) return null;

                                    const years = experience.match(/\d+(?:\.\d+)?/)?.[0];
                                    const label = years ? `${years}+ yrs` : experience;
                                    const aria = years ? `${years}+ years experience` : `${experience} experience`;
                                    return (
                                      <span className={styles.experience} aria-label={aria}>
                                        <span className={styles.metaSeparator} aria-hidden="true">·</span>
                                        <strong>{label}</strong>
                                      </span>
                                    );
                                  })()}
                                </div>
                                <Link
                                  href={`/doctors/${doc.profileSlug || doc.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                                  className={styles.profileLink}
                                  aria-label={`View profile of ${doc.name}`}
                                >
                                  View profile <ArrowRight size={14} aria-hidden="true" />
                                </Link>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {isMulti && (
                      <>
                        <div
                          className={`${styles.featuredEdgeFadeRight} ${canScrollFeaturedRight ? styles.featuredEdgeFadeVisible : ""}`}
                          aria-hidden="true"
                        />
                        <button
                          type="button"
                          className={`${styles.arrowBtn} ${styles.arrowBtnRight} ${styles.desktopOnly}`}
                          onClick={() => scrollFeaturedDoctorNext(featuredDoctors.length)}
                          disabled={!canScrollFeaturedRight}
                          aria-label="Next featured doctors"
                        >
                          <ChevronRight size={22} strokeWidth={2} />
                        </button>
                      </>
                    )}
                  </div>

                  {/* Responsive & Web Carousel Controls */}
                  {featuredDoctors.length > 1 && (
                    <div className={`${styles.featuredDoctorCarouselControls} ${isMulti ? styles.featuredDoctorCarouselControlsWeb : ""}`}>
                      <div className={styles.doctorCarouselDots} role="tablist" aria-label="Featured doctors carousel pagination">
                        {featuredDoctors.map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            role="tab"
                            aria-selected={activeFeaturedDoctorIndex === idx}
                            aria-label={`Featured Doctor ${idx + 1} of ${featuredDoctors.length}`}
                            className={`${styles.doctorCarouselDot} ${activeFeaturedDoctorIndex === idx ? styles.doctorActiveDot : ""}`}
                            onClick={() => scrollToFeaturedDoctor(idx)}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </>
              );
            })()
          ) : section.id === "related-treatments" ? (
            <div className={styles.subConditionsContainer} data-nav-theme="light">
              <div className={styles.subConditionsGrid}>
                {relatedTreatments.map((treatment, i) => {
                  const treatSlug = (treatment as any).slug || treatment.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
                  const diseaseUrl = `/diseases/${treatSlug}`;
                  return (
                    <Link
                      key={i}
                      href={diseaseUrl}
                      style={{ textDecoration: "none", display: "block" }}
                    >
                      <motion.div
                        className={styles.subConditionCard}
                        tabIndex={0}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-50px" }}
                        transition={{ duration: 0.4, delay: 0.72 + i * 0.05 }}
                        style={{
                          boxSizing: "border-box",
                          backgroundColor: "rgba(255, 255, 255, 0.953)",
                          borderColor: "rgba(60, 62, 71, 0.082)",
                          boxShadow: "0px 3.79518px 15.1807px rgba(0, 0, 0, 0.06)",
                          opacity: 1,
                          filter: "blur(0px)",
                          transform: "none",
                        }}
                      >
                        <div className={styles.subConditionIcon}>
                          <Stethoscope size={14} color="#ffffff" stroke="#ffffff" aria-hidden="true" />
                        </div>
                        <div className={styles.subConditionContent}>
                          <div className={styles.subConditionTitle} style={{ color: "rgb(63, 63, 73)" }}>
                            {treatment.title}
                          </div>
                          <div className={styles.subConditionDesc} style={{ color: "var(--color-text-secondary)" }}>
                            {treatment.desc}
                          </div>
                        </div>
                        <div className={styles.subConditionArrowWrap} style={{ color: "rgb(58, 95, 168)" }}>
                          <ChevronRight size={14} className={styles.subConditionArrow} />
                        </div>
                      </motion.div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ) : section.id === "technology" ? (
            <div style={{ width: "100%", maxWidth: "100%", overflow: "hidden" }}>
              <AdvanceTechnology mobileCarousel={isCoE} />
            </div>
          ) : section.id === "tests" || section.id === "related-tests" ? (
            <div style={{ width: "100%", maxWidth: "100%", overflow: "hidden" }}>
              <motion.div
                initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.6, delay: 0.72, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className={styles.edgeFadeWrap}><AdvanceTestsCarousel tests={isCardiac ? cardiacTestsData : undefined} theme={isDarkSection ? "dark" : "light"} /></div>
              </motion.div>
            </div>
          ) : section.id === "about-speciality" ? (
            <div style={{ width: "100%", maxWidth: "100%", overflow: "hidden" }}>
              <AboutSpecialitySection
                specialitySlug={slug}
                specialityTitle={title}
              />
            </div>
          ) : section.id === "doctors" ? (
            <>
              {(() => {
                const doctorList = isCardiac ? cardiacDoctorsData : doctors;
                return (
                  <>
                    <motion.div
                      ref={doctorsTrackRef}
                      className={styles.doctorsGridWrapper}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-50px" }}
                      transition={{ duration: 0.5, delay: 0.72 }}
                      onScroll={handleDoctorScroll}
                      onMouseDown={handleMouseDown}
                      onMouseMove={handleMouseMove}
                      onMouseUp={handleMouseUpOrLeave}
                      onMouseLeave={handleMouseUpOrLeave}
                      onTouchStart={handleTouchStart}
                      onTouchEnd={handleTouchEnd}
                    >
                      <div className={styles.refDoctorsGrid}>
                        {doctorList.map((doc, i) => (
                          <div
                            key={i}
                            ref={(element) => registerDoctorCard(i, element)}
                            className={styles.refDoctorCard}
                          >
                            <Image
                              src={doc.img}
                              alt={doc.name}
                              fill
                              className={styles.refDocFullImage}
                              sizes="(max-width: 640px) 85vw, (max-width: 1024px) 50vw, (max-width: 1440px) 33vw, 25vw"
                            />
                            <div className={styles.refDocFullGradient} />

                            <div className={styles.refDocOverlayContent}>
                              <div className={styles.refDocBottomFlex}>
                                <div className={styles.refDocTextCol}>
                                  <h3 className={`${styles.refDocName} ${styles.refDocNameMultiLine}`} title={doc.name}>
                                    {doc.name}
                                  </h3>
                                  <div className={styles.refDocSpecialty} title={isCardiac ? doc.spec : `${title} Specialist`}>
                                    {isCardiac ? doc.spec : `${title} Specialist`}
                                  </div>
                                  <div className={styles.refDocExpRow}>
                                    <Clock size={12} className={styles.refDocExpIcon} />
                                    <span>{doc.exp}</span>
                                  </div>
                                  <div className={`${styles.refDocHospital} ${styles.refDocHospitalSingleLine}`} title={doc.loc}>
                                    {doc.loc}
                                  </div>
                                </div>

                                <Link
                                  href={`/doctors/${doc.id}`}
                                  className={styles.refBookBtnWhite}
                                  onClick={preventDraggedDoctorClick}
                                >
                                  Book
                                </Link>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>

                    {/* Responsive Carousel Controls (< 768px) - Patient Stories Nav Dots style */}
                    <div className={styles.doctorCarouselControls}>
                      <div className={styles.doctorCarouselDots} role="tablist" aria-label="Doctors carousel pagination">
                        {doctorList.map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            role="tab"
                            aria-selected={activeDoctorIndex === idx}
                            aria-label={`Doctor ${idx + 1} of ${doctorList.length}`}
                            className={`${styles.doctorCarouselDot} ${activeDoctorIndex === idx ? styles.doctorActiveDot : ""}`}
                            onClick={() => scrollToDoctor(idx)}
                          />
                        ))}
                      </div>
                    </div>
                  </>
                );
              })()}

              <motion.div
                className={styles.doctorsViewMoreWrapper}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link href="/doctors" className={styles.secondaryButton}>
                    View all
                  </Link>
                </motion.div>
              </motion.div>
            </>
          ) : section.id === "doctor-overview" ? (
            <div style={{ width: "100%", maxWidth: "100%", overflowX: "clip", overflowY: "visible" }}>
              <motion.div
                initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.6, delay: 0.72, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className={styles.edgeFadeWrap}><DoctorOverviewCarousel videos={isCardiac ? cardiacDoctorVideosList : undefined} /></div>
              </motion.div>
            </div>
          ) : section.id === "why-us" ? (
            <div style={{ width: "100%", maxWidth: "100%", overflow: "hidden" }}>
              <WhyChooseNHBento />
            </div>
          ) : section.title === "FAQs" || section.id === "faqs" ? (
            <SpecialityFAQ faqs={isCardiac ? cardiacFaqs : faqData} theme="light" />
          ) : section.id === "hospitals" ? (
            <div style={{ width: "100%", maxWidth: "100%", overflow: "hidden" }}>
              <motion.div
                initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.6, delay: 0.72, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className={styles.edgeFadeWrap}><HospitalCarousel hospitals={HOSPITALS_DATA} theme="light" /></div>
              </motion.div>
            </div>
          ) : (
            <div className="container">
              <motion.div
                style={{
                  width: "100%",
                  height: "280px",
                  borderRadius: "var(--radius-xl)",
                  background: "var(--color-border-light)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--color-text-muted)",
                  fontSize: "var(--font-size-lg)",
                  fontWeight: 500,
                  border: "2px dashed var(--color-border)"
                }}
                initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                [ Content Module: {section.title} ]
              </motion.div>
            </div>
          )}
        </section>
        );
      })}

      {/* Sleek Medically Reviewed Band above footer */}
      <MedicallyReviewedBand specialityName={currentSpec?.name || "Cancer Care / Oncology"} theme="light" />

      {/* Footer sentinel for hiding pinned bar */}
      <div ref={footerSentinelRef} style={{ height: "0px", width: "100%", pointerEvents: "none", opacity: 0 }} />
      </motion.div>

      {/* Desktop quick clinical actions shared by speciality and COE detail pages */}
      <ClinicalFloatingSideActions
        consultHref="/book-an-appointment"
        conditionTitle={title}
        hideOnMobile
      />

      {/* Mobile / MWeb Floating Action Dock */}
      <SpecialityMobileBookingFAB
        title={title}
        subtitle="Expert clinical care"
        phone="08067506836"
        findSpecialistHref="/doctors"
        isVisible={isFabVisible}
      />
    </div>
  );
}
