// How often one visitor can send the form. Counted in memory only, as the privacy policy says.

const LIMIT = 10;
const WINDOW = 10 * 60_000;

/** The address, or the /64 that a home gets with IPv6: counting each address there would limit nobody. */
export const visitorKey = (address) => {
  const mapped = address.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  if (mapped) return mapped[1];
  if (!/^[\da-f:]+$/i.test(address) || !address.includes(":")) return address;
  const [head, tail] = address.toLowerCase().split("::");
  const parts = (text) => (text ? text.split(":") : []);
  const zeros = tail === undefined ? [] : Array(Math.max(0, 8 - parts(head).length - parts(tail).length)).fill("0");
  return `${[...parts(head), ...zeros, ...parts(tail)].slice(0, 4).map((p) => p.replace(/^0+(?=.)/, "")).join(":")}::/64`;
};

/** Returns a function that says how many seconds a visitor has to wait, or 0. */
export const createLimit = (now = Date.now) => {
  const visitors = new Map();
  let nextCleaning = now() + WINDOW;
  return (visitor) => {
    const time = now();
    if (time >= nextCleaning) {
      nextCleaning = time + WINDOW;
      for (const [key, { resets }] of visitors) if (resets <= time) visitors.delete(key);
    }
    let seen = visitors.get(visitor);
    if (!seen || seen.resets <= time) visitors.set(visitor, (seen = { count: 0, resets: time + WINDOW }));
    seen.count += 1;
    return seen.count > LIMIT ? Math.ceil((seen.resets - time) / 1000) : 0;
  };
};
