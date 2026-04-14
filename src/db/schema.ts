import {
  mysqlTable,
  varchar,
  timestamp,
  boolean,
  int,
  json,
  serial,
  text,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: varchar("id", { length: 191 }).primaryKey(),
  name: varchar("name", { length: 191 }),
  username: varchar("username", { length: 191 }).unique(),
  email: varchar("email", { length: 191 }).unique(),
  emailVerified: timestamp("emailVerified"),
  image: text("image"),
  password: varchar("password", { length: 255 }),
  role: varchar("role", { length: 191 }).default("user"),
  isVerified: boolean("isVerified").default(false),
  isDeleted: boolean("isDeleted").default(false),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

export const usersdata = mysqlTable("usersdata", {
  userid: varchar("userid", { length: 191 }).unique(),
  fullname: varchar("fullname", { length: 191 }),
  gender: varchar("gender", { length: 191 }),
  phone: varchar("phone", { length: 191 }),
  birthdate: varchar("birthdate", { length: 191 }),
  address: text("address"),
  work: varchar("work", { length: 191 }),
  storage: json("storage"),
  is_married: varchar("is_married", { length: 191 }),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

export const accounts = mysqlTable("accounts", {
  id: varchar("id", { length: 191 }).primaryKey(),
  userId: varchar("userId", { length: 191 }).notNull(),
  type: varchar("type", { length: 191 }).notNull(),
  provider: varchar("provider", { length: 191 }).notNull(),
  providerAccountId: varchar("providerAccountId", { length: 191 }).notNull(),
  refresh_token: varchar("refresh_token", { length: 500 }),
  access_token: varchar("access_token", { length: 500 }),
  expires_at: int("expires_at"),
  token_type: varchar("token_type", { length: 191 }),
  scope: varchar("scope", { length: 191 }),
  role: varchar("role", { length: 191 }).default("user"),
  isVerified: boolean("isVerified").default(false),
  isDeleted: boolean("isDeleted").default(false),
  id_token: varchar("id_token", { length: 500 }),
  session_state: varchar("session_state", { length: 191 }),
});

export const sessions = mysqlTable("sessions", {
  id: varchar("id", { length: 191 }).primaryKey(),
  sessionToken: varchar("sessionToken", { length: 191 }).unique(),
  userId: varchar("userId", { length: 191 }).notNull(),
  expires: timestamp("expires").notNull(),
  accessToken: varchar("accessToken", { length: 500 }),
  refreshToken: varchar("refreshToken", { length: 500 }),
  accessTokenExpires: timestamp("accessTokenExpires"),
  ipAddress: varchar("ipAddress", { length: 45 }),
  lastActivity: timestamp("lastActivity"),
  userAgent: varchar("userAgent", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

export const verificationTokens = mysqlTable("verification_tokens", {
  identifier: varchar("identifier", { length: 191 }).notNull(),
  token: varchar("token", { length: 191 }).notNull(),
  expires: timestamp("expires").notNull(),
});

export const cms = mysqlTable("cms", {
  id: varchar("id", { length: 50 }).primaryKey(),
  cms: json("cms"),
  delete: boolean("delete").default(false).notNull(),
  status: boolean("status").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

export const psikolog = mysqlTable("psikolog", {
  user_id: varchar("user_id", { length: 191 }).unique(),
  fullname: text("fullname"),
  gender: text("gender"),
  email: text("email"),
  telepone: text("telepone"),
  tanggal_lahir: text("tanggal_lahir"),
  pendidikan: text("pendidikan"),
  jurusan: text("jurusan"),
  keahlian_lain: json("keahlian_lain"),
  bidang: text("bidang"),
  profesi: text("profesi"),
  jadwal: json("jadwal"),
  is_married: varchar("is_married", { length: 191 }),
  storage: json("storage"),
  status: boolean("status").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

export const storage = mysqlTable("storage", {
  storage_id: varchar("storage_id", { length: 191 }).unique(),
  user_id: varchar("user_id", { length: 191 }).unique(),
  filename: text("filename").notNull(),
  description: text("description"),
  data: json("data").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
});

export const rules = mysqlTable("rules", {
  id: varchar("id", { length: 191 }).primaryKey(),
  psikotesId: varchar("psikotesId", { length: 191 }).notNull(),
  rules: json("rules").notNull(),
  status: boolean("status").default(false).notNull(),
  delete: boolean("delete").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

export const vouchers = mysqlTable("vouchers", {
  code: varchar("code", { length: 191 }).primaryKey(),
  psikotesId: json("psikotesId").notNull(),
  category: varchar("category", { length: 191 }).notNull(),
  timeline: varchar("timeline", { length: 191 }).notNull(),
  status: json("status").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
});

export const woodworthResults = mysqlTable("woodworth_results", {
  id: varchar("id", { length: 191 }).primaryKey(),
  userId: varchar("user_id", { length: 255 }),
  sessionId: varchar("session_id", { length: 255 }).notNull().unique(),
  psikotesId: varchar("psikotes_id", { length: 255 }).notNull(),
  answers: json("answers").notNull(),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
  timeSpent: int("time_spent"),
  status: varchar("status", { length: 50 }).default("in_progress"),
  deviceInfo: json("device_info"),
  voucherClaimed: boolean("voucher_claimed").default(false),
  voucherCode: varchar("voucher_code", { length: 191 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const papikostickResults = mysqlTable("papikostick_results", {
  id: varchar("id", { length: 191 }).primaryKey(),
  userId: varchar("user_id", { length: 255 }),
  sessionId: varchar("session_id", { length: 255 }).notNull().unique(),
  psikotesId: varchar("psikotes_id", { length: 255 }).notNull(),
  answers: json("answers").notNull(),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
  timeSpent: int("time_spent"),
  status: varchar("status", { length: 50 }).default("in_progress"),
  deviceInfo: json("device_info"),
  voucherClaimed: boolean("voucher_claimed").default(false),
  voucherCode: varchar("voucher_code", { length: 191 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const intelligenzstrukturtestResults = mysqlTable(
  "intelligenzstrukturtest_results",
  {
    id: varchar("id", { length: 191 }).primaryKey(),
    userId: varchar("user_id", { length: 255 }),
    sessionId: varchar("session_id", { length: 255 }).notNull().unique(),
    psikotesId: varchar("psikotes_id", { length: 255 }).notNull(),
    answers: json("answers").notNull(),
    startedAt: timestamp("started_at").defaultNow().notNull(),
    completedAt: timestamp("completed_at"),
    timeSpent: int("time_spent"),
    status: varchar("status", { length: 50 }).default("in_progress"),
    deviceInfo: json("device_info"),
    voucherClaimed: boolean("voucher_claimed").default(false),
    voucherCode: varchar("voucher_code", { length: 191 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
);

export const minatbakatResults = mysqlTable("minatbakat_results", {
  id: varchar("id", { length: 191 }).primaryKey(),
  userId: varchar("user_id", { length: 255 }),
  sessionId: varchar("session_id", { length: 255 }).notNull().unique(),
  psikotesId: varchar("psikotes_id", { length: 255 }).notNull(),
  answers: json("answers").notNull(),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
  timeSpent: int("time_spent"),
  status: varchar("status", { length: 50 }).default("in_progress"),
  deviceInfo: json("device_info"),
  voucherClaimed: boolean("voucher_claimed").default(false),
  voucherCode: varchar("voucher_code", { length: 191 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
