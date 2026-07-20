export interface ContactLink {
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
  {
    label: "instagram.com/hey.zeal",
    href: "https://instagram.com/hey.zeal",
    icon: "instagram",
    isExternal: true,
  },
];
