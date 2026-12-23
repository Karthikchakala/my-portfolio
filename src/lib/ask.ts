import { projectBySlug, projects, studies } from "@/data/projects";
import { domains, record, resumes, site } from "@/data/site";
import { alsoUsed, projectsUsing, stackGroups } from "@/data/stack";
import type { Project } from "@/data/types";

/**
 * Answers questions from the site's own data. There is no language model and no network
 * request: every sentence below is either written here or already published on a page.
 */
export interface Reply {
  text: string;
  points?: string[];
  links?: { label: string; href: string }[];
  /** Follow-up questions offered under the answer. */
  next?: string[];
  /** Project the answer was about, so "what are its limits?" works next. */
  topic?: string;
  action?: "clear" | "motion";
}

export const STARTERS = ["Which projects use AI?", "What can Karthik do with AWS?", "Tell me about the miRNA research", "How do I get in touch?"];

const clean = (s: string) =>
  ` ${s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/(\w)\.(?=\w)/g, "$1").replace(/[^a-z0-9+#]+/g, " ").trim()} `;

const has = (q: string, ...words: string[]) => words.some((w) => q.includes(` ${w} `));
/** Matches the start of a word, so "limit" also finds "limits" and "limitations". */
const starts = (q: string, ...stems: string[]) => stems.some((w) => q.includes(` ${w}`));

const aliases: Record<string, string[]> = {
  deskline: ["helpdesk", "help desk", "service desk"],
  cloudbox: ["cloud box", "cloud storage", "file storage"],
  cloudcampus: ["cloud campus", "college management", "college system"],
  "mirna-disease": ["mirna", "mirnas", "microrna", "micrornas", "hgnn", "dual hgnn", "hypergraph"],
  "virtualization-lab": ["virtualization", "virtualisation", "kvm", "virtualbox", "lxc"],
  "farm-to-home": ["farmtohome", "farm", "farmers", "marketplace"],
  hospify: ["hospital"],
  "course-platform": ["online courses", "course site"],
};
const projectNames = projects.map((p) => [p, [clean(p.name), clean(p.slug), ...(aliases[p.slug] ?? []).map(clean)]] as const);

const techAliases: Record<string, string[]> = {
  aws: ["amazon", "ec2", "lambda", "s3", "cognito", "rds"],
  gnn: ["gnn", "gnns", "graphsage", "graph neural"],
  llm: ["llm", "llms", "language model", "language models", "genai", "generative ai"],
  postgresql: ["postgres"],
  nodejs: ["node"],
  nextjs: ["next js"],
  javascript: ["js"],
  typescript: ["ts"],
  xai: ["explainability", "explainable"],
  rest: ["rest", "api", "apis"],
  jwt: ["jwt"],
  prometheus: ["prometheus", "grafana", "monitoring"],
  minio: ["minio"],
  socketio: ["sockets", "websocket", "websockets"],
  "github-actions": ["ci", "cicd"],
};
const techs = stackGroups.flatMap((g) => g.items.map((t) => ({ ...t, group: g.name, names: [clean(t.label), ...(techAliases[t.id] ?? []).map(clean)] })));

const link = (p: Project) => ({ label: p.name, href: `/work/${p.slug}` });
const line = (p: Project) => `${p.name}: ${p.kicker}`;
const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

function aboutProject(p: Project, q: string): Reply {
  const links = [link(p)];
  const ask = (...w: string[]) => w.map((x) => `${x} ${p.name}?`);
  const base = { links, topic: p.slug };

  if (starts(q, "limit", "weak", "drawback", "shortcoming", "problem with", "not do"))
    return { ...base, text: `What ${p.name} does not do:`, points: p.limits, next: ask("What are the results of", "What was hard about") };
  if (starts(q, "why", "choice", "choose", "chose", "decision", "trade"))
    return { ...base, text: `The main decisions behind ${p.name}:`, points: p.choices.map((c) => `${c.pick}. ${c.why}`), next: ask("How does it work:", "What are the limits of") };
  if (starts(q, "challenge", "hard", "difficult", "struggle", "obstacle"))
    return { ...base, text: `The hard parts of ${p.name}:`, points: p.challenges.map((c) => `${c.title}. ${c.body}`), next: ask("What are the results of", "Why these choices in") };
  if (starts(q, "result", "metric", "score", "perform", "accura", "auc", "outcome", "achiev", "impact"))
    return { ...base, text: `Recorded results for ${p.name}:`, points: p.results, next: ask("What are the limits of", "How does it work:") };
  if (starts(q, "stack", "tech", "built with", "tools", "language", "framework"))
    return { ...base, text: `${p.name} is built with ${list(p.stack.map((t) => techs.find((x) => x.id === t)?.label ?? t))}.`, next: ask("How does it work:", "Why these choices in") };
  if (starts(q, "how does", "how it work", "architect", "work inside", "flow", "pipeline"))
    return { ...base, text: p.solution, points: p.arch.trace.steps.map((s) => s.text), next: ask("What was hard about", "What are the results of") };
  if (starts(q, "role", "team", "contribut", "alone", "solo", "who built", "who made"))
    return { ...base, text: `${p.role}. Dates: ${p.period}.`, next: ask("What are the results of", "How does it work:") };
  if (starts(q, "when", "date", "period", "how long"))
    return { ...base, text: `${p.name}: ${p.period}.`, next: ask("What are the results of") };
  if (starts(q, "code", "repo", "github", "source", "live", "demo", "deploy", "online", "url"))
    return { ...base, text: p.deployment, links: [...(p.live ? [{ label: "Live site", href: p.live }] : []), { label: "Code on GitHub", href: p.repo }, link(p)] };
  if (starts(q, "feature", "what can it"))
    return { ...base, text: `What ${p.name} includes:`, points: p.features, next: ask("How does it work:", "What are the limits of") };
  return { ...base, text: p.summary, points: p.results.slice(0, 2), next: ask("How does it work:", "What was hard about", "What are the limits of") };
}

const FIELDS: { name: string; words: string[]; match: (p: Project) => boolean }[] = [
  { name: "AI and machine learning", words: ["ai", "ml", "machine learning", "artificial intelligence", "deep learning"], match: (p) => p.categories.includes("AI / ML") },
  { name: "research", words: ["research", "papers"], match: (p) => p.categories.includes("Research") },
  { name: "cloud and DevOps", words: ["cloud", "devops", "infrastructure"], match: (p) => p.categories.includes("Cloud / DevOps") },
  { name: "real-time", words: ["real time", "realtime", "chat"], match: (p) => p.categories.includes("Real-Time") },
  { name: "full-stack", words: ["full stack", "fullstack", "web"], match: (p) => p.categories.includes("Full-Stack") },
  { name: "backend", words: ["backend", "back end", "server"], match: (p) => p.categories.includes("Backend") },
];

/** Everything published about the work, in pieces small enough to quote. */
const passages = [
  ...projects.flatMap((p) =>
    [p.summary, p.problem, p.solution, ...p.arch.trace.steps.map((s) => s.text), ...p.features, ...p.results, ...p.limits, ...p.choices.map((c) => `${c.pick}. ${c.why}`), ...p.challenges.map((c) => `${c.title}. ${c.body}`)].map((text) => ({ text, from: p })),
  ),
  ...domains.flatMap((d) => d.items.map((i) => ({ text: `${i.name}: ${i.note}. See ${i.proof.label}.`, from: undefined }))),
].map((x) => ({ ...x, words: new Set(clean(`${x.text} ${x.from?.name ?? ""}`).trim().split(" ").map(stem)) }));

const STOP = new Set("a an and any are as at be been by can could did do does for from get give had has have how i in is it its karthik know me my of on or please show tell than that the their them there they this to handle prevent deal ensure use used uses using was what when where which who why will with work works would you your about project projects".split(" "));

function stem(w: string) {
  return w.length > 4 ? w.replace(/(ations?|ages?|ings?|ions?|ed|es|s)$/, "") : w;
}

function search(q: string): Reply | undefined {
  const words = [...new Set(q.trim().split(" ").filter((w) => w.length > 1 && !STOP.has(w)).map(stem))];
  if (!words.length) return;
  const weight = words.map((w) => {
    const n = passages.filter((p) => p.words.has(w)).length;
    return n ? Math.log(1 + passages.length / n) : 0;
  });
  // Most of what was asked has to be on the page, or the honest answer is that it is not here.
  if (weight.filter(Boolean).length / words.length < 0.6) return;
  const total = weight.reduce((a, b) => a + b, 0);
  const best = passages
    .map((p) => ({ ...p, score: words.reduce((s, w, i) => s + (p.words.has(w) ? weight[i]! : 0), 0) / total }))
    .filter((p) => p.score >= 0.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
  if (!best.length) return;
  const from = [...new Set(best.flatMap((b) => (b.from ? [b.from] : [])))];
  return {
    text: "The closest passages on this site:",
    points: best.map((b) => (b.from ? `${b.from.name}: ${b.text}` : b.text)),
    links: from.map(link),
    topic: from[0]?.slug,
  };
}

const contact: Reply = {
  text: "Karthik is open to software engineering internships and to backend, full-stack and AI/ML roles. Email is the best way to reach out, or use the contact form.",
  links: [{ label: site.email, href: `mailto:${site.email}` }, { label: "Contact form", href: "/#contact" }, { label: "LinkedIn", href: site.linkedin }],
  next: ["Show me the résumés", "Which projects use AI?"],
};

export function ask(raw: string, topic?: string): Reply {
  const q = clean(raw);
  const short = q.trim().split(" ").length <= 4;

  if (q.trim() === "clear") return { text: "", action: "clear" };
  if (has(q, "motion", "animation", "animations") && short) return { text: "", action: "motion" };
  if (has(q, "help", "commands") || starts(q, "what can you", "what can i ask", "who are you", "are you ai", "are you a bot", "are you real"))
    return {
      text: "I am a guide to this site. I look up answers in its case studies, skills, education and résumés, and I say so when something is not here. You can ask about:",
      points: ["A project: how it works, why it was built that way, results, limits", "A technology, for example PostgreSQL or PyTorch", "Education, certificates, résumés and contact details", "Type motion to pause or play the animations, or clear to start again"],
      next: STARTERS,
    };
  if (short && has(q, "hi", "hello", "hey", "hii", "namaste", "good morning", "good evening")) return { text: "Hello. What would you like to know about Karthik’s work?", next: STARTERS };
  if (short && has(q, "thanks", "thank", "thankyou", "bye", "great", "ok", "okay", "cool")) return { text: "You are welcome. Anything else?", next: STARTERS.slice(0, 2) };

  const named = projectNames.filter(([, names]) => names.some((n) => q.includes(n))).map(([p]) => p);
  if (named.length > 1)
    return { text: "Here they are side by side:", points: named.map((p) => `${line(p)}. ${p.results[0]}.`), links: named.map(link) };
  if (named[0]) return aboutProject(named[0], q);

  const study = studies.find((s) => q.includes(clean(s.name)) || (s.name === "Studify" ? has(q, "studify") : starts(q, "stegano")));
  if (study) return { text: `${study.name}. ${study.what} ${study.credit}.`, links: [{ label: "Where it is listed", href: "/#studies" }] };

  const last = topic ? projectBySlug(topic) : undefined;
  if (last && has(q, "it", "its", "this", "that", "these") && !has(q, "karthik", "site")) return aboutProject(last, q);

  // Personal questions go to Karthik, not to a passage that happens to share a word.
  if (starts(q, "salar", "ctc", "stipend", "relocat", "notice period", "phone", "birth", "religio", "married", "girlfriend") || has(q, "age", "old", "pay", "home address", "caste", "family"))
    return { text: "That is not on this site. Karthik can answer it directly.", links: contact.links };
  if (has(q, "work at", "worked at", "work for", "worked for", "working at", "working for")) return ask("internships");
  if (starts(q, "contact", "email", "mail", "reach", "hire", "hiring", "available", "availability", "linkedin", "get in touch", "open to", "message")) return contact;
  if (starts(q, "resume", "cv", "curriculum"))
    return {
      text: "There are two résumés, one for each kind of role.",
      points: Object.values(resumes).map((r) => `${r.title}: ${r.lead}`),
      links: Object.values(resumes).map((r) => ({ label: `${r.title} (PDF)`, href: r.file })),
    };
  if (starts(q, "certif", "nptel", "hackathon", "course complet"))
    return {
      text: "Certificates shown on this site:",
      points: [...record.certificates.map((c) => `${c.what}, ${c.by}. ${c.grade}.`), `${record.alsoCertified}.`],
      links: [{ label: "See the certificates", href: "/#education" }],
    };
  if (starts(q, "educat", "college", "degree", "universit", "cgpa", "gpa", "school", "stud", "graduat", "iiit", "jee", "coursework"))
    return {
      text: "Education:",
      points: [...record.stages].reverse().map((s) => `${s.title}, ${s.where}. ${s.score}, ${s.when}.`),
      links: [{ label: "Academic journey", href: "/#education" }],
      next: ["Which certificates?", "Tell me about the miRNA research"],
    };
  if (starts(q, "intern", "job", "employ", "work experience", "experience", "compan"))
    if (!techs.some((t) => t.names.some((n) => q.includes(n))))
      return { text: "This site does not list any employment. It covers eight projects, from course and team work to faculty-guided research. Karthik is open to internships and entry-level roles.", links: contact.links, next: ["List the projects", "How do I get in touch?"] };

  const tech = techs.filter((t) => t.names.some((n) => q.includes(n)) && (t.id !== "c" || has(q, "c language", "in c", "c programming", "use c")));
  if (tech.length) {
    const used = [...new Set(tech.flatMap((t) => projectsUsing(t.id)))];
    return {
      text: `${list(tech.map((t) => t.label))} ${tech.length > 1 ? "appear" : "appears"} in ${used.length === 1 ? "one project" : `${used.length} projects`}:`,
      points: used.map(line),
      links: used.slice(0, 4).map(link),
      topic: used.length === 1 ? used[0]!.slug : undefined,
      next: used.slice(0, 2).map((p) => `How does it work: ${p.name}?`),
    };
  }
  const also = alsoUsed.find((a) => a.items.split(", ").some((i) => q.includes(clean(i))));
  if (also) return { text: `That is on Karthik’s résumé (${also.name.toLowerCase()}: ${also.items}), but none of the public projects show it.`, links: [{ label: "Skills", href: "/#stack" }] };

  const field = FIELDS.find((f) => f.words.some((w) => q.includes(clean(w))));
  if (field) {
    const hits = projects.filter(field.match);
    return { text: `${hits.length} ${field.name} projects:`, points: hits.map(line), links: hits.slice(0, 4).map(link), next: hits.slice(0, 2).map((p) => `What are the results of ${p.name}?`) };
  }
  if (starts(q, "skill", "stack", "tech", "tools", "language"))
    return { text: "Skills that can be checked in a public project:", points: stackGroups.map((g) => `${g.name}: ${g.items.map((t) => t.label).join(", ")}`), links: [{ label: "Skills section", href: "/#stack" }] };
  if (starts(q, "github", "code", "repo", "source")) return { text: "All public code is on GitHub, and the map on this page shows what is inside each repository.", links: [{ label: "GitHub profile", href: site.github }, { label: "Inside the code", href: "/#github" }] };
  if (starts(q, "best", "strongest", "favourite", "favorite", "impress", "start with"))
    return { text: "The four projects in Selected work are a good start.", links: ["farm-to-home", "cloudcampus", "mirna-disease", "deskline"].flatMap((s) => projectBySlug(s) ?? []).map(link) };
  if (has(q, "projects", "project", "work", "built", "portfolio") && !starts(q, "salary", "phone", "address"))
    return { text: "Eight projects have a full case study:", points: projects.map(line), links: [{ label: "All projects", href: "/#projects" }], next: ["Which projects use AI?", "Which projects use the cloud?"] };
  if (starts(q, "who is", "who s", "about karthik", "about you", "tell me about yourself", "about him", "about her", "about them", "introduc", "summary"))
    return { text: "Karthik Chakala is a B.Tech computer science student at IIIT Kurnool (2023 – 2027) who builds backend and full-stack systems and researches graph neural networks.", links: [{ label: "About", href: "/#about" }], next: STARTERS.slice(0, 3) };

  return search(q) ?? {
    text: "I could not find that on this site, so I will not guess. Try a project, a technology or education, or ask Karthik directly.",
    links: contact.links!.slice(0, 2),
    next: STARTERS.slice(0, 3),
  };
}
