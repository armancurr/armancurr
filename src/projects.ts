export type Project = {
  slug: string;
  name: string;
  /** Under the name, on the wall. */
  short: string;
  /** The sentence at the top once it is open. \n is where a wide screen breaks it: three lines, the middle one longest. */
  line: string;
  /** How large that is on a phone, as a share of the width, so that its lines fill it. */
  fit: number;
  /** Left out while a site is not online. */
  url?: string;
  /** Frozen pages in public/frames/<slug>-light and <slug>-dark, or <slug> for a site with one look, in order. "landing" is always there. */
  screens: { id: string; label: string }[];
};

/** Add a project here once its frames are in public/frames. */
export const projects: Project[] = [
  {
    slug: "dyor",
    name: "Dyor",
    short: "Due diligence for memecoins",
    line: "Paste a memecoin, an X post or a website. Dyor checks\nwhether the story is true, who bought at launch and what the\ncode does, and shows proof for everything it finds.",
    fit: 0.0797,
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
    fit: 0.073,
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
    short: "Prop firm for memecoin traders",
    line: "Trade with practice money at real prices. Pass two\nstages without losing too much and Bankd gives you up to\n$25,000 to trade. Keep up to 85% of the profit in SOL.",
    fit: 0.0725,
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
    short: "Pawn shop for memecoins",
    line: "Lock up your memecoins and borrow SOL from\nanother trader on your terms. A crash can’t take your coins,\nand you get them back when you pay on time.",
    fit: 0.0738,
    url: "https://www.rattlepawn.fun",
    screens: [
      { id: "market", label: "Market" },
      { id: "pawn", label: "Pawn a bag" },
      { id: "loan", label: "One loan" },
      { id: "loans", label: "My loans" },
    ],
  },
  {
    slug: "4thstreet",
    name: "4th Street",
    short: "Launchpad backed by real assets",
    line: "Launch a coin priced in a real asset, like gold\nor a stock. The price follows a set curve, and at the\ntarget, the money raised becomes its market.",
    fit: 0.0843,
    url: "https://4thstreet.fun",
    screens: [
      { id: "token", label: "One coin" },
      { id: "board", label: "Board" },
      { id: "launch", label: "Launch a coin" },
      { id: "assets", label: "Assets" },
      { id: "traits", label: "Market structures" },
    ],
  },
  {
    slug: "westworld",
    name: "Westworld",
    short: "Coins with AI agents that code",
    line: "Launch a coin and an AI agent starts improving\nopen source code. Other computers test each change\nbefore it counts, and trading fees pay for its work.",
    fit: 0.0736,
    screens: [
      { id: "coin", label: "One coin" },
      { id: "explore", label: "Explore" },
      { id: "launch", label: "Launch a coin" },
      { id: "portfolio", label: "Portfolio" },
      { id: "verifiers", label: "Verifiers" },
    ],
  },
];
