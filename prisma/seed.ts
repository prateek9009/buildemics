import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";

config({ path: ".env.local" });
config({ path: ".env" });

const connectionString = process.env.DATABASE_URL;
if (!connectionString || connectionString.includes("johndoe:randompassword")) {
  console.error(
    "Error: Please configure a valid PostgreSQL DATABASE_URL in .env.local before running the seed script."
  );
  process.exit(1);
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const SEED_STUDENTS = [
  {
    userId: "seed_aarav_sharma",
    slug: "aarav-sharma",
    isPublic: true,
    isFeatured: true,
    hideSchool: false,
    hideEmail: true,
    name: "Aarav Sharma",
    email: "aarav.sharma@example.edu",
    school: "Delhi Public School, R.K. Puram",
    grade: "Grade 12",
    headline:
      "AI/ML Researcher exploring physics-informed neural networks for urban flood forecasting",
    bio: "High school senior mentored by a Stanford Civil & Environmental Engineering PhD candidate. Passionate about applying machine learning and satellite hydrology to build low-cost early warning systems for monsoon-prone cities.",
    skills: ["Python", "PyTorch", "Physics-Informed Neural Networks", "GIS", "FastAPI"],
    subjects: ["AI / Machine Learning", "Climate Science", "Applied Mathematics"],
    projects: [
      {
        title: "MonsoonPINN: Real-Time Urban Pluvial Flood Forecasting",
        description:
          "Trained a physics-informed neural network combining Sentinel-1 SAR imagery with shallow-water PDE constraints, reducing prediction error by 24% across 30-minute lead times.",
        type: "research",
        link: "https://github.com/example/monsoon-pinn",
        tags: ["PyTorch", "PINNs", "Hydrology"],
      },
      {
        title: "OpenDrain Map",
        description:
          "Crowdsourced drainage blockage tracker for neighborhood storm preparedness.",
        type: "project",
        link: "https://github.com/example/opendrain-map",
        tags: ["Next.js", "PostGIS"],
      },
    ],
    links: {
      github: "https://github.com/example-aarav",
      linkedin: "https://linkedin.com/in/example-aarav",
      portfolio: "https://aaravsharma.example.dev",
    },
  },
  {
    userId: "seed_maya_lin",
    slug: "maya-lin",
    isPublic: true,
    isFeatured: true,
    hideSchool: false,
    hideEmail: false,
    name: "Maya Lin",
    email: "maya.lin@example.edu",
    school: "Stuyvesant High School",
    grade: "Grade 11",
    headline:
      "Computational Biologist modeling antimicrobial peptide stability with AlphaFold & ESM-2",
    bio: "Junior researching protein language models with an MIT Biology PhD mentor. Interested in generative protein design to combat antibiotic-resistant ESKAPE pathogens.",
    skills: ["Python", "BioPython", "ESM-2", "PyMOL", "R", "Molecular Docking"],
    subjects: ["Biotechnology", "Computational Biology", "Chemistry"],
    projects: [
      {
        title: "In-Silico Screening of Cyclic Antimicrobial Peptides",
        description:
          "Fine-tuned ESM-2 embeddings on 14,000 curated peptide sequences to predict hemolysis vs. MIC potency, nominating 12 non-toxic candidates verified by molecular dynamics.",
        type: "research",
        link: "https://github.com/example/amp-esm2",
        tags: ["ESM-2", "Protein Design", "MD Simulation"],
      },
    ],
    links: {
      github: "https://github.com/example-maya",
      linkedin: "https://linkedin.com/in/example-maya",
    },
  },
  {
    userId: "seed_mateo_silva",
    slug: "mateo-silva",
    isPublic: true,
    isFeatured: true,
    hideSchool: false,
    hideEmail: true,
    name: "Mateo Silva",
    email: "mateo.silva@example.edu",
    school: "Colegio San Ignacio",
    grade: "Grade 12",
    headline:
      "Autonomous Robotics Builder designing vision-guided agricultural micro-rovers",
    bio: "Senior working alongside a CMU Robotics PhD mentor on low-power SLAM and edge computer vision for smallholder farms in Latin America.",
    skills: ["ROS 2", "C++", "OpenCV", "Jetson Nano", "CAD (Fusion 360)", "PCB Design"],
    subjects: ["Robotics", "Computer Vision", "Electrical Engineering"],
    projects: [
      {
        title: "AgroRover-Lite: Edge Weed Detection & Spot Spraying",
        description:
          "Built a 4WD rover running quantized YOLOv8n on Jetson Orin Nano at 28 FPS, cutting herbicide usage by 68% in field trials.",
        type: "research",
        link: "https://github.com/example/agrorover-lite",
        tags: ["ROS 2", "YOLOv8", "Embedded AI"],
      },
      {
        title: "OpenField Telemetry Kit",
        description:
          "LoRaWAN soil-moisture and microclimate node powered by a 5W solar panel.",
        type: "project",
        link: "https://github.com/example/openfield-lora",
        tags: ["LoRaWAN", "ESP32"],
      },
    ],
    links: {
      github: "https://github.com/example-mateo",
      portfolio: "https://mateosilva.example.dev",
    },
  },
  {
    userId: "seed_elena_rostova",
    slug: "elena-rostova",
    isPublic: true,
    isFeatured: true,
    hideSchool: false,
    hideEmail: true,
    name: "Elena Rostova",
    email: "elena.rostova@example.edu",
    school: "Thomas Jefferson High School for Science and Technology",
    grade: "Grade 11",
    headline:
      "Development Economics & Causal Inference Researcher studying microgrid adoption",
    bio: "Investigating how pay-as-you-go solar microgrids impact rural household income and girls' study hours using difference-in-differences and satellite nightlights data.",
    skills: ["R", "Stata", "Econometrics", "Causal Inference", "Python", "Pandas"],
    subjects: ["Economics", "Public Policy", "Data Science"],
    projects: [
      {
        title: "Nightlights & Microgrids: Evidence from East African Cooperatives",
        description:
          "Combined VIIRS nighttime radiance panels with household survey data across 180 villages to estimate electrification spillover effects.",
        type: "research",
        link: "https://github.com/example/microgrid-causal",
        tags: ["Econometrics", "VIIRS", "Causal Inference"],
      },
    ],
    links: {
      linkedin: "https://linkedin.com/in/example-elena",
      portfolio: "https://elenarostova.example.dev",
    },
  },
  {
    userId: "seed_priya_nair",
    slug: "priya-nair",
    isPublic: true,
    isFeatured: false,
    hideSchool: false,
    hideEmail: true,
    name: "Priya Nair",
    email: "priya.nair@example.edu",
    school: "National Public School, Indiranagar",
    grade: "Grade 11",
    headline:
      "Climate Data Analyst studying urban heat island mitigation via green roof albedo",
    bio: "Exploring Landsat thermal imagery and micro-weather station datasets with an ETH Zurich PhD mentor to model rooftop cooling interventions.",
    skills: ["Google Earth Engine", "Python", "QGIS", "Time-Series Analysis"],
    subjects: ["Climate Science", "Environmental Engineering", "Geography"],
    projects: [
      {
        title: "Bengaluru Urban Heat Island & Cool-Roof Potential Index",
        description:
          "Mapped land surface temperature anomalies across 198 municipal wards and prioritized schools for high-albedo roof retrofits.",
        type: "research",
        link: "https://github.com/example/bengaluru-uhi",
        tags: ["Earth Engine", "Landsat-9", "Urban Climate"],
      },
    ],
    links: {
      github: "https://github.com/example-priya",
    },
  },
  {
    userId: "seed_liam_oconnor",
    slug: "liam-oconnor",
    isPublic: true,
    isFeatured: false,
    hideSchool: false,
    hideEmail: false,
    name: "Liam O'Connor",
    email: "liam.oconnor@example.edu",
    school: "Boston Latin School",
    grade: "Grade 10",
    headline:
      "NLP & Accessibility Builder creating low-latency speech-to-Braille study tools",
    bio: "Sophomore excited about transformer quantization and assistive hardware for visually impaired STEM students.",
    skills: ["TypeScript", "Next.js", "Whisper", "ONNX Runtime", "WebUSB"],
    subjects: ["AI / Machine Learning", "Human-Computer Interaction", "Computer Science"],
    projects: [
      {
        title: "TactileMath: LaTeX-to-Nemeth Braille Browser Extension",
        description:
          "Converts STEM lecture equations into Nemeth Braille code and drives refreshable Braille displays via WebUSB.",
        type: "project",
        link: "https://github.com/example/tactile-math",
        tags: ["Accessibility", "WebUSB", "LaTeX"],
      },
    ],
    links: {
      github: "https://github.com/example-liam",
      portfolio: "https://liamoconnor.example.dev",
    },
  },
  {
    userId: "seed_zara_hassan",
    slug: "zara-hassan",
    isPublic: true,
    isFeatured: false,
    hideSchool: true,
    hideEmail: true,
    name: "Zara Hassan",
    email: "zara.hassan@example.edu",
    school: "Private Academy",
    grade: "Grade 12",
    headline:
      "Biomedical Engineering Researcher developing paper-based microfluidic diagnostics",
    bio: "Investigating smartphone colorimetry and paper microfluidics for rapid iron-deficiency anemia screening with a Johns Hopkins BME PhD mentor.",
    skills: ["Microfluidics", "ImageJ", "OpenCV", "Wet Lab Assay", "Python"],
    subjects: ["Biotechnology", "Biomedical Engineering", "Chemistry"],
    projects: [
      {
        title: "Colorimetric Anemia Assay Using Wax-Printed Whatman Paper",
        description:
          "Achieved R^2 = 0.94 correlation against spectrophotometry using a 3D-printed phone light-box and HSV calibration.",
        type: "research",
        link: "https://github.com/example/paper-anemia-assay",
        tags: ["Microfluidics", "Diagnostics", "OpenCV"],
      },
    ],
    links: {
      linkedin: "https://linkedin.com/in/example-zara",
    },
  },
  {
    userId: "seed_kenji_takahashi",
    slug: "kenji-takahashi",
    isPublic: true,
    isFeatured: false,
    hideSchool: false,
    hideEmail: true,
    name: "Kenji Takahashi",
    email: "kenji.takahashi@example.edu",
    school: "Shibuya Senior High School",
    grade: "Grade 11",
    headline:
      "Control Systems & Drone Researcher working on wind-disturbance rejection",
    bio: "Designing nonlinear MPC controllers for lightweight quadrotors operating in gusty urban canyons.",
    skills: ["MATLAB", "Simulink", "PX4", "C++", "Control Theory"],
    subjects: ["Robotics", "Aerospace Engineering", "Physics"],
    projects: [
      {
        title: "Disturbance-Observer MPC for Micro-Quadrotors",
        description:
          "Simulated and bench-tested an L1 adaptive augmentation layer that cuts trajectory tracking error by 41% under 6 m/s crosswinds.",
        type: "research",
        link: "https://github.com/example/quadrotor-dompc",
        tags: ["MPC", "PX4", "Control Theory"],
      },
    ],
    links: {
      github: "https://github.com/example-kenji",
    },
  },
  {
    userId: "seed_sofia_martinez",
    slug: "sofia-martinez",
    isPublic: true,
    isFeatured: false,
    hideSchool: false,
    hideEmail: true,
    name: "Sofia Martinez",
    email: "sofia.martinez@example.edu",
    school: "Miami Palmetto Senior High School",
    grade: "Grade 10",
    headline:
      "Behavioral Economics & FinTech Researcher modeling youth financial literacy",
    bio: "Collaborating with a UC Berkeley Economics PhD mentor to run randomized survey experiments on how gamified savings nudges affect teen saving habits.",
    skills: ["Python", "Qualtrics", "Hypothesis Testing", "Data Visualization", "SQL"],
    subjects: ["Economics", "Behavioral Science", "Statistics"],
    projects: [
      {
        title: "Goal-Framing Nudges in High School Savings Experiments",
        description:
          "Analyzed choices from 420 student participants, finding visual milestone framing increased simulated savings allocation by 19%.",
        type: "research",
        link: "https://github.com/example/youth-savings-rct",
        tags: ["RCT", "Behavioral Econ", "Statistics"],
      },
    ],
    links: {
      linkedin: "https://linkedin.com/in/example-sofia",
    },
  },
  {
    userId: "seed_noah_goldstein",
    slug: "noah-goldstein",
    isPublic: false,
    isFeatured: false,
    hideSchool: false,
    hideEmail: true,
    name: "Noah Goldstein",
    email: "noah.goldstein@example.edu",
    school: "Bronx High School of Science",
    grade: "Grade 12",
    headline:
      "Draft Profile — Quantum Error Mitigation Simulator (Private Opt-Out Test)",
    bio: "Testing zero-noise extrapolation circuits in Qiskit; profile intentionally set to isPublic: false.",
    skills: ["Qiskit", "Python", "Linear Algebra"],
    subjects: ["Physics", "Quantum Computing"],
    projects: [
      {
        title: "Zero-Noise Extrapolation Benchmarker",
        description: "Evaluating Richardson extrapolation across noisy 5-qubit backends.",
        type: "research",
        tags: ["Qiskit", "Quantum"],
      },
    ],
    links: {
      github: "https://github.com/example-noah",
    },
  },
];

async function main() {
  console.log("Seeding Buildemics student directory...");
  for (const student of SEED_STUDENTS) {
    await prisma.studentProfile.upsert({
      where: { userId: student.userId },
      update: {
        slug: student.slug,
        isPublic: student.isPublic,
        isFeatured: student.isFeatured,
        hideSchool: student.hideSchool,
        hideEmail: student.hideEmail,
        name: student.name,
        email: student.email,
        school: student.school,
        grade: student.grade,
        headline: student.headline,
        bio: student.bio,
        skills: student.skills,
        subjects: student.subjects,
        projects: student.projects,
        links: student.links,
      },
      create: student,
    });
  }
  console.log(`Seeded ${SEED_STUDENTS.length} student profiles.`);
}

main()
  .catch((error) => {
    console.error("Failed to seed database:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
