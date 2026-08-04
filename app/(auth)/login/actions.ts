"use server";

import bcrypt from "bcrypt";
import { prisma } from "@/lib/prisma";

import { LoginFormData } from "@/models/auth";
import { ActionResponse } from "@/models/action";
import { createToken } from "@/lib/auth";
import { cookies } from "next/headers";

export async function loginUser(
  data: LoginFormData
): Promise<ActionResponse> {
  try {
    const existingUser = await prisma.user.findUnique({
      where: {
        email: data.email,
      },
    });

    if (!existingUser) {
      return {
        success: false,
        message: "Invalid email or password",
      };
    }

    const isValidPassword = await bcrypt.compare(
      data.password,
      existingUser.password
    );

    if (!isValidPassword) {
      return {
        success: false,
        message: "Invalid email or password",
      };
    }

    const token = await createToken(existingUser.id);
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
    };
  } catch (error) {
    console.error(error);

    return {
      success: false,
      message: "Something went wrong",
    };
  }
}