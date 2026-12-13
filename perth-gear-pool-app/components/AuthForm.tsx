"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")), password = String(f.get("password"));
    const supabase = createClient();
    const { error } = mode === "signup"
      ? await supabase.auth.signUp({ email, password, options: { data: { display_name: String(f.get("name") || "") } } })
      : await supabase.auth.signInWithPassword({ email, password });
    if (error) { setMsg(error.message); return; }
    if (mode === "signup") { setMsg("Account created. Check your email to confirm, then admin approves new accounts before you can book."); return; }
    router.push("/request"); router.refresh();
  }
  return (
    <form className="box" onSubmit={submit}>
      <h1 style={{margin:0}}>{mode === "signup" ? "Create account" : "Log in"}</h1>
      {mode === "signup" && <label>Your name<input name="name" required /></label>}
      <label>Email<input name="email" type="email" required /></label>
      <label>Password<input name="password" type="password" required minLength={6} /></label>
      {msg && <p className="note">{msg}</p>}
      <button className="btn green" type="submit">{mode === "signup" ? "Sign up" : "Log in"}</button>
      <p className="note">{mode === "signup"
        ? <>Already have an account? <a href="/login"><b>Log in</b></a></>
        : <>New here? <a href="/signup"><b>Create an account</b></a></>}</p>
    </form>
  );
}
