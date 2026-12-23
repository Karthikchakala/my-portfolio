import { projects } from "./projects";

export interface Tech {
  id: string;
  label: string;
}

/** Skills that can be opened and read in at least one public repository. */
export const stackGroups: { name: string; items: Tech[] }[] = [
  {
    name: "Languages",
    items: [
      { id: "python", label: "Python" },
      { id: "typescript", label: "TypeScript" },
      { id: "javascript", label: "JavaScript" },
      { id: "c", label: "C" },
    ],
  },
  {
    name: "Data",
    items: [
      { id: "postgresql", label: "PostgreSQL" },
      { id: "supabase", label: "Supabase" },
      { id: "prisma", label: "Prisma" },
      { id: "redis", label: "Redis" },
      { id: "minio", label: "MinIO / S3 API" },
      { id: "sqlite", label: "SQLite" },
      { id: "pgvector", label: "pgvector" },
      { id: "faiss", label: "FAISS" },
    ],
  },
  {
    name: "Backend",
    items: [
      { id: "nodejs", label: "Node.js" },
      { id: "express", label: "Express" },
      { id: "fastapi", label: "FastAPI" },
      { id: "flask", label: "Flask" },
      { id: "rest", label: "REST APIs" },
      { id: "jwt", label: "JWT auth" },
      { id: "socketio", label: "Socket.IO" },
      { id: "webrtc", label: "WebRTC" },
      { id: "celery", label: "Celery" },
      { id: "node-cron", label: "node-cron" },
      { id: "razorpay", label: "Razorpay" },
    ],
  },
  {
    name: "Frontend",
    items: [
      { id: "react", label: "React" },
      { id: "nextjs", label: "Next.js" },
      { id: "tailwind", label: "Tailwind CSS" },
    ],
  },
  {
    name: "AI and ML",
    items: [
      { id: "pytorch", label: "PyTorch" },
      { id: "gnn", label: "Graph neural networks" },
      { id: "scikit-learn", label: "scikit-learn" },
      { id: "pandas", label: "pandas" },
      { id: "xai", label: "Explainable AI" },
      { id: "llm", label: "LLM applications" },
      { id: "rag", label: "RAG" },
      { id: "embeddings", label: "Embeddings" },
      { id: "langchain", label: "LangChain" },
      { id: "langgraph", label: "LangGraph" },
      { id: "mcp", label: "MCP" },
    ],
  },
  {
    name: "Cloud and tooling",
    items: [
      { id: "aws", label: "AWS" },
      { id: "docker", label: "Docker" },
      { id: "nginx", label: "Nginx" },
      { id: "github-actions", label: "GitHub Actions" },
      { id: "prometheus", label: "Prometheus, Grafana" },
      { id: "linux", label: "Linux" },
      { id: "statistics", label: "Benchmark statistics" },
    ],
  },
];

/** On my résumés, without a public repository to point at. */
export const alsoUsed = [
  { name: "Languages", items: "C++, Java, SQL" },
  { name: "Frontend", items: "Redux" },
  { name: "Databases", items: "MongoDB, MySQL, Oracle DB" },
  { name: "Tools", items: "Git, GitHub, Postman, Jupyter" },
  { name: "Engineering", items: "High- and low-level design, SOLID, design patterns, UML, caching, API design" },
];

export const techLabel: Record<string, string> = Object.fromEntries(
  stackGroups.flatMap((g) => g.items.map((t) => [t.id, t.label])),
);

export const projectsUsing = (tech: string) => projects.filter((p) => p.stack.includes(tech));
