import type { Project } from "./types";

const gh = (name: string) => `https://github.com/Karthikchakala/${name}`;

/**
 * Every claim here was checked against the repository it links to.
 * Provenance notes live in docs/PROJECT_INVENTORY.md.
 */
export const projects: Project[] = [
  {
    slug: "deskline",
    name: "Deskline",
    kicker: "HR and IT helpdesk agent",
    plate: "both",
    categories: ["AI / ML", "Backend"],
    status: "Completed",
    period: "Dec 2026",
    lastCommit: "2026-12-22",
    role: "Solo, built to an assignment brief",
    summary:
      "An agent that answers policy questions with citations, looks up live employee records and opens tickets, by text or voice, without ever being handed raw database access.",
    problem:
      "A helpdesk agent needs two things that make language models dangerous: private data and the ability to act. A clever prompt should not be able to turn one into a leak.",
    solution:
      "Deskline assumes the model will be tricked and limits what that can achieve. Tools are typed and few, the database role cannot read sensitive columns, and guardrails run on the way in and on the way out.",
    stack: ["python", "fastapi", "langgraph", "rag", "mcp", "pgvector", "postgresql", "docker", "llm", "embeddings", "rest"],
    arch: {
      nodes: [
        { id: "ui", label: "Web UI", sub: "Text or voice", x: 0, y: 1, kind: "client" },
        { id: "stt", label: "Whisper", sub: "Speech to text", x: 0, y: 0, kind: "model" },
        { id: "guard", label: "Input guardrail", sub: "3 layers", x: 1, y: 1, kind: "service" },
        { id: "refuse", label: "Refusal", sub: "No model call", x: 1, y: 2, kind: "service" },
        { id: "router", label: "Agent router", sub: "LangGraph", x: 2, y: 1, kind: "model" },
        { id: "out", label: "Output guardrail", sub: "PII scrub", x: 2, y: 2, kind: "service" },
        { id: "rag", label: "Policy search", sub: "0.70 threshold", x: 3, y: 0, kind: "service" },
        { id: "mcp", label: "MCP server", sub: "5 typed tools", x: 3, y: 1, kind: "service" },
        { id: "vec", label: "pgvector", sub: "Policy chunks", x: 4, y: 0, kind: "store" },
        { id: "hr", label: "HR, IT tables", sub: "Read-only role", x: 4, y: 1, kind: "store" },
        { id: "tickets", label: "Tickets", sub: "Insert-only role", x: 4, y: 2, kind: "store" },
      ],
      edges: [
        ["ui", "stt"], ["ui", "guard"], ["guard", "refuse"], ["guard", "router"], ["router", "out"],
        ["router", "rag"], ["router", "mcp"], ["rag", "vec"], ["mcp", "hr"], ["mcp", "tickets"],
      ],
      trace: {
        title: "Follow “how much leave does E102 have?”",
        steps: [
          { at: "ui", text: "The question arrives as text or speech. Voice is transcribed and then takes exactly the same path, so it is not a way around the rules." },
          { at: "guard", text: "Pattern checks catch known injections, Presidio removes personal identifiers, and a small classifier rejects off-topic requests." },
          { at: "router", text: "The agent decides which tool can answer. Policy questions go to search, records go to the MCP server." },
          { at: "mcp", text: "It calls get_employee_leave_balance with a typed ID. There is no tool that accepts SQL." },
          { at: "hr", text: "The database role can read leave balances but has no grant on salary band, government ID or work email." },
          { at: "out", text: "The reply is scrubbed for personal data again before it is shown or spoken." },
        ],
      },
    },
    features: [
      "Answers cite the policy file and section they came from",
      "Says “not found” and offers a ticket when nothing clears the threshold",
      "Voice in and out through the same graph as text",
      "Swappable model, embedding and speech providers",
      "Starts with one docker compose command",
    ],
    choices: [
      { pick: "Column-level grants in PostgreSQL", why: "A prompt can be argued with. A missing database privilege cannot." },
      { pick: "MCP server as its own process", why: "The agent holds no database credentials for HR data, only a list of tools." },
      { pick: "Local embeddings", why: "A 384-dimension model on the CPU is enough for 28 policy chunks and uses no API quota." },
    ],
    challenges: [
      { title: "The threshold that let pet insurance through", body: "At 0.45, document headers scored 0.70 to 0.74 on questions the policies never answer. Dropping those header chunks and raising the threshold to 0.70 separated real matches (0.72 to 0.85) from unanswerable ones (0.57 to 0.69)." },
      { title: "Redacting without breaking lookups", body: "Default PII detection removed employee names and collided with IDs like E102. The entity list was narrowed and custom patterns added for PAN, Aadhaar, IFSC and spoken email addresses." },
    ],
    results: [
      "10 of 10 on its own evaluation set, covering retrieval, lookups, redaction, injection and refusal",
      "Both injection attempts blocked in under 40 ms with no model call",
    ],
    figure: {
      kind: "bars",
      title: "Refusing is cheap. Answering is not.",
      note: "Response time per evaluation question, in seconds.",
      source: "eval_results.json, run of 22 December 2026 on free-tier model APIs.",
      max: 40,
      digits: 2,
      groups: [
        {
          label: "Blocked",
          note: "Pattern checks stop injections before any model runs. Off-topic questions cost one small classifier call.",
          bars: [
            { label: "SQL injection", value: 0.035, lead: true },
            { label: "Prompt override", value: 0.038, lead: true },
            { label: "Off-topic", value: 1.484 },
          ],
        },
        {
          label: "Answered",
          note: "Real answers took 4 to 39 seconds. That is the next problem to solve.",
          bars: [
            { label: "Expense policy", value: 4.408 },
            { label: "Asset lookup", value: 5.149 },
            { label: "Password policy", value: 7.969 },
            { label: "Leave balance", value: 11.335 },
            { label: "Not in policy", value: 14.654 },
            { label: "PII redaction", value: 18.187 },
            { label: "Leave policy", value: 39.063, lead: true },
          ],
        },
      ],
    },
    limits: [
      "Ten questions is a smoke test, not a benchmark.",
      "Answers took between 4 and 39 seconds on free-tier APIs.",
      "Employees and policies are seeded sample data.",
    ],
    film: {
      kind: "video",
      sources: [{ src: "/films/deskline.mp4", type: "video/mp4" }],
      poster: "/films/deskline.webp",
      width: 2240,
      height: 1400,
      alt: "Deskline blocks a prompt injection, then answers a sick leave question with a citation",
      caption: "The real interface, replaying two answers recorded in the project's evaluation run. Response times are shortened.",
    },
    repo: gh("GoAified_Agent"),
    deployment: "No public deployment. Runs locally with Docker Compose.",
    related: ["mirna-disease", "farm-to-home"],
  },
  {
    slug: "cloudbox",
    name: "CloudBox",
    kicker: "Self-hosted cloud storage",
    plate: "systems",
    categories: ["Full-Stack", "Backend", "Cloud / DevOps"],
    status: "Academic project",
    period: "Sep – Oct 2026",
    lastCommit: "2026-10-06",
    role: "Two-person lab project",
    summary:
      "A private Google Drive on your own hardware: chunked uploads, file versions, share links and background processing, with the monitoring and recovery tooling to keep it running.",
    problem:
      "Uploading a file is easy. Surviving a dropped connection halfway through a 500 MB upload, a dead cache or a lost disk is not. Most student storage projects stop before that part.",
    solution:
      "CloudBox splits storage into small services behind one Nginx entry point, keeps the datastores on an internal network, and treats failure as a feature to be tested: caches can vanish, services can restart, and backups are restored into an isolated database to prove they work.",
    stack: ["python", "flask", "react", "postgresql", "redis", "celery", "minio", "docker", "nginx", "prometheus", "github-actions", "jwt", "rest"],
    arch: {
      nodes: [
        { id: "client", label: "Browser", sub: "React SPA", x: 0, y: 1, kind: "client" },
        { id: "nginx", label: "Nginx", sub: "Only public door", x: 1, y: 1, kind: "service" },
        { id: "api", label: "Flask API", sub: "JWT, 35 routes", x: 2, y: 1, kind: "service" },
        { id: "mon", label: "Prometheus", sub: "Grafana, alerts", x: 2, y: 2, kind: "external" },
        { id: "redis", label: "Redis", sub: "Cache and queue", x: 3, y: 0, kind: "store" },
        { id: "pg", label: "PostgreSQL", sub: "Metadata", x: 3, y: 1, kind: "store" },
        { id: "minio", label: "MinIO", sub: "File objects", x: 3, y: 2, kind: "store" },
        { id: "worker", label: "Celery worker", sub: "Thumbnails", x: 4, y: 1, kind: "service" },
        { id: "offsite", label: "Off-site S3", sub: "Backup bundles", x: 4, y: 2, kind: "external" },
      ],
      edges: [
        ["client", "nginx"], ["nginx", "api"], ["api", "redis"], ["api", "pg"], ["api", "minio"],
        ["api", "mon"], ["redis", "worker"], ["worker", "pg"], ["worker", "minio"], ["minio", "offsite"],
      ],
      trace: {
        title: "Follow a large upload",
        steps: [
          { at: "client", text: "The file is cut into 5 MB chunks and an upload session is opened, so a dropped connection costs one chunk instead of the whole file." },
          { at: "nginx", text: "Nginx is the only container on the public side of the application. The datastores sit on an internal bridge network." },
          { at: "api", text: "Flask checks the token, the session and the chunk number before accepting any bytes." },
          { at: "minio", text: "Each chunk is staged as its own object. On completion they are assembled and hashed with SHA-256." },
          { at: "pg", text: "A new version row is written. Older versions stay available to restore." },
          { at: "redis", text: "The cached file listing for that user is invalidated and a job goes on the queue." },
          { at: "worker", text: "Thumbnails and metadata are generated away from the request, so the upload returns without waiting." },
        ],
      },
    },
    features: [
      "Chunked, resumable uploads up to 500 MB",
      "File versioning, recycle bin and public share links",
      "Per-user isolation checked by tests",
      "Storage audit that compares database rows with stored objects",
      "Docker images published to Docker Hub, with a GitHub Actions test pipeline",
    ],
    choices: [
      { pick: "MinIO over the local filesystem", why: "The S3 API means the same code can point at AWS S3 or Cloudflare R2 for off-site copies." },
      { pick: "Celery for media work", why: "Thumbnailing inside a request ties up a web worker. A queue moves the cost off the user's clock." },
      { pick: "Argon2id for passwords", why: "Login is deliberately slow, about 390 ms at the median, because that cost is what protects a leaked table." },
    ],
    challenges: [
      { title: "Losing the cache without losing the service", body: "Every Redis call goes through one cache service that catches connection errors and falls through to PostgreSQL. In the failure test, stopping Redis meant requests were served straight from the database, with no errors." },
      { title: "Proving that a backup is a backup", body: "The backup script can restore its own bundle into an isolated database and check hashes against the manifest. A tampered bundle is rejected by a test." },
    ],
    results: [
      "68 backend tests covering auth, uploads, sharing, caching and recovery",
      "7 of 7 failure-injection scenarios passed, including stopping Redis and restarting PostgreSQL",
      "Cached listings served at 110.9 requests/s with a 79.6 ms median at 10 concurrent clients",
    ],
    figure: {
      kind: "table",
      title: "What it costs to do each thing",
      note: "Login is slow on purpose. Everything a user repeats is fast.",
      source: "docs/phase8/PERFORMANCE_REPORT.md. Local containers, 2 to 10 concurrent clients.",
      head: ["Operation", "Requests/s", "Median", "p95"],
      rows: [
        ["Login (Argon2id)", "12.2", "388 ms", "516 ms"],
        ["File listing, cached", "110.9", "80 ms", "175 ms"],
        ["Analytics overview", "62.7", "74 ms", "92 ms"],
        ["File download", "88.5", "54 ms", "74 ms"],
        ["Chunked upload assembly", "5.4", "318 ms", "562 ms"],
      ],
    },
    limits: [
      "Benchmarks ran on a laptop at low concurrency. They describe behaviour, not capacity.",
      "Each datastore is a single instance, so there is recovery but no failover.",
    ],
    film: {
      kind: "stills",
      centred: true,
      frames: [
        { src: "/images/work/cloudbox-1.webp", width: 1868, height: 980, alt: "CloudBox storage analytics with counts of files, versions and sharing links", caption: "Storage analytics" },
        { src: "/images/work/cloudbox-2.webp", width: 1868, height: 980, alt: "CloudBox file list with upload area, versions and checksums", caption: "File manager with versions and checksums" },
        { src: "/images/work/cloudbox-3.webp", width: 1868, height: 980, alt: "Grafana dashboard with uptime, active files and cache throughput", caption: "Grafana dashboard reading the backend metrics" },
      ],
    },
    repo: gh("cloudbox"),
    deployment: "Self-hosted. Runs locally with Docker Compose.",
    related: ["cloudcampus", "virtualization-lab"],
  },
  {
    slug: "cloudcampus",
    name: "CloudCampus",
    kicker: "College management on AWS",
    plate: "systems",
    categories: ["Full-Stack", "Backend", "Cloud / DevOps"],
    status: "Academic project",
    period: "Aug – Sep 2026",
    lastCommit: "2026-09-03",
    role: "Two-person course project",
    summary:
      "Student, faculty and admin portals running on managed AWS services, with identity, storage and background work handed to the platform instead of rebuilt by hand.",
    problem:
      "A college system holds grades, attendance and submissions for people with very different rights. A faculty member should be able to grade their own course and nobody else's.",
    solution:
      "Cognito handles identity and API Gateway rejects unsigned requests before they reach a server. The Express API then checks ownership, not only role, so a valid faculty token still cannot touch another teacher's course.",
    stack: ["typescript", "react", "nodejs", "express", "postgresql", "prisma", "aws", "tailwind", "jwt", "rest"],
    arch: {
      nodes: [
        { id: "browser", label: "Browser", sub: "3 role portals", x: 0, y: 1, kind: "client" },
        { id: "site", label: "S3 website", sub: "Static React build", x: 1, y: 0, kind: "service" },
        { id: "gw", label: "API Gateway", sub: "JWT authorizer", x: 1, y: 1, kind: "service" },
        { id: "cognito", label: "Cognito", sub: "OAuth + PKCE", x: 1, y: 2, kind: "external" },
        { id: "cw", label: "CloudWatch", sub: "Logs and alarms", x: 2, y: 0, kind: "external" },
        { id: "ec2", label: "Express on EC2", sub: "Ownership rules", x: 2, y: 1, kind: "service" },
        { id: "lambda", label: "Lambda", sub: "Notify, remind", x: 2, y: 2, kind: "service" },
        { id: "s3", label: "Private S3", sub: "Submissions", x: 3, y: 0, kind: "store" },
        { id: "rds", label: "RDS PostgreSQL", sub: "Via Prisma", x: 3, y: 1, kind: "store" },
        { id: "sns", label: "SNS", sub: "Fan-out", x: 3, y: 2, kind: "external" },
      ],
      edges: [
        ["browser", "site"], ["browser", "gw"], ["browser", "cognito"], ["gw", "ec2"], ["ec2", "cw"],
        ["ec2", "s3"], ["ec2", "rds"], ["ec2", "lambda"], ["lambda", "sns"],
      ],
      trace: {
        title: "Follow a new assignment",
        steps: [
          { at: "browser", text: "A faculty member signs in. The app uses the authorization code flow with PKCE, so no client secret ships to the browser." },
          { at: "cognito", text: "Cognito checks the password and issues the tokens the rest of the system relies on." },
          { at: "gw", text: "The gateway's JWT authorizer answers 401 to anything unsigned before it reaches the server." },
          { at: "ec2", text: "Express checks that this person teaches this course. The wrong course gets a 403, even with a valid token." },
          { at: "s3", text: "The attachment goes to a private bucket and is only ever read through a link that expires in 15 minutes." },
          { at: "rds", text: "Prisma writes the assignment. Database credentials come from Secrets Manager at runtime and stay in memory." },
          { at: "lambda", text: "A function creates notifications for the enrolled students outside the request." },
          { at: "sns", text: "A summary is published to SNS. EventBridge runs a second function for due-date reminders." },
        ],
      },
    },
    features: [
      "Attendance, assignments, exams, results, events and announcements",
      "Presigned uploads and downloads for coursework and profile photos",
      "Admin monitoring page fed by CloudWatch",
      "Audit log of administrative actions",
      "17-model relational schema managed with Prisma migrations",
    ],
    choices: [
      { pick: "Cognito over hand-written auth", why: "Token rotation and key management are solved problems. The project's effort belongs in authorization." },
      { pick: "Authorize at the gateway and in the API", why: "The gateway proves who you are. Only the application knows which courses are yours." },
      { pick: "Lambda for notifications", why: "Publishing an assignment should not get slower as a class gets bigger." },
    ],
    challenges: [
      { title: "Running migrations without a password on disk", body: "Prisma's command line expects a DATABASE_URL. A small wrapper reads the secret through the server's IAM role, builds the connection string in memory and passes it to the migration process." },
      { title: "PKCE on a page without HTTPS", body: "New AWS accounts cannot create CloudFront distributions until verified, so the site ran on plain S3 hosting, where browsers disable the Web Crypto API. A JavaScript SHA-256 fallback kept the login flow working." },
    ],
    results: [
      "Deployed end to end on AWS in September 2026, with live 200 and 401 responses recorded in the project report",
      "166 automated tests reported passing across authorization, storage and role checks",
      "Course-ownership gaps in attendance and announcements found by audit tests and fixed",
    ],
    limits: [
      "The AWS environment has been shut down, so there is no public demo today.",
      "The API ran on one EC2 instance. Auto scaling was planned, not built.",
      "The frontend was served over HTTP because CloudFront was unavailable on the account.",
    ],
    film: {
      kind: "stills",
      whole: true,
      frames: [
        { src: "/images/work/cloudcampus-1.webp", width: 1873, height: 1053, alt: "CloudCampus student dashboard with courses, attendance and pending assignments", caption: "Student dashboard, with demo accounts" },
        { src: "/images/work/cloudcampus-2.webp", width: 1873, height: 1053, alt: "CloudCampus attendance page with a card per course", caption: "Attendance by course" },
        { src: "/images/work/cloudcampus-3.webp", width: 1873, height: 1053, alt: "CloudCampus admin dashboard with a chart of campus records", caption: "Admin dashboard" },
        { src: "/images/work/cloudcampus-4.webp", width: 1873, height: 1053, alt: "CloudCampus monitoring page with EC2, API Gateway, Lambda and RDS status", caption: "Monitoring page, reading CloudWatch" },
      ],
    },
    repo: gh("college-management-system"),
    deployment: "Deployed on AWS for the course. The environment is now offline.",
    related: ["cloudbox", "hospify"],
  },
  {
    slug: "mirna-disease",
    name: "miRNA–Disease Dual-HGNN",
    kicker: "Predicting links nobody has tested",
    plate: "research",
    categories: ["Research", "AI / ML"],
    status: "Research",
    period: "Since Sep 2026",
    lastCommit: "2026-09-22",
    role: "Three-person research project, faculty-guided",
    summary:
      "An inductive dual-hypergraph neural network that predicts which microRNAs are linked to which diseases, tested on the case that matters: molecules and diseases it has never seen.",
    problem:
      "Lab validation of one microRNA–disease link is slow and expensive, so models are used to rank candidates. Many report high scores because known links leak into the similarity features, or because untested pairs are treated as proven negatives.",
    solution:
      "The model starts from biology that exists before any disease link is known: the microRNA's sequence, its target genes and their Reactome pathways, and where the disease sits in MeSH. GraphSAGE and two hypergraphs combine these views, and training treats untested pairs as unlabeled.",
    stack: ["python", "pytorch", "gnn", "scikit-learn", "pandas", "xai"],
    arch: {
      nodes: [
        { id: "seq", label: "miRBase", sub: "3-mer sequences", x: 0, y: 0, kind: "store" },
        { id: "mirtar", label: "miRTarBase", sub: "Target genes", x: 0, y: 1, kind: "store" },
        { id: "mesh", label: "MeSH", sub: "Disease semantics", x: 0, y: 2, kind: "store" },
        { id: "graph", label: "Encoders", sub: "3 node types", x: 1, y: 1, kind: "service" },
        { id: "path", label: "Hypergraph 1", sub: "Reactome pathways", x: 2, y: 0, kind: "model" },
        { id: "sage", label: "GraphSAGE", sub: "6 relations", x: 2, y: 1, kind: "model" },
        { id: "dis", label: "Hypergraph 2", sub: "Disease groups", x: 2, y: 2, kind: "model" },
        { id: "pu", label: "nnPU loss", sub: "Training only", x: 3, y: 0, kind: "service" },
        { id: "fuse", label: "View attention", sub: "Weighs 3 views", x: 3, y: 1, kind: "model" },
        { id: "head", label: "Pair scorer", sub: "Link score", x: 4, y: 1, kind: "model" },
        { id: "xai", label: "Deletion test", sub: "Checks the reasons", x: 4, y: 2, kind: "service" },
      ],
      edges: [
        ["seq", "graph"], ["mirtar", "graph"], ["mesh", "graph"], ["graph", "path"], ["graph", "sage"], ["graph", "dis"],
        ["path", "fuse"], ["sage", "fuse"], ["dis", "fuse"], ["fuse", "head"], ["pu", "head"], ["head", "xai"],
      ],
      trace: {
        title: "Follow a microRNA with no known diseases",
        steps: [
          { at: "seq", text: "The molecule has no disease links, but its sequence is known. It is described by how often each three-letter fragment appears." },
          { at: "mirtar", text: "Its experimentally supported target genes are known too. Together these are the model's way in." },
          { at: "graph", text: "788 microRNAs, 374 diseases and 1,000 genes get features that never use a disease link." },
          { at: "path", text: "One hypergraph joins microRNAs that target genes in the same Reactome pathway, so a whole group is one edge." },
          { at: "dis", text: "The second joins diseases that belong together in MeSH." },
          { at: "sage", text: "GraphSAGE learns how to combine neighbours instead of memorising each node, so it can handle one it never trained on." },
          { at: "fuse", text: "Attention weighs the graph, hypergraph and similarity views. The original features also bypass the graph, which keeps training stable." },
          { at: "pu", text: "During training, an untested pair counts as unlabeled, not as a negative." },
          { at: "head", text: "A small network scores the pair." },
          { at: "xai", text: "The genes said to matter most are removed to see whether the score really falls." },
        ],
      },
    },
    features: [
      "Four test regimes, from familiar pairs to pairs where both sides are unseen",
      "No similarity feature is built from known disease links",
      "Repeated on ten splits, and on links first recorded from 2019 onwards",
      "A stricter test that matches how well studied each microRNA is",
    ],
    choices: [
      { pick: "Inductive over transductive", why: "A model that memorises each node has no answer for one with no history. That entity is the reason to build the model." },
      { pick: "Hypergraphs for pathways", why: "A pathway involves many genes at once. A hyperedge keeps that group whole instead of splitting it into pairs." },
      { pick: "Positive-unlabeled learning", why: "Treating untested pairs as negatives teaches the model that undiscovered links are false." },
    ],
    challenges: [
      { title: "Popular molecules made the test too easy", body: "Known pairs involve microRNAs with about 24 recorded target genes, against about 7 for randomly drawn pairs, so a model can score well by spotting well-studied molecules. When both groups are matched on target genes, ROC-AUC on unseen pairs falls from 0.833 to 0.673. Both numbers are reported." },
      { title: "Checking the explanation, not only drawing it", body: "For 96 test pairs, the five highest-ranked target genes were removed and compared with removing random target genes. The score fell further in 90 of them, or 93.75%. The same kind of test on single pathways showed no clear effect, so no pathway claims are made." },
    ],
    results: [
      "0.8348 ROC-AUC and 0.8230 AUPR on unseen microRNAs and diseases, averaged over five random seeds",
      "Positive deletion effect for 93.75% of the 96 pairs tested",
      "0.802 ROC-AUC on links first recorded from 2019 onwards",
    ],
    figure: {
      kind: "bars",
      title: "How far the score holds as the test gets harder",
      note: "ROC-AUC by what the model has seen before. Switch test to see what popularity was hiding.",
      source: "Project result files: five-seed summary, and ten-split benchmark with popularity matching.",
      max: 1,
      digits: 3,
      groups: [
        {
          label: "Five seeds",
          note: "The headline result. The bottom row hides both the microRNA and the disease during training.",
          bars: [
            { label: "Both seen", value: 0.8874 },
            { label: "New microRNA", value: 0.8786 },
            { label: "New disease", value: 0.8424 },
            { label: "Both new", value: 0.8348, lead: true },
          ],
        },
        {
          label: "Ten splits",
          note: "Repeated on ten different ways of hiding microRNAs and diseases. The pattern holds.",
          bars: [
            { label: "Both seen", value: 0.8898 },
            { label: "New microRNA", value: 0.87 },
            { label: "New disease", value: 0.8513 },
            { label: "Both new", value: 0.8331, lead: true },
          ],
        },
        {
          label: "Popularity matched",
          note: "The same ten splits, compared only with microRNAs that have a similar number of known target genes.",
          bars: [
            { label: "Both seen", value: 0.7634 },
            { label: "New microRNA", value: 0.7449 },
            { label: "New disease", value: 0.703 },
            { label: "Both new", value: 0.673, lead: true },
          ],
        },
      ],
    },
    limits: [
      "Simpler models are strong here. A version without the graph scores about the same on unseen pairs, and logistic regression does better on familiar ones.",
      "The public repository holds the first version, from September. The dual-hypergraph code and its results are not published yet.",
      "The later-links test uses today's databases filtered by date, not copies saved in 2019.",
      "Predicted links are candidates for the lab, not findings.",
    ],
    film: {
      kind: "stills",
      withArch: true,
      centred: true,
      frames: [
        { src: "/images/work/mirna-1.webp", width: 1600, height: 970, alt: "Drawing of the human microRNA miR-21 folded back on itself as a hairpin, with its active strand highlighted.", caption: "miR-21, drawn from its miRBase sequence. The fold is calculated, not measured." },
        { src: "/images/work/mirna-2.webp", width: 1600, height: 970, alt: "Network joining microRNAs to the cancers they have been linked to.", caption: "Recorded links between well-studied microRNAs and eight cancers, from HMDD v2.0." },
        { src: "/images/work/mirna-3.webp", width: 1600, height: 970, alt: "Grid of microRNAs against diseases, where lit squares are recorded links and dark squares are untested pairs.", caption: "Lit squares are recorded links in HMDD v2.0. The dark ones have no recorded link, which does not mean there is none." },
      ],
    },
    repo: gh("miRNA-disease-association-prediction"),
    deployment: "Research code. The public repository has the first version.",
    related: ["virtualization-lab", "deskline"],
  },
  {
    slug: "virtualization-lab",
    name: "Virtualization Lab",
    kicker: "Measuring KVM, VirtualBox and LXC",
    plate: "both",
    categories: ["Research", "Cloud / DevOps"],
    status: "Academic project",
    period: "Sep 2026",
    lastCommit: "2026-09-17",
    role: "Two-person lab project",
    summary:
      "A benchmarking suite that runs identical workloads on bare metal, two hypervisors and containers, and keeps the raw evidence behind every number it shows.",
    problem:
      "“Containers are faster than VMs” is repeated far more often than it is measured. Benchmarks also tend to hide failed runs and turn missing tools into zeros.",
    solution:
      "One runner drives the same C programs in all four environments, checks that they produced the same answer, and stores the command, exit code and raw output of every run. Missing data stays marked as missing.",
    stack: ["python", "c", "linux", "react", "typescript", "statistics"],
    arch: {
      nodes: [
        { id: "cfg", label: "Config", sub: "YAML", x: 0, y: 1, kind: "client" },
        { id: "runner", label: "Runner", sub: "One at a time", x: 1, y: 1, kind: "service" },
        { id: "host", label: "Bare metal", sub: "Baseline", x: 2, y: 0, kind: "external" },
        { id: "kvm", label: "KVM, VirtualBox", sub: "2 vCPU, 2 GB", x: 2, y: 1, kind: "external" },
        { id: "lxc", label: "LXC", sub: "Shared kernel", x: 2, y: 2, kind: "external" },
        { id: "collect", label: "Collector", sub: "Raw output kept", x: 3, y: 1, kind: "service" },
        { id: "valid", label: "Validator", sub: "Checks provenance", x: 4, y: 0, kind: "service" },
        { id: "stats", label: "Statistics", sub: "Mean, IQR, CV", x: 4, y: 1, kind: "model" },
        { id: "dash", label: "Dashboard", sub: "React", x: 4, y: 2, kind: "client" },
      ],
      edges: [
        ["cfg", "runner"], ["runner", "host"], ["runner", "kvm"], ["runner", "lxc"],
        ["host", "collect"], ["kvm", "collect"], ["lxc", "collect"],
        ["collect", "valid"], ["collect", "stats"], ["stats", "dash"],
      ],
      trace: {
        title: "Follow one measurement",
        steps: [
          { at: "cfg", text: "Problem size, iterations and seed are fixed in one file shared by every environment." },
          { at: "runner", text: "Environments run one after another with a pause between them, so they never compete for the CPU." },
          { at: "kvm", text: "The same C program runs inside the guest. A checksum confirms it did the same work as on the host." },
          { at: "collect", text: "Command, timestamp, exit code and raw output are stored together. Failed runs are kept." },
          { at: "valid", text: "Each displayed number is traced back to the raw output it came from." },
          { at: "stats", text: "Spread is reported next to the average, because here the spread is the finding." },
          { at: "dash", text: "The dashboard links each metric to its evidence." },
        ],
      },
    },
    features: [
      "CPU, memory, system call, scheduling and network workloads",
      "Checksums that verify equal work across environments",
      "Safety filter that refuses destructive disk commands",
      "Dashboard with drill-down from chart to raw output",
    ],
    choices: [
      { pick: "Custom C workloads", why: "Small, deterministic programs can be checksummed. A large benchmark suite is harder to prove equal." },
      { pick: "Append-only run log", why: "Deleting a bad run is a decision. The log makes sure it is a visible one." },
    ],
    challenges: [
      { title: "A CPU with two kinds of core", body: "The test laptop mixes performance and efficiency cores, and the scheduler moves work between them. That alone pushes CPU results to between 24% and 43% variation, more than the gap between platforms." },
      { title: "Counters the kernel would not share", body: "Ubuntu blocks hardware performance counters for normal users. Those metrics are recorded as unavailable, with the reason, and not estimated." },
    ],
    results: [
      "213 recorded runs: 188 successful, 21 unavailable, 4 failed and kept",
      "KVM matched bare metal on CPU throughput within the noise of the experiment",
      "System call latency within 3 ns across all four environments",
    ],
    figure: {
      kind: "ranges",
      title: "The spread is wider than the difference",
      note: "Bars run from the slowest to the fastest run. The marker is the mean.",
      source: "docs/FINAL_RESULTS.md. Intel i5-12450H, Ubuntu 24.04, 6 to 9 runs each.",
      metrics: [
        {
          label: "CPU", unit: "GFLOPS", digits: 2,
          rows: [
            { label: "Bare metal", min: 3.125, mean: 4.2367, max: 5.342 },
            { label: "KVM", min: 3.21, mean: 4.3474, max: 5.681 },
            { label: "VirtualBox", min: 1.782, mean: 3.2892, max: 4.654 },
            { label: "LXC", min: 2.541, mean: 3.6762, max: 4.892 },
          ],
        },
        {
          label: "Memory", unit: "MB/s", digits: 0,
          rows: [
            { label: "Bare metal", min: 3210, mean: 3827.65, max: 4320 },
            { label: "KVM", min: 3420, mean: 3814.28, max: 4210 },
            { label: "VirtualBox", min: 3310, mean: 3923.82, max: 4450 },
            { label: "LXC", min: 2750, mean: 3316.09, max: 3890 },
          ],
        },
        {
          label: "System calls", unit: "ns", digits: 1,
          rows: [
            { label: "Bare metal", min: 75.1, mean: 92.87, max: 134.2 },
            { label: "KVM", min: 81.4, mean: 92.85, max: 104.2 },
            { label: "VirtualBox", min: 80.2, mean: 94.63, max: 112.5 },
            { label: "LXC", min: 78.4, mean: 95.27, max: 115.1 },
          ],
        },
      ],
    },
    limits: [
      "One laptop, one CPU model and 6 to 9 runs per test. The results do not generalise to servers.",
      "Storage formats differ between platforms, so disk results are not directly comparable.",
    ],
    film: {
      kind: "stills",
      frames: [
        { src: "/images/work/virtualization-1.webp", width: 1900, height: 2160, alt: "Virtualization Lab dashboard overview with environment status and charts", caption: "Overview of all four environments" },
        { src: "/images/work/virtualization-2.webp", width: 1900, height: 1080, alt: "CPU benchmark page with a comparison table and two bar charts", caption: "CPU benchmark" },
        { src: "/images/work/virtualization-3.webp", width: 1900, height: 1080, alt: "Scheduling benchmark page with context switch latency by environment", caption: "Scheduling and context switching" },
      ],
    },
    repo: gh("virtualization"),
    deployment: "Lab tooling. Runs on a Linux host.",
    related: ["cloudbox", "mirna-disease"],
  },
  {
    slug: "farm-to-home",
    name: "Farm to Home",
    kicker: "Hyperlocal farm marketplace",
    plate: "both",
    categories: ["Full-Stack", "Backend", "Real-Time", "AI / ML"],
    status: "Completed",
    period: "Jan – Apr 2026",
    lastCommit: "2026-04-16",
    role: "Team of three",
    summary:
      "A marketplace that connects farmers with buyers inside their delivery radius, with subscriptions, live chat, expert calls and an assistant that answers from farming documents.",
    problem:
      "Small farmers sell through middlemen because reaching nearby buyers directly means running a shop, a delivery schedule and a payment system at the same time.",
    solution:
      "One platform with separate workspaces for farmers, customers, experts, dealers and admins. Distance decides who can order from whom, and recurring orders run on a schedule.",
    stack: ["javascript", "react", "nodejs", "express", "postgresql", "supabase", "socketio", "webrtc", "razorpay", "node-cron", "python", "fastapi", "langchain", "rag", "faiss", "llm", "embeddings", "jwt", "rest"],
    arch: {
      nodes: [
        { id: "react", label: "React app", sub: "5 workspaces", x: 0, y: 1, kind: "client" },
        { id: "sock", label: "Socket.IO", sub: "Chat, call setup", x: 1, y: 0, kind: "service" },
        { id: "express", label: "Express API", sub: "Rate limited", x: 1, y: 1, kind: "service" },
        { id: "rzp", label: "Razorpay", sub: "Payments", x: 1, y: 2, kind: "external" },
        { id: "rag", label: "RAG service", sub: "FastAPI", x: 2, y: 0, kind: "service" },
        { id: "db", label: "PostgreSQL", sub: "Supabase", x: 2, y: 1, kind: "store" },
        { id: "cron", label: "node-cron", sub: "Subscriptions", x: 2, y: 2, kind: "service" },
        { id: "faiss", label: "FAISS", sub: "Farming docs", x: 3, y: 0, kind: "store" },
        { id: "llm", label: "Llama 3.3 70B", sub: "Via Groq", x: 3, y: 1, kind: "model" },
      ],
      edges: [
        ["react", "sock"], ["react", "express"], ["express", "rzp"], ["express", "rag"], ["express", "db"],
        ["cron", "db"], ["rag", "faiss"], ["rag", "llm"],
      ],
      trace: {
        title: "Follow a weekly vegetable order",
        steps: [
          { at: "react", text: "A customer subscribes to a farmer's produce." },
          { at: "express", text: "The API authenticates the user and measures the distance with the haversine formula. Out of range means no order." },
          { at: "rzp", text: "Payment is created server-side and accepted only if the HMAC signature matches." },
          { at: "db", text: "Order, stock and subscription are written to PostgreSQL." },
          { at: "cron", text: "A daily job places the orders that are due. A second run at midnight catches any that were missed." },
          { at: "sock", text: "Farmer and customer can chat in real time. The same channel sets up WebRTC calls with experts." },
        ],
      },
    },
    features: [
      "Cart, orders, reviews, subscriptions and stock management",
      "Expert consultation over chat and WebRTC",
      "Assistant grounded in farming documents, using FAISS and MiniLM embeddings",
      "Pest identification from photos through an external plant API",
      "Separate rate limits for auth, search, orders and messages",
    ],
    choices: [
      { pick: "A separate Python service for the assistant", why: "The retrieval libraries live in Python. Keeping them out of the Node API lets each be deployed and restarted alone." },
      { pick: "Schedule plus a safety run", why: "A missed cron tick would mean a missed delivery, so due subscriptions are checked twice a day." },
    ],
    challenges: [
      { title: "Three people, one schema", body: "Farmer, customer and expert features landed in parallel and touched the same tables. My commits cover the farmer module, order tracking, real-time chat, the analytics dashboard and the document-grounded assistant." },
      { title: "Making the assistant quicker", body: "Later work on the chatbot went into cutting response time and the number of tokens sent per question." },
    ],
    results: [
      "Live frontend on Vercel",
      "163 route handlers across marketplace, chat, payments and farm tools",
    ],
    limits: [
      "A team project: I authored 23 of 220 commits in the shared repository.",
      "Some paths, including deep links opened directly, are not handled by the current deployment.",
      "Yield and profit estimates are planning aids and have not been validated in the field.",
    ],
    film: {
      kind: "video",
      sources: [{ src: "/films/farm.mp4", type: "video/mp4" }],
      poster: "/films/farm.webp",
      width: 2240,
      height: 1400,
      alt: "Farm to Home landing page over moving footage of rice fields",
      caption: "Recording of the live site, December 2026",
    },
    repo: gh("FarmToHome"),
    live: "https://farm-to-home-chi.vercel.app/",
    deployment: "Frontend live on Vercel.",
    related: ["hospify", "deskline"],
  },
  {
    slug: "hospify",
    name: "Hospify",
    kicker: "Hospital management system",
    plate: "systems",
    categories: ["Full-Stack", "Backend", "Real-Time"],
    status: "Completed",
    period: "Oct 2025 – Feb 2026",
    lastCommit: "2026-02-12",
    role: "Project lead, team of four",
    summary:
      "Appointments, records, billing, pharmacy and lab work in one system, with a separate view for each of the people who keep a hospital running.",
    problem:
      "A patient visit passes through reception, a doctor, the lab, the pharmacy and billing. When each keeps its own record, the patient ends up carrying the paperwork between them.",
    solution:
      "One schema shared by patient, doctor, admin and staff dashboards. Each role gets its own API surface, and reminders, chat and video visits are attached to the appointment they belong to.",
    stack: ["typescript", "nextjs", "react", "nodejs", "express", "supabase", "postgresql", "socketio", "webrtc", "razorpay", "node-cron", "tailwind", "jwt", "rest"],
    arch: {
      nodes: [
        { id: "peers", label: "Video visit", sub: "WebRTC peers", x: 0, y: 0, kind: "client" },
        { id: "next", label: "Next.js app", sub: "Role dashboards", x: 0, y: 1, kind: "client" },
        { id: "sock", label: "Socket.IO", sub: "Doctor chat", x: 1, y: 0, kind: "service" },
        { id: "api", label: "Express API", sub: "JWT by role", x: 1, y: 1, kind: "service" },
        { id: "cron", label: "3 cron jobs", sub: "Every minute", x: 1, y: 2, kind: "service" },
        { id: "cloud", label: "Cloudinary", sub: "Documents", x: 2, y: 0, kind: "external" },
        { id: "db", label: "PostgreSQL", sub: "Supabase", x: 2, y: 1, kind: "store" },
        { id: "mail", label: "Email", sub: "Nodemailer", x: 2, y: 2, kind: "external" },
        { id: "rzp", label: "Razorpay", sub: "Billing", x: 0, y: 2, kind: "external" },
      ],
      edges: [
        ["next", "peers"], ["next", "sock"], ["next", "api"], ["api", "cloud"], ["api", "db"],
        ["cron", "mail"], ["api", "rzp"], ["cron", "db"],
      ],
      trace: {
        title: "Follow a video appointment",
        steps: [
          { at: "next", text: "A patient picks a doctor and books a virtual slot." },
          { at: "api", text: "Middleware reads the role from the token, and the patient routes save the booking." },
          { at: "db", text: "The appointment joins the same record the doctor, lab and billing desks read from." },
          { at: "cron", text: "A job wakes every minute and looks for appointments starting in an hour." },
          { at: "mail", text: "Patients who opted in get a reminder email." },
          { at: "peers", text: "At the appointment, both browsers exchange an offer and answer through the API, then stream directly to each other." },
          { at: "sock", text: "Follow-up questions go to a chat room tied to that appointment, with its history stored." },
        ],
      },
    },
    features: [
      "Electronic medical records, prescriptions and lab requests",
      "In-person, video and home-visit appointments",
      "Pharmacy stock with expiry tracking",
      "Billing through Razorpay",
      "Audit log for administrators",
    ],
    choices: [
      { pick: "Routes split by role", why: "Patient, doctor, staff and admin endpoints live in separate folders, so a review of who can do what starts with a directory listing." },
      { pick: "Peer-to-peer video", why: "Media never passes through the server, which keeps hosting cheap and consultations off our disks." },
    ],
    challenges: [
      { title: "Reminders that arrive once", body: "A job that runs every minute will find the same appointment more than once. Sent reminders are remembered for five minutes to stop duplicates." },
      { title: "Video calls without a signalling server", body: "The two browsers find each other by polling REST endpoints for the offer, answer and network candidates. It is simple to host, at the cost of a slower start." },
    ],
    results: [
      "120 route handlers across patient, doctor, staff and admin areas",
      "Led a four-person team from planning through to a working build",
    ],
    limits: [
      "The earlier Vercel deployment is offline.",
      "Reminder memory lives in the process, so a restart at the wrong moment could send a duplicate.",
      "With only a public STUN server, calls can fail behind strict firewalls.",
    ],
    repo: gh("HospitalManagement"),
    deployment: "Previously on Vercel. Currently offline.",
    related: ["farm-to-home", "cloudcampus"],
  },
  {
    slug: "course-platform",
    name: "Course Platform",
    kicker: "Selling and tracking online courses",
    plate: "systems",
    categories: ["Full-Stack", "Backend"],
    status: "Completed",
    period: "Oct 2025",
    lastCommit: "2025-10-25",
    role: "Solo",
    summary:
      "An early full-stack build: courses, lessons, payments and progress tracking on Express and SQLite. Small enough to read in one sitting.",
    problem:
      "Taking payment for a course involves two systems that can disagree. The database has to end up with one enrolment for one successful payment.",
    solution:
      "Orders start as pending. Enrolment happens only after the payment signature is verified, and a unique constraint stops the same student enrolling twice.",
    stack: ["javascript", "react", "nodejs", "express", "sqlite", "razorpay", "jwt", "rest"],
    arch: {
      nodes: [
        { id: "react", label: "React app", sub: "Student, admin", x: 0, y: 0, kind: "client" },
        { id: "api", label: "Express API", sub: "22 routes", x: 1, y: 0, kind: "service" },
        { id: "db", label: "SQLite", sub: "6 tables", x: 2, y: 0, kind: "store" },
        { id: "rzp", label: "Razorpay", sub: "Test mode", x: 1, y: 1, kind: "external" },
      ],
      edges: [["react", "api"], ["api", "db"], ["api", "rzp"]],
      trace: {
        title: "Follow a course purchase",
        steps: [
          { at: "react", text: "A signed-in student chooses a course." },
          { at: "api", text: "The API refuses if they are already enrolled, then asks Razorpay for an order." },
          { at: "rzp", text: "The student pays, and Razorpay returns a payment ID with a signature." },
          { at: "api", text: "The signature is recomputed with HMAC-SHA256. A mismatch stops here." },
          { at: "db", text: "The order is marked successful and the enrolment row is created." },
        ],
      },
    },
    features: ["Student and admin roles with JWT", "Course and lesson management", "Lesson-level progress tracking", "Payment history"],
    choices: [
      { pick: "SQLite", why: "One file, no server and real foreign keys. The right size for a first version." },
    ],
    challenges: [
      { title: "Letting the database enforce the rules", body: "Roles, prices, lesson order and payment status are guarded by CHECK and UNIQUE constraints, so a bug in a route cannot store a state that makes no sense." },
    ],
    results: ["Complete purchase-to-enrolment flow in Razorpay test mode"],
    limits: [
      "The order amount is taken from the request. A production version must look the price up on the server.",
      "A rewrite of the frontend in Next.js was started and not finished.",
    ],
    repo: gh("course-mgmt-sys"),
    deployment: "No public deployment.",
    related: ["hospify", "cloudcampus"],
  },
];

/** Work that starts from someone else's code. Credited, and kept out of the project count. */
export const studies = [
  {
    name: "Studify",
    what: "A study assistant that answers from uploaded PDFs. It embeds text with MiniLM and images with CLIP, so a question can retrieve a diagram as well as a paragraph.",
    credit: "Adapted from RAG_study_helper_ai",
    creditUrl: "https://github.com/vighnesh2005/RAG_study_helper_ai",
    repo: gh("studify"),
  },
  {
    name: "Deep video steganography",
    what: "A study of hiding one video inside another with a pair of convolutional networks, after Baluja's 2017 paper. The repository holds a write-up and sample outputs, not training code.",
    credit: "Builds on public implementations of the paper",
    creditUrl: "https://papers.nips.cc/paper/6802-hiding-images-in-plain-sight-deep-steganography",
    repo: gh("Image-Steganography"),
  },
];

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);
