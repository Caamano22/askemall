import { getRemaining } from "@/lib/quota";

export async function GET() {
  return Response.json(await getRemaining());
}
