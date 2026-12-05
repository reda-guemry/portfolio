// ─────────────────────────────────────────────────────────────────────────────
//  All portfolio content lives here. Edit this file; the page builds itself.
//  Content adapted from inspire/me.json — Reda Guemry.
// ─────────────────────────────────────────────────────────────────────────────
window.PORTFOLIO = {
  profile: {
    name: "Reda Guemry",
    first: "Reda",
    last: "Guemry",
    role: "Full Stack Web & AI Developer",
    location: "Morocco",
    tagline:
      "I build web apps with Laravel, React, and Python, with a focus on real-time features and applied AI.",
    about: [
      "I'm a full stack web developer specializing in artificial intelligence development. I build applications with Laravel, React, Flask and FastAPI, with real-time features, secure authentication (JWT/RBAC) and machine learning integration.",
      "I'm studying Full Stack Web Development & Artificial Intelligence at YouCode (UM6P) in Safi. I've interned on a financial simulation platform at UM5R and built an applicant tracking system at Wemanity Reply. I also completed the GCI Data Science programme with the University of Tokyo and mentor young girls building mobile apps with Technovation Girls.",
    ],
    status: "Computer Science Student",
    email: "guemryreda@gmail.com",
    phone: "+212 657275344",
    links: {
      github: "https://github.com/reda-guemry",
      linkedin: "https://www.linkedin.com/in/reda-guemry/",
      dockhosting: "https://github.com/reda-guemry/MAINTORA",
      cv: "",
    },
    languages: [
      {
        name: "Arabic",
        level: "Native",
        value: 100,
      },
      {
        name: "French",
        level: "Intermediate",
        value: 62,
      },
      {
        name: "English",
        level: "Intermediate",
        value: 62,
      },
    ],
    softSkills: ["Agile & Scrum", "Mentoring", "Continuous learning"],
    interests: [
      {
        name: "Artificial Intelligence",
        icon: "googlegemini",
      },
      {
        name: "Football",
        icon: "football",
      },
    ],
  },

  // Each role is a small case study: brief → what I built (grouped) → stack.
  experience: [

    {
      id: "wemanity-reply",
      organization: "Wemanity Reply",
      role: "Full Stack Web Developer Intern",
      type: "Internship",
      company: "Wemanity Reply",
      place: "Casablanca, Morocco",
      period: "May 2026 – September 2026",
      duration: "5 months",
      logo: "assets/experience/wemnity_reply.png",
      image: "assets/experience/wemnity_reply.png",
      site: "TalentAcquisition",
      brief:
        "TalentAcquisition is an applicant tracking system built at Wemanity Reply. It centralises the recruitment process and replaces the team's old Trello-based workflow.",
      sections: [
        [
          "Platform",
          [
            "Built a complete ATS to centralise recruitment",
            "Interactive Kanban board with JavaScript/AJAX drag and drop",
            "Integrated an online CV viewer",
          ],
        ],
        [
          "Data & AI",
          [
            "Annotated 600 job postings in Label Studio",
            "NER annotation of Arabic and French Moroccan postings with a shared rulebook",
            "Trained a job offer–candidate matching model",
          ],
        ],
        [
          "Engineering",
          [
            "Flask 3.1 + Jinja2 + PostgreSQL backend; Vanilla JS + Tailwind + Ajax frontend",
            "Agile Scrum with two-week sprints tracked on Plane",
          ],
        ],
      ],
      highlights: [],
      stack: ["python", "flask", "postgresql", "javascript", "tailwindcss", "git"],
    },
    {
      id: "um5r",
      organization: "UM5R",
      role: "Full Stack Web & AI Developer Intern",
      type: "Internship",
      company: "Centre d'Ingénierie et d'Innovation Pédagogique — UM5R",
      place: "Rabat, Morocco",
      period: "May 2026 – July 2026",
      duration: "3 months",
      logo: "assets/experience/um5.png",
      image: "assets/experience/um5.png",
      site: "Financial simulation platform",
      brief:
        "A financial simulation platform built at UM5R's engineering and pedagogical innovation centre — real-time collaboration, role-based access control and machine learning working together in one product.",
      sections: [
        [
          "Backend & real time",
          [
            "Built backend features with FastAPI and React/TypeScript interfaces",
            "Implemented real-time communication with WebSockets",
            "Integrated JWT/RBAC authentication and access control",
          ],
        ],
        [
          "Data & AI",
          [
            "Designed the PostgreSQL data model",
            "Contributed to the integration of machine learning models",
          ],
        ],
        [
          "Delivery",
          ["Containerised services with Docker", "TypeScript interfaces on the frontend"],
        ],
      ],
      highlights: [],
      stack: ["fastapi", "react", "typescript", "postgresql", "python", "docker"],
    },
    
  ],

  // Featured on its own section.
  dockhosting: {
    name: "MAINTORA",
    kicker: "Computerized maintenance management · featured build",
    summary:
      "MAINTORA is a full-stack, decoupled maintenance management application (CMMS/GMAO) that models preventive maintenance plans, assigns tasks and runs interactive checklists for technicians.",
    points: [
      "Preventive maintenance plans, task assignment and interactive checklists",
      "JWT authentication with stateless and refresh tokens, plus fine-grained roles and permissions",
      "Interactive equipment map with MapLibre GL and Turf.js, with real-time anomaly monitoring",
      "Built with React, TypeScript, Laravel, PostgreSQL and Docker",
    ],
    stack: [
      "react",
      "typescript",
      "tailwindcss",
      "laravel",
      "postgresql",
      "docker",
      "git",
    ],
    url: "https://github.com/reda-guemry/MAINTORA",
  },

  // cat: fullstack | frontend | ai | apps   (a project can have several)
  projects: [
    {
      name: "MAINTORA",
      desc: "Full-stack, decoupled CMMS/GMAO for preventive maintenance, technician checklists, equipment mapping and real-time anomaly monitoring.",
      year: "2026",
      stack: [
        "react",
        "typescript",
        "tailwindcss",
        "laravel",
        "postgresql",
        "docker",
        "git",
      ],
      cat: ["fullstack"],
      demo: "",
      source: "https://github.com/reda-guemry/MAINTORA",
      image: "assets/projects/maintora.webp",
      hue: 174,
    },
    {
      name: "TalentAcquisition",
      desc: "Applicant tracking system built at Wemanity Reply: Kanban pipeline, online CV viewer and a 600-entry dataset for job–candidate matching.",
      year: "2026",
      stack: ["python", "flask", "postgresql", "javascript", "tailwindcss"],
      cat: ["fullstack", "ai"],
      demo: "",
      hue: 262,
    },
    {
      name: "Financial simulation platform",
      desc: "Internship project at UM5R with FastAPI and React/TypeScript, WebSockets real time, JWT/RBAC and machine learning models.",
      year: "2026",
      stack: ["fastapi", "react", "typescript", "postgresql", "python", "docker"],
      cat: ["fullstack", "ai"],
      demo: "",
      hue: 200,
    },
    {
      name: "Fair-Nest",
      desc: "Colocation management: shared spaces, members, expense tracking with automatic reimbursements, real-time chat and an admin dashboard.",
      year: "2026",
      stack: ["laravel", "postgresql", "docker", "tailwindcss", "javascript"],
      cat: ["fullstack"],
      demo: "",
      hue: 12,
    },
    {
      name: "JobMutch",
      desc: "Recruitment and networking platform with Spatie roles, Livewire interfaces and real-time chat powered by Laravel Reverb.",
      year: "2026",
      stack: ["laravel", "postgresql", "tailwindcss", "javascript"],
      cat: ["fullstack"],
      demo: "",
      hue: 150,
    },
    {
      name: "Club Edge",
      desc: "Club and event management platform with an MVC PHP backend, design patterns and hardening against XSS, CSRF and SQL injection.",
      year: "2025",
      stack: ["php", "postgresql", "git"],
      cat: ["fullstack"],
      demo: "",
      hue: 32,
    },
    {
      name: "Telco Churn",
      desc: "Machine learning project that groups telecom customers by profile and estimates their likelihood of leaving.",
      year: "2026",
      stack: ["python", "scikitlearn", "mlflow", "streamlit"],
      cat: ["ai"],
      demo: "",
      source: "https://github.com/reda-guemry/telco-customer-segmentation-churn",
      hue: 210,
    },
  ],

  caseNotes: {
    maintora: [["Case study", [
      "Problem: maintenance teams coordinate scheduled work, equipment faults and repair requests across several roles.",
      "My contribution: I worked on the React and Laravel application, including preventive maintenance plans, task assignment and technician checklists.",
      "Result: technicians complete checklists and report anomalies, while supervisors follow the work and locate equipment on an interactive map.",
    ]]],
    talentacquisition: [["What I built", [
      "A complete applicant tracking system to centralise the recruitment process",
      "An interactive Kanban pipeline with drag and drop and an online CV viewer",
      "600 job postings annotated in Label Studio for a job–candidate matching model",
    ]]],
    "financial-simulation-platform": [["What I built", [
      "FastAPI backend features and React/TypeScript interfaces for a financial simulation",
      "Real-time WebSocket communication with JWT and role-based access control",
      "A PostgreSQL data model, Docker services and integrated machine learning models",
    ]]],
    "telco-churn": [["Case study", [
      "Problem: a large customer dataset is hard to act on without knowing which groups exist and who is at risk of leaving.",
      "My contribution: I built reproducible training workflows, compared clustering and classification models and tracked experiments in MLflow.",
      "Result: a Streamlit dashboard takes a customer profile and returns a segment and an estimated churn probability.",
    ]]],
    "fair-nest": [["What I built", [
      "Shared housing spaces with member management and an admin dashboard",
      "Expense tracking with automatic reimbursement calculations",
      "Real-time chat powered by Laravel Reverb",
    ]]],
    jobmutch: [["What I built", [
      "A professional network connecting recruiters and candidates",
      "Role and permission management with Spatie",
      "Livewire interfaces and real-time chat through Laravel Reverb",
    ]]],
    "club-edge": [["What I built", [
      "Admin and member interfaces for managing clubs and events",
      "Object-oriented PHP with MVC and repository and service patterns",
      "Protections against XSS, CSRF and SQL injection",
    ]]],
  },

  skills: [
    {
      group: "Languages & Frameworks",
      items: [
        "javascript",
        "typescript",
        "php",
        "python",
        "c",
        "react",
        "nodedotjs",
        "laravel",
        "flask",
        "fastapi",
        "tailwindcss",
      ],
      extra: "Livewire · Jinja2 · PHPUnit",
    },
    {
      group: "APIs & Real-time",
      items: ["rest", "websockets", "reverb", "python"],
      extra: "RESTful APIs · Laravel Reverb · asynchronous Python",
    },
    {
      group: "Data & AI",
      items: [
        "pandas",
        "numpy",
        "matplotlib",
        "seaborn",
        "scikitlearn",
        "xgboost",
        "tensorflow",
      ],
      extra: "EDA · preprocessing · supervised & unsupervised learning",
    },
    {
      group: "MLOps & Data Engineering",
      items: ["airflow", "mlflow", "streamlit"],
      extra: "Data pipelines · workflow orchestration",
    },
    {
      group: "Architecture & Security",
      items: ["jwt", "oauth2", "rbac", "mvc", "patterns"],
      extra: "REST architecture · OOP · Repository / Service / Factory / DAO",
    },
    {
      group: "Databases",
      items: ["postgresql", "mysql", "redis"],
      extra: "",
    },
    {
      group: "DevOps & Tools",
      items: [
        "docker",
        "git",
        "github",
        "gitlab",
        "githubactions",
        "linux",
        "figma",
        "jira",
      ],
      extra: "Postman · Label Studio · n8n",
    },
    {
      group: "Maps & Geo",
      items: ["maplibre", "turf"],
      extra: "MapLibre GL · Turf.js",
    },
    {
      group: "Ways of working",
      items: ["agile", "scrum"],
      extra: "Agile (Scrum) · two-week sprints · Plane",
    },
  ],

  // Oldest first: the section reads as a path, step 01 → 03.
  // logos: { src, dark } — dark logos sit on their own dark plate, the rest on white.
  // tags: icon keys get their logo, anything else shows as a plain word.
  education: [
    {
      school: "YouCode — UM6P",
      place: "Mohammed VI Polytechnic University",
      city: "Safi",
      title: "Full Stack Web Development & Artificial Intelligence",
      period: "2025 – 2027",
      from: 2025,
      to: 2027,
      now: true,
      logos: [
        {
          src: "assets/education/youcode.png",
          dark: true,
        },
      ],
      story: "Where I specialised in artificial intelligence development.",
      learned: [
        "Full stack web development, from database to interface",
        "AI features built into real applications",
        "Secure authentication and real-time features",
      ],
      tags: ["php", "laravel", "javascript", "react", "python", "docker", "git", "jira"],
    },
  ],
};
