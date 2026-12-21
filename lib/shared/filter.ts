// A small, deliberately conservative word filter for names and guestbook notes.
// Shared so the browser can warn before sending; the server enforces it.

const leet: Record<string, string> = {
  "0": "o",
  "1": "i",
  "!": "i",
  "3": "e",
  "4": "a",
  "@": "a",
  "5": "s",
  $: "s",
  "7": "t",
  "8": "b",
  "9": "g",
};

// Matched as whole words after normalising.
const words = [
  "fuck", "fucker", "fucking", "fck", "fuk", "motherfucker", "shit", "bullshit", "bitch", "bitches",
  "cunt", "dick", "dickhead", "cock", "pussy", "asshole", "bastard", "whore", "slut", "twat", "wank",
  "wanker", "prick", "rape", "rapist", "porn", "nazi", "hitler", "kys",
  "nigger", "nigga", "faggot", "fag", "retard", "retarded", "tranny", "chink", "spic", "kike", "gook",
  "putangina", "tangina", "puta", "putang", "gago", "ulol", "tarantado", "punyeta", "pakyu",
  "kantot", "kantutan", "jakol", "bilat", "pekpek", "titi", "burat", "tamod",
];

// Matched anywhere once spaces and punctuation are squashed out ("f u c k", "f.u.c.k").
// Only long, unambiguous stems belong here, to avoid blocking innocent words.
const stems = ["fuck", "nigger", "nigga", "faggot", "putangina", "tangina", "motherfuck", "kantot"];

function normalise(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[01!3485$79@]/g, (c) => leet[c] ?? c);
}

export function containsBlockedWord(text: string) {
  const norm = normalise(text);
  const tokens = norm.split(/[^a-z]+/).filter(Boolean);
  const blocked = new Set(words);
  for (const token of tokens) {
    if (blocked.has(token)) return true;
    // Catch stretched spellings like "fuuuck".
    if (blocked.has(token.replace(/(.)\1+/g, "$1"))) return true;
  }
  const squashed = norm.replace(/[^a-z]/g, "").replace(/(.)\1+/g, "$1");
  return stems.some((stem) => squashed.includes(stem));
}

export function containsLink(text: string) {
  return /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|xyz|ru|me|ph|co|gg|ly)\b)/i.test(text);
}
