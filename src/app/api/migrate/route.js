import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { verifyAdminCookie } from "@/lib/admin-auth";

/** About Me: data contoh umum (ganti lewat admin/DB setelah migrate). */
const DEFAULT_ABOUT_ME = [
  {
    name: "profile",
    title: "About Me",
    description:
      "I am My Name, a graduate from My University in My Field of Study.\nI am interested in software and building clean, user-friendly digital products. Replace this text with your own story.",
    heroName: "My Name",
    heroSpecialist: "Your Specialist",
    iconSide: "left",
    order: 0,
  },
  {
    name: "education",
    title: "Education",
    institution: "My University",
    field: "Bachelor of Information Technology (example)",
    startYear: "",
    endYear: "",
    score: "GPA: —",
    skills: [],
    iconSide: "right",
    order: 1,
  },
  {
    name: "education",
    title: "Education",
    institution: "My High School",
    field: "Senior High School",
    startYear: "",
    endYear: "",
    score: "Final average: —",
    skills: [],
    iconSide: "right",
    order: 2,
  },
  {
    name: "experience",
    title: "Experience",
    company: "Example Company",
    industry: "Software Intern",
    startDate: "Month YYYY",
    endDate: "Month YYYY",
    roleDescription: "Developer Intern | Remote or On-site",
    jobDescription:
      "Short placeholder description of your internship or job: stack you used, tasks you did, and what you learned. Edit this after migration.",
    skills: ["Example Skill 1", "Example Skill 2", "Teamwork"],
    iconSide: "left",
    order: 3,
  },
  {
    name: "organization",
    title: "Organization",
    position: "Member / Staff (example)",
    organization: "My Campus Organization",
    location: "My City",
    startDate: "Month YYYY",
    endDate: "Month YYYY",
    jobDescription:
      "• Bullet points about your role, events, or responsibilities.\n• Replace with your real organization experience.",
    skills: ["Teamwork", "Communication"],
    iconSide: "right",
    order: 4,
  },
  {
    name: "organization",
    title: "Organization",
    position: "Volunteer / Facilitator (example)",
    organization: "Another Organization",
    location: "My City · On-site",
    startDate: "Month YYYY",
    endDate: "Month YYYY",
    jobDescription:
      "• Describe workshops, volunteering, or leadership activities here.\n• This is sample text only.",
    skills: ["Public Speaking", "Leadership"],
    iconSide: "right",
    order: 5,
  },
];

const DEFAULT_SKILLS = [
  {
    title: "Mobile Apps",
    description:
      "Placeholder: describe your mobile projects—UI, features, and app logic. Replace with your own summary.",
    category: "mobile",
    icon: "/svg/hp.svg",
    relatedProjects: [
      { name: "My mobile project (example)", duration: "" },
      { name: "Another app or coursework", duration: "" },
    ],
    images: [
      { name: "Mobile 1", url: "/skills/mobile/mobile-1.png" },
      { name: "Mobile 2", url: "/skills/mobile/mobile-2.png" },
    ],
    order: 0,
  },
  {
    title: "Website",
    description:
      "Placeholder: your web stack, responsive UI, APIs, and databases. Edit this text in the database or admin.",
    category: "website",
    icon: "/svg/web.svg",
    relatedProjects: [
      { name: "My internship or company project (example)", duration: "" },
      { name: "Portfolio or personal site", duration: "" },
    ],
    images: [
      { name: "Website 1", url: "/skills/website-1.jpg" },
      { name: "Website 2", url: "/skills/website-2.jpg" },
    ],
    order: 1,
  },
  {
    title: "Artificial Intelligence",
    description:
      "Placeholder: coursework or personal AI/ML projects. Replace with your own experience.",
    category: "ai",
    icon: "/svg/ai.svg",
    relatedProjects: [
      { name: "My AI/ML coursework (example)", duration: "" },
      { name: "Automation or side project", duration: "" },
    ],
    images: [{ name: "AI 1", url: "/skills/ai/ai-1.png" }],
    order: 2,
  },
  {
    title: "Public Speaking",
    description:
      "Placeholder: seminars, presentations, or certifications. Update descriptions and image paths as needed.",
    category: "public-speaking",
    icon: "/svg/presentasi.svg",
    relatedProjects: [
      { name: "My training or facilitator role (example)", duration: "" },
      { name: "Seminars or campus events", duration: "" },
    ],
    images: [
      { name: "PPLKMM", url: "/skills/public_speaking/PPLKMM.png" },
      { name: "Hublu", url: "/skills/public_speaking/hublu.png" },
    ],
    order: 3,
  },
];

const DEFAULT_PORTFOLIO = [
  { title: "Mobile 1", categories: ["mobile"], images: [{ name: "Mobile 1", url: "/portofolio/mobile-1.png" }], description: "", createdAt: new Date() },
  { title: "Mobile 2", categories: ["mobile"], images: [{ name: "Mobile 2", url: "/portofolio/mobile-2.png" }], description: "", createdAt: new Date() },
  { title: "Website 1", categories: ["website"], images: [{ name: "Website 1", url: "/portofolio/website-1.png" }], description: "", createdAt: new Date() },
  { title: "Website 2", categories: ["website"], images: [{ name: "Website 2", url: "/portofolio/website-2.png" }], description: "", createdAt: new Date() },
  { title: "AI 1", categories: ["ai"], images: [{ name: "AI 1", url: "/portofolio/ai-1.png" }], description: "", createdAt: new Date() },
  { title: "AI 2", categories: ["ai"], images: [{ name: "AI 2", url: "/portofolio/ai-2.png" }], description: "", createdAt: new Date() },
  { title: "Public Speaking 1", categories: ["public-speaking"], images: [{ name: "Public Speaking 1", url: "/portofolio/public_speaking/public-speaking-1.jpeg" }], description: "", createdAt: new Date() },
  { title: "Public Speaking 2", categories: ["public-speaking"], images: [{ name: "Public Speaking 2", url: "/portofolio/public_speaking/public-speaking-2.jpeg" }], description: "", createdAt: new Date() },
  { title: "Public Speaking 3", categories: ["public-speaking"], images: [{ name: "Public Speaking 3", url: "/portofolio/public_speaking/public-speaking-3.jpeg" }], description: "", createdAt: new Date() },
];

const DEFAULT_SOCIAL_LINKS = [
  { label: "Email", href: "mailto:you@example.com", type: "email", order: 0 },
  { label: "GitHub 1", href: "https://github.com", type: "github", order: 1 },
  { label: "GitHub 2", href: "https://github.com", type: "github2", order: 2 },
  { label: "Instagram", href: "https://instagram.com", type: "instagram", order: 3 },
  { label: "WhatsApp", href: "https://wa.me/6280000000000", type: "whatsapp", order: 4 },
  { label: "LinkedIn", href: "https://linkedin.com", type: "linkedin", order: 5 },
];

export async function POST(request) {
  const cookie = request.headers.get("cookie");
  if (!verifyAdminCookie(cookie)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const db = await getDb();
    if (!db) {
      return NextResponse.json({ error: "Database not configured (set MONGODB_URI)" }, { status: 503 });
    }
    const aboutCol = db.collection("about_me");
    const skillsCol = db.collection("skills");
    const portfolioCol = db.collection("portfolio_items");
    const socialCol = db.collection("social_links");

    const [aboutCount, skillsCount, portfolioCount, socialCount] = await Promise.all([
      aboutCol.countDocuments(),
      skillsCol.countDocuments(),
      portfolioCol.countDocuments(),
      socialCol.countDocuments(),
    ]);

    const inserted = { about_me: 0, skills: 0, portfolio_items: 0, social_links: 0 };

    // About Me: selalu reset lalu seed penuh agar profile + education + experience + organization semua ter-input
    await aboutCol.deleteMany({});
    const aboutResult = await aboutCol.insertMany(DEFAULT_ABOUT_ME);
    inserted.about_me = aboutResult.insertedCount;
    // Skills: reset lalu seed penuh agar struktur baru (duration, relatedProjects, images) ter-input
    await skillsCol.deleteMany({});
    const skillsResult = await skillsCol.insertMany(DEFAULT_SKILLS);
    inserted.skills = skillsResult.insertedCount;
    // Portfolio: reset lalu seed penuh agar gambar dari DB (images array)
    await portfolioCol.deleteMany({});
    const portfolioResult = await portfolioCol.insertMany(DEFAULT_PORTFOLIO);
    inserted.portfolio_items = portfolioResult.insertedCount;
    if (socialCount === 0) {
      const result = await socialCol.insertMany(DEFAULT_SOCIAL_LINKS);
      inserted.social_links = result.insertedCount;
    }

    return NextResponse.json({ ok: true, inserted });
  } catch (err) {
    console.error("migrate POST", err);
    return NextResponse.json({ error: "Migration failed" }, { status: 500 });
  }
}
