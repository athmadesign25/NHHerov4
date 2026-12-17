"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ChevronRight, Hospital, Info, MapPin, Video } from "lucide-react";
import type { ConsultationOptions } from "./consultationOptions";
import { getCityVisitDoctors, type DoctorCardData } from "./searchData";
import PrimaryResults from "./PrimaryResults";
import styles from "./ConsultationChoices.module.css";

interface Props {
  options: ConsultationOptions;
  query: string;
  location: string;
}

type View = "overview" | "video" | "cities" | "visit";

function videoPractices(video: DoctorCardData[], lead: number) {
  const groups = new Map<string, DoctorCardData[]>();
  // A tapped preview should be the first result in its own city.
  const ordered = [...video];
  if (lead > 0 && ordered[lead]) ordered.unshift(...ordered.splice(lead, 1));
  for (const doctor of ordered) {
    const group = groups.get(doctor.city);
    if (group) group.push(doctor);
    else groups.set(doctor.city, [doctor]);
  }
  return [...groups];
}

export default function ConsultationChoices({ options, query, location }: Props) {
  const { video, cities, description, preview } = options;
  const [view, setView] = useState<View>("overview");
  const [city, setCity] = useState("");
  const [visits, setVisits] = useState<Record<string, DoctorCardData[]>>({});
  const [lead, setLead] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const previous = useRef(view);
  const cityGroup = cities.find(group => group.name === city);
  const both = video.length > 0 && cities.length > 0;
  const remote = view === "video";

  useLayoutEffect(() => {
    if (previous.current === view) return;
    previous.current = view;
    const parent = panel.current?.parentElement;
    if (parent) parent.scrollTop = 0;
    // Preserve keyboard focus on the mode switch when it stays on screen.
    if (!panel.current?.contains(document.activeElement)) {
      panel.current?.querySelector("button")?.focus({ preventScroll: true });
    }
  }, [view]);

  function showVideo(index = 0) {
    setLead(index);
    setView("video");
  }

  async function showVisit(group: ConsultationOptions["cities"][number]) {
    setCity(group.name);
    setView("visit");
    if (preview || visits[group.name] || group.doctors.length >= 5) return;
    // Show confirmed matches immediately. A late response can only extend
    // the list for its own city, even if the patient has already switched.
    try {
      const doctors = await getCityVisitDoctors(query, group.name, group.doctors);
      setVisits(current => ({ ...current, [group.name]: doctors }));
    } catch {
      // The nationwide results remain usable if the city lookup fails.
    }
  }

  function cityChoices(showAll: boolean) {
    return (
      <div className={styles.pair}>
        {cities.slice(0, showAll ? cities.length : 2).map(group => {
          const count = (visits[group.name] ?? group.doctors).length;
          return (
            <button type="button" key={group.name} className={styles.choice} onClick={() => void showVisit(group)}>
              <span className={styles.pin}><MapPin aria-hidden="true" /></span>
              <span className={styles.copy}>
                <strong>{group.name}</strong>
                <span>{count} {count === 1 ? "doctor" : "doctors"}</span>
              </span>
              <ChevronRight className={styles.arrow} aria-hidden="true" />
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={panel} className={styles.panel} data-view={view}>
      {view === "overview" ? (
        <>
          <p role="status" className={styles.reason}>
            <Info aria-hidden="true" />
            <span>{description}</span>
          </p>
          <div className={styles.split} data-both={both}>
            {video.length > 0 && (
              <section className={styles.section} aria-label="Video consultations">
                <div className={styles.heading}>
                  <h2><Video aria-hidden="true" />Consult by video</h2>
                  <button type="button" className={styles.link} onClick={() => showVideo()}>
                    View doctors ({video.length})<ArrowRight aria-hidden="true" />
                  </button>
                </div>
                <div className={styles.pair}>
                  {video.slice(0, 2).map((doctor, index) => (
                    <button key={doctor.id} type="button" className={`${styles.choice} ${styles.doctor}`}
                      onClick={() => showVideo(index)} aria-label={`See video consultations with ${doctor.name}${doctor.city ? ", based in " + doctor.city : ""}`}>
                      <Image className={styles.photo} src={doctor.image} alt="" width={480} height={480}
                        sizes="(max-width: 640px) 64px, 320px" />
                      <span className={styles.copy}>
                        <strong>{doctor.name}</strong>
                        <span className={styles.speciality}>{doctor.speciality}</span>
                        <span className={styles.available}><Video aria-hidden="true" />
                          {doctor.city ? `Based in ${doctor.city}` : "Video available"}
                        </span>
                      </span>
                      <ChevronRight className={styles.arrow} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </section>
            )}
            {cities.length > 0 && (
              <section className={styles.section} aria-label="In-person visits in nearby cities">
                <div className={styles.heading}>
                  <h2><Hospital aria-hidden="true" />Visit a doctor in a nearby city</h2>
                  {cities.length > 2 && (
                    <button type="button" className={styles.link} onClick={() => setView("cities")}>
                      All cities ({cities.length})<ArrowRight aria-hidden="true" />
                    </button>
                  )}
                </div>
                {cityChoices(false)}
              </section>
            )}
          </div>
        </>
      ) : (
        <>
          <div className={styles.toolbar}>
            <button type="button" className={styles.link} onClick={() => setView("overview")}>
              <ArrowLeft aria-hidden="true" />{both ? "Both options" : "Back"}
            </button>
            {both && (
              <div role="group" aria-label="Consultation type" className={styles.switch}>
                <button type="button" aria-pressed={remote} onClick={() => setView("video")}>Video</button>
                <button type="button" aria-pressed={!remote} onClick={() => setView(cityGroup ? "visit" : "cities")}>In person</button>
              </div>
            )}
          </div>
          <div className={styles.heading}>
            <h2 aria-live="polite">{view === "cities" ? "Choose a city for your visit" :
              remote ? "Video consultations" : `In-person visits in ${city}`}</h2>
            {remote && <span className={styles.origin}>Join from {location}</span>}
            {view === "visit" && cities.length > 1 && (
              <button type="button" className={styles.link} onClick={() => setView("cities")}>Change city</button>
            )}
          </div>
          {view === "cities" && cityChoices(true)}
          {remote && videoPractices(video, lead).map(([practice, doctors]) => (
            <section key={practice} className={styles.practice}>
              <h3>
                {practice ? <><MapPin aria-hidden="true" />Doctors based in {practice}</> : "Doctors available online"}
                <span>({doctors.length})</span>
              </h3>
              <PrimaryResults doctors={doctors} query={query} visitMode="video" selectedLocation={location} />
            </section>
          ))}
          {view === "visit" && cityGroup && (
            <PrimaryResults key={city} doctors={visits[city] ?? cityGroup.doctors} query={query}
              visitMode="hospital" selectedLocation={city} />
          )}
        </>
      )}
    </div>
  );
}
