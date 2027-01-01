/**
 * Reads a student's courses and files from inside their own signed-in Moodle page, for unis that don't let
 * apps connect. It asks Moodle the same questions Moodle's own pages ask, so it can only ever see what the
 * student can already open. It never sees their password.
 *
 * It's kept as text because it runs on the Moodle page, not in Grxnd. The app runs it in its sign-in screen
 * and the website runs it from a bookmark button. The app's copy (src/lib/lms/moodlePage.ts) must stay the same.
 */

/** Makes `{ read(progress), file(externalId, url, kind) }`. */
const makeReader = String.raw`function () {
   const moodle = window.M && window.M.cfg;
   if (!moodle || !moodle.sesskey) throw new Error("This isn't a Moodle page. Open your uni's Moodle, then try again.");
   const root = moodle.wwwroot;
   const LIMIT = 20 * 1024 * 1024;
   const parse = (html) => new DOMParser().parseFromString(String(html == null ? "" : html), "text/html");
   const plain = (html) => (parse(html).body.textContent || "").replace(/\s+/g, " ").trim();
   const page = async (address) => parse(await (await fetch(address)).text());
   const inside = (address) => address.startsWith(root + "/") && address.includes("/pluginfile.php/");
   const nameOf = (address) => {
      const last = new URL(address).pathname.split("/").pop() || "file";
      try { return decodeURIComponent(last); } catch (error) { return last; }
   };
   const mainOf = (html) => html.querySelector("[role='main'], #region-main") || html;
   const fileLinks = (html) => [...new Set([...mainOf(html).querySelectorAll("a[href], iframe[src], object[data], embed[src], video source[src]")]
      .map((element) => element.getAttribute("href") || element.getAttribute("src") || element.getAttribute("data"))
      .map((link) => { try { return new URL(link, root + "/").href; } catch (error) { return ""; } })
      .filter(inside))];

   const ask = async (methodname, args) => {
      const response = await fetch(root + "/lib/ajax/service.php?sesskey=" + encodeURIComponent(moodle.sesskey) + "&info=" + methodname, {
         method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify([{ index: 0, methodname, args }]),
      });
      const reply = await response.json();
      const answer = Array.isArray(reply) ? reply[0] : { error: true, exception: reply };
      if (answer.error) throw Object.assign(new Error("Moodle wouldn't send your courses. Try again in a minute."), { code: answer.exception && answer.exception.errorcode });
      return answer.data;
   };

   const listCourses = async () => {
      const list = (classification) => ask("core_course_get_enrolled_courses_by_timeline_classification", { classification, limit: 0, offset: 0, sort: "fullname" });
      const signedOut = (error) => ["servicerequireslogin", "invalidsesskey", "requireloginerror"].includes(error.code);
      try {
         return (await list("allincludinghidden").catch((error) => { if (signedOut(error)) throw error; return list("all"); })).courses;
      } catch (error) {
         throw signedOut(error) ? Object.assign(new Error("Sign in to Moodle first, then try again."), { signedOut: true }) : error;
      }
   };

   // Older Moodles can't send a course's contents as data, so read them off the course page.
   const itemsOnPage = async (address) => [...(await page(address)).querySelectorAll("li.section")].flatMap((section) => {
      const name = plain((section.querySelector(".sectionname") || {}).innerHTML) || section.getAttribute("aria-label") || "";
      return [...section.querySelectorAll("li.activity")].map((activity) => {
         const link = activity.querySelector("a[href*='/mod/']");
         const title = activity.querySelector(".instancename");
         if (!link || !title) return null;
         title.querySelectorAll(".accesshide").forEach((hidden) => hidden.remove());
         return { id: activity.id.replace(/\D/g, ""), type: (activity.className.match(/modtype_(\w+)/) || [])[1] || "", name: plain(title.innerHTML), url: link.href, section: name };
      }).filter(Boolean);
   });
   const itemsIn = async (id, address) => {
      let state;
      try { state = JSON.parse(await ask("core_courseformat_get_state", { courseid: id })); } catch (error) { return itemsOnPage(address); }
      return state.section.flatMap((section) => state.cm
         .filter((item) => String(item.sectionid) === String(section.id) && item.url && item.uservisible !== false)
         .map((item) => ({ id: String(item.id), type: item.module, name: plain(item.name), url: plain(item.url), section: plain(section.title) })));
   };

   const materialsIn = async (id, address) => {
      const kinds = { resource: "file", page: "page", url: "link" };
      const materials = [];
      for (const item of await itemsIn(id, address)) {
         const { type, ...found } = item;
         if (kinds[type]) materials.push({ ...found, kind: kinds[type] });
         if (type !== "folder") continue;
         try {
            for (const link of fileLinks(await page(item.url))) {
               const name = nameOf(link);
               const path = decodeURIComponent(new URL(link).pathname.split("/content/")[1] || name).replace(/^\d+\//, "");
               materials.push({ ...found, id: item.id + "/" + path, name, fileName: name, url: link, kind: "file" });
            }
         } catch (error) { /* this folder won't open, so carry on with the rest */ }
      }
      return materials;
   };

   const read = async (progress) => {
      progress(0, 0);
      const courses = (await listCourses()).map((course) => ({
         id: String(course.id), name: plain(course.fullname), code: plain(course.shortname), url: root + "/course/view.php?id=" + course.id,
         startsAt: course.startdate ? course.startdate * 1000 : null, endsAt: course.enddate ? course.enddate * 1000 : null,
      }));
      let done = 0;
      progress(done, courses.length);
      const waiting = [...courses];
      await Promise.all([1, 2, 3].map(async () => {
         for (let course = waiting.shift(); course; course = waiting.shift()) {
            try { course.materials = await materialsIn(Number(course.id), course.url); } catch (error) { /* left out, so Grxnd keeps what it had */ }
            progress(++done, courses.length);
         }
      }));
      return { site: root, courses };
   };

   const fileFrom = async (response) => {
      if (!response.ok) throw new Error("Moodle wouldn't open this one.");
      const tooBig = Object.assign(new Error("This file is over 20 MB."), { final: true });
      if (Number(response.headers.get("content-length")) > LIMIT) throw tooBig;
      const data = await response.arrayBuffer();
      if (data.byteLength > LIMIT) throw tooBig;
      return { name: nameOf(response.url), data };
   };
   // final means trying again won't help.
   const file = async (url, kind) => {
      if (!url.startsWith(root + "/")) throw Object.assign(new Error("This file isn't on your uni's Moodle."), { final: true });
      const address = new URL(url);
      if (!inside(url) && kind === "file") address.searchParams.set("redirect", "1");
      const response = await fetch(address);
      if (new URL(response.url).pathname.includes("/login/")) throw Object.assign(new Error("Sign in to Moodle first, then try again."), { signedOut: true });
      if (kind === "file" && inside(response.url)) return fileFrom(response);

      const html = parse(await response.text());
      if (kind === "page") {
         const content = mainOf(html).querySelector(".generalbox") || html.querySelector("#region-main .box");
         if (!content) throw Object.assign(new Error("Moodle wouldn't open this one."), { final: true });
         content.querySelectorAll("script,style").forEach((part) => part.remove());
         content.querySelectorAll("p,li,br,h1,h2,h3,h4,h5,h6,div,tr").forEach((part) => part.append("\n"));
         const text = content.textContent.replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
         return { name: "page.txt", data: new TextEncoder().encode(text).buffer };
      }
      const link = fileLinks(html)[0];
      if (!link) throw Object.assign(new Error("There's no file here to bring in."), { final: true });
      return fileFrom(await fetch(link));
   };
   return { read, file };
}`;

/**
 * For the app. Runs on every page in its sign-in screen and says when the student is signed in to Moodle.
 * After that the app calls window.__grxnd.read() and window.__grxnd.file(id, url, kind).
 */
export const moodleAppScript = String.raw`(function () {
   const send = (message) => window.ReactNativeWebView.postMessage(JSON.stringify(message));
   const start = () => {
      if (window.__grxnd || window.top !== window || !document.body) return;
      if (!(window.M && window.M.cfg && window.M.cfg.sesskey)) return;
      if (document.body.classList.contains("notloggedin") || location.pathname.includes("/login/")) return;
      const reader = (${makeReader})();
      const problem = (error) => ({ problem: error.message || "Something went wrong.", signedOut: !!error.signedOut, final: !!error.final });
      window.__grxnd = {
         read: () => reader.read((done, total) => send({ type: "progress", done, total }))
            .then((found) => send({ type: "courses", ...found }), (error) => send({ type: "failed", ...problem(error) })),
         file: async (id, url, kind) => {
            try {
               const { name, data } = await reader.file(url, kind);
               const bytes = new Uint8Array(data);
               const size = 3 * 64 * 1024; // a multiple of 3, so the pieces join up again
               for (let at = 0; at < bytes.length; at += size) {
                  let text = "";
                  const piece = bytes.subarray(at, at + size);
                  for (let i = 0; i < piece.length; i += 8192) text += String.fromCharCode.apply(null, piece.subarray(i, i + 8192));
                  send({ type: "piece", id, data: btoa(text) });
               }
               send({ type: "file", id, name, size: bytes.length });
            } catch (error) { send({ type: "file", id, ...problem(error) }); }
         },
      };
      // Unis that let apps connect end on a page with a link back to the app, which holds the student's key.
      const link = document.querySelector("a[href*='://token=']");
      send({ type: "signed-in", link: link && link.getAttribute("href") });
   };
   start();
   document.addEventListener("DOMContentLoaded", start);
   window.addEventListener("load", start);
})(); true;`;

/** For the website's bookmark button. Shows a small box on Moodle, then hands everything to the Grxnd tab. */
const bookmark = String.raw`async function (grxnd, key) {
   if (window.__grxndBusy) return;
   window.__grxndBusy = true;
   const old = document.getElementById("grxnd-reader");
   if (old) old.remove();
   const box = document.createElement("div");
   box.id = "grxnd-reader";
   box.setAttribute("role", "status");
   box.style.cssText = "position:fixed;top:20px;right:20px;z-index:2147483647;width:300px;padding:18px;border-radius:16px;background:#fff;color:#0a0a0a;font:16px/1.4 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.25)";
   const words = document.createElement("div");
   box.append(words);
   document.body.append(box);
   const button = (text, action) => {
      const element = document.createElement("button");
      element.textContent = text;
      element.style.cssText = "display:block;width:100%;margin-top:12px;padding:11px;border:0;border-radius:12px;background:#1121ff;color:#fff;font:inherit;cursor:pointer";
      element.addEventListener("click", action);
      box.append(element);
   };
   try {
      const reader = (${makeReader})();
      const found = await reader.read((done, total) => { words.textContent = total ? "Reading your courses: " + done + " of " + total : "Finding your courses"; });
      let grxndTab = null;
      if (window.__grxndListener) window.removeEventListener("message", window.__grxndListener);
      window.__grxndListener = async (event) => {
         if (event.origin !== grxnd || !grxndTab || event.source !== grxndTab || !event.data) return;
         const reply = (message, transfer) => event.source.postMessage({ key, ...message }, grxnd, transfer);
         if (event.data.type === "grxnd-ready") reply({ type: "courses", ...found });
         if (event.data.type === "grxnd-get" && event.data.key === key) {
            const { id, url, kind } = event.data;
            try {
               const file = await reader.file(url, kind);
               reply({ type: "file", id, ...file }, [file.data]);
            } catch (error) { reply({ type: "file", id, problem: error.message, signedOut: !!error.signedOut, final: !!error.final }); }
         }
      };
      window.addEventListener("message", window.__grxndListener);
      words.textContent = "Found " + found.courses.length + (found.courses.length === 1 ? " course." : " courses.") + " Keep this tab open while Grxnd brings in your files.";
      button("Bring them into Grxnd", () => { grxndTab = window.open(grxnd + "/connect", "grxnd-connect"); });
   } catch (error) {
      words.textContent = error.message;
      button("Close", () => box.remove());
   } finally {
      window.__grxndBusy = false;
   }
}`;

/** The address of the bookmark button. `key` lets Grxnd tell its own button from any other page. */
export function moodleBookmark (grxnd: string, key: string) {
   return `javascript:${encodeURIComponent(`void (${bookmark})(${JSON.stringify(grxnd)}, ${JSON.stringify(key)})`)}`;
}
