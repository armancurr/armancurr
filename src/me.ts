import { IconBrandGithubFilled, IconBrandXFilled } from "@tabler/icons-react";

/** Everything personal on the site is in this file. */
export const me = {
  /** What the site is called: the browser tab and shared links. */
  title: "arman’s projects",
  site: "https://armanpreview.vercel.app",
  /** The sentence at the top of the home page. \n is where a wide screen breaks it: three lines, the middle one longest. */
  about:
    "i’m arman. i engineer onchain products end to end:\ntrading terminals, bot engines, lending protocols and ai agents,\nfrom the contract to the last pixel, and i move fast.",
  /** The last thing on the home page. */
  ending: "if you need something like this built,\nmessage me on x. tell me what it should do and who\nit’s for, and i’ll tell you how i’d build it.",
  /** Icons are from tabler.io/icons. */
  links: [
    { label: "x", href: "https://x.com/rrucnamra", Icon: IconBrandXFilled },
    { label: "github", href: "https://github.com/armancurr", Icon: IconBrandGithubFilled },
  ],
};
