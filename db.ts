import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// TODO: add feature queries here as your schema grows.

// Import additional types
import { Empresa, InsertEmpresa, Servico, InsertServico, empresas as empresasTable, servicos as servicosTable } from "../drizzle/schema";

// Empresa queries
export async function createEmpresa(data: InsertEmpresa): Promise<Empresa | null> {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const result = await db.insert(empresasTable).values(data);
    const newEmpresa = await db.select().from(empresasTable).where(eq(empresasTable.id, result[0].insertId as number)).limit(1);
    return newEmpresa.length > 0 ? newEmpresa[0] : null;
  } catch (error) {
    console.error("[Database] Failed to create empresa:", error);
    return null;
  }
}

export async function getEmpresasByUserId(userId: number): Promise<Empresa[]> {
  const db = await getDb();
  if (!db) return [];
  
  try {
    return await db.select().from(empresasTable).where(eq(empresasTable.userId, userId));
  } catch (error) {
    console.error("[Database] Failed to get empresas:", error);
    return [];
  }
}

export async function updateEmpresa(id: number, data: Partial<InsertEmpresa>): Promise<Empresa | null> {
  const db = await getDb();
  if (!db) return null;
  
  try {
    await db.update(empresasTable).set(data).where(eq(empresasTable.id, id));
    const updated = await db.select().from(empresasTable).where(eq(empresasTable.id, id)).limit(1);
    return updated.length > 0 ? updated[0] : null;
  } catch (error) {
    console.error("[Database] Failed to update empresa:", error);
    return null;
  }
}

export async function deleteEmpresa(id: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  try {
    await db.delete(empresasTable).where(eq(empresasTable.id, id));
    return true;
  } catch (error) {
    console.error("[Database] Failed to delete empresa:", error);
    return false;
  }
}

// Servico queries
export async function createServico(data: InsertServico): Promise<Servico | null> {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const result = await db.insert(servicosTable).values(data);
    const newServico = await db.select().from(servicosTable).where(eq(servicosTable.id, result[0].insertId as number)).limit(1);
    return newServico.length > 0 ? newServico[0] : null;
  } catch (error) {
    console.error("[Database] Failed to create servico:", error);
    return null;
  }
}

export async function getServicosByEmpresaId(empresaId: number): Promise<Servico[]> {
  const db = await getDb();
  if (!db) return [];
  
  try {
    return await db.select().from(servicosTable).where(eq(servicosTable.empresaId, empresaId));
  } catch (error) {
    console.error("[Database] Failed to get servicos:", error);
    return [];
  }
}

export async function updateServico(id: number, data: Partial<InsertServico>): Promise<Servico | null> {
  const db = await getDb();
  if (!db) return null;
  
  try {
    await db.update(servicosTable).set(data).where(eq(servicosTable.id, id));
    const updated = await db.select().from(servicosTable).where(eq(servicosTable.id, id)).limit(1);
    return updated.length > 0 ? updated[0] : null;
  } catch (error) {
    console.error("[Database] Failed to update servico:", error);
    return null;
  }
}

export async function deleteServico(id: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  try {
    await db.delete(servicosTable).where(eq(servicosTable.id, id));
    return true;
  } catch (error) {
    console.error("[Database] Failed to delete servico:", error);
    return false;
  }
}
