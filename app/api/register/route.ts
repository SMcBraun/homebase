
import { NextResponse } from "next/server";
import { hashPassword } from "better-auth/crypto";
import pool from "@/lib/db";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Invalid registration details." },
      { status: 400 },
    );
  }

  const { name, email, password } = body as Record<string, unknown>;

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return NextResponse.json(
      { error: "Please provide a name, email and password." },
      { status: 400 },
    );
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanName || cleanName.length > 150) {
    return NextResponse.json(
      { error: "Name must be between 1 and 150 characters." },
      { status: 400 },
    );
  }

  if (
    cleanEmail.length > 255 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
  ) {
    return NextResponse.json(
      { error: "Please provide a valid email address." },
      { status: 400 },
    );
  }

  if (password.length < 8 || password.length > 128) {
    return NextResponse.json(
      { error: "Password must be between 8 and 128 characters." },
      { status: 400 },
    );
  }

  let client;

  try {
    client = await pool.connect();

    const existingUser = await client.query(
      "SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1",
      [cleanEmail],
    );

    if (existingUser.rowCount) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 },
      );
    }

    const passwordHash = await hashPassword(password);

    await client.query("BEGIN");

    const userResult = await client.query(
      `INSERT INTO users (name, email)
       VALUES ($1, $2)
       RETURNING id, name, email`,
      [cleanName, cleanEmail],
    );

    const user = userResult.rows[0];

    await client.query(
      `INSERT INTO account (
         "accountId",
         "providerId",
         "userId",
         password,
         "updatedAt"
       )
       VALUES ($1, 'credential', $2, $3, CURRENT_TIMESTAMP)`,
      [user.id, user.id, passwordHash],
    );

    await client.query("COMMIT");

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    if (client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Registration rollback error:", rollbackError);
      }
    }

    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "23505"
    ) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 },
      );
    }

    console.error("Registration error:", error);

    return NextResponse.json(
      { error: "Unable to create your account. Please try again." },
      { status: 500 },
    );
  } finally {
    client?.release();
  }
}
