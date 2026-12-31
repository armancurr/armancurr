export type Project = {
  slug: string;
  name: string;
  /** Under the name, on the wall. */
  short: string;
  /** The sentence at the top once it is open. */
  line: string;
  url: string;
  /** Frozen pages in public/frames/<slug>/, in order. "landing" is always there. */
  screens: { id: string; label: string }[];
};

/** Add a project here once its frames are in public/frames/<slug>/. */
export const projects: Project[] = [
  {
    slug: "dyor",
    name: "Dyor",
    short: "Due diligence for memecoins",
    line: "Dyor checks a memecoin’s story, product and launch, and shows the evidence for every finding.",
    url: "https://www.dyor.trading",
    screens: [
      { id: "check", label: "A finished check" },
      { id: "callers", label: "Callers" },
      { id: "launched", label: "Launched" },
      { id: "scout", label: "Scout" },
      { id: "research", label: "Research" },
    ],
  },
  {
    slug: "corvine",
    name: "Corvine",
    short: "Trading bots without code",
    line: "Corvine is a canvas where you connect a few steps and get a memecoin trading bot.",
    url: "https://corvine.trade",
    screens: [
      { id: "editor", label: "Flow editor" },
      { id: "terminal", label: "Terminal" },
      { id: "flows", label: "Flows" },
      { id: "history", label: "History" },
      { id: "wallets", label: "Wallets" },
    ],
  },
  {
    slug: "bankd",
    name: "Bankd",
    short: "A prop firm for memecoin traders",
    line: "Bankd funds traders who can prove themselves on a simulated account, and pays them in SOL.",
    url: "https://www.bankd.fun",
    screens: [
      { id: "trade", label: "Terminal" },
      { id: "accounts", label: "Accounts" },
      { id: "leaderboard", label: "Leaderboard" },
      { id: "treasury", label: "Treasury" },
      { id: "programs", label: "Programs" },
    ],
  },
  {
    slug: "rattlepawn",
    name: "Rattlepawn",
    short: "A pawn shop for memecoins",
    line: "Rattlepawn lets you borrow SOL against a memecoin bag without selling it.",
    url: "https://www.rattlepawn.fun",
    screens: [
      { id: "market", label: "Market" },
      { id: "pawn", label: "Pawn a bag" },
      { id: "loan", label: "One loan" },
      { id: "loans", label: "My loans" },
    ],
  },
];
