"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {

  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleLogin() {

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false
    });

    console.log("LOGIN RESULT:", result);

    if (result?.error) {
      alert("Invalid email or password");
      return;
    }

    await router.push("/dashboard");
    router.refresh();
  }

  return (

    <div>

      <h1>Login</h1>

      <input
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        placeholder="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button onClick={handleLogin}>
        Login
      </button>

    </div>

  );

}