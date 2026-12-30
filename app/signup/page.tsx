
"use client";
import { useState, SyntheticEvent} from "react";
import Link from "next/link";
import { POST_signup } from "../api/products/route";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(
    event: SyntheticEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const reload = {
        username: email,
        password: password,

      };
      const response = await POST_signup(reload);

      setMessage(
        
         response.data?.message || "Account created successfully!"
          
      );
    } catch (error) {
      
        setMessage("Something went wrong.");
      }
    
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <section className="w-full max-w-md rounded-xl bg-white p-8 shadow">
        <h1 className="text-2xl font-bold text-gray-900">
          Create Your Account
        </h1>

        <p className="mb-6 mt-2 text-sm text-gray-700">
          Sign up to manage your products in one place.
        </p>

        <form onSubmit={handleSignup} className="space-y-4">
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
              autoComplete="email"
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
              placeholder="Create a password"
              autoComplete="new-password"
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
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-5 text-sm text-gray-700">
          Already have an account?{" "}
          <Link
            href="/"
            className="font-semibold text-blue-700 hover:underline"
          >
            Sign In
          </Link>
        </p>
      </section>
    </main>
  );
}
