import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";

// ── Server-side validation helpers ────────────────────────────────

const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

function validateRegistrationInput(name: string, email: string, password: string): string | null {
  if (!name || name.trim().length < 2)
    return "Full name must be at least 2 characters.";

  if (!email || !EMAIL_REGEX.test(email))
    return "Please provide a valid email address.";

  if (!password)
    return "Password is required.";
  if (password.length < 8)
    return "Password must be at least 8 characters.";
  if (!/[A-Z]/.test(password))
    return "Password must contain at least one uppercase letter.";
  if (!/[a-z]/.test(password))
    return "Password must contain at least one lowercase letter.";
  if (!/[0-9]/.test(password))
    return "Password must contain at least one number.";
  if (!/[^A-Za-z0-9]/.test(password))
    return "Password must contain at least one special character (!@#$%^&*…).";

  return null; // all valid
}
// ───────────────────────────────────────────────────────────────────

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();

    // Run server-side validation
    const validationError = validateRegistrationInput(name, email, password);
    if (validationError) {
      return NextResponse.json({ message: validationError }, { status: 400 });
    }

    await connectToDatabase();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ message: "User already exists" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name,
      email,
      password: hashedPassword,
    });

    return NextResponse.json({ message: "User registered successfully" }, { status: 201 });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ message: "An error occurred during registration." }, { status: 500 });
  }
}
