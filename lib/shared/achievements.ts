// Shared between the browser and Pages Functions: keep this file free of DOM and React imports.

export interface Achievement {
  id: string;
  title: string;
  description: string;
  /** Hidden achievements show as "???" with only the hint until unlocked. */
  secret?: boolean;
  hint?: string;
  icon: AchievementIcon;
}

export type AchievementIcon =
  | "hand"
  | "layers"
  | "copy"
  | "mail"
  | "file"
  | "moon"
  | "owl"
  | "compass"
  | "book"
  | "grid"
  | "keyboard"
  | "zap"
  | "flame"
  | "trophy"
  | "brush"
  | "palette"
  | "pen"
  | "paw"
  | "scroll"
  | "map"
  | "gamepad"
  | "plane"
  | "crown";

export const achievements: Achievement[] = [
  { id: "hello", title: "Hello there", description: "Opened the site.", icon: "hand" },
  { id: "window-shopper", title: "Window shopper", description: "Flipped through every project in the stack.", icon: "layers" },
  { id: "copy-that", title: "Copy that", description: "Copied my email address.", icon: "copy" },
  { id: "say-hi", title: "Say hi", description: "Opened an email to me.", icon: "mail" },
  { id: "paper-trail", title: "Paper trail", description: "Grabbed the resume.", icon: "file" },
  { id: "lights-out", title: "Lights out", description: "Switched the appearance.", icon: "moon" },
  { id: "bookworm", title: "Bookworm", description: "Read a note all the way to the end.", icon: "book" },
  { id: "interior-designer", title: "Interior designer", description: "Rearranged the home screen.", icon: "grid" },
  { id: "warmed-up", title: "Warmed up", description: "Finished a typing test.", icon: "keyboard" },
  { id: "quick-fingers", title: "Quick fingers", description: "Typed 60 WPM or faster.", icon: "zap" },
  { id: "speed-demon", title: "Speed demon", description: "Typed 100 WPM or faster.", icon: "flame" },
  { id: "on-the-board", title: "On the board", description: "Put a score on the typing leaderboard.", icon: "trophy" },
  { id: "first-pixel", title: "First pixel", description: "Placed a pixel on the shared canvas.", icon: "brush" },
  { id: "pixel-pusher", title: "Pixel pusher", description: "Placed 25 pixels on the canvas.", icon: "palette" },
  { id: "signed", title: "Signed, sealed", description: "Left a note in the guestbook.", icon: "pen" },
  { id: "pet-tax", title: "Pet tax", description: "Pet both the dog and the cat.", icon: "paw" },
  { id: "story-time", title: "Story time", description: "Reached an ending in The 2 a.m. Deploy.", icon: "scroll" },
  { id: "every-ending", title: "Every ending", description: "Found all three endings of The 2 a.m. Deploy.", icon: "map" },
  { id: "tourist", title: "Tourist", description: "Visited the home screen, the notes, a toy, the guestbook and this list.", icon: "plane" },
  { id: "night-owl", title: "Night owl", description: "Dropped by after 11 p.m. Quezon City time.", secret: true, hint: "Some widgets keep late hours.", icon: "owl" },
  { id: "lost", title: "Off the map", description: "Found the page that isn’t there.", secret: true, hint: "Not every link leads somewhere.", icon: "compass" },
  { id: "cheat-code", title: "Cheat code", description: "Entered the Konami code.", secret: true, hint: "↑ ↑ ↓ ↓ …", icon: "gamepad" },
  { id: "completionist", title: "Completionist", description: "Unlocked every other achievement.", secret: true, hint: "Collect them all.", icon: "crown" },
];

export const achievementIds = new Set(achievements.map((a) => a.id));
