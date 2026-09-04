// ─────────────────────────────────────────────────────────────────
// contact.ts — Single source of truth for all external/social links.
//
// To update any link, just change it here. Every component that
// imports from this file will automatically pick up the new value.
// ─────────────────────────────────────────────────────────────────

// ── Contact / reach-me links ──────────────────────────────────────

interface ContactLink {
  label: string;
  href: string;
  icon: "mail" | "phone" | "instagram";
  isExternal?: boolean;
}

export const CONTACT_LINKS: ContactLink[] = [
  {
    label: "zealoussebastian@icloud.com",
    href: "mailto:zealoussebastian@icloud.com",
    icon: "mail",
  },
  {
    label: "zealoussebastian464@gmail.com",
    href: "mailto:zealoussebastian464@gmail.com",
    icon: "mail",
  },
  {
    label: "+91 7483447726",
    href: "tel:+917483447726",
    icon: "phone",
  },
];

// ── Social / profile links ────────────────────────────────────────

export const SOCIAL_LINKS = {
  github: "https://github.com/zeal-arch",
  linkedin: "https://www.linkedin.com/in/zealous-sebastian/",
  instagram: "https://instagram.com/hey.zeal",
} as const;
