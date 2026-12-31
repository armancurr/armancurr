export type Project = {
  slug: string;
  name: string;
  /** Under the name, on the wall. */
  short: string;
  /** The sentence at the top once it is open. \n is where a wide screen breaks it: three lines, the middle one longest. */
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
    line: "Paste a memecoin, an X post or a website. Dyor checks\nwhether the story is true, who bought at launch and what the\ncode does, and shows proof for everything it finds.",
    url: "https://www.dyor.trading",
    screens: [
      { id: "check", label: "A finished check" },
      { id: "home", label: "Check" },
      { id: "launched", label: "Launched" },
      { id: "scout", label: "Scout" },
      { id: "research", label: "Research" },
    ],
  },
  {
    slug: "corvine",
    name: "Corvine",
    short: "Trading bots without code",
    line: "Connect a few steps and Corvine turns them into a\ntrading bot, no code. It checks every new coin on pump.fun,\nbuys what fits your rules and sells when you said to.",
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
    line: "Trade with practice money at real prices. Pass two\nstages without losing too much and Bankd gives you up to\n$25,000 to trade. Keep up to 85% of the profit in SOL.",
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
    line: "Lock up your memecoins and borrow SOL from\nanother trader on your terms. A crash can’t take your coins,\nand you get them back when you pay on time.",
    url: "https://www.rattlepawn.fun",
    screens: [
      { id: "market", label: "Market" },
      { id: "pawn", label: "Pawn a bag" },
      { id: "loan", label: "One loan" },
      { id: "loans", label: "My loans" },
    ],
  },
];
