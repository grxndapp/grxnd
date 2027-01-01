import "server-only";
import { LmsPlatform, LmsUni, lmsPlatforms } from "./types";

/**
 * Unis students can pick by name. To add one, add a line. To stop connecting to one straight away, on the
 * website and in the app, set `off: true` and push the website. Its students can still upload their files.
 */
type Uni = { id: string; name: string; platform: LmsPlatform; address?: string; off?: boolean };

const unis: Uni[] = [
   { id: "glasgow", name: "University of Glasgow", platform: "moodle", address: "moodle.gla.ac.uk" },
   { id: "strathclyde", name: "University of Strathclyde", platform: "moodle", address: "classes.myplace.strath.ac.uk" },
   { id: "napier", name: "Edinburgh Napier University", platform: "moodle", address: "moodle.napier.ac.uk" },
   { id: "st-andrews", name: "University of St Andrews", platform: "moodle", address: "moody.st-andrews.ac.uk/moodle" },
   { id: "rgu", name: "Robert Gordon University", platform: "moodle", address: "campusmoodle.rgu.ac.uk" },
   { id: "sruc", name: "SRUC", platform: "moodle", address: "moodle.sruc.ac.uk" },
   { id: "edinburgh", name: "University of Edinburgh", platform: "blackboard" },
   { id: "aberdeen", name: "University of Aberdeen", platform: "blackboard" },
   { id: "gcu", name: "Glasgow Caledonian University", platform: "blackboard" },
   { id: "heriot-watt", name: "Heriot-Watt University", platform: "canvas" },
   { id: "stirling", name: "University of Stirling", platform: "canvas" },
   { id: "qmu", name: "Queen Margaret University", platform: "canvas" },
   { id: "gsa", name: "The Glasgow School of Art", platform: "canvas" },
   { id: "uws", name: "University of the West of Scotland", platform: "brightspace" },
   { id: "uhi", name: "University of the Highlands and Islands", platform: "brightspace" },
];

export const findUni = (id: string) => unis.find(uni => uni.id === id);
export const canConnect = (uni: Uni) => lmsPlatforms[uni.platform].ready && !!uni.address && !uni.off;

export const uniList: LmsUni[] = unis
   .map(uni => ({ id: uni.id, name: uni.name, platform: uni.platform, ready: canConnect(uni) }))
   // The ones that work come first, so nobody has to scroll past the others.
   .sort((a, b) => Number(b.ready) - Number(a.ready) || a.name.replace(/^(The )?University of (the )?/, "").localeCompare(b.name.replace(/^(The )?University of (the )?/, "")));
