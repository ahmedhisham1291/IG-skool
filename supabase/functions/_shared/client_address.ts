// The client's network address, for the per-address limits of kid-sign-in (adr 0025).
//
// Hosted Supabase serves every request through Cloudflare, which sets `cf-connecting-ip` to the
// address that connected to it and replaces any value the client sent. Behind it, the platform
// appends the address it saw to `x-forwarded-for`, so only the last entry of that header is
// written by the platform; the entries before it are whatever the client sent. The local stack
// (Kong) has no Cloudflare and appends to `x-forwarded-for` the same way.
//
// IPv6 addresses are cut to their /64 prefix: one subscriber usually holds a whole /64, and
// counting single addresses would let one client rotate through 2^64 of them.

const IPV4 = /^(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;
const IPV6 = /^[0-9a-f:]{2,39}$/i;

/** The /64 prefix of a full or compressed IPv6 address, or null when it is not one. */
function ipv6Prefix(address: string): string | null {
  if (!IPV6.test(address) || !address.includes(':')) return null;
  const halves = address.split('::');
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(':') : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const missing = 8 - head.length - tail.length;
  if (missing < 0 || (halves.length === 1 && missing !== 0)) return null;
  const groups = [...head, ...Array<string>(missing).fill('0'), ...tail];
  if (groups.some((g) => g.length === 0 || g.length > 4)) return null;
  return `${groups
    .slice(0, 4)
    .map((g) => parseInt(g, 16).toString(16))
    .join(':')}::/64`;
}

/** The address in a canonical form, or null when it is not an IP address. */
export function normalizeAddress(raw: string): string | null {
  const value = raw.trim().toLowerCase();
  if (IPV4.test(value)) return value;
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(value);
  if (mapped?.[1] && IPV4.test(mapped[1])) return mapped[1];
  return ipv6Prefix(value);
}

/**
 * The wider network of a counted address, for a second, looser limit: an IPv6 /48 (what a
 * tunnel broker or a cloud host hands one customer, 65,536 /64s) or an IPv4 /24. Per-address
 * limits alone let one customer of such a network rotate through every /64 (W29, F-13).
 */
export function addressNetwork(address: string): string {
  const v6 = /^([0-9a-f]{1,4}):([0-9a-f]{1,4}):([0-9a-f]{1,4}):[0-9a-f]{1,4}::\/64$/.exec(address);
  if (v6) return `${v6[1]}:${v6[2]}:${v6[3]}::/48`;
  const v4 = /^(\d+\.\d+\.\d+)\.\d+$/.exec(address);
  if (v4) return `${v4[1]}.0/24`;
  return address;
}

/**
 * The client's own address as the platform saw it, unchanged, for Auth's per-address limits
 * (`sb-forwarded-for`, docs/SETUP.md); null when no header holds a valid one.
 */
export function clientIp(req: Request): string | null {
  const raw =
    req.headers.get('cf-connecting-ip') ??
    (req.headers.get('x-forwarded-for') ?? '').split(',').pop() ??
    '';
  const value = raw.trim();
  return normalizeAddress(value) ? value : null;
}

/** The address to count a request against; `unknown` when no header holds one. */
export function clientAddress(req: Request): string {
  const cf = req.headers.get('cf-connecting-ip');
  const fromCf = cf ? normalizeAddress(cf) : null;
  if (fromCf) return fromCf;
  const last = (req.headers.get('x-forwarded-for') ?? '').split(',').pop() ?? '';
  return normalizeAddress(last) ?? 'unknown';
}
