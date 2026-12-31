type Net = { saveData?: boolean; effectiveType?: string };
const net = () => (navigator as Navigator & { connection?: Net }).connection;

/** A connection to keep free for what is on the screen. Where the browser does not tell, the clock does. */
export function slow() {
  const type = net()?.effectiveType;
  if (scarce() || (type && type !== "4g")) return true;
  const [page] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  return !!page && page.domContentLoadedEventEnd > 6000;
}

/** Somebody saving data, or hardly any connection at all. */
export const scarce = () => !!net()?.saveData || /2g/.test(net()?.effectiveType ?? "");
