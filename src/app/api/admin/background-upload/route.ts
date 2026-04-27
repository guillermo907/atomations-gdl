import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth-options";
import { processBackgroundUpload } from "@/lib/background-image";
import { isAllowedAdminEmail } from "@/lib/auth-shared";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  if (!isAllowedAdminEmail(session?.user?.email)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const upload = formData.get("backgroundImage");

  if (!(upload instanceof File) || upload.size <= 0) {
    return NextResponse.json({ error: "Missing image upload" }, { status: 400 });
  }

  try {
    const processed = await processBackgroundUpload(upload);
    return NextResponse.json(processed);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Image processing failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
