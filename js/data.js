/*
  All the content that changes often lives in this file.
  To add a project, copy one block in PROJECTS and edit it.

  cat:      'ml' | 'llm' | 'av'   (used by the filter buttons)
  featured: true shows the project as a large card at the top (keep it to 3)
  pipeline: the steps drawn as a flow diagram on a featured card
  compare:  two real numbers drawn as a before/after bar chart on a featured card
  links:    [{ label: 'Live demo', url: 'https://...' }]  (leave [] if none yet)
*/

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'ml', label: 'Machine learning' },
  { id: 'llm', label: 'LLMs & agents' },
  { id: 'av', label: 'Speech & vision' },
];

const PROJECTS = [
  {
    title: 'ExoScope',
    kicker: 'Exoplanet detection pipeline',
    cat: 'ml',
    featured: true,
    badge: 'ISRO Bharatiya Antariksh Hackathon 2026',
    metric: { value: '22', label: 'engineered features feeding a two-head ensemble' },
    summary: 'An end-to-end pipeline that finds transit signals in NASA TESS light curves and classifies the candidates.',
    points: [
      'Ingests light curves with lightkurve, detrends them with Wotan and searches for transits with Transit Least Squares.',
      'Classifies candidates with a 1D-CNN in PyTorch plus a Random Forest in Scikit-learn.',
      'Fits planet parameters with batman and MCMC (emcee), then writes a PDF report for each detection.',
    ],
    pipeline: ['TESS light curves', 'Detrend', 'Transit search', '22 features', '1D-CNN + Random Forest', 'MCMC fit', 'PDF report'],
    stack: ['Python', 'PyTorch', 'Scikit-learn', 'NumPy', 'lightkurve', 'Transit Least Squares'],
    links: [],
  },
  {
    title: 'Multi-Dataset Classification Pipeline',
    kicker: 'Classical ML at scale',
    cat: 'ml',
    featured: true,
    badge: '4 real-world datasets',
    metric: { value: '84%', label: 'smaller model, from 518 MB down to 85 MB' },
    summary: 'A supervised classification pipeline across World Bank, Crunchbase startups, Crunchbase companies (~520K rows) and Taiwan bankruptcy data.',
    points: [
      'Handles data cleaning, encoding and preprocessing for four very different datasets.',
      'Cut the largest Random Forest from ~518 MB to ~85 MB by tuning max_depth to 20, light enough to serialize with joblib and deploy.',
      'Found and fixed a data leakage bug in evaluation so the test metrics reflect unseen data.',
    ],
    pipeline: ['4 datasets', 'Clean and encode', 'Random Forest', 'Leak-free evaluation', 'joblib model'],
    compare: {
      title: 'Serialized model size',
      unit: 'MB',
      rows: [
        { label: 'Before tuning', value: 518 },
        { label: 'After max_depth = 20', value: 85, highlight: true },
      ],
    },
    stack: ['Python', 'Pandas', 'NumPy', 'Scikit-learn', 'joblib'],
    links: [],
  },
  {
    title: 'JobPilot',
    kicker: 'Multi-agent AI job copilot',
    cat: 'llm',
    featured: true,
    badge: 'Live in production',
    metric: { value: '10', label: 'AI agents orchestrated by one FastAPI backend' },
    summary: 'An AI job copilot that automates job discovery, matching and applications, with a person approving every step.',
    points: [
      'Ten specialised agents cover the job-search workflow, coordinated by a Python FastAPI backend.',
      'Human-in-the-loop approvals: users review each agent action before it runs.',
      'Campus (placement-cell) mode with role-based access for verified staff.',
    ],
    pipeline: ['Job discovery', 'Matching', 'Human approval', 'Application'],
    stack: ['Python', 'FastAPI', 'React', 'LLMs', 'Vercel'],
    links: [{ label: 'Open live app', url: 'https://frontend-omega-bay-58.vercel.app' }],
  },

  {
    title: 'AI Interviewer',
    kicker: 'Mock interview agent',
    cat: 'llm',
    summary: 'Asks role-specific questions for any field, records 2-minute spoken answers, evaluates each one with an LLM and generates a PDF report of strengths and areas to improve.',
    stack: ['FastAPI', 'React', 'LLMs', 'PostgreSQL'],
    links: [],
  },
  {
    title: 'AI Travel Planner',
    kicker: 'Agentic RAG system',
    cat: 'llm',
    summary: 'An orchestrator agent coordinates 12 specialised agents (research, RAG, itinerary, budget, weather, route, visa, safety) to plan and re-plan trips, with a RAG assistant over a travel knowledge base and PDF export.',
    stack: ['Python', 'FastAPI', 'Next.js', 'RAG', 'PostgreSQL'],
    links: [],
  },
  {
    title: 'AI Coding Agent',
    kicker: 'Autonomous agentic loop',
    cat: 'llm',
    summary: 'Generates project files, runs and tests the code in a sandbox, reads the errors, fixes them, and packages the result as a downloadable zip.',
    stack: ['LLMs', 'FastAPI', 'React', 'PostgreSQL'],
    links: [],
  },
  {
    title: 'DeckForge AI',
    kicker: 'LLM presentation generator',
    cat: 'llm',
    summary: 'Turns a prompt into a full presentation with Llama 3.3 70B, with PDF and PPTX export, real-time collaboration over WebSockets and version history.',
    stack: ['Flask', 'SQLAlchemy', 'Groq API', 'WebSockets'],
    links: [],
  },
  {
    title: 'AI Disease Predictor',
    kicker: 'Classifier and report generator',
    cat: 'ml',
    summary: 'A symptom-based disease classifier trained on a Kaggle dataset and served through a Flask app, with AI-written patient-friendly reports and a nearby-hospital finder.',
    stack: ['Python', 'Scikit-learn', 'Flask', 'SQLite', 'Google Maps API'],
    links: [],
  },
  {
    title: 'Laptop Price & Placement Predictors',
    kicker: 'Two deployed ML web apps',
    cat: 'ml',
    summary: 'A regression model for laptop prices and a classification model for student placement, each built end to end from preprocessing to evaluation and served with Flask.',
    stack: ['Python', 'Pandas', 'Scikit-learn', 'Flask'],
    links: [],
  },
  {
    title: 'Machine Health from Sound',
    kicker: 'Unsupervised anomaly detection',
    cat: 'ml',
    status: 'In progress',
    summary: 'Detecting faults in fans, pumps and motors from audio features, without labelled failure data.',
    stack: ['Python', 'Scikit-learn', 'Anomaly detection'],
    links: [],
  },
  {
    title: 'MedScribe',
    kicker: 'Live medical transcription',
    cat: 'av',
    summary: 'A real-time pipeline that segments live audio with voice activity detection, transcribes it locally with Whisper and writes structured clinical summaries with an LLM.',
    stack: ['Python', 'Whisper', 'VAD', 'Groq API'],
    links: [],
  },
  {
    title: 'AI Meeting Assistant',
    kicker: 'Transcripts, summaries and RAG',
    cat: 'av',
    summary: 'Transcribes meetings with local Whisper, writes LLM summaries, and answers questions with retrieval grounded in the transcript.',
    stack: ['Python', 'Whisper', 'RAG', 'Groq API'],
    links: [],
  },
  {
    title: 'Gesture Beats',
    kicker: 'Hand-gesture music player',
    cat: 'av',
    summary: 'A music player you control with hand gestures, using MediaPipe for recognition, a FastAPI + JWT backend and a React interface.',
    stack: ['MediaPipe', 'FastAPI', 'React', 'JWT'],
    links: [],
  },
];

const SKILLS = [
  {
    group: 'Machine learning',
    items: ['Scikit-learn', 'PyTorch', 'Classification', 'Regression', 'Random Forest', '1D-CNN', 'Anomaly detection', 'Feature engineering', 'Model evaluation', 'Hyperparameter tuning'],
  },
  {
    group: 'Data analysis',
    items: ['Pandas', 'NumPy', 'Exploratory data analysis', 'Data cleaning', 'Preprocessing', 'Statistics', 'Jupyter Notebook', 'Google Colab'],
  },
  {
    group: 'LLMs & generative AI',
    items: ['LLMs', 'RAG', 'AI agents', 'Multi-agent orchestration', 'Prompt engineering', 'Tool calling', 'Groq API (Llama 3.3 70B)', 'Whisper', 'MediaPipe'],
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
    items: ['PostgreSQL', 'SQLite', 'MySQL', 'MongoDB', 'Docker', 'Kubernetes', 'CI/CD', 'Git & GitHub', 'Vercel'],
  },
];
