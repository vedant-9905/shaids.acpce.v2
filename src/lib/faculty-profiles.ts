export interface FacultyExtendedProfile {
  natureOfAssociation?: string;
  dateOfJoining?: string;
  specialization?: string;
  teachingExperience?: string;
  industryExperience?: string;
  researchInterests?: string[];
  education?: string[];
  workshopsAttended?: string;
  workshopsConducted?: string;
  professionalBodies?: string[];
  publications?: string;
  projectsGuided?: string;
  linkedin?: string;
  acpceUrl?: string;
}

const FACULTY_PROFILES: Record<string, FacultyExtendedProfile> = {
  "mrs. shilpali pankaj bansu": {
    natureOfAssociation: "Regular",
    dateOfJoining: "10/07/2006",
    specialization: "Ontology — Natural Language Processing",
    teachingExperience: "19 years",
    researchInterests: ["Natural Language Processing"],
    education: [
      "UG: 2001 (North Maharashtra University, Jalgaon)",
      "PG: 2014 (Mumbai University)",
    ],
    workshopsAttended: "04",
    workshopsConducted: "01",
    professionalBodies: ["ISTE", "CSI"],
    publications: "National Conference: 04 · International Conference: 05",
    projectsGuided: "40+",
    linkedin: "https://www.linkedin.com/in/shilpali-bansu-716b721a6/",
    acpceUrl: "https://acpce.ac.in/team_member/mrs-shilpali-pankaj-bansu/",
  },
  "dr. (mrs.) jayprabha v. terdale": {
    natureOfAssociation: "Regular",
    dateOfJoining: "01/07/2008",
    specialization: "IoT, Embedded Systems, Fiber Optic Sensors",
    teachingExperience: "17.6 years",
    researchInterests: ["Image Processing", "Embedded Systems"],
    education: [
      "Diploma: DTE Board",
      "UG: 2004 (Shivaji University)",
      "PG: 2011 (Mumbai University)",
      "Ph.D.: 2022 (Shri Padampath Singhaniya University)",
    ],
    workshopsAttended: "06",
    workshopsConducted: "04",
    professionalBodies: ["ISTE"],
    publications: "National Conference: 03 · International Conference: 01",
    projectsGuided: "40+",
    linkedin: "https://www.linkedin.com/in/jayprabhaterdale/",
    acpceUrl: "https://acpce.ac.in/team_member/dr-mrs-jayprabha-terdale/",
  },
  "dr. suresh bhaurao pingale": {
    natureOfAssociation: "Regular",
    dateOfJoining: "13/09/2004",
    specialization: "Biomedical Engineering",
    teachingExperience: "21 years",
    researchInterests: ["Control Systems", "Process Control"],
    education: [
      "Diploma: 1996 (BTE, Mumbai)",
      "UG: 2000 (NMU Jalgaon)",
      "PG: 2015 (Mumbai University)",
      "Ph.D.: 2026",
    ],
    workshopsAttended: "02",
    workshopsConducted: "01",
    publications: "National Conference: 01 · International Conference: 01",
    projectsGuided: "UG: 25 · PG: 6",
    acpceUrl: "https://acpce.ac.in/team_member/dr-suresh-pingale/",
  },
  "mrs. archana pratap haral": {
    natureOfAssociation: "Regular",
    dateOfJoining: "03/07/2023",
    specialization: "Wireless Networks",
    teachingExperience: "3 years",
    industryExperience: "2 years",
    researchInterests: ["Networking"],
    education: ["UG: 2013", "PG: 2017"],
    workshopsAttended: "03",
    publications: "3",
    projectsGuided: "10+",
    linkedin: "https://www.linkedin.com/in/archana-haral-3b806281/",
    acpceUrl: "https://acpce.ac.in/team_member/mrs-archana-haral/",
  },
  "mrs. dipali parag shende": {
    natureOfAssociation: "Regular",
    dateOfJoining: "03/07/2023",
    specialization: "Embedded Systems",
    teachingExperience: "12 years",
    researchInterests: ["Embedded Systems"],
    education: ["UG: 2001", "PG: 2014"],
    workshopsAttended: "04",
    publications: "2",
    projectsGuided: "10+",
    linkedin: "https://www.linkedin.com/in/dipali-mangrulkar-17144b143",
    acpceUrl: "https://acpce.ac.in/team_member/ms-dipali-p-shende/",
  },
  "mrs. suriyakala a. v.": {
    natureOfAssociation: "Regular",
    dateOfJoining: "10/07/2023",
    specialization: "Computer Science",
    teachingExperience: "4 years",
    education: ["UG: 2008", "PG: 2010"],
    workshopsAttended: "04",
    projectsGuided: "10+",
    acpceUrl: "https://acpce.ac.in/team_member/mrs-suriyakala/",
  },
  "mrs. bhagyashri kulkarni": {
    natureOfAssociation: "Regular",
    dateOfJoining: "01/07/2024",
    specialization: "VLSI and Embedded Systems",
    teachingExperience: "2 years",
    education: ["UG: 2009", "PG: 2019"],
    workshopsAttended: "01",
    acpceUrl: "https://acpce.ac.in/team_member/mrs-bhagyashri-kulkarni/",
  },
  "ms. shravanti vijay hable": {
    natureOfAssociation: "Regular",
    dateOfJoining: "02/07/2025",
    specialization: "Information Technology",
    teachingExperience: "1.7 years",
    industryExperience: "3.5 years",
    education: ["Diploma: 2011", "UG: 2015", "PG: 2017"],
    publications: "5",
    projectsGuided: "22",
    acpceUrl: "https://acpce.ac.in/team_member/ms-shravanti-vijay-hable/",
  },
  "mrs. vandana mahesh sonawane": {
    natureOfAssociation: "Regular",
    dateOfJoining: "02/07/2025",
    specialization: "Digital Electronics",
    teachingExperience: "12 years",
    industryExperience: "3 years",
    education: ["UG: 2007", "PG: 2015"],
    publications: "06",
    linkedin: "https://www.linkedin.com/in/vandana-j-2134a624",
    acpceUrl: "https://acpce.ac.in/team_member/9626/",
  },
  "mrs. harshada mayur mahale": {
    natureOfAssociation: "Regular",
    dateOfJoining: "07/07/2025",
    specialization: "VLSI and Embedded Systems",
    teachingExperience: "1 year",
    industryExperience: "1–3 years (per ACPCE profile)",
    education: [
      "UG: 2013 (NMU)",
      "PG: 2016 (Savitribai Phule Pune University)",
    ],
    workshopsAttended: "01",
    publications: "International: 01 · International Conference: 02",
    acpceUrl: "https://acpce.ac.in/team_member/mrs-harshada-mayur-mahale/",
  },
};

export function getFacultyExtendedProfile(name?: string | null): FacultyExtendedProfile | null {
  if (!name) return null;
  const key = name.trim().replace(/\s+/g, " ").toLowerCase();
  return FACULTY_PROFILES[key] ?? null;
}
