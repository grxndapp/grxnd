/**
 * Reads a student's courses and materials from inside their own signed-in Moodle page.
 *
 * It asks Moodle the same questions Moodle's own pages ask, so it works when a school has app access
 * off, and it can only ever see what the student can already open. It never sees their password.
 *
 * It's kept as text because it runs on the Moodle page, not in Grxnd. On the website a bookmark
 * button runs it. The app can run the same text in its Moodle sign-in screen.
 */
const reader = String.raw`
async function (grxnd, key) {
   if (window.__grxndBusy) return;
   window.__grxndBusy = true;

   document.getElementById("grxnd-reader")?.remove();
   const box = document.createElement("div");
   box.id = "grxnd-reader";
   box.setAttribute("role", "status");
   box.style.cssText = "position:fixed;top:20px;right:20px;z-index:2147483647;width:300px;padding:18px;border-radius:16px;background:#fff;color:#0a0a0a;font:16px/1.4 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.25)";
   const words = document.createElement("div");
   box.append(words);
   document.body.append(box);
   const say = (text) => { words.textContent = text; };
   const button = (text, action) => {
      const element = document.createElement("button");
      element.textContent = text;
      element.style.cssText = "display:block;width:100%;margin-top:12px;padding:11px;border:0;border-radius:12px;background:#1121ff;color:#fff;font:inherit;cursor:pointer";
      element.addEventListener("click", action);
      box.append(element);
   };
   const plain = (html) => (new DOMParser().parseFromString(String(html ?? ""), "text/html").body.textContent || "").replace(/\s+/g, " ").trim();

   try {
      const moodle = window.M && window.M.cfg;
      if (!moodle || !moodle.sesskey) throw new Error("This isn't a Moodle page. Open your school's Moodle, then press the button again.");
      const root = moodle.wwwroot;

      const ask = async (methodname, args) => {
         const response = await fetch(root + "/lib/ajax/service.php?sesskey=" + encodeURIComponent(moodle.sesskey) + "&info=" + methodname, {
            method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify([{ index: 0, methodname, args }]),
         });
         const reply = await response.json();
         const answer = Array.isArray(reply) ? reply[0] : { error: true, exception: reply };
         if (answer.error) throw Object.assign(new Error("Moodle wouldn't send your courses."), { code: answer.exception && answer.exception.errorcode });
         return answer.data;
      };
      const page = async (address) => new DOMParser().parseFromString(await (await fetch(address)).text(), "text/html");

      say("Finding your courses");
      const listCourses = (classification) => ask("core_course_get_enrolled_courses_by_timeline_classification", { classification, limit: 0, offset: 0, sort: "fullname" });
      let list;
      try {
         list = await listCourses("allincludinghidden").catch((error) => {
            if (error.code === "servicerequireslogin") throw error;
            return listCourses("all");
         });
      } catch (error) {
         if (error.code === "servicerequireslogin" || error.code === "invalidsesskey") throw new Error("Sign in to Moodle first, then press the button again.");
         throw error;
      }
      const courses = list.courses.map((course) => ({ id: course.id, name: plain(course.fullname), code: plain(course.shortname), url: root + "/course/view.php?id=" + course.id, sections: [], failed: false }));

      // Older Moodles can't send a course's contents as data, so read them off the course page.
      const readCoursePage = async (course) => [...(await page(course.url)).querySelectorAll("li.section")].map((section) => ({
         name: plain((section.querySelector(".sectionname") || {}).innerHTML) || section.getAttribute("aria-label") || "",
         items: [...section.querySelectorAll("li.activity")].map((activity) => {
            const link = activity.querySelector("a[href*='/mod/']");
            const title = activity.querySelector(".instancename");
            title && title.querySelectorAll(".accesshide").forEach((hidden) => hidden.remove());
            return link && title && { id: Number(activity.id.replace(/\D/g, "")), type: (activity.className.match(/modtype_(\w+)/) || [])[1] || "", name: plain(title.innerHTML), url: link.href };
         }).filter(Boolean),
      }));
      const readCourse = async (course) => {
         let state;
         try { state = JSON.parse(await ask("core_courseformat_get_state", { courseid: course.id })); } catch { return readCoursePage(course); }
         const items = state.cm.filter((item) => item.url && item.uservisible !== false && item.module !== "subsection");
         return state.section.map((section) => ({
            name: plain(section.title),
            items: items.filter((item) => String(item.sectionid) === String(section.id)).map((item) => ({ id: Number(item.id), type: item.module, name: plain(item.name), url: plain(item.url) })),
         }));
      };

      let done = 0;
      const waiting = [...courses];
      const progress = () => say("Reading your courses: " + done + " of " + courses.length);
      progress();
      await Promise.all([1, 2, 3].map(async () => {
         for (let course = waiting.shift(); course; course = waiting.shift()) {
            try { course.sections = (await readCourse(course)).filter((section) => section.items.length); } catch { course.failed = true; }
            done++;
            progress();
         }
      }));

      /* Getting one material's files, when the student asks for it in Grxnd. */
      const items = new Map(courses.flatMap((course) => course.sections.flatMap((section) => section.items)).map((item) => [item.id, item]));
      const LIMIT = 50 * 1024 * 1024;
      const inside = (address) => address.startsWith(root + "/") && address.includes("/pluginfile.php/");
      const fileFrom = async (response) => {
         if (!response.ok) throw new Error("Moodle wouldn't open this one.");
         if (Number(response.headers.get("content-length")) > LIMIT) throw new Error("This file is over 50 MB.");
         const data = await response.arrayBuffer();
         if (data.byteLength > LIMIT) throw new Error("This file is over 50 MB.");
         return { name: decodeURIComponent(new URL(response.url).pathname.split("/").pop() || "file"), type: (response.headers.get("content-type") || "").split(";")[0], data };
      };
      const getFiles = async (item) => {
         if (item.type === "page") {
            const content = (await page(item.url)).querySelector("[role='main'] .generalbox, #region-main .generalbox");
            if (!content) throw new Error("Moodle wouldn't open this one.");
            content.querySelectorAll("p,li,br,h1,h2,h3,h4,h5,h6,div,tr").forEach((part) => part.append("\n"));
            const text = content.textContent.replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
            return [{ name: item.name.replace(/[\\/:*?"<>|]/g, " ") + ".txt", type: "text/plain", data: new TextEncoder().encode(text).buffer }];
         }
         const address = new URL(item.url);
         if (item.type === "resource") address.searchParams.set("redirect", "1");
         const response = await fetch(address);
         if (inside(response.url)) return [await fileFrom(response)];
         const html = new DOMParser().parseFromString(await response.text(), "text/html");
         const main = html.querySelector("[role='main'], #region-main") || html;
         const links = [...new Set([...main.querySelectorAll("a[href], iframe[src], object[data], embed[src], video source[src]")]
            .map((element) => element.getAttribute("href") || element.getAttribute("src") || element.getAttribute("data"))
            .map((link) => new URL(link, root).href).filter(inside))];
         if (!links.length) throw new Error("There's no file here to bring in.");
         const files = [];
         for (const link of (item.type === "resource" ? links.slice(0, 1) : links.slice(0, 20))) files.push(await fileFrom(await fetch(link)));
         return files;
      };

      let grxndTab = null;
      window.__grxndListener && window.removeEventListener("message", window.__grxndListener);
      window.__grxndListener = async (event) => {
         if (event.origin !== grxnd || !grxndTab || event.source !== grxndTab || !event.data) return;
         const reply = (message, transfer) => event.source.postMessage({ key, ...message }, grxnd, transfer);
         if (event.data.type === "grxnd-ready") {
            reply({ type: "moodle-courses", site: root, siteName: plain(document.querySelector("meta[property='og:site_name']")?.content), courses });
         }
         if (event.data.type === "grxnd-get" && event.data.key === key) {
            const id = event.data.id;
            try {
               const item = items.get(id);
               if (!item) throw new Error("This isn't on Moodle any more.");
               const files = await getFiles(item);
               reply({ type: "moodle-files", id, files }, files.map((file) => file.data));
            } catch (error) {
               reply({ type: "moodle-files", id, problem: error.message });
            }
         }
      };
      window.addEventListener("message", window.__grxndListener);

      const count = [...items.values()].filter((item) => ["resource", "folder", "page", "book", "url"].includes(item.type)).length;
      say("Found " + courses.length + (courses.length === 1 ? " course" : " courses") + " and " + count + (count === 1 ? " material." : " materials.") + " Keep this tab open to bring files in.");
      button("See it in Grxnd", () => { grxndTab = window.open(grxnd + "/moodle-test", "grxnd-moodle"); });
   } catch (error) {
      say(error.message);
      button("Close", () => box.remove());
   } finally {
      window.__grxndBusy = false;
   }
}`;

/** The address of the bookmark button. `key` lets Grxnd tell its own button from any other page. */
export function moodleBookmark (grxnd: string, key: string) {
   return `javascript:${encodeURIComponent(`void (${reader.trim()})(${JSON.stringify(grxnd)}, ${JSON.stringify(key)})`)}`;
}
