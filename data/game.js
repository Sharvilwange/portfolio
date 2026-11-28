/**
 * data/game.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Single source of truth for the Snakes & Ladders: Career Edition game.
 *
 * HOW TO ADD / EDIT:
 *   • Snakes  → add an entry to SNAKES:   { from, to, label, emoji }
 *   • Ladders → add an entry to LADDERS:  { from, to, label, emoji }
 *   • Jokes   → add a string to the right COMMENTARY key's array.
 *   • Chaos   → add a square number to CHAOS_SQUARES.
 *   • Zones   → tweak the ZONES array (each defines a range + colour).
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ─── Board zones ─────────────────────────────────────────────────────────────
// Each zone maps to a portfolio section. Keep ranges contiguous 1-100.
export const ZONES = [
  { id: "about",    label: "About",           min: 1,   max: 20,  color: "#1e40af", sectionId: "about"    },
  { id: "skills",   label: "Skills",          min: 21,  max: 40,  color: "#065f46", sectionId: "skills"   },
  { id: "projects", label: "Projects",        min: 41,  max: 60,  color: "#7c3aed", sectionId: "projects" },
  { id: "sites",    label: "Hosted Sites",    min: 61,  max: 80,  color: "#92400e", sectionId: "sites"    },
  { id: "contact",  label: "Contact",         min: 81,  max: 99,  color: "#9f1239", sectionId: "contact"  },
];

// Square 100 is the WIN square — rendered separately.
export const WIN_SQUARE = 100;

// Return the zone object for a given square number, or null.
export function getZone(square) {
  if (square <= 0) return null;
  if (square >= WIN_SQUARE) return { id: "win", label: "🎉 Hired!", sectionId: null };
  return ZONES.find((z) => square >= z.min && square <= z.max) ?? null;
}

// ─── Snakes (bad events) ─────────────────────────────────────────────────────
// `from` must be > `to`.  Customise freely.
export const SNAKES = [
  { from: 97, to: 32, label: "rm -rf /",                  emoji: "🗑️"  },
  { from: 87, to: 24, label: "Prod down – Friday 5 pm",   emoji: "💀"  },
  { from: 62, to: 19, label: "Merge conflict",             emoji: "🔀"  },
  { from: 54, to: 34, label: "Forgot git pull",            emoji: "🤦"  },
  { from: 46, to: 5,  label: "Expired SSL cert",           emoji: "🔓"  },
  { from: 72, to: 51, label: "Missed semicolon",           emoji: ";"   },
];

// ─── Ladders (good events) ────────────────────────────────────────────────────
// `from` must be < `to`.  Customise freely.
export const LADDERS = [
  { from: 4,  to: 56, label: "Docker Compose up",    emoji: "🐳" },
  { from: 13, to: 60, label: "CI/CD Pipeline built", emoji: "⚙️"  },
  { from: 33, to: 85, label: "Terraform apply ✓",    emoji: "🌍" },
  { from: 44, to: 76, label: "Auto-scaling kicks in",emoji: "📈" },
];

// ─── Chaos Monkey squares ────────────────────────────────────────────────────
// Landing here triggers a random chaos event (position swap or bonus roll).
export const CHAOS_SQUARES = [17, 38, 55, 73, 91];

// ─── Commentary lines ─────────────────────────────────────────────────────────
// Add more strings to any array; a random one is picked each time.
export const COMMENTARY = {
  roll: [
    "Fingers crossed the dice gods are on call...",
    "Rolling with zero downtime guarantee.",
    "git commit -m 'rolled the dice, praying'",
    "Initiating random number generator. Stand by.",
    "May your roll be blessed by the SRE gods.",
  ],
  snake: [
    "kubectl delete pod --all. Bold move. 👀",
    "It worked on my machine. Truly tragic.",
    "Have you tried turning it off and on again?",
    "JIRA ticket created: 'everything is on fire'.",
    "Post-mortem scheduled. Bring coffee.",
    "sudo rm -rf career. Oops.",
  ],
  ladder: [
    "Pipeline green. Ship it! 🚀",
    "Zero-downtime deploy. The stuff of legend.",
    "Automation pays off. Nerd wins.",
    "Infrastructure as Code — and as ladder.",
    "Your Docker image is *chef's kiss*.",
  ],
  six: [
    "DOUBLE SIX! Chaos monkey approves.",
    "6! You get another roll. The board fears you.",
    "Rolled a 6. SLA: 100%. Bonus turn granted.",
    "Six! Even the load balancer is impressed.",
  ],
  chaos: [
    "🐒 Chaos Monkey has entered the chat!",
    "Random incident drill initiated. BRACE.",
    "System: 'What if we just... shuffled things?'",
    "Chaos engineering in production. Classic.",
  ],
  cpuRoll: [
    "Legacy Server wheezes into action...",
    "Legacy Server needs 3 reboots to roll.",
    "Legacy Server's dice is IE6-compatible.",
    "Legacy Server: 'I am running. I think.'",
    "Legacy Server consults its man pages.",
  ],
  win: [
    "YOU'RE HIRED! Please submit your GitHub. 🎉",
    "DevOps Engineer unlocked. +10 to pipeline karma.",
    "Achievement: Survived the board. Offer letter incoming.",
  ],
  lose: [
    "Legacy Server wins. It had 10 years of experience.",
    "Even a monolith beats you today. Ouch.",
    "The mainframe always wins. Rematch?",
    "rm -rf /defeat —permission denied. You still lost.",
  ],
  zoneUnlock: {
    about:    ["Unlocked: About — nice to meet you, human.", "Bio loaded. Zero 404s."],
    skills:   ["Unlocked: Skills — kubectl apply -f talent.yaml", "Skill tree expanded. Kubernetes unlocked."],
    projects: ["Unlocked: Projects — your GitHub is showing.", "Build artifacts detected. Impressive."],
    sites:    ["Unlocked: Sites — live URLs spotted in the wild!", "DNS resolved. Uptime verified. 👌"],
    contact:  ["Unlocked: Contact — the recruiter form awaits.", "SMTP server ready. Ping me? 📧"],
  },
};

// ─── Achievements ─────────────────────────────────────────────────────────────
// id: used for localStorage.  threshold: numeric required value.
export const ACHIEVEMENTS = [
  { id: "snake_survivor",  label: "Snake Charmer",    desc: "Survived 3 snakes",           icon: "🐍", threshold: 3,  stat: "snakesHit"    },
  { id: "ladder_lover",    label: "Ladder Lover",     desc: "Climbed 3 ladders",           icon: "🪜", threshold: 3,  stat: "laddersHit"   },
  { id: "speedrun",        label: "Speedrunner",      desc: "Finished in under 15 turns",  icon: "⚡", threshold: 15, stat: "turns"        },
  { id: "chaos_survivor",  label: "Chaos Survived",   desc: "Hit 2 Chaos Monkey squares",  icon: "🐒", threshold: 2,  stat: "chaosHit"     },
  { id: "roll_six",        label: "Lucky Six",        desc: "Rolled a 6 three times",      icon: "🎲", threshold: 3,  stat: "sixesRolled"  },
];
