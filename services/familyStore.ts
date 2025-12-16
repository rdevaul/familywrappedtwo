import { FamilyConfig, Memory, ThemeId } from "../types";

const UPSTASH_URL = "https://helping-vervet-23483.upstash.io";
const UPSTASH_TOKEN = "AVu7AAIncDE3NjAwYTc0NWZiYzc0Zjk0OGUwYjI3MGRlOTNmZjc3ZXAxMjM0ODM";

const redisRequest = async (command: any[]) => {
  try {
    const response = await fetch(UPSTASH_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${UPSTASH_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(command),
    });
    
    if (!response.ok) {
      throw new Error(`Redis request failed: ${response.statusText}`);
    }

    const data = await response.json();
    if (data.error) throw new Error(data.error);
    return data.result;
  } catch (error) {
    console.error("Redis Operation Error:", error);
    throw error;
  }
};

export const getFamily = async (id: string): Promise<FamilyConfig | null> => {
  try {
    const result = await redisRequest(["GET", `family:${id}`]);
    if (!result) return null;
    return JSON.parse(result) as FamilyConfig;
  } catch (error) {
    console.error("Failed to get family:", error);
    return null;
  }
};

export const createFamily = async (name: string, emails: string[], adminCode?: string): Promise<FamilyConfig> => {
  // Generate a simple ID (slug)
  const baseId = name.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + new Date().getFullYear();
  let finalId = baseId;
  let counter = 1;

  // Ensure uniqueness by checking if key exists
  while (true) {
    const exists = await redisRequest(["EXISTS", `family:${finalId}`]);
    if (exists === 0) break;
    finalId = `${baseId}-${counter}`;
    counter++;
  }

  const newFamily: FamilyConfig = {
    id: finalId,
    name,
    allowedEmails: emails.map(e => e.trim().toLowerCase()),
    adminCode: adminCode,
    themeId: 'line-drawing',
    memories: [],
    createdAt: Date.now()
  };

  await redisRequest(["SET", `family:${finalId}`, JSON.stringify(newFamily)]);
  return newFamily;
};

export const updateFamilyMemories = async (familyId: string, memories: Memory[]) => {
  // Read-Modify-Write pattern
  // Note: In a high-concurrency app, this would need locking or RedisJSON
  const family = await getFamily(familyId);
  if (family) {
    family.memories = memories;
    await redisRequest(["SET", `family:${familyId}`, JSON.stringify(family)]);
  }
};

export const updateFamilyTheme = async (familyId: string, themeId: ThemeId) => {
  const family = await getFamily(familyId);
  if (family) {
    family.themeId = themeId;
    await redisRequest(["SET", `family:${familyId}`, JSON.stringify(family)]);
  }
};

export const updateFamilyWhitelist = async (familyId: string, emails: string[]) => {
  const family = await getFamily(familyId);
  if (family) {
    family.allowedEmails = emails.map(e => e.trim().toLowerCase());
    await redisRequest(["SET", `family:${familyId}`, JSON.stringify(family)]);
  }
};

export const checkAccess = (family: FamilyConfig, email: string): boolean => {
  if (!family.allowedEmails || family.allowedEmails.length === 0) return true;
  return family.allowedEmails.includes(email.trim().toLowerCase());
};