// One stroke style for every icon: 24px grid, 1.8 stroke, round caps. Decorative by default.
const Icon = ({ children, className = "size-5", title, fill = "none" }) => (
  <svg viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    className={className} aria-hidden={title ? undefined : "true"} role={title ? "img" : undefined}>
    {title && <title>{title}</title>}
    {children}
  </svg>
);

export const ArrowRight = (p) => <Icon {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Icon>;
export const Close = (p) => <Icon {...p}><path d="M6 6l12 12M18 6L6 18" /></Icon>;
export const Check = (p) => <Icon {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></Icon>;
export const Sparkle = (p) => <Icon {...p}><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" /></Icon>;
export const Route = (p) => <Icon {...p}><circle cx="6" cy="19" r="2.2" /><circle cx="18" cy="5" r="2.2" /><path d="M8.2 19H15a3.5 3.5 0 000-7H9a3.5 3.5 0 010-7h6.8" /></Icon>;
export const Calendar = (p) => <Icon {...p}><rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></Icon>;
export const Code = (p) => <Icon {...p}><path d="M8.5 8L4.5 12l4 4M15.5 8l4 4-4 4M13.5 5.5l-3 13" /></Icon>;
export const Flame = (p) => <Icon {...p}><path d="M12 21.5c4 0 7-2.7 7-6.6 0-3.4-2.2-5.6-3.6-7.6-.4 1.6-1.3 2.7-2.5 3.3C13 7.2 11.5 4.6 9.2 2.5c.2 3.1-1.6 5.2-3 7.2C5.3 11 5 12.6 5 14.9c0 3.9 3 6.6 7 6.6z" /><path d="M12 21.5c-1.8 0-3-1.3-3-3 0-1.9 1.6-3 2.2-4.6.9.9 1.5 1.7 1.8 2.7.4-.4.7-.9.8-1.5 1 1 1.2 2.1 1.2 3.4 0 1.7-1.2 3-3 3z" /></Icon>;
export const Trophy = (p) => <Icon {...p}><path d="M7.5 4h9v5.5a4.5 4.5 0 01-9 0V4zM7.5 6H4.5v1.5A3 3 0 007.5 10.5M16.5 6h3v1.5a3 3 0 01-3 3M12 14v3.5M8.5 20.5h7M9.5 17.5h5" /></Icon>;
export const Mic = (p) => <Icon {...p}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21" /></Icon>;
export const Cards = (p) => <Icon {...p}><rect x="7.5" y="3.5" width="13" height="15" rx="2.5" /><path d="M4.5 7v11a2.5 2.5 0 002.5 2.5h9" /><path d="M11 9h6M11 12.5h4" /></Icon>;
export const Timer = (p) => <Icon {...p}><circle cx="12" cy="13.5" r="7.5" /><path d="M12 9.5v4l2.5 2M9.5 2.5h5" /></Icon>;
export const Certificate = (p) => <Icon {...p}><rect x="3" y="4" width="18" height="12.5" rx="2.5" /><path d="M7 8.5h10M7 12h5" /><circle cx="16" cy="16" r="2.6" /><path d="M14.6 18.2L14 21.5l2-1 2 1-.6-3.3" /></Icon>;
export const Compass = (p) => <Icon {...p}><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5 5-2z" /></Icon>;
export const Notes = (p) => <Icon {...p}><path d="M6 3.5h8.5L19 8v12.5H6z" /><path d="M14 3.5V8.5h5M9 13h7M9 16.5h5" /></Icon>;
export const Globe = (p) => <Icon {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.5 3.8 5.5 3.8 9s-1.2 6.5-3.8 9c-2.6-2.5-3.8-5.5-3.8-9S9.4 5.5 12 3z" /></Icon>;
export const GradCap = (p) => <Icon {...p}><path d="M2.5 9L12 4.5 21.5 9 12 13.5 2.5 9z" /><path d="M6.5 11v4.5c1.5 1.6 3.4 2.5 5.5 2.5s4-.9 5.5-2.5V11M21.5 9v5" /></Icon>;
export const Pen = (p) => <Icon {...p}><path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 013 3L8 18.5 4 20z" /><path d="M13.5 7l3 3" /></Icon>;
export const Building = (p) => <Icon {...p}><path d="M3 21h18M5 21V9l7-5 7 5v12" /><path d="M9.5 21v-5h5v5M9 11h.01M15 11h.01" /></Icon>;
export const Bell = (p) => <Icon {...p}><path d="M6 16.5V11a6 6 0 1112 0v5.5l1.5 2h-15l1.5-2z" /><path d="M10 20.5a2 2 0 004 0" /></Icon>;
export const Phone = (p) => <Icon {...p}><rect x="6.5" y="2.5" width="11" height="19" rx="2.8" /><path d="M10.5 18.5h3" /></Icon>;
export const Mail = (p) => <Icon {...p}><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3.5 6.5l8.5 6.5 8.5-6.5" /></Icon>;
export const MapPin = (p) => <Icon {...p}><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></Icon>;

export const Lock = (p) => <Icon {...p}><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 018 0v3" /></Icon>;
export const Unlock = (p) => <Icon {...p}><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 017.6-1.7" /></Icon>;
export const Play = (p) => <Icon {...p} fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5z" stroke="none" /></Icon>;
export const Bookmark = (p) => <Icon {...p}><path d="M6.5 3.5h11v17l-5.5-4-5.5 4z" /></Icon>;
export const Download = (p) => <Icon {...p}><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14" /></Icon>;
export const Users = (p) => <Icon {...p}><circle cx="9" cy="8" r="3.2" /><path d="M3 19.5c.6-3.2 3-5 6-5s5.4 1.8 6 5M15.5 4.8a3.2 3.2 0 010 6.4M17.5 14.7c2 .6 3.2 2.3 3.5 4.8" /></Icon>;
export const Upload = (p) => <Icon {...p}><path d="M12 15.5V4.5M7 9l5-5 5 5M5 19.5h14" /></Icon>;
export const Chart = (p) => <Icon {...p}><path d="M4 20h16M7 16.5v-5M12 16.5V7M17 16.5v-8" /></Icon>;
export const Shield = (p) => <Icon {...p}><path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6L12 3z" /><path d="M9 12l2.2 2.2L15.5 10" /></Icon>;
export const Layers = (p) => <Icon {...p}><path d="M12 3.5l9 4.5-9 4.5-9-4.5 9-4.5z" /><path d="M3 12.5l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5" /></Icon>;
export const Chat = (p) => <Icon {...p}><path d="M4.5 5.5h15v10h-9l-4.5 3.5v-3.5h-1.5z" /><path d="M8.5 9.5h7M8.5 12.5h4" /></Icon>;
export const Video = (p) => <Icon {...p}><rect x="3" y="6" width="13" height="12" rx="2.5" /><path d="M16 10.5l5-3v9l-5-3" /></Icon>;
export const Ticket = (p) => <Icon {...p}><path d="M3.5 8a2 2 0 002-2h13a2 2 0 002 2v2a2 2 0 000 4v2a2 2 0 00-2 2h-13a2 2 0 00-2-2v-2a2 2 0 000-4V8z" /><path d="M14 6v12" strokeDasharray="2 2.5" /></Icon>;
export const Toggle = (p) => <Icon {...p}><rect x="2.5" y="7" width="19" height="10" rx="5" /><circle cx="16.5" cy="12" r="3" /></Icon>;
export const Eye = (p) => <Icon {...p}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></Icon>;

export const Apple = ({ className = "size-5" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M16.37 12.62c-.02-2.24 1.83-3.32 1.91-3.37-1.04-1.52-2.66-1.73-3.24-1.75-1.38-.14-2.69.81-3.39.81-.7 0-1.78-.79-2.92-.77-1.5.02-2.89.87-3.66 2.22-1.56 2.71-.4 6.72 1.12 8.92.74 1.07 1.63 2.28 2.79 2.24 1.12-.05 1.54-.72 2.89-.72s1.73.72 2.91.7c1.2-.02 1.96-1.09 2.7-2.17.85-1.24 1.2-2.45 1.22-2.51-.03-.01-2.33-.9-2.35-3.56zM14.14 6.04c.62-.75 1.03-1.78.92-2.82-.89.04-1.96.59-2.6 1.34-.57.66-1.07 1.71-.94 2.73.99.08 2-.5 2.62-1.25z" />
  </svg>
);
export const Android = ({ className = "size-5" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M17.6 9.48l1.84-3.18a.38.38 0 00-.66-.38l-1.86 3.22a11.4 11.4 0 00-9.84 0L5.22 5.92a.38.38 0 00-.66.38L6.4 9.48A10.6 10.6 0 001 18h22a10.6 10.6 0 00-5.4-8.52zM7 15.25a1.25 1.25 0 110-2.5 1.25 1.25 0 010 2.5zm10 0a1.25 1.25 0 110-2.5 1.25 1.25 0 010 2.5z" />
  </svg>
);

export const SOCIAL = {
  YoutubeIcon: (p) => <Icon {...p}><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="M10.5 9.5v5l4-2.5-4-2.5z" fill="currentColor" /></Icon>,
  InstagramIcon: (p) => <Icon {...p}><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.2 6.8h.01" /></Icon>,
  TwitterIcon: (p) => <Icon {...p}><path d="M4 4l16 16M20 4L4 20" /></Icon>,
  DiscordIcon: (p) => <Icon {...p}><path d="M7.5 7.5c3-1.3 6-1.3 9 0 1.5 2.4 2.4 5 2.5 8.5-1.3 1.2-2.8 2-4.5 2.5l-1-2M7.5 7.5C6 9.9 5.1 12.5 5 16c1.3 1.2 2.8 2 4.5 2.5l1-2M8.5 16c2.3 1 4.7 1 7 0" /><path d="M9.5 12.5h.01M14.5 12.5h.01" /></Icon>,
  LinkedInIcon: (p) => <Icon {...p}><rect x="3.5" y="3.5" width="17" height="17" rx="3" /><path d="M8 10.5v6M8 7.5h.01M12 16.5v-6M12 13c0-1.5 1-2.5 2.3-2.5S16.5 11.5 16.5 13v3.5" /></Icon>,
};
