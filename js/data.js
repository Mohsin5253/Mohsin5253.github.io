/*
  All the content that changes often lives in this file.
  Only projects with a working live link are listed here.
  To add a project, copy one block in PROJECTS and edit it.

  cat:      'ml' | 'llm' | 'app'   (used by the filter buttons and the chart)
  featured: true shows the project as a large card at the top (keep it to 3)
  pipeline: the steps drawn as a flow diagram on a featured card
  links:    [{ label: 'Open live app', url: 'https://...' }]
*/

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'ml', label: 'Machine learning' },
  { id: 'llm', label: 'LLMs & agents' },
  { id: 'app', label: 'Data & web apps' },
];

const PROJECTS = [
  {
    title: 'JobPilot',
    kicker: 'Multi-agent AI job copilot',
    cat: 'llm',
    featured: true,
    badge: 'Live in production',
    metric: { value: '10', label: 'AI agents: nine specialists and one supervisor' },
    summary: 'A team of agents that finds real, currently open internships, scores how well each one fits you, tailors your resume and drafts outreach. Nothing is sent until you approve it.',
    pipeline: ['Live job boards', 'Fit scoring', 'Resume tailoring', 'Your approval', 'Application'],
    points: [
      'Agents are orchestrated with LangGraph and checkpointed in Postgres, behind a Python FastAPI backend.',
      'Human-in-the-loop approvals: you review each agent action before it runs.',
      'A guard reverts any resume rewrite that adds a skill, a claim or a number you do not have.',
    ],
    stack: ['Python', 'FastAPI', 'LangGraph', 'React', 'PostgreSQL', 'Vercel'],
    links: [
      { label: 'Open live app', url: 'https://frontend-omega-bay-58.vercel.app' },
      { label: 'Code', url: 'https://github.com/Mohsin5253/jobpilot' },
    ],
  },
  {
    title: 'SpendWise',
    kicker: 'Spending forecasts and finance tracking',
    cat: 'ml',
    featured: true,
    badge: 'Built at Tericsoft · Live',
    metric: { value: '14', label: 'forecasting algorithms compete on your own spending history' },
    summary: 'A personal finance tracker for India that imports bank statements, categorizes spending locally and forecasts what you will spend next.',
    pipeline: ['Statements and notifications', 'Normalize', 'Categorize', 'Deduplicate', 'Forecast'],
    points: [
      'Model Lab backtests 14 forecasting algorithms week by week, each seeing only earlier data, and keeps the one with the lowest error for each horizon.',
      'A daily loop checks yesterday\'s forecast against real spending and re-ranks the algorithms when they drift.',
      'Imports PDF and CSV statements, including scanned ones through OCR, and gives every category a confidence score and a reason.',
    ],
    stack: ['Next.js', 'FastAPI', 'PostgreSQL', 'Redis', 'Celery', 'Tesseract OCR'],
    links: [{ label: 'Open live app', url: 'https://spendwise-rho-flax.vercel.app' }],
  },
  {
    title: 'MineSafe Titan',
    kicker: 'Real-time mine safety platform',
    cat: 'ml',
    featured: true,
    badge: 'Live in production',
    metric: { value: '7', label: 'AI engines watching gas, heat and strata readings' },
    summary: 'An underground mine safety platform: a sensor rover streams readings to a real-time command center that predicts breaches before they happen.',
    pipeline: ['ESP32-S3 rover', 'Validation', 'Risk', 'Anomaly detection', 'Forecast', 'Alarms', 'Playbooks'],
    points: [
      'Each reading passes through validation, risk scoring, anomaly detection, forecasting and sensor-health checks before it can raise an alarm.',
      'The React console updates over WebSocket once a second.',
      'Produces a rescue plan aligned to DGMS rules, with a rule-based fallback when the generative model is switched off.',
    ],
    stack: ['FastAPI', 'WebSocket', 'Scikit-learn', 'NumPy', 'React', 'PostgreSQL', 'Docker'],
    links: [{ label: 'Open live app', url: 'https://minesafe-titan.vercel.app' }],
  },

  {
    title: 'Resume Architect',
    kicker: 'Explainable ATS resume builder',
    cat: 'llm',
    summary: 'Scores a resume against a job description with weighted rules instead of an LLM guess, so the same input always gives the same score. AI rewrites are checked so they cannot invent numbers, tools or companies.',
    stack: ['Flask', 'Pydantic', 'Groq API', 'PostgreSQL'],
    links: [{ label: 'Open live app', url: 'https://ai-resume-builder-kohl-eta.vercel.app' }],
  },
  {
    title: 'NexusAI',
    kicker: 'Multi-agent research system',
    cat: 'llm',
    summary: 'A search agent finds sources, a reader agent scrapes them, a writer drafts the report and a critic reviews it. Built with LangGraph and Llama 3.3 70B on Groq.',
    stack: ['LangGraph', 'LangChain', 'Groq API', 'FastAPI', 'React'],
    links: [
      { label: 'Open live app', url: 'https://ai-research-assistant-phi-three.vercel.app' },
      { label: 'Code', url: 'https://github.com/Mohsin5253/ai-research-assistant' },
    ],
  },
  {
    title: 'CyberSentinel X',
    kicker: 'Predictive cybercrime analytics',
    cat: 'ml',
    summary: 'Built for Smart India Hackathon 2026 (SIH26184). Turns cybercrime complaints into explainable risk predictions, with a GIS risk heatmap and a hash-chained evidence ledger. All data is synthetic.',
    stack: ['FastAPI', 'React', 'TypeScript', 'Tailwind'],
    links: [
      { label: 'Open live app', url: 'https://cyber-senital-gray.vercel.app' },
      { label: 'Code', url: 'https://github.com/Mohsin5253/CyberSenital' },
    ],
  },
  {
    title: 'CineMatch',
    kicker: 'Movie recommendation system',
    cat: 'ml',
    summary: 'A content-based recommender: TF-IDF vectors and cosine similarity find the closest films, served by a FastAPI backend with posters from TMDB.',
    stack: ['Scikit-learn', 'Pandas', 'FastAPI', 'React'],
    links: [
      { label: 'Open live app', url: 'https://movie-recomendation-system-black.vercel.app' },
      { label: 'Code', url: 'https://github.com/Mohsin5253/movie-recomendation-system' },
    ],
  },
  {
    title: 'AI Medical Diagnosis Assistant',
    kicker: 'Classifier and report generator',
    cat: 'ml',
    summary: 'A symptom-based disease classifier served through a Flask app, with a confidence score, a plain-language explanation written by an LLM, and a saved prediction history. Not medical advice.',
    stack: ['Scikit-learn', 'Flask', 'Groq API', 'SQLAlchemy'],
    links: [
      { label: 'Open live app', url: 'https://ai-medical-assistant-livid.vercel.app' },
      { label: 'Code', url: 'https://github.com/Mohsin5253/ai-medical-assistant' },
    ],
  },
  {
    title: 'NEXUS-LAND',
    kicker: 'Landslide risk intelligence',
    cat: 'app',
    summary: 'A multi-hazard early-warning dashboard with a 3D risk globe, slope-stability (Factor of Safety) analysis, and anomaly detection that correlates rainfall, seismic activity and soil displacement.',
    stack: ['FastAPI', 'React', 'CesiumJS', 'SQLAlchemy'],
    links: [
      { label: 'Open live app', url: 'https://landslide-main.vercel.app' },
      { label: 'Code', url: 'https://github.com/Mohsin5253/landslide-main' },
    ],
  },
  {
    title: 'PayChase',
    kicker: 'MSME payment recovery',
    cat: 'app',
    summary: 'A phone-first web app for India\'s micro and small businesses that shows which buyers have crossed the legal payment deadline and the statutory interest they owe. Built for the Embarko Student Challenge 2026, with 132 automated tests.',
    stack: ['Python', 'PostgreSQL', 'Pytest', 'Embarko'],
    links: [{ label: 'Open live app', url: 'https://paychase.embarko.app' }],
  },
];

const SKILLS = [
  {
    group: 'Machine learning',
    items: ['Scikit-learn', 'PyTorch', 'Classification', 'Regression', 'Random Forest', '1D-CNN', 'Anomaly detection', 'Time-series forecasting', 'TF-IDF & cosine similarity', 'Feature engineering', 'Model evaluation', 'Hyperparameter tuning'],
  },
  {
    group: 'Data analysis',
    items: ['Pandas', 'NumPy', 'Exploratory data analysis', 'Data cleaning', 'Preprocessing', 'Statistics', 'Jupyter Notebook', 'Google Colab'],
  },
  {
    group: 'LLMs & generative AI',
    items: ['LLMs', 'RAG', 'AI agents', 'Multi-agent orchestration', 'LangGraph', 'LangChain', 'Prompt engineering', 'Tool calling', 'Groq API (Llama 3.3 70B)', 'Whisper', 'MediaPipe'],
  },
  {
    group: 'Languages',
    items: ['Python', 'SQL', 'JavaScript', 'Java (basic)'],
  },
  {
    group: 'Backend & APIs',
    items: ['FastAPI', 'Flask', 'REST APIs', 'JWT auth', 'WebSockets', 'SQLAlchemy', 'React', 'Next.js'],
  },
  {
    group: 'Data stores & DevOps',
    items: ['PostgreSQL', 'SQLite', 'MySQL', 'MongoDB', 'Redis', 'Docker', 'Kubernetes', 'CI/CD', 'Git & GitHub', 'Vercel'],
  },
];
