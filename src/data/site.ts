export const site = {
  name: "Karthik Chakala",
  url: "https://karthik-chakala.vercel.app",
  title: "Karthik Chakala, software and AI/ML engineer",
  description:
    "Karthik Chakala builds backend and full-stack systems and researches graph neural networks. Eight case studies with architecture, results and limits. B.Tech CSE, IIIT Kurnool.",
  email: "karthikc11105@gmail.com",
  github: "https://github.com/Karthikchakala",
  githubUser: "Karthikchakala",
  linkedin: "https://www.linkedin.com/in/chakala-karthik-5a9695378",
};

export const resumes = {
  systems: {
    title: "Software engineer",
    file: "/Karthik_FS_Resume.pdf",
    preview: "/images/resume-fs.webp",
    size: "92 KB",
    lead: "Backend, full-stack and cloud work.",
    covers: ["Farm to Home, CloudCampus, Hospify", "System design, APIs, databases", "Node.js, React, PostgreSQL, AWS"],
  },
  research: {
    title: "AI/ML engineer",
    file: "/Karthik_AIML_resume.pdf",
    preview: "/images/resume-ai.webp",
    size: "68 KB",
    lead: "Models, retrieval and research.",
    covers: ["miRNA–disease prediction, RAG", "Graph networks, embeddings", "Python, PyTorch, LangChain"],
  },
} as const;

export const intro = "Software engineer and machine learning researcher";

export const sides = [
  { title: "Software", body: "APIs, databases and cloud infrastructure, and the web applications that run on them." },
  { title: "AI and research", body: "Graph neural networks for biology, and language-model agents that cite their sources." },
];

/** Projects shown on the laptop. Every figure repeats a result in projects.ts. */
export const showcase = [
  { slug: "farm-to-home", claim: "Local farms, selling straight to nearby homes.", facts: [{ value: "163", label: "API routes, from orders to live chat" }, { value: "5", label: "workspaces, one for each kind of user" }] },
  { slug: "cloudcampus", claim: "A college, run on managed AWS services.", facts: [{ value: "166", label: "automated tests reported passing" }, { value: "17", label: "models in the database schema" }] },
  { slug: "mirna-disease", claim: "Predictions for molecules the model has never seen.", facts: [{ value: "0.835", label: "ROC-AUC on unseen microRNAs and diseases, over five seeds" }, { value: "93.75%", label: "of tested pairs depended on the target genes ranked highest" }] },
  { slug: "deskline", claim: "Answers with sources. Refuses when it should.", facts: [{ value: "10 of 10", label: "evaluation questions passed" }, { value: "<40 ms", label: "to block each injection attempt" }] },
];

interface Capability {
  name: string;
  note: string;
  proof: { label: string; href: string };
}

export const domains: { plate: "systems" | "research"; title: string; lead: string; items: Capability[] }[] = [
  {
    plate: "systems",
    title: "Software engineering",
    lead: "Web applications, APIs and the infrastructure behind them.",
    items: [
      { name: "Full-stack development", note: "Role-based products from schema to screen", proof: { label: "Hospify", href: "/work/hospify" } },
      { name: "Backend engineering", note: "Queues, caching and versioned storage", proof: { label: "CloudBox", href: "/work/cloudbox" } },
      { name: "API architecture", note: "Authorization at the edge and in the app", proof: { label: "CloudCampus", href: "/work/cloudcampus" } },
      { name: "Database design", note: "Least-privilege roles and constraints", proof: { label: "Deskline", href: "/work/deskline" } },
      { name: "Real-time systems", note: "Chat and calls on Socket.IO and WebRTC", proof: { label: "Farm to Home", href: "/work/farm-to-home" } },
      { name: "Cloud infrastructure", note: "Cognito, RDS, Lambda and S3, wired by hand", proof: { label: "CloudCampus", href: "/work/cloudcampus" } },
      { name: "System design", note: "Failure isolation, tested by stopping services", proof: { label: "CloudBox", href: "/work/cloudbox" } },
    ],
  },
  {
    plate: "research",
    title: "AI and research",
    lead: "Models, retrieval systems and how they are evaluated.",
    items: [
      { name: "Graph neural networks", note: "GraphSAGE with dual hypergraphs", proof: { label: "miRNA–Disease Dual-HGNN", href: "/work/mirna-disease" } },
      { name: "Bioinformatics", note: "miRTarBase, Reactome and MeSH in one model", proof: { label: "miRNA–Disease Dual-HGNN", href: "/work/mirna-disease" } },
      { name: "Machine and deep learning", note: "Leak-free splits, nnPU learning", proof: { label: "miRNA–Disease Dual-HGNN", href: "/work/mirna-disease" } },
      { name: "Explainable AI", note: "Explanations checked by removing them", proof: { label: "miRNA–Disease Dual-HGNN", href: "/work/mirna-disease" } },
      { name: "NLP and LLM agents", note: "Tool use with limited privileges", proof: { label: "Deskline", href: "/work/deskline" } },
      { name: "RAG applications", note: "Citations, thresholds and refusals", proof: { label: "Deskline", href: "/work/deskline" } },
      { name: "Computer vision", note: "A study of deep steganography", proof: { label: "Study notes", href: "/#studies" } },
    ],
  },
];

export const record = {
  /** `at` is a point on the curve in Education.tsx; `side` is where the words go, clear of the line. */
  stages: [
    { stage: "Foundations", title: "Secondary Education", where: "Chaitanya Academy", focus: "Mathematics & Science fundamentals", score: "96.8%", when: "2021", at: [170, 350], side: "below" },
    { stage: "Specialization", title: "Intermediate (MPC)", where: "Amaravathi College", focus: "Advanced Physics & Mathematics", score: "97.4 Percentile (JEE)", when: "2023", at: [500, 235], side: "above" },
    { stage: "Engineering", title: "B.Tech in CSE", where: "IIIT Kurnool", focus: "Data Structures, Backend Systems, DBMS", score: "8.4 CGPA", when: "2023 – 2027", at: [850, 330], side: "below" },
  ] as const,
  coursework: ["Data Structures and Algorithms", "Operating Systems", "Database Management Systems", "Computer Networks", "Object-Oriented Programming"],
  /** Exported from the original PDFs. `grade` is what the certificate itself says. */
  certificates: [
    { by: "NPTEL, IIT Madras", what: "Introduction to Large Language Models", grade: "Elite, 78%", image: "/images/certificates/nptel-llm.webp" },
    { by: "NPTEL, IIT Kharagpur", what: "Cloud Computing", grade: "Elite, 82%", image: "/images/certificates/nptel-cloud.webp" },
    { by: "NPTEL, IIIT Delhi", what: "Human Computer Interaction", grade: "Elite, 97%", image: "/images/certificates/nptel-hci.webp" },
    { by: "42 Learn and ASSOCHAM", what: "AI BUILD 2026 Hackathon", grade: "Level II participant", image: "/images/certificates/ai-build-2026.webp" },
  ],
  /** Named on the résumés; no certificate file on hand. */
  alsoCertified: "Python, C and Linux, IIT Bombay",
};
