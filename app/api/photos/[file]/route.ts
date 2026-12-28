import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  verifySignedSession,
} from "../../../auth";

const PHOTO_FILES = new Set([
  "child.jpg",
  "child1.jpg",
  "now.jpg",
  "now1.jpeg",
  "now2.jpg",
]);

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const cookieStore = await cookies();
  const session = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!verifySignedSession(session)) {
    return NextResponse.json({ error: "Private access required." }, { status: 401 });
  }

  const { file } = await params;
  if (!PHOTO_FILES.has(file)) {
    return NextResponse.json({ error: "Photo not found." }, { status: 404 });
  }

  try {
    const image = await readFile(join(process.cwd(), "private", "photos", file));
    return new NextResponse(new Uint8Array(image), {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Type": "image/jpeg",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return NextResponse.json({ error: "Photo not found." }, { status: 404 });
    }
    throw error;
  }
}
