import "server-only";
import http from "node:http";
import https from "node:https";
import dns from "node:dns";
import { BlockList, isIP } from "node:net";

/**
 * Requests to a web address that a student typed in.
 *
 * Someone could type an address that points inside our own network instead of at a school, so this
 * only talks to public https addresses. The check runs on the address actually being connected to,
 * which means a name that changes where it points can't get around it.
 */

const TIMEOUT_MS = 15_000;
const MAX_BYTES = 15 * 1024 * 1024;

const privateV4 = new BlockList();
([
   ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16],
   ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15],
   ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4],
] as const).forEach(([address, prefix]) => privateV4.addSubnet(address, prefix, "ipv4"));

// Public IPv6 addresses all start 2000::/3. The two blocked ranges inside it can wrap a private IPv4 address.
const publicV6 = new BlockList();
publicV6.addSubnet("2000::", 3, "ipv6");
const wrappedV6 = new BlockList();
wrappedV6.addSubnet("2002::", 16, "ipv6");
wrappedV6.addSubnet("2001::", 32, "ipv6");

export class BlockedAddressError extends Error {}

export function isPublicAddress (address: string) {
   const version = isIP(address);
   if (version === 4) return !privateV4.check(address, "ipv4");
   if (version === 6) return publicV6.check(address, "ipv6") && !wrappedV6.check(address, "ipv6");
   return false;
}

/** A Moodle running on your own computer, for testing. Never allowed on the live website. */
function isLocalTestSite (url: URL) {
   return process.env.NODE_ENV !== "production" && ["localhost", "127.0.0.1"].includes(url.hostname);
}

export function isAllowedUrl (url: URL) {
   if (url.username || url.password) return false;
   if (isLocalTestSite(url)) return url.protocol === "http:" || url.protocol === "https:";
   if (url.protocol !== "https:") return false;
   const host = url.hostname.replace(/^\[|\]$/g, "");
   return isIP(host) ? isPublicAddress(host) : host.includes(".");
}

const publicLookup: import("node:net").LookupFunction = (hostname, options, callback) => {
   dns.lookup(hostname, { ...options, all: true }, (error, addresses) => {
      if (error) return callback(error, "", 0);
      if (!addresses.length || addresses.some(({ address }) => !isPublicAddress(address))) {
         return callback(new BlockedAddressError(`${hostname} is not a public address`), "", 0);
      }
      if (options.all) return callback(null, addresses as any);
      callback(null, addresses[0].address, addresses[0].family);
   });
};

export type PublicResponse = { status: number; location: string | null; contentType: string; body: string; bytes: Buffer };

export class TooBigError extends Error {}

export const publicPost = (address: string, body: string, contentType: string) => send(address, { body, contentType });
export const publicGet = (address: string) => send(address);

/** Downloads a file as it is. Fails if it's bigger than `maxBytes`. */
export const publicDownload = (address: string, maxBytes: number) => send(address, undefined, { maxBytes, timeout: 60_000 });

/** Redirects are never followed here, so a password or token only goes where it was meant to. */
function send (
   address: string, post?: { body: string; contentType: string },
   { maxBytes = MAX_BYTES, timeout = TIMEOUT_MS } = {},
): Promise<PublicResponse> {
   const url = new URL(address);
   if (!isAllowedUrl(url)) return Promise.reject(new BlockedAddressError(`${url.host} is not allowed`));

   return new Promise((resolve, reject) => {
      const request = (url.protocol === "https:" ? https : http).request(url, {
         method: post ? "POST" : "GET",
         headers: {
            ...(post && { "Content-Type": post.contentType, "Content-Length": Buffer.byteLength(post.body) }),
            "Accept": post ? "application/json" : "*/*",
            "User-Agent": "Grxnd/1.0",
         },
         signal: AbortSignal.timeout(timeout),
         ...(isLocalTestSite(url) ? {} : { lookup: publicLookup }),
      }, (response) => {
         const chunks: Buffer[] = [];
         let size = 0;
         response.on("data", (chunk: Buffer) => {
            size += chunk.length;
            if (size > maxBytes) request.destroy(new TooBigError("The reply was too big"));
            else chunks.push(chunk);
         });
         response.on("error", reject);
         response.on("end", () => resolve({
            status: response.statusCode ?? 0,
            location: response.headers.location ?? null,
            contentType: response.headers["content-type"] ?? "",
            get bytes () { return Buffer.concat(chunks); },
            get body () { return Buffer.concat(chunks).toString("utf8"); },
         }));
      });
      request.on("error", reject);
      request.end(post?.body);
   });
}
