import { NextResponse } from "next/server";
import {
  authIsConfigured,
  checkPasscode,
  createSignedSession,
  sessionCookieOptions,
} from "../../auth";

export async function POST(request: Request) {
  if (!authIsConfigured()) {
    return NextResponse.json(
      { error: "Private access is not configured." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }
    throw error;
  }

  if (
    !body ||
    typeof body !== "object" ||
    !("passcode" in body) ||
    typeof body.passcode !== "string" ||
    !checkPasscode(body.passcode)
  ) {
    return NextResponse.json(
      { error: "The passcode is not correct." },
      { status: 401 },
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(
    "birthday_session",
    createSignedSession(),
    sessionCookieOptions,
  );
  return response;
}