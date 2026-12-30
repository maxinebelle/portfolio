export const person = {
  name: "Marie Belle D. Lariba",
  title: "IT Student & Aspiring Technology Professional",
  location: "Lapu-Lapu City, Cebu, Philippines",
  intro:
    "I’m a fourth-year Information Technology student in Lapu-Lapu City, Cebu. I like turning everyday problems into things I can build and test. Lately, I’ve been exploring data analytics, cybersecurity, and quality assurance.",
  interests: [
    "Software development",
    "Quality assurance testing",
    "Data analytics",
    "Cybersecurity",
  ],
  outside:
    "I tend to overthink, and journaling helps me make sense of it all. My idea of a quiet evening is one more episode of a good series or a horror movie that keeps me up.",
  motto: "Faith it till you make it.",
  github: "https://github.com/maxinebelle",
  email: "mariebellelariba@gmail.com",
  linkedin: "",
  resume: "/resume.pdf",
  hero: "portrait",
  about: "about",
};
export const notes = [
  [
    "A little quiet",
    "When I have too many thoughts at once, I like to put them on paper.",
  ],
  [
    "Between pages",
    "I reach for self-help books when I want a different way to look at things.",
  ],
  ["After dark", "My idea of a good movie night? Something that scares me."],
  [
    "One more episode",
    "I love getting caught up in a series. Stopping after one episode is the hard part.",
  ],
];
export type Slide = [file: string, caption: string];
export const photos: Slide[] = [
  ["sky", "At dusk"],
  ["book", "An afternoon with a book"],
  ["night", "Along the waterfront"],
  ["cafe", "A café break"],
];
export const skills = {
  "Programming & web": "HTML, CSS, JavaScript, Python, SQL",
  "Development & version control":
    "Visual Studio, Visual Studio Code, Git, GitHub",
  Databases: "MySQL, Microsoft Access",
  "Design & prototyping": "Figma, Canva",
  "Networking & simulation": "Cisco Packet Tracer, Tinkercad",
  "Knowledge areas":
    "Web development, database management, software testing, systems analysis and design, UI/UX design, cloud computing fundamentals",
  "Continuous learning": person.interests.join(", "),
  "Working together":
    "Problem-solving, leadership, communication, teamwork, adaptability, attention to detail and a willingness to learn",
};
export const school = "University of Cebu–Lapu-Lapu and Mandaue";
export const milestones: [string, string, string?][] = [
  ["2023–2027 · Expected", "Bachelor of Science in Information Technology"],
  ["November 2026", "Introduction to Cloud Computing · IBM SkillsBuild"],
  ["November 2026", "Understanding Cloud Computing Services · IBM SkillsBuild"],
  ["July 2026", "TOPCIT Level 2 · Test of Practical Competency in ICT"],
  [
    "June 2026",
    "CCNA: Switching, Routing, and Wireless Essentials · Cisco Networking Academy course at UCLM",
  ],
  ["2022", "Senior High School · Accountancy, Business and Management Strand"],
];
export const honors = [
  "CHED Merit Scholarship Program grantee",
  "Third place in the UCLM BSIT UI/UX Competition",
  "University of Cebu-wide UI/UX competition participant",
  "Consistent honor student in elementary and secondary school",
  "CARES Officer at UCLM for five years",
];
export type Project = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  sections: [string, ...string[]][];
  slides?: Slide[];
  links?: Record<string, string>;
};
export const projects: Project[] = [
  {
    slug: "safetrack",
    title: "SafeTrack",
    category: "Team capstone",
    summary:
      "An academic prototype that pairs a child’s smartwatch with a guardian’s phone for location updates and emergency alerts.",
    sections: [
      [
        "A Mobile-Based System for Child Safety Monitoring Using Smartwatch-Enabled Location and Emergency Alerts",
        "Parents, guardians and primary caregivers of children aged 6–15 in Barangay Babag II, Lapu-Lapu City need a way to notice when a child leaves a familiar area or asks for help. SafeTrack lets them follow each registered child individually. The watch is the primary device. A registered phone is optional.",
      ],
      [
        "Five core mechanisms",
        "Smartwatch and Mobile Multi-Child Tracking and Monitoring",
        "AI-Based Anomaly Detection and Geofencing",
        "Tap-and-Shake SOS Confirmation and Re-Alert",
        "Emergency Auto-Dial and Alert Escalation",
        "Generate Reports and Daily Activity History",
      ],
      [
        "My assigned modules",
        "Notification delivery covered viewing safe-zone, anomaly, device, inactivity and confirmed SOS alerts.",
        "Location tracking covered watch and phone transmission, background monitoring on the watch, travel mode detection, map views with source and update time, place details and location records.",
        "Registration and device linking covered creating and editing child profiles, generating and verifying connection codes, pairing devices and updating or unlinking watches.",
      ],
      [
        "What I tested",
        "I contributed to unit testing and functional verification. One check was whether guardians received a notification when a child’s device entered or left a registered safe zone.",
      ],
      [
        "Before development",
        "Of 406 survey submissions, 333 responses were validated. Grand means were 4.66 for mechanisms and 4.65 for key features. The 97% initial acceptability figure reflects the needs assessment. It does not measure safety or performance in public use.",
      ],
      [
        "Team technology stack",
        "Guardian and optional child apps · React Native, TypeScript, Expo. Watch · Kotlin, Wear OS, Samsung Galaxy Watch8 LTE.",
        "Cloud backend · Supabase, PostgreSQL, Supabase Authentication, Row Level Security, Realtime, Storage and Edge Functions.",
        "Anomaly detection · Python, FastAPI, Isolation Forest and Render.",
        "Maps · Mapbox, Leaflet, OpenStreetMap Nominatim and Mapbox Geocoding. Alerts · Expo Push Notifications and Firebase Cloud Messaging.",
      ],
    ],
  },
  {
    slug: "queuefree",
    title: "QueueFree",
    category: "Campus queue management",
    summary:
      "An academic web application that lets students follow their place in a campus office queue without standing in line.",
    slides: [
      ["login", "Sign in to QueueFree"],
      ["roles", "Choose a role"],
      ["office", "Select a campus office"],
      ["ticket", "Check queue progress and estimated wait"],
    ],
    links: {
      "Live website": "https://queuefree-six.vercel.app",
      "Source code": person.github + "/queuefree",
    },
    sections: [
      [
        "From line to ticket",
        "Students can register, select an office and generate a digital ticket in a regular or priority lane. They can see their window, position and AI-assisted wait estimate, follow live updates, receive alerts as their turn approaches and revisit queue history.",
      ],
      [
        "Behind the counter",
        "Staff can call, pause, resume and finish tickets at their assigned office and window.",
        "Administrators manage accounts, offices, tickets, transactions and priority requests. Reporting includes summaries, analytics, activity logs, transaction history and PDF and Excel exports.",
      ],
      [
        "Project tools",
        "React.js, JavaScript, CSS, Firebase Authentication, Cloud Firestore, Firebase Security Rules, jsPDF, xlsx-js-style, Git, GitHub and Vercel.",
      ],
    ],
  },
  {
    slug: "hotel",
    title: "Hotel Booking System",
    category: "Academic web application",
    summary:
      "A study of web development and application structure in a Laravel-based hotel booking project.",
    sections: [
      [
        "Project environment",
        "The project’s dependencies include PHP, Laravel 10, Jetstream, Sanctum, Livewire, Alpine.js, Tailwind CSS and Vite.",
      ],
    ],
  },
  {
    slug: "design",
    title: "Design Explorations",
    category: "Figma · UI/UX",
    summary:
      "An interior design interface concept that brings a furniture catalog, room scanning and customization into one workspace.",
    slides: [
      ["room", "Interior design homepage"],
      ["scan", "AR scan view"],
      ["designs", "Saved room designs"],
      ["catalog", "Furniture catalog"],
      ["builder", "Custom furniture builder"],
      ["space", "About the concept"],
    ],
    sections: [
      [
        "A closer look",
        "The homepage introduces the rooms through photography. In the builder, the preview sits beside the material choices so the viewer can compare finishes without leaving the design. These are Figma concepts.",
      ],
    ],
  },
];
