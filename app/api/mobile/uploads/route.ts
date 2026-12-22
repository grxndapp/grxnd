// The website's Vercel Blob upload route, which now also accepts the mobile Bearer token.
// From the app: upload(`grxnd-uploads/${email}/${name}`, file, {
//   access: "private", handleUploadUrl: "<site>/api/mobile/uploads", headers: { Authorization: `Bearer ${token}` } })
export { POST } from "@/app/api/file/upload/route";
