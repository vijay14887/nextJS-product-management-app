"use client";

import { useState, SyntheticEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { POST_login } from "./api/products/route";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(
    event: SyntheticEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      // Call local Next.js API route
      const payload = {
        username: email,
        password: password,

      };


      const response = await POST_login(payload);

      //const data = response.json();
      console.log("responseABCD", JSON.stringify(response));
      const data = response?.data;
      console.log("data", JSON.stringify(data));
        if (data?.status === 200 && data?.message === "Logged IN Successfully") {
        // Save token in Local Storage
        localStorage.setItem("authToken", data?.token);
        // Redirect to Dashboard
        router.push("/dashboard");
      }

    } catch (error) {
      setMessage("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <section className="w-full max-w-md rounded-xl bg-white p-8 shadow">
        <h1 className="text-2xl font-bold text-gray-900">
          Product Management
        </h1>

        <p className="mb-6 mt-2 text-sm text-gray-700">
          Sign in to manage your products
        </p>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold text-gray-800"
            >
              Email
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              autoComplete="username"
              className="w-full rounded-lg border border-gray-400 bg-white p-3 text-gray-900 placeholder:text-gray-600 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              required
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-semibold text-gray-800"
            >
              Password
            </label>

            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
              className="w-full rounded-lg border border-gray-400 bg-white p-3 text-gray-900 placeholder:text-gray-600 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="mt-2 text-sm font-semibold text-blue-700 hover:text-blue-900"
            >
              {showPassword ? "Hide password" : "Show password"}
            </button>
          </div>

          {message && (
            <p
              role="status"
              className="text-sm font-medium text-gray-800"
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-700 p-3 font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-5 text-sm text-gray-700">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="font-semibold text-blue-700 hover:underline"
          >
            Sign Up
          </Link>
        </p>
      </section>
    </main>
  );
}