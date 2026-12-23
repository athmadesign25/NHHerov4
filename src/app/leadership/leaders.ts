// Roster, portraits and biographical facts from https://www.narayanahealth.org/leadership
export type LeaderGroup = "Founder & Chairman" | "Board of directors" | "Management";

export interface LeaderAward {
  title: string;
  issuer?: string;
  year?: string;
  logo?: string;
}

export interface LeaderPublication {
  title: string;
  detail?: string;
  year?: string;
  url?: string;
}

export interface Leader {
  id: string;
  name: string;
  role: string;
  focus: string;
  quote?: string;
  biography: [string, string];
  highlights: [string, string, string];
  awards?: LeaderAward[];
  publications?: LeaderPublication[];
  portrait?: string;
}

export interface LeaderProfileRecord extends Leader {
  group: LeaderGroup;
  portrait: string;
}

export const chairman: Leader = {
  id: "dr-devi-prasad-shetty",
  name: "Dr. Devi Prasad Shetty",
  role: "Founder and Chairman",
  focus: "Making high-precision tertiary care accessible and building lifelong healthcare partnerships.",
  quote: "Healthcare must move beyond buildings and beds.",
  portrait: "/images/leadership/portraits/chairman.webp",
  biography: [
    "A cardiac surgeon by training, Dr. Devi Prasad Shetty founded Narayana Health in 2000 with the conviction that world-class tertiary care can be delivered with clinical rigour at scale and at costs accessible to families across India and beyond.",
    "Dr. Shetty sees the next chapter of care as a lifelong partnership. By bringing clinical expertise and digital tools together, care teams can recognise risks earlier, support patients between hospital visits, and extend specialist medicine to underserved communities.",
  ],
  highlights: [
    "Founded Narayana Health in Bengaluru in 2000",
    "Conferred France’s Chevalier de l’Ordre National du Mérite",
    "Pioneered high-volume cardiac surgery and community health micro-insurance",
  ],
  awards: [
    {
      title: "Chevalier de l’Ordre National du Mérite (National Order of Merit)",
      issuer: "Republic of France",
      year: "2026",
    },
    {
      title: "Padma Bhushan",
      issuer: "Government of India · Medicine",
      year: "2012",
    },
    {
      title: "Padma Shri",
      issuer: "Government of India · Medicine",
      year: "2004",
    },
    {
      title: "Economist Innovation Award",
      issuer: "Business Process Innovation in Healthcare",
      year: "2011",
    },
  ],
  publications: [
    {
      title: "The Ross Procedure in Young and Middle-Aged Patients: Long-Term Outcomes",
      detail: "The Annals of Thoracic Surgery · Elsevier",
      year: "2025",
      url: "https://www.annalsthoracicsurgery.org/",
    },
    {
      title: "Durability and Survival Following Valve-Sparing Root Replacement: A Longitudinal Study",
      detail: "Indian Journal of Thoracic and Cardiovascular Surgery · Springer Nature",
      year: "2025",
      url: "https://link.springer.com/journal/12055",
    },
    {
      title: "High-Volume Cardiac Surgery and Affordable Tertiary Care Delivery at Scale",
      detail: "Narayana Health Clinical Journals",
      url: "/insights/journals",
    },
  ],
};

export const board: Leader[] = [
  {
    id: "viren-prasad-shetty",
    name: "Mr. Viren Prasad Shetty",
    role: "Executive Vice Chairman",
    focus: "Designing hospitals around the people who use them.",
    biography: [
      "Viren Shetty helped take hospital plans from the drawing board to opening day. His work includes the Mazumdar Shaw Medical Center and Narayana’s multispeciality hospitals in Jaipur and Ahmedabad.",
      "He joined the executive team in 2012 and later led group operations. As vice chairman, he advocates explaining treatment choices and costs clearly so that patients can take part in decisions about their care.",
    ],
    highlights: ["Became vice chairman in 2022", "Led operations across the hospital group", "Helped establish hospitals in Jaipur and Ahmedabad"],
  },
  {
    id: "emmanuel-rupert",
    name: "Dr. Emmanuel Rupert",
    role: "Managing Director and Group CEO",
    focus: "Connecting clinical practice, patient safety and hospital operations.",
    biography: [
      "An anaesthetist by training, Dr. Rupert joined Narayana in 2000 to lead anaesthesia and academic services. He served as group medical director before becoming managing director and group CEO in 2019.",
      "His work connects decisions in the boardroom with practice on the ward. He helped hospitals expand clinical capacity during the pandemic and led the group towards enterprise accreditation by Joint Commission International.",
    ],
    highlights: ["Led the group through the pandemic", "Oversaw new hospitals and expansions", "Led enterprise-wide JCI accreditation"],
    awards: [
      {
        title: "Enterprise-Wide JCI Accreditation Leadership",
        issuer: "Joint Commission International",
        logo: "/accreditations/jci-new.png",
      },
    ],
  },
  {
    id: "kiran-mazumdar-shaw",
    name: "Ms. Kiran Mazumdar Shaw",
    role: "Non-Executive Director",
    focus: "Bringing a biotechnology entrepreneur’s perspective to the board.",
    biography: [
      "Kiran Mazumdar Shaw brought her training in brewing science to biotechnology and built Biocon as a first-generation entrepreneur. Her work spans industry, research and the institutions that support scientists in India.",
      "In 2003 she helped establish the Association of Biotechnology Led Enterprises and became its first president. Her contributions have been recognised with the Padma Shri and Padma Bhushan.",
    ],
    highlights: ["Built Biocon as a first-generation entrepreneur", "Served as ABLE’s first president", "Received the Padma Bhushan in 2005"],
    awards: [
      {
        title: "Padma Bhushan",
        issuer: "Government of India · Science & Industry",
        year: "2005",
      },
      {
        title: "Padma Shri",
        issuer: "Government of India · Biotechnology",
        year: "1989",
      },
    ],
  },
  {
    id: "terri-smith-bresenham",
    name: "Ms. Terri Smith Bresenham",
    role: "Independent Director",
    focus: "Making medical technology accessible in underserved communities.",
    biography: [
      "Terri Bresenham began her career designing medical imaging equipment. She went on to lead ultrasound and imaging businesses and became chief innovation officer at GE Healthcare.",
      "Working from Bengaluru, she led efforts to make medical technology available in underserved markets. She co-founded Forte Health Advisors and has advised companies developing new ways to deliver care.",
    ],
    highlights: ["Led innovation at GE Healthcare", "Helped create the GenWorks distribution network", "Co-founded Forte Health Advisors"],
  },
  {
    id: "shankar-arunachalam",
    name: "Mr. Shankar Arunachalam",
    role: "Independent Director",
    focus: "Advising on the intersection of law, taxation and finance.",
    biography: [
      "Shankar Arunachalam qualified as a chartered accountant in 1985 and earned his law degree the following year. His experience of auditing and accounting informs his work as an advocate.",
      "Since moving into legal practice in 2002, he has advised Indian and multinational businesses on finance and taxation. He was designated a senior advocate in 2018.",
    ],
    highlights: ["Designated a senior advocate in 2018", "Advised companies on tax and finance", "Spoke at more than 50 professional forums"],
    awards: [
      {
        title: "Designated Senior Advocate",
        issuer: "High Court · Legal Practice",
        year: "2018",
      },
    ],
  },
  {
    id: "nachiket-mor",
    name: "Dr. Nachiket Mor",
    role: "Independent Director",
    focus: "Studying how health systems can reach people who lack access to care.",
    biography: [
      "Trained in physics, management and economics, Dr. Mor worked in banking before turning his attention to how people access and pay for healthcare. His career has included service on the boards of the Reserve Bank of India and NABARD.",
      "He contributed to the national expert group on universal healthcare and the task force that developed guidance for Health and Wellness Centres. His research interests also extend to mental healthcare.",
    ],
    highlights: ["Contributed to national primary care guidance", "Served on the Reserve Bank of India board", "Contributed to the Lancet commission on India’s health system"],
    publications: [
      {
        title: "The Lancet Citizens’ Commission on Reimagining India’s Health System",
        detail: "The Lancet · Health Systems & Universal Health Coverage",
        url: "https://www.thelancet.com/commissions/citizens-commission-india",
      },
      {
        title: "Primary Healthcare and Health & Wellness Centres: National Task Force Guidance",
        detail: "National Expert Group on Universal Healthcare",
        url: "https://nhsrcindia.org/",
      },
    ],
  },
  {
    id: "naveen-tewari",
    name: "Mr. Naveen Tewari",
    role: "Independent Director",
    focus: "Building technology companies and supporting rural education.",
    biography: [
      "Naveen Tewari founded InMobi after studying engineering at IIT Kanpur and business at Harvard. Alongside building the company, he has invested in Indian start-ups and helped establish iSPIRT to support software product entrepreneurs.",
      "His work in education includes founding the India School Fund, a nonprofit that supports schools in rural India.",
    ],
    highlights: ["Founded InMobi", "Co-founded the software industry initiative iSPIRT", "Established the India School Fund"],
  },
  {
    id: "nivruti-rai",
    name: "Ms. Nivruti Rai",
    role: "Independent Director",
    focus: "Connecting engineering, industry and investment.",
    quote: "Maximize India with Maximum World, Maximize World with Maximum India!",
    biography: [
      "Nivruti Rai spent nearly three decades at Intel working on chip design, automotive systems and business leadership. She led Intel India for seven years and also headed Intel Foundry Services’ automotive business worldwide.",
      "She joined Invest India in 2023 to lead investment outreach. Her technical contributions include international patents in a career spanning engineering in India and the United States.",
    ],
    highlights: ["Led Intel India for seven years", "Headed Intel’s global automotive foundry business", "Took the helm at Invest India in 2023"],
  },
  {
    id: "anesh-shetty",
    name: "Dr. Anesh Shetty",
    role: "Non-Executive Director",
    focus: "Overseeing Narayana’s healthcare operations in the Cayman Islands.",
    biography: [
      "Dr. Anesh Shetty trained in medicine in Bengaluru and worked in Narayana’s group CEO office on projects across the organisation. He later studied at MIT Sloan, completing his MBA in 2021.",
      "His experience includes healthcare investing at General Catalyst and business development at Commure. At Health City Cayman Islands he oversees Narayana’s activities in the region.",
    ],
    highlights: ["Leads Health City Cayman Islands", "Served as vice president at Commure", "Completed an MBA at MIT Sloan"],
  },
];

export const management: Leader[] = [
  {
    id: "sandhya-j",
    name: "Ms. Sandhya J",
    role: "Group Chief Financial Officer (CFO)",
    focus: "Connecting financial strategy with the day-to-day work of the hospital group.",
    biography: [
      "Sandhya J joined Narayana in December 2021 after finance roles at Unilever and Wipro. Her experience ranges from consumer goods and infrastructure engineering to technology and shared services.",
      "A chartered accountant, she works across financial strategy, governance and business transformation. She has also spoken at professional forums about analytics and diversity in finance.",
    ],
    highlights: ["Joined Narayana as group CFO in 2021", "Named ICAI’s CA Woman of the Year in 2023", "Recognised at the 2023 Future of Finance Summit"],
    awards: [
      {
        title: "CA Woman of the Year",
        issuer: "Institute of Chartered Accountants of India (ICAI)",
        year: "2023",
      },
      {
        title: "Finance Leadership Recognition",
        issuer: "Future of Finance Summit",
        year: "2023",
      },
    ],
  },
  {
    id: "r-venkatesh",
    name: "Mr. R. Venkatesh",
    role: "Group Chief Operating Officer (COO)",
    focus: "Bringing hospital operations and financial oversight together.",
    biography: [
      "R. Venkatesh began his Narayana career in finance at Kolkata’s Rabindranath Tagore International Institute of Cardiac Sciences. In 2012 he became its facility director.",
      "A chartered accountant with a background in merchant banking, he brings both financial and hospital operating experience to his work as group chief operating officer.",
    ],
    highlights: ["Led finance at the Kolkata cardiac institute", "Became facility director in 2012", "Progressed to group chief operating officer"],
  },
  {
    id: "sirshendu-mookherjee",
    name: "Mr. Sirshendu Mookherjee",
    role: "Group Chief Human Resources Officer",
    focus: "Developing the people and teams behind patient care.",
    biography: [
      "Sirshendu Mookherjee studied psychology and industrial psychology at the University of Calcutta. His work in human resources covers staff development, organisational change and the integration of teams after acquisitions.",
      "Before joining Narayana, he led human resources, social responsibility and administration at Tata Coffee. His experience also includes roles in technology, manufacturing and consumer businesses.",
    ],
    highlights: ["Led HR and CSR at Tata Coffee", "Worked across Nokia India and the Tata group", "Specialised in industrial psychology"],
  },
  {
    id: "p-m-uthappa",
    name: "Dr. P. M. Uthappa",
    role: "Group Chief Medical Director",
    focus: "Helping clinical teams deliver consistent care across hospitals.",
    biography: [
      "Dr. Uthappa trained in nephrology and transplant medicine and practised in the UK before heading renal sciences at Columbia Asia Hospital in Mysore. At Narayana, his responsibilities extend from bedside practice to medical governance across hospitals.",
      "He established a group-wide framework for clinical accountability and patient safety. His work covers clinical audit, infection prevention, quality accreditation and the design of electronic medical records with frontline teams.",
    ],
    highlights: ["Established the clinical governance framework", "Helped standardise care for JCI accreditation", "Led renal sciences in Mysore"],
    publications: [
      {
        title: "Enterprise Clinical Governance & Patient Safety Standards Across Multi-Unit Hospital Networks",
        detail: "Office of the Group Chief Medical Director · Narayana Health",
        url: "/insights/journals",
      },
    ],
  },
  {
    id: "sridhar-s",
    name: "Mr. Sridhar S",
    role: "Group Company Secretary, Legal and Compliance Officer",
    focus: "Guiding corporate governance and legal compliance.",
    biography: [
      "Sridhar S joined Narayana in March 2017. A commerce graduate and law graduate, he is an associate member of the Institute of Company Secretaries of India.",
      "His legal and governance work includes shareholder services, acquisitions, intellectual property and litigation. Before Narayana, he worked with organisations including Vysya Bank and SABMiller India.",
    ],
    highlights: ["Joined the group leadership team in 2017", "Managed legal and company secretarial matters", "Worked across acquisitions and shareholder services"],
  },
  {
    id: "milind-d-inamdar",
    name: "Dr. Milind D Inamdar",
    role: "Senior Vice President & Group Head",
    focus: "Getting the right supplies to hospital teams at the right cost.",
    biography: [
      "Dr. Milind Inamdar joined Narayana in 2002 and set up its hospital purchasing and inventory department. He went on to oversee purchasing across the group and became senior vice president for supply chain in 2014.",
      "His remit is to help hospitals procure supplies at lower cost and manage stock efficiently. Before joining Narayana he worked in healthcare operations consulting and studied hospital administration at the Tata Institute of Social Sciences.",
    ],
    highlights: ["Established the purchase and inventory department", "Became group head of purchasing in 2009", "Took charge of supply chain management in 2014"],
  },
  {
    id: "sunil-kumar-c-n",
    name: "Mr. Sunil Kumar C. N",
    role: "Senior VP & Head-Business Transformation and Key Initiatives",
    focus: "Helping hospital teams put operational improvements into practice.",
    biography: [
      "Sunil Kumar joined Narayana as a clinical perfusionist in 2001. He moved from the operating theatre into facility, zonal and regional leadership before taking on group-wide transformation projects.",
      "His training includes postgraduate study in hospital and health systems management. As an NABH assessor with Lean and Six Sigma training, he brings a quality improvement perspective to operational change.",
    ],
    highlights: ["Advanced from perfusionist to regional director", "Qualified as an NABH assessor", "Earned Lean Six Sigma Black Belt certification"],
  },
  {
    id: "srikanth-raman",
    name: "Mr. Srikanth Raman",
    role: "Group Head - Internal Audit",
    focus: "Leading independent review of the group’s financial and operational controls.",
    biography: [
      "Srikanth Raman joined Narayana in 2008 as finance controller and went on to lead internal audit. He studied commerce at the University of Bombay.",
      "He qualified in chartered accountancy in India and management accountancy in the UK. Earlier in his career, he managed finance for two service companies in Muscat.",
    ],
    highlights: ["Joined Narayana as finance controller", "Advanced to head the internal audit division", "Qualified in accountancy in India and the UK"],
  },
  {
    id: "vijay-singh",
    name: "Dr. Vijay Singh",
    role: "Director - Karnataka Cluster and West Cluster",
    focus: "Guiding hospital operations across two regional clusters.",
    biography: [
      "Dr. Vijay Singh joined Narayana in 2006. His regional leadership responsibilities cover the Karnataka and West clusters.",
      "He combines medical training with an M.Phil. in hospital and healthcare management from BITS Pilani. Earlier roles took him to Southern Railways in Mysore and the Bangalore Medical Services Trust and Research Centre.",
    ],
    highlights: ["Oversees the Karnataka and West clusters", "Joined Narayana in 2006", "Earned an M.Phil. in healthcare management"],
  },
  {
    id: "rashmi-srivastava",
    name: "Ms. Rashmi Srivastava",
    role: "Vice President – Quality",
    focus: "Building the systems that help hospitals measure quality and keep patients safe.",
    biography: [
      "Rashmi Srivastava helped commission and operate Narayana units in the group’s early years. In 2006 she took on the task of establishing its quality management system.",
      "She leads patient safety and accreditation work across the group. Her experience spans ISO, NABL, NABH and JCI standards, with professional qualifications in healthcare quality and quality systems auditing.",
    ],
    highlights: ["Established the group’s quality management system", "Led implementation of four accreditation standards", "Qualified as a healthcare quality professional"],
  },
];

function toRecord(leader: Leader, group: LeaderGroup): LeaderProfileRecord {
  return {
    ...leader,
    group,
    portrait: leader.portrait ?? `/images/leadership/portraits/${leader.id}.webp`,
  };
}

export function allLeaders(): LeaderProfileRecord[] {
  return [
    toRecord(chairman, "Founder & Chairman"),
    ...board.map((leader) => toRecord(leader, "Board of directors")),
    ...management.map((leader) => toRecord(leader, "Management")),
  ];
}

export function getLeaderBySlug(slug: string): LeaderProfileRecord | undefined {
  return allLeaders().find((leader) => leader.id === slug);
}

export function getRelatedLeaders(leader: LeaderProfileRecord, count = 3): LeaderProfileRecord[] {
  const pool =
    leader.group === "Management"
      ? management.map((item) => toRecord(item, "Management"))
      : board.map((item) => toRecord(item, "Board of directors"));
  const others = pool.filter((item) => item.id !== leader.id);
  const idx = pool.findIndex((item) => item.id === leader.id);
  if (idx === -1) return others.slice(0, count);
  const rotated = [...others.slice(idx), ...others.slice(0, idx)];
  return rotated.slice(0, count);
}
