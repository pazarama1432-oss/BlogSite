import bcryptjs from 'bcryptjs';
import { randomUUID } from 'crypto';
import sqlite3 from 'sqlite3';
import fs from 'fs';
import path from 'path';

const DB_PATH = process.env.SQLITE_DB_PATH
  ? path.resolve(process.cwd(), process.env.SQLITE_DB_PATH)
  : path.resolve(process.cwd(), 'backend', 'data', 'blog.db');

const dir = path.dirname(DB_PATH);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const sqlite = sqlite3.verbose();
const db = new sqlite.Database(DB_PATH, (err) => {
  if (err) {
    console.error('SQLite açılırken hata:', err);
    throw err;
  }
});

type JsonString = string;

type DbUserRow = {
  id: string;
  email: string;
  password: string;
  name: string;
  role: 'user' | 'admin';
  googleId?: string | null;
  profile: JsonString;
  settings: JsonString;
  stats: JsonString;
  status: JsonString;
  adminPrivileges: JsonString;
  twoFactorAuth?: JsonString | null;
  createdAt: string;
  updatedAt: string;
};

type DbMessageRow = {
  id: string;
  userId?: string | null;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'replied' | 'archived';
  reply: JsonString | null;
  attachments: JsonString;
  priority: 'low' | 'medium' | 'high';
  tags: JsonString;
  createdAt: string;
  updatedAt: string;
};

export interface UserProfile {
  avatar?: string | null;
  bio?: string | null;
  phone?: string | null;
  location?: string | null;
  googleId?: string | null;
}

export interface UserSettings {
  emailNotifications: boolean;
  darkMode: boolean;
  twoFactorAuth: boolean;
}

export interface UserStats {
  lastLogin?: Date | null;
  loginCount: number;
  createdPostCount: number;
}

export interface UserStatus {
  isActive: boolean;
  isVerified: boolean;
  verificationToken?: string | null;
}

export interface User {
  _id: string;
  email: string;
  password: string;
  name: string;
  role: 'user' | 'admin';
  googleId?: string | null;
  profile: UserProfile;
  settings: UserSettings;
  stats: UserStats;
  status: UserStatus;
  twoFactorAuth?: {
    enabled: boolean;
    secret: string;
    backupCodes: string;
    createdAt: Date;
    verified: boolean;
    recovery?: {
      hash: string;
      expiresAt: string;
    };
  } | null;
  adminPrivileges: {
    canModerateUsers: boolean;
    canDeletePosts: boolean;
    canManageMessages: boolean;
    canAccessAnalytics: boolean;
    canEditSystem: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  _id: string;
  userId?: string | null;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'replied' | 'archived';
  reply?: {
    text: string;
    repliedBy: string;
    repliedAt: Date;
  } | null;
  attachments: string[];
  priority: 'low' | 'medium' | 'high';
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const run = <T = sqlite3.RunResult>(sql: string, params: any[] = []): Promise<T> =>
  new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this as unknown as T);
    });
  });

const get = <T = any>(sql: string, params: any[] = []): Promise<T | undefined> =>
  new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row as T | undefined);
    });
  });

const all = <T = any>(sql: string, params: any[] = []): Promise<T[]> =>
  new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows as T[]);
    });
  });

const parseJson = <T>(value: string | null | undefined, fallback: T): T => {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch (error) {
    return fallback;
  }
};

const initDb = async (): Promise<void> => {
  await run(`PRAGMA foreign_keys = ON;`);

  await run(`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    googleId TEXT,
    profile TEXT NOT NULL,
    settings TEXT NOT NULL,
    stats TEXT NOT NULL,
    status TEXT NOT NULL,
    adminPrivileges TEXT NOT NULL,
    twoFactorAuth TEXT,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );`);

  const tableInfo = await all<{ name: string }>(`PRAGMA table_info(users);`);
  const hasGoogleIdColumn = tableInfo.some((column) => column.name === 'googleId');
  if (!hasGoogleIdColumn) {
    await run(`ALTER TABLE users ADD COLUMN googleId TEXT;`);
  }

  const hasTwoFactorColumn = tableInfo.some((column) => column.name === 'twoFactorAuth');
  if (!hasTwoFactorColumn) {
    await run(`ALTER TABLE users ADD COLUMN twoFactorAuth TEXT;`);
  }

  await run(`CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    userId TEXT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL,
    reply TEXT,
    attachments TEXT NOT NULL,
    priority TEXT NOT NULL,
    tags TEXT NOT NULL,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL,
    FOREIGN KEY(userId) REFERENCES users(id) ON DELETE SET NULL
  );`);

  await run(`CREATE VIEW IF NOT EXISTS user_messages AS
    SELECT
      m.id AS messageId,
      m.userId AS userId,
      u.name AS userName,
      u.email AS userEmail,
      u.role AS userRole,
      m.name AS senderName,
      m.email AS senderEmail,
      m.subject AS subject,
      m.message AS message,
      m.status AS status,
      m.priority AS priority,
      m.tags AS tags,
      m.createdAt AS messageCreatedAt,
      m.updatedAt AS messageUpdatedAt
    FROM messages m
    LEFT JOIN users u ON m.userId = u.id;
  `);
};

const transformUser = (row: DbUserRow): User => ({
  _id: row.id,
  email: row.email,
  password: row.password,
  name: row.name,
  role: row.role,
  googleId: row.googleId ?? undefined,
  profile: parseJson<UserProfile>(row.profile, {}),
  settings: parseJson<UserSettings>(row.settings, {
    emailNotifications: true,
    darkMode: false,
    twoFactorAuth: false,
  }),
  stats: parseJson<UserStats>(row.stats, {
    lastLogin: null,
    loginCount: 0,
    createdPostCount: 0,
  }),
  status: parseJson<UserStatus>(row.status, {
    isActive: true,
    isVerified: false,
    verificationToken: null,
  }),
  twoFactorAuth: parseJson(row.twoFactorAuth, null),
  adminPrivileges: parseJson(row.adminPrivileges, {
    canModerateUsers: false,
    canDeletePosts: false,
    canManageMessages: false,
    canAccessAnalytics: false,
    canEditSystem: false,
  }),
  createdAt: new Date(row.createdAt),
  updatedAt: new Date(row.updatedAt),
});

const transformMessage = (row: DbMessageRow): Message => ({
  _id: row.id,
  userId: row.userId || null,
  name: row.name,
  email: row.email,
  subject: row.subject,
  message: row.message,
  status: row.status,
  reply: parseJson(row.reply, null),
  attachments: parseJson<string[]>(row.attachments, []),
  priority: row.priority,
  tags: parseJson<string[]>(row.tags, []),
  createdAt: new Date(row.createdAt),
  updatedAt: new Date(row.updatedAt),
});

export const initializeDatabase = async () => {
  await initDb();
  const adminExists = await findUserByEmail('oakpodm@gmail.com');
  if (!adminExists) {
    await createUser({
      email: 'oakpodm@gmail.com',
      password: '1234567.So',
      name: 'Admin User',
      role: 'admin',
    });
    console.log('✅ Default SQLite admin user oluşturuldu: oakpodm@gmail.com');
  }

  // İkinci admin hesabı oluştur
  const admin2Exists = await findUserByEmail('admin2@example.com');
  if (!admin2Exists) {
    await createUser({
      email: 'admin2@example.com',
      password: 'admin123',
      name: 'Admin 2',
      role: 'admin',
    });
    console.log('✅ İkinci admin user oluşturuldu: admin2@example.com');
  }
};

export const createUser = async (props: {
  email: string;
  password?: string;
  name: string;
  role?: 'user' | 'admin';
  googleId?: string;
  avatarUrl?: string;
}): Promise<User> => {
  await initDb();
  const now = new Date().toISOString();
  const passwordHash = await bcryptjs.hash(props.password || randomUUID(), 10);
  const user: User = {
    _id: randomUUID(),
    email: props.email.toLowerCase(),
    password: passwordHash,
    name: props.name,
    role: props.role || 'user',
    googleId: props.googleId ?? null,
    profile: {
      avatar: props.avatarUrl || null,
    },
    settings: {
      emailNotifications: true,
      darkMode: false,
      twoFactorAuth: false,
    },
    stats: {
      lastLogin: null,
      loginCount: 0,
      createdPostCount: 0,
    },
    status: {
      isActive: true,
      isVerified: false,
      verificationToken: null,
    },
    twoFactorAuth: null,
    adminPrivileges: {
      canModerateUsers: false,
      canDeletePosts: false,
      canManageMessages: false,
      canAccessAnalytics: false,
      canEditSystem: false,
    },
    createdAt: new Date(now),
    updatedAt: new Date(now),
  };

  await run(
    `INSERT INTO users (id, email, password, name, role, googleId, profile, settings, stats, status, adminPrivileges, twoFactorAuth, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [
      user._id,
      user.email,
      user.password,
      user.name,
      user.role,
      user.googleId,
      JSON.stringify(user.profile),
      JSON.stringify(user.settings),
      JSON.stringify(user.stats),
      JSON.stringify(user.status),
      JSON.stringify(user.adminPrivileges),
      JSON.stringify(user.twoFactorAuth),
      user.createdAt.toISOString(),
      user.updatedAt.toISOString(),
    ]
  );

  const createdUser = await findUserByEmail(user.email);
  if (!createdUser) {
    throw new Error('Kullanıcı oluşturulamadı');
  }

  return createdUser;
};

export const findUserByGoogleId = async (googleId: string): Promise<User | null> => {
  await initDb();
  const row = await get<DbUserRow>(`SELECT * FROM users WHERE googleId = ?;`, [googleId]);
  return row ? transformUser(row) : null;
};

export const findUserByEmail = async (email: string): Promise<User | null> => {
  await initDb();
  const row = await get<DbUserRow>(`SELECT * FROM users WHERE email = ?;`, [email.toLowerCase()]);
  return row ? transformUser(row) : null;
};

export const findUserById = async (id: string): Promise<User | null> => {
  await initDb();
  const row = await get<DbUserRow>(`SELECT * FROM users WHERE id = ?;`, [id]);
  return row ? transformUser(row) : null;
};

export const listUsers = async (page: number, limit: number) => {
  await initDb();
  const offset = (page - 1) * limit;
  const rows = await all<DbUserRow>(
    `SELECT * FROM users ORDER BY datetime(createdAt) DESC LIMIT ? OFFSET ?;`,
    [limit, offset]
  );
  const totalRow = await get<{ count: number }>(`SELECT COUNT(*) as count FROM users;`);

  return {
    users: rows.map(transformUser),
    total: totalRow?.count ?? 0,
  };
};

export const updateUserById = async (id: string, data: Partial<User>): Promise<User | null> => {
  await initDb();
  const user = await findUserById(id);
  if (!user) return null;

  const fields: string[] = [];
  const values: any[] = [];

  Object.entries(data).forEach(([key, value]) => {
    if (value === undefined) return;
    if (['profile', 'settings', 'stats', 'status', 'adminPrivileges', 'twoFactorAuth'].includes(key)) {
      fields.push(`${key} = ?`);
      values.push(JSON.stringify(value));
    } else {
      fields.push(`${key} = ?`);
      values.push(value);
    }
  });

  if (fields.length === 0) {
    return user;
  }

  values.push(new Date().toISOString());
  values.push(id);

  await run(
    `UPDATE users SET ${fields.join(', ')}, updatedAt = ? WHERE id = ?;`,
    values
  );

  return findUserById(id);
};

export const deleteUserById = async (id: string) => {
  await initDb();
  const user = await findUserById(id);
  if (!user) return null;
  await run(`DELETE FROM users WHERE id = ?;`, [id]);
  return user;
};

export const updateUserPassword = async (id: string, newPassword: string) => {
  await initDb();
  const user = await findUserById(id);
  if (!user) return null;
  const passwordHash = await bcryptjs.hash(newPassword, 10);
  await run(`UPDATE users SET password = ?, updatedAt = ? WHERE id = ?;`, [passwordHash, new Date().toISOString(), id]);
  return findUserById(id);
};

export const createMessage = async (props: {
  name: string;
  email: string;
  subject: string;
  message: string;
  priority?: 'low' | 'medium' | 'high';
  tags?: string[];
}): Promise<Message> => {
  await initDb();
  const now = new Date().toISOString();
  const user = await findUserByEmail(props.email);

  const messageItem: Message = {
    _id: randomUUID(),
    userId: user?._id ?? null,
    name: props.name,
    email: props.email,
    subject: props.subject,
    message: props.message,
    status: 'new',
    reply: null,
    attachments: [],
    priority: props.priority || 'medium',
    tags: props.tags || [],
    createdAt: new Date(now),
    updatedAt: new Date(now),
  };

  await run(
    `INSERT INTO messages (id, userId, name, email, subject, message, status, reply, attachments, priority, tags, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [
      messageItem._id,
      messageItem.userId,
      messageItem.name,
      messageItem.email,
      messageItem.subject,
      messageItem.message,
      messageItem.status,
      null,
      JSON.stringify(messageItem.attachments),
      messageItem.priority,
      JSON.stringify(messageItem.tags),
      messageItem.createdAt.toISOString(),
      messageItem.updatedAt.toISOString(),
    ]
  );

  return messageItem;
};

export const findMessageById = async (id: string): Promise<Message | null> => {
  await initDb();
  const row = await get<DbMessageRow>(`SELECT * FROM messages WHERE id = ?;`, [id]);
  return row ? transformMessage(row) : null;
};

export const listMessages = async (
  page: number,
  limit: number,
  filter: Partial<Pick<Message, 'status' | 'priority'>> = {}
) => {
  await initDb();
  const offset = (page - 1) * limit;
  const conditions: string[] = [];
  const values: any[] = [];

  if (filter.status) {
    conditions.push('status = ?');
    values.push(filter.status);
  }
  if (filter.priority) {
    conditions.push('priority = ?');
    values.push(filter.priority);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = await all<DbMessageRow>(
    `SELECT * FROM messages ${where} ORDER BY datetime(createdAt) DESC LIMIT ? OFFSET ?;`,
    [...values, limit, offset]
  );
  const totalRow = await get<{ count: number }>(`SELECT COUNT(*) as count FROM messages ${where};`, values);

  return {
    messages: rows.map(transformMessage),
    total: totalRow?.count ?? 0,
  };
};

export const updateMessageById = async (id: string, data: Partial<Message>) => {
  await initDb();
  const message = await findMessageById(id);
  if (!message) return null;

  const fields: string[] = [];
  const values: any[] = [];

  Object.entries(data).forEach(([key, value]) => {
    if (value === undefined) return;
    if (key === 'reply' || key === 'attachments' || key === 'tags') {
      fields.push(`${key} = ?`);
      values.push(JSON.stringify(value));
    } else {
      fields.push(`${key} = ?`);
      values.push(value);
    }
  });

  if (fields.length === 0) {
    return message;
  }

  values.push(new Date().toISOString());
  values.push(id);

  await run(
    `UPDATE messages SET ${fields.join(', ')}, updatedAt = ? WHERE id = ?;`,
    values
  );

  return findMessageById(id);
};

export const deleteMessageById = async (id: string) => {
  await initDb();
  const message = await findMessageById(id);
  if (!message) return null;
  await run(`DELETE FROM messages WHERE id = ?;`, [id]);
  return message;
};

export interface DbSchemaInfo {
  name: string;
  type: 'table' | 'view';
  sql: string;
}

export const getMessageStats = async () => {
  await initDb();
  const totalRow = await get<{ count: number }>(`SELECT COUNT(*) as count FROM messages;`);
  const newRow = await get<{ count: number }>(`SELECT COUNT(*) as count FROM messages WHERE status = 'new';`);
  const repliedRow = await get<{ count: number }>(`SELECT COUNT(*) as count FROM messages WHERE status = 'replied';`);
  const archivedRow = await get<{ count: number }>(`SELECT COUNT(*) as count FROM messages WHERE status = 'archived';`);

  const priorities = ['low', 'medium', 'high'] as const;
  const byPriority = await Promise.all(
    priorities.map(async (priority) => {
      const row = await get<{ count: number }>(`SELECT COUNT(*) as count FROM messages WHERE priority = ?;`, [priority]);
      return { _id: priority, count: row?.count ?? 0 };
    })
  );

  return {
    total: totalRow?.count ?? 0,
    newMessages: newRow?.count ?? 0,
    replied: repliedRow?.count ?? 0,
    archived: archivedRow?.count ?? 0,
    byPriority,
  };
};

export const listTables = async (): Promise<DbSchemaInfo[]> => {
  await initDb();
  return all<DbSchemaInfo>(
    `SELECT name, type, sql FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%' ORDER BY type, name;`
  );
};

export const getTableColumns = async (tableName: string) => {
  await initDb();
  return all<{ cid: number; name: string; type: string; notnull: number; dflt_value: string | null; pk: number }>(
    `PRAGMA table_info(${tableName});`
  );
};

export const getTableData = async (
  tableName: string,
  page = 1,
  limit = 25,
  search?: string
) => {
  await initDb();
  const tables = await listTables();
  const safeNames = tables.map((item) => item.name);
  if (!safeNames.includes(tableName)) {
    throw new Error('Tablo bulunamadı');
  }

  const offset = (page - 1) * limit;
  const columns = await getTableColumns(tableName);
  const textColumns = columns
    .filter((column) => /CHAR|CLOB|TEXT|VARCHAR/i.test(column.type))
    .map((column) => column.name);

  let whereClause = '';
  const values: any[] = [];

  if (search && textColumns.length) {
    const searchTerm = `%${search.toLowerCase()}%`;
    whereClause = `WHERE ${textColumns.map((name) => `lower(${name}) LIKE ?`).join(' OR ')}`;
    values.push(...Array(textColumns.length).fill(searchTerm));
  }

  const countRow = await get<{ count: number }>(
    `SELECT COUNT(*) as count FROM ${tableName} ${whereClause};`,
    values
  );

  const rows = await all<any>(
    `SELECT * FROM ${tableName} ${whereClause} ORDER BY rowid ASC LIMIT ? OFFSET ?;`,
    [...values, limit, offset]
  );

  return {
    table: tableName,
    columns: columns.map((column) => column.name),
    rows,
    pagination: {
      page,
      limit,
      total: countRow?.count ?? 0,
    },
  };
};
