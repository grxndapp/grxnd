/**
 * Where the browser brings students back after their school's sign-in page, with their link after
 * the #. That link opens their Moodle account, so it's picked up here on a page with no analytics
 * or other scripts, then handed to the Moodle page without staying in the address bar or history.
 */
const page = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Connecting your Moodle</title><script>
var link = location.hash.match(/^#link=(.+)$/);
if (link) sessionStorage.setItem("grxnd-moodle-link", link[1]);
location.replace("/moodle-test");
</script></html>`;

export function GET () {
   return new Response(page, {
      headers: {
         "Content-Type": "text/html; charset=utf-8",
         "Cache-Control": "no-store",
         "Referrer-Policy": "no-referrer",
      },
   });
}
