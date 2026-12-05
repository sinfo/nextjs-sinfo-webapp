/**
 * DEV-ONLY tags overlaid on REAL Cannon data (see handlers.ts).
 *
 * Cannon does not send `tags` yet. In `yarn dev`, the company/speaker/session
 * endpoints pass through to the real Cannon and these tags are added on top,
 * matched by name (case/accent-insensitive). Remove once Cannon has tags.
 *
 * Conventions: topic ids from constants/searchFilters.ts; free keywords in
 * lowercase kebab-case without accents. Tags are illustrative test data.
 */
import { normalize } from "@/utils/search";

const AI = "artificial-intelligence";
const SE = "software-engineering";
const SEC = "cybersecurity";
const MM = "multimedia";
const GAMES = "games";

const SPEAKER_TAGS: Record<string, string[]> = {
  "Alessandro Gianola": [AI, "tecnico", "research"],
  "Amit Vadi": [AI, "developer-experience", "community"],
  "Ana Santos Almeida, PhD": ["health", "research"],
  "Carlos Moreira Antunes": [SEC, "policy", "law"],
  "Daniel Roe": [SE, "web", "open-source", "api"],
  "Diana Abagyan": [AI, "llm", "nlp"],
  "Dr Cristina Cifuentes": [SE, SEC, "compilers", "research"],
  "Eduardo Matos": [AI, "cloud"],
  "Elisa Matias": [SEC, "telecom"],
  "Fabricio Monteiro": ["cloud"],
  "Francisco Pires": ["cloud", AI],
  "Gonçalo Torres": [AI, "llm", "business"],
  "Grant Jackson": [GAMES, "game-design"],
  "Gustavo Pignocchi": ["cloud"],
  "Inês Lynce": [AI, "tecnico", "research"],
  "Inês Simões": ["fashion", "design"],
  "Isabel Praça": [SEC, "research"],
  "Joana Campos": [AI, "tecnico", "research"],
  "João Filipe Alves": [SEC, "telecom", "policy"],
  "João Santinha": [AI, "health", "research"],
  "Jonathan Ye": [GAMES, "level-design", "careers"],
  "José M. Álvarez": [AI, "autonomous-driving", "computer-vision", "research"],
  "Juba Polati": [MM, "animation"],
  "Katie Gamanji": [SE, "cloud", "kubernetes", "open-source"],
  "Kemer Stevenson": [MM, "animation", "vfx"],
  "Kristafer Vale": [MM, "animation", "rigging"],
  "Leandro von Werra": [AI, "llm", "open-source", "research"],
  "Luísa Coheur": [AI, "tecnico", "nlp", "health"],
  "Miguel Couceiro": [AI, "tecnico", "research"],
  "Patrícia Gomes": ["careers"],
  "Pedro Caride": ["fashion", "design"],
  "Ricardo Luiz": [AI, "web", "no-code"],
  "Ricardo Rei": [AI, "health", "nlp"],
  "Rubens Macegossa": ["cloud"],
  "Susana Bettencourt": ["fashion", "design"],
  "Tiago Rodrigues": ["design", "ux", "fashion"],
  "Zita Marinho": [AI, "tecnico", "reinforcement-learning", "llm", "research"],
  "Zoë Sams": [GAMES, "leadership"],
};

// Food, drinks and leisure sponsors are intentionally left without tags
const COMPANY_TAGS: Record<string, string[]> = {
  Cloudflare: [SEC, "cloud", SE],
  Microsoft: [SE, "cloud", AI],
  "Amazon Web Services": ["cloud", AI],
  Darede: ["cloud"],
  "AWS + Darede": ["cloud"],
  Vercel: [SE, "web", "cloud", "open-source"],
  Lovable: [AI, "web", "no-code"],
  Datadog: [SE, "cloud", "observability"],
  SingleStore: ["databases", AI, "cloud"],
  Dremio: ["databases", "data"],
  RELTIO: ["data"],
  Feedzai: [AI, SEC, "fintech"],
  ComplyAdvantage: [AI, "fintech"],
  Revolut: [SE, "fintech"],
  ".PT": [SEC],
  Logicalis: [SEC, "networks"],
  Entrust: [SEC],
  Cisco: [SEC, "networks"],
  "Claranet Portugal": ["cloud", SEC],
  "Security Team @Técnico (STT)": [SEC, "tecnico", "ctf"],
  "Departamento de Engenharia Informática (DEI)": ["tecnico", "research"],
  "Center for Responsible AI": [AI, "ethics", "research"],
  "Sword Health": [AI, "health"],
  "Critical Software": [SE, "embedded"],
  "Critical Techworks": [SE, "automotive"],
  "Mercedes-Benz.io": [SE, "automotive"],
  "Volkswagen Digital Solutions": [SE, "automotive"],
  "Volkswagen Group Services": [SE, "automotive"],
  Bosch: [SE, "embedded"],
  Strypes: [SE, "embedded"],
  Siemens: ["embedded"],
  SAP: [SE, AI],
  Diconium: [SE, AI],
  "freiheit.com": [SE],
  JOYN: [SE, AI],
  "Premium Minds": [SE],
  Blip: [SE],
  ZOI: [SE],
  Cegid: [SE, AI],
  EDP: [AI, "energy"],
  Miniclip: [GAMES],
  Corsair: [GAMES, "hardware"],
  Elgato: [MM, GAMES, "streaming"],
  "HP Portugal": ["hardware"],
  "Skyline Communications": [MM, "networks"],
  Sky: [MM, "telecom"],
  NOS: ["telecom", MM],
  MEO: ["telecom"],
  Vodafone: ["telecom", SEC],
  TIMWETECH: ["telecom"],
  VML: [MM, "marketing"],
  Público: ["media"],
  "Beyond Vision": ["drones"],
  Teamlyzer: ["careers"],
  "The Next Big Idea": ["startup"],
  Accenture: ["consulting"],
  Deloitte: ["consulting"],
  EY: ["consulting"],
  KPMG: ["consulting"],
  PwC: ["consulting"],
  "NTT DATA Portugal": ["consulting", SE],
  Cognizant: ["consulting", SE],
  Devoteam: ["consulting", "cloud"],
  Axians: ["consulting", "networks"],
  Opensoft: [SE, "consulting"],
  ITSector: [SE, "consulting"],
  InnoWave: [SE, "consulting"],
  "Glintt Global": [SE, "health"],
  "Caixa Geral de Depósitos": ["banking"],
  "Banco BPI": ["banking"],
  "Banco Montepio": ["banking"],
  Santander: ["banking"],
  "BNP Paribas": ["banking"],
};

// Keynotes/Q&As mostly rely on inheriting their speaker's tags
const SESSION_TAGS: Record<string, string[]> = {
  "Social Engineering in Red Team": [SEC],
  "Meet U@Deloitte - Summer Internship": ["careers", "internships"],
  "AI in Software Dev Lifecycle": [AI, SE],
  "How to land your 1st Tech Job": ["careers"],
  "Next Generation of AI Applications": [AI],
  "A 30-Year Journey from Compilation Student to Decompilation Pioneer": [
    SE,
    "compilers",
    "reverse-engineering",
  ],
  "Reverse Engineering Cloud Native: Interoperability and Community": [
    SE,
    "cloud",
    "open-source",
  ],
  "Designing APIs for Humans": [SE, "web", "api"],
  "Ship AI App: Prompt to Live": [AI, SE],
  "Ship Code Faster with Actions!": [SE, "devops"],
  "Exploring New Roads": ["automotive"],
  "Multimodal AI at EDP": [AI],
  "The AI Guardrails": [AI, "ai-safety"],
  "Your Phone, Our Battleground": [SEC, "mobile"],
  "Build Your Tech Career #LikeABosch": ["careers"],
  "AI in Consulting": [AI, "consulting"],
  "Everything about Datadog": ["observability", "cloud"],
  "Innovation & Engineering Hub": [SE, "automotive"],
  "How Work Gets Seen: Inside the Reviewer’s Mind": [MM, "careers"],
  "AI Fashion Hour": [AI, "fashion", "design"],
  'From impostor to "sorta good"': [MM, "animation", "careers"],
  "Change The Game You’re Playing": [MM, "careers"],
  "Spec-Driven Development with Kiro": [SE, AI],
  "Build Smart, Ship Fast": [SE, "cloud"],
  "Caixa IT: Technology for Millions": [SE, "banking"],
  "New revenue streams in Telecom": ["telecom"],
  "Encrypting the Internet": [SEC, "cryptography"],
  "Sky Internships: Build the Future": ["careers", "internships"],
  "Databases for Gen AI Era": [AI, "databases"],
  "Roundtable CloudTrends - AI": ["cloud", AI],
  "Cybersecurity Panel": [SEC],
  "Empathy in Game Development": [GAMES],
  "Four Coins: Lessons in Contradiction from a Career in Game Design": [
    GAMES,
    "game-design",
  ],
  "How to Break Into the Game Industry as a Level Designer": [
    GAMES,
    "careers",
    "level-design",
  ],
  "Code, Monitor & Get Hired": [SE, "observability", "careers"],
  "Making Fenix Trivial with RAG": [AI, "llm", "tecnico"],
  "Not Your Average Internship": ["careers", "internships"],
  "More Trust, Less Crime.": [AI, SEC, "fintech"],
  "PTSOC: Prevent. Detect. Respond": [SEC],
  "Driving the Digital Future": [SE, "automotive"],
  "The power of Specialized Agents": [AI, "agents"],
  "GIGO: Reliable AI at SAP": [AI, "data"],
  "Embedded Software Engineering": [SE, "embedded"],
  "AI @ DEI: Projects Designing The Future": [AI, "tecnico", "research"],
  "Build an App in 50 minutes": [AI, "web", "no-code"],
  "RL in the era of LLMs": [AI, "llm", "reinforcement-learning"],
  "The Agentic Flywheel: the Future of Self-Evolving AV Systems": [
    AI,
    "agents",
    "autonomous-driving",
  ],
  "Tiny Aya: Massively multilingual and globally accessible language models": [
    AI,
    "llm",
    "nlp",
  ],
  "DevOps in Action: Build It": [SE, "devops"],
  "Kubernetes - Hands-On Deployment": [SE, "cloud", "kubernetes"],
  "CTFs: Ethical Exploitation": [SEC, "ctf", "tecnico"],
  "AI in Healthcare Panel": [AI, "health"],
  "Google DeepMind: Research to Reality": [AI, "research"],
  "Scaling with OpenAI: From Enterprise Adoption to AI Transformation at Work":
    [AI, "llm", "business"],
  "The State of LLMs and the Role of Open Models": [AI, "llm", "open-source"],
};

function byNormalizedName(map: Record<string, string[]>) {
  return new Map(Object.entries(map).map(([k, v]) => [normalize(k), v]));
}

const speakerTags = byNormalizedName(SPEAKER_TAGS);
const companyTags = byNormalizedName(COMPANY_TAGS);
const sessionTags = byNormalizedName(SESSION_TAGS);

function withTags<T extends { name?: string; tags?: string[] }>(
  item: T,
  tags: Map<string, string[]>,
): T {
  const extra = item.name ? tags.get(normalize(item.name)) : undefined;
  return extra ? { ...item, tags: [...(item.tags ?? []), ...extra] } : item;
}

export function tagCompany(company: Company): Company {
  return withTags(company, companyTags);
}

export function tagSpeaker(speaker: Speaker): Speaker {
  return withTags(speaker, speakerTags);
}

/** Tags the session and its nested company/speakers (used for inheritance). */
export function tagSession(session: SINFOSession): SINFOSession {
  return withTags(
    {
      ...session,
      company: session.company && tagCompany(session.company),
      speakers: session.speakers?.map(tagSpeaker),
    },
    sessionTags,
  );
}
