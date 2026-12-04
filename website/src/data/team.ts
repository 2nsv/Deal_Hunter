/**
 * ============================================================================
 * HOW TO EDIT THE DEAL HUNTER TEAM SECTION (About Us Page)
 * ============================================================================
 * Deal Hunter is a DEPI (Digital Egypt Pioneers Initiative) Graduation Project
 * built collaboratively end-to-end by all 5 team members together.
 *
 * To add the 5th team member's details (or update any link/name):
 * - `id`: Unique string identifier for React keys.
 * - `initials`: 2-letter fallback shown when `avatarUrl` is empty or fails to load.
 * - `avatarUrl`: Optional URL (e.g. GitHub avatar `https://github.com/<username>.png`
 *                or local image `./team/photo.jpg` inside `public/team/`).
 * - `name`: `{ en: "Full Name", ar: "الاسم الكامل" }`
 * - `linkedinUrl`: Full LinkedIn URL (always include `https://`).
 * - `githubUrl`: Full GitHub profile URL (always include `https://`).
 * - `isPlaceholder`: Set to `false` (or remove) once the 5th member's details are added.
 * ============================================================================
 */

export interface TeamMember {
  id: string;
  initials: string;
  avatarUrl?: string;
  name: {
    en: string;
    ar: string;
  };
  linkedinUrl?: string;
  githubUrl?: string;
  isPlaceholder?: boolean;
}

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'moustafa-taha',
    initials: 'MT',
    avatarUrl: 'https://github.com/Turtle0Shell.png',
    name: {
      en: 'Moustafa Taha',
      ar: 'مصطفى طه',
    },
    linkedinUrl: 'https://www.linkedin.com/in/moustafa-taha-ab0590414/',
    githubUrl: 'https://github.com/Turtle0Shell',
  },
  {
    id: 'anas-ahmed',
    initials: 'AA',
    avatarUrl: 'https://github.com/2nsv.png',
    name: {
      en: 'Anas Ahmed',
      ar: 'أنس أحمد',
    },
    linkedinUrl: 'https://www.linkedin.com/in/anas-ahmed-3540aa2b6/',
    githubUrl: 'https://github.com/2nsv',
  },
  {
    id: 'mazen-sabry',
    initials: 'MS',
    avatarUrl: 'https://github.com/eng-mazensabry.png',
    name: {
      en: 'Mazen Sabry',
      ar: 'مازن صبري',
    },
    linkedinUrl: 'https://www.linkedin.com/in/mazen-sabry-039b3a2b3/',
    githubUrl: 'https://github.com/eng-mazensabry',
  },
  {
    id: 'kareem-emara',
    initials: 'KE',
    avatarUrl: 'https://github.com/Kareememara99.png',
    name: {
      en: 'Kareem Emara',
      ar: 'كريم عمارة',
    },
    linkedinUrl: 'https://www.linkedin.com/in/kareememara99/',
    githubUrl: 'https://github.com/Kareememara99',
  },
  {
    id: 'ibrahiem-montaser',
    initials: 'IM',
    avatarUrl: 'https://github.com/HeemaaAI.png',
    name: {
      en: 'Ibrahiem Montaser',
      ar: 'إبراهيم منتصر',
    },
    linkedinUrl: 'https://www.linkedin.com/in/ibrahiem-montaser-378419337/',
    githubUrl: 'https://github.com/HeemaaAI',
  },
];
