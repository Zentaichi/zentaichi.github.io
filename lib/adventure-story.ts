export interface StoryNode {
  text: string[];
  choices?: { label: string; to: string }[];
  ending?: { id: "morning" | "rollback" | "back-to-bed"; title: string };
}

export const endings = [
  { id: "morning", title: "Morning, hero" },
  { id: "rollback", title: "Rollback at dawn" },
  { id: "back-to-bed", title: "Back to bed" },
] as const;

export const story: Record<string, StoryNode> = {
  start: {
    text: [
      "2:07 a.m. Your phone lights up the ceiling.",
      "“Report export timing out. 47 retries.” The dog at the foot of the bed lifts one ear. The cat doesn’t bother.",
    ],
    choices: [
      { label: "Open the laptop", to: "laptop" },
      { label: "Read the alert properly first", to: "phone" },
      { label: "Ignore it. Sleep is a feature.", to: "snooze" },
    ],
  },
  snooze: {
    text: [
      "You roll over. Thirty seconds later the phone buzzes again. And again.",
      "The cat walks across it, which somehow acknowledges three more alerts.",
    ],
    choices: [
      { label: "Fine. Open the laptop.", to: "laptop" },
      { label: "Read the alert properly this time", to: "phone" },
    ],
  },
  phone: {
    text: [
      "You squint at the screen. The host name ends in -staging.",
      "Someone pointed staging alerts at the on-call phone. Production is fast asleep, like you were.",
    ],
    choices: [
      { label: "Mute it and go back to sleep", to: "back-to-bed" },
      { label: "You’re awake now. Fix it anyway.", to: "laptop" },
    ],
  },
  laptop: {
    text: [
      "The VPN connects on the third try. The job log shows every run dying at exactly 30 seconds, all on the same 50,000-row report.",
    ],
    choices: [
      { label: "Open the slow-query log", to: "queries" },
      { label: "Raise the timeout to 10 minutes and push", to: "hotfix" },
    ],
  },
  hotfix: {
    text: [
      "You edit the config straight on the server. Save. Restart PHP-FPM.",
      "The export page loads. So does a 500 on the login page. There is a stray character on line 41.",
    ],
    choices: [
      { label: "Roll back to yesterday’s config", to: "rollback" },
      { label: "Fix it live, quickly", to: "hotfix-again" },
    ],
  },
  "hotfix-again": {
    text: ["Second edit. Login works. Now the config cache is stale, and every page is using last week’s database password."],
    choices: [{ label: "Roll back. Now.", to: "rollback" }],
  },
  queries: {
    text: [
      "The log is a wall of identical queries: one per row, each fetching the same related record.",
      "Fifty thousand rows, fifty thousand and one queries. A classic N+1.",
    ],
    choices: [
      { label: "Eager-load the relation", to: "eager" },
      { label: "Add an index and hope", to: "index" },
    ],
  },
  index: {
    text: ["The index helps, a little. 30 seconds becomes 26. The timeout does not care about your feelings."],
    choices: [{ label: "All right, eager-load it", to: "eager" }],
  },
  eager: {
    text: [
      "One query instead of fifty thousand. Locally the export now finishes in under five minutes.",
      "But the browser still has to sit there and wait for it.",
    ],
    choices: [
      { label: "Move the export to a queued job", to: "morning" },
      { label: "Ship it as is", to: "ship" },
    ],
  },
  ship: {
    text: [
      "Production run: 4 minutes 40 seconds. The browser gave up at 60.",
      "Somewhere on the server, a perfect spreadsheet finishes generating for nobody.",
    ],
    choices: [{ label: "Queue it properly", to: "morning" }],
  },
  morning: {
    text: [
      "A queued job, chunked writes, and a download link when it’s ready. The 7 a.m. report arrives in three minutes.",
      "You write a short postmortem, close the laptop, and the dog decides it’s time for a walk.",
    ],
    ending: { id: "morning", title: "Morning, hero" },
  },
  rollback: {
    text: [
      "Yesterday’s config goes back on. Login works. The export still times out, but at least it times out politely.",
      "You write “never edit production by hand” on a sticky note. You have a lot of these sticky notes.",
    ],
    ending: { id: "rollback", title: "Rollback at dawn" },
  },
  "back-to-bed": {
    text: [
      "Staging can wait until morning. You file a ticket titled “Who routed staging to my phone?” and put the phone face down.",
      "The cat has taken your pillow. You let it.",
    ],
    ending: { id: "back-to-bed", title: "Back to bed" },
  },
};
