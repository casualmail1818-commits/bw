import { Suspense } from "react";
import { cookies } from "next/headers";
import BirthdayApp from "./BirthdayApp";
import UnlockGate from "./UnlockGate";
import Prologue from "./Prologue";
import { AUTH_COOKIE_NAME, verifySignedSession } from "./auth";

async function PrivatePage() {
  const cookieStore = await cookies();
  const session = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!verifySignedSession(session)) return <UnlockGate />;

  return (
    <Prologue>
      <BirthdayApp />
    </Prologue>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<UnlockGate />}>
      <PrivatePage />
    </Suspense>
  );
}