import { useEffect, useState } from "react";

const PROFILE_KEY = "manam-profile";

export const ALIASES = [
  "Quiet Otter",
  "Paper Kite",
  "Blue Sparrow",
  "Calm Panda",
  "Sleepy Fox",
  "Soft Pebble",
  "Warm Chai",
  "Gentle Cloud",
  "Steady Turtle",
  "Curious Finch",
];

export function pickRandomAlias(exclude) {
  const pool = exclude ? ALIASES.filter((a) => a !== exclude) : ALIASES;
  return pool[Math.floor(Math.random() * pool.length)];
}

export const DEFAULT_SETTINGS = {
  dailyReminder: false,
  reminderTime: "20:00",
  notifications: true,
  language: "English",
};

function createDefaults() {
  return {
    name: "Vishnu",
    bio: "",
    college: "",
    year: "",
    department: "",
    avatar: "",
    alias: pickRandomAlias(),
    settings: { ...DEFAULT_SETTINGS },
  };
}

function loadProfile() {
  const defaults = createDefaults();
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return defaults;
    return {
      ...defaults,
      ...parsed,
      alias: parsed.alias || defaults.alias,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings && typeof parsed.settings === "object" ? parsed.settings : {}),
      },
    };
  } catch {
    return defaults;
  }
}

export function useProfile() {
  const [profile, setProfile] = useState(loadProfile);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore unavailable or full localStorage
    }
  }, [profile]);

  const updateProfile = (patch) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const updateSettings = (patch) => {
    setProfile((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const changeAlias = () => {
    setProfile((prev) => ({
      ...prev,
      alias: pickRandomAlias(prev.alias),
    }));
  };

  return { profile, updateProfile, updateSettings, changeAlias };
}
