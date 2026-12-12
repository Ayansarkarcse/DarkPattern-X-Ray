import { lookup } from "node:dns/promises";
import net from "node:net";

function isPrivate(ip: string) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
  }
  const v = ip.toLowerCase();
  return v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80") || v.startsWith("::ffff:127.") || v.startsWith("::ffff:10.") || v.startsWith("::ffff:192.168.");
}

/**
 * Accepts http(s) URLs on the public internet, plus this app's own host so
 * the built-in demo store can be scanned. Returns a normalised URL or throws
 * an error whose message is safe to show.
 */
export async function checkTarget(raw: string, ownHost: string | null): Promise<URL> {
  let input = raw.trim();
  if (!/^https?:\/\//i.test(input)) input = `https://${input}`;
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    throw new Error("That doesn’t look like a web address. Try something like example.com/checkout.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Only http and https addresses can be scanned.");
  if (ownHost && url.host === ownHost) return url;
  let addrs: { address: string }[];
  try {
    addrs = await lookup(url.hostname, { all: true });
  } catch {
    throw new Error(`Couldn’t find ${url.hostname}. Check the spelling of the address.`);
  }
  if (addrs.some((a) => isPrivate(a.address))) throw new Error("Private and local network addresses can’t be scanned.");
  return url;
}
