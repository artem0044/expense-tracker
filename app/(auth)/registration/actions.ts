"use server";


import bcrypt from "bcrypt";
import { prisma } from "@/lib/prisma";

import { RegistrationFormData } from "@/models/auth";
import { ActionResponse } from "@/models/action";
import { createToken } from "@/lib/auth";
import { cookies } from "next/headers";

export async function registerUser(data: RegistrationFormData): Promise<ActionResponse> {
  const existingUser = await prisma.user.findUnique({
    where: {
      email: data.email
    }
  });

  if (existingUser) {
    return {
      success: false,
      message: "User already exists",
    };
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);

  const user = await prisma.user.create({
    data: {
      username: data.username,
      email: data.email,
      password: hashedPassword,
    }
  });

  const token = await createToken(user.id);
  const cookieStore = await cookies();

  cookieStore.set("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60,
    path: "/",
  });

  return {
    success: true,
    message: "Account created successfully",
  };
}