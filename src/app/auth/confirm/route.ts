import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

const confirmationError = (request: NextRequest) =>
  NextResponse.redirect(
    new URL("/login?error=The+confirmation+link+is+invalid+or+expired.", request.url),
  );

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type") as EmailOtpType | null;

  const supabase = await createClient();

  // Supabase's default ConfirmationURL template completes PKCE verification
  // and redirects back with a short-lived authorization code.
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return confirmationError(request);
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Also support custom token-hash templates without requiring users to edit
  // the Supabase email template in the dashboard.
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });
    if (error) return confirmationError(request);
    return NextResponse.redirect(new URL("/", request.url));
  }

  return confirmationError(request);
}
