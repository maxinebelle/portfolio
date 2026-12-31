export const deansList = {
  years: "First through third year",
  certificateTerm: "First semester, AY 2024–2025",
};

type Certificate = { file: string; title: string; date: string; term?: string };
type Award = { role: string; detail: string; certs: Certificate[] };

export const groups: { heading: string; entries: Award[] }[] = [
  {
    heading: "Academic honors",
    entries: [
      {
        role: "Dean’s List",
        detail: deansList.years,
        certs: [
          {
            file: "deans-list",
            title: "Certificate of Achievement",
            term: deansList.certificateTerm,
            date: "19 September 2025",
          },
        ],
      },
      {
        role: "Top 20 BSIT-1 Dean’s Listers",
        detail: "First semester, AY 2023–2024",
        certs: [
          {
            file: "academic-excellence",
            title: "Academic Excellence Award",
            date: "21 September 2024",
          },
        ],
      },
    ],
  },
  {
    heading: "Leadership & service",
    entries: [
      {
        role: "Computer Literacy Program",
        detail: "Volunteer",
        certs: [
          {
            file: "literacy",
            title: "Certificate of Appreciation",
            date: "27 July 2026",
          },
        ],
      },
      {
        role: "CCS-CARES Secretary",
        detail: "AY 2024–2025",
        certs: [
          {
            file: "service",
            title: "Certificate of Recognition",
            date: "19 September 2025",
          },
          {
            file: "leadership",
            title: "Leadership Award",
            date: "21 September 2024",
          },
        ],
      },
    ],
  },
  {
    heading: "Design competitions",
    entries: [
      {
        role: "12th UC ICT Congress",
        detail: "UI/UX Competition participant",
        certs: [
          {
            file: "congress",
            title: "Certificate of Participation",
            date: "21 April 2026",
          },
        ],
      },
      {
        role: "UI/UX Figma Competition",
        detail: "Third place · UCLM",
        certs: [
          {
            file: "figma",
            title: "Certificate of Appreciation",
            date: "3 March 2026",
          },
        ],
      },
    ],
  },
];
