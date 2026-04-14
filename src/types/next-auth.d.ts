import NextAuth, { DefaultSession, DefaultUser } from "next-auth";

declare module "next-auth" {
  interface User extends DefaultUser {
    role?: string;
    accessToken?: string;
    refreshToken?: string;
    accessTokenExpires?: Date;
    sessionToken?: string;
  }

  interface Session {
    user: {
      id: string;
      role?: string;
    } & DefaultSession["user"];

    accessToken?: string;
    refreshToken?: string;
    accessTokenExpires?: Date;
    sessionToken?: string;
  }
}

declare module "next-auth/adapters" {
  interface AdapterUser {
    role?: string;
  }
}
