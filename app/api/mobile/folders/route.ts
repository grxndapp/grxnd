import { z } from "zod";
import { createSubjectFolder, getUserSubjectFolders } from "@/app/actions/folder";
import { authed, fail, ok, plain, readJson } from "@/lib/mobile/http";

export async function GET () {
   return authed(async () => {
      const folders = await getUserSubjectFolders();
      if (folders === null) return fail("server_error", "Couldn't load your folders.");
      return ok({ folders: plain(folders) });
   }, { subscriber: true });
}

export async function POST (request: Request) {
   return authed(async () => {
      const { name } = await readJson(request, z.object({ name: z.string().trim().min(1) }));
      const created = await createSubjectFolder(name);
      if (!created) return fail("server_error", "Couldn't create that folder.");
      return ok({ ok: true }, { status: 201 });
   }, { subscriber: true });
}
