import { createSlice } from "@reduxjs/toolkit";
import { resolveThemeKey } from "../themes";

export const SETTINGS_STORAGE_KEY = "settings";

/** Persist settings and report whether the browser accepted the write. */
export const saveSettingsToStorage = (state) => {
    try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(state));
        return { ok: true };
    } catch (error) {
        return { ok: false, error };
    }
};

// Load settings from localStorage or use default initial state
const loadFromLocalStorage = () => {
    try {
        const serializedState = localStorage.getItem(SETTINGS_STORAGE_KEY);
        return serializedState ? JSON.parse(serializedState) : null;
    } catch (e) {
        console.error("Failed to load settings from localStorage", e);
        return null;
    }
};

const saveToLocalStorage = (state) => {
    const result = saveSettingsToStorage(state);
    if (!result.ok) {
        console.error("Failed to save settings to localStorage", result.error);
    }
};

const defaultSettings = {
    userName: "user_name",
    userRole: "developer",
    userPortfolioUrl: "",
    theme: "midnight_default",
    searchEngine: "Google",
    weatherLocation: "Chennai",
    hideSeconds: false,
    use12Hour: false,
    fontFamily: "anthropic_sans",
    designStyle: "classic",
    adaptiveLayout: true,
    clockStyle: "digital",
    greetingEnabled: true,
    greetingMessage: "",
    greetingName: "",
    showQuickApps: true,
    customTheme: {
        accent: "#8b5cf6",
        secondary: "#22d3ee",
        backgroundImage: "",
    },
    socialProfiles: {
        linkedin: "https://www.linkedin.com/",
        github: "https://github.com/tabquest",
        twitter: "",
        instagram: "https://www.instagram.com",
        reddit: "",
    },
    bookmarks: [
        { url: "https://www.notion.com", name: "Notion" },
        { url: "https://www.eraser.io", name: "Eraser" },
        { url: "https://www.netflix.com", name: "Netflix" },
        { url: "https://youtube.com", name: "YouTube" },
        { url: "https://chatgpt.com", name: "ChatGPT" },
        {
            url: "https://www.primevideo.com/region/eu/storefront",
            name: "Prime",
        },
    ],
};

// Initial state — resolve any legacy theme alias on load
const storedSettings = loadFromLocalStorage();
const initialState = {
    ...defaultSettings,
    ...(storedSettings || {}),
    customTheme: {
        ...defaultSettings.customTheme,
        ...(storedSettings?.customTheme || {}),
    },
};

// Use the centralized resolver from themes.js
if (initialState.theme) {
    initialState.theme = resolveThemeKey(initialState.theme);
}

const settingsSlice = createSlice({
    name: "settings",
    initialState,
    reducers: {
        updateUserInfo: (state, action) => {
            const { userName, userRole, userPortfolioUrl } = action.payload;
            state.userName = userName;
            state.userRole = userRole;
            state.userPortfolioUrl = userPortfolioUrl;
            saveToLocalStorage(state);
        },
        updateSearchPreferences: (state, action) => {
            const { searchEngine, weatherLocation } = action.payload || {};
            if (searchEngine !== undefined) state.searchEngine = searchEngine;
            if (weatherLocation !== undefined) state.weatherLocation = weatherLocation;
            if (action.payload?.hideSeconds !== undefined) {
                state.hideSeconds = action.payload.hideSeconds;
            }
            if (action.payload?.use12Hour !== undefined) {
                state.use12Hour = action.payload.use12Hour;
            }
            saveToLocalStorage(state);
        },
        updateSocialProfiles: (state, action) => {
            state.socialProfiles = {
                ...state.socialProfiles,
                ...action.payload,
            };
            saveToLocalStorage(state);
        },
        updateBookmarks: (state, action) => {
            state.bookmarks = action.payload;
            saveToLocalStorage(state);
        },
        updateTheme: (state, action) => {
            // Always resolve through the central theme system
            state.theme = resolveThemeKey(action.payload || defaultSettings.theme);
            saveToLocalStorage(state);
        },
        updateAppearance: (state, action) => {
            const { fontFamily, designStyle, adaptiveLayout, clockStyle, showQuickApps } = action.payload || {};
            if (fontFamily !== undefined) state.fontFamily = fontFamily;
            if (designStyle !== undefined) state.designStyle = designStyle;
            if (adaptiveLayout !== undefined) state.adaptiveLayout = adaptiveLayout;
            if (clockStyle !== undefined) state.clockStyle = clockStyle;
            if (showQuickApps !== undefined) state.showQuickApps = showQuickApps;
            saveToLocalStorage(state);
        },
        updateGreeting: (state, action) => {
            const { greetingEnabled, greetingMessage, greetingName } = action.payload || {};
            if (greetingEnabled !== undefined) state.greetingEnabled = greetingEnabled;
            if (greetingMessage !== undefined) state.greetingMessage = greetingMessage;
            if (greetingName !== undefined) state.greetingName = greetingName;
            saveToLocalStorage(state);
        },
        updateCustomTheme: (state, action) => {
            state.customTheme = {
                ...state.customTheme,
                ...(action.payload || {}),
            };
            saveToLocalStorage(state);
        },
    },
});

export const {
    updateUserInfo,
    updateSearchPreferences,
    updateSocialProfiles,
    updateBookmarks,
    updateTheme,
    updateAppearance,
    updateGreeting,
    updateCustomTheme,
} = settingsSlice.actions;

export default settingsSlice.reducer;
