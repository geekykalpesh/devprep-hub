export const THEME_CATEGORIES = [
  { id: "classic", label: "Classic" },
  { id: "vscode", label: "VS Code" },
  { id: "monokai", label: "Monokai" },
  { id: "apple", label: "Apple CodeStudio" },
  { id: "popular", label: "Developer Favorites" },
];

export const THEMES = [
  {
    id: "dark",
    name: "Classic Dark",
    subtitle: "Default monochrome",
    category: "classic",
    isDark: true,
    swatches: {
      bg: "#000000",
      surface: "#0a0a0a",
      fg: "#ffffff",
      accent: "#ffffff",
      border: "#333333",
    },
  },
  {
    id: "light",
    name: "Classic Light",
    subtitle: "Clean monochrome",
    category: "classic",
    isDark: false,
    swatches: {
      bg: "#ffffff",
      surface: "#f5f5f5",
      fg: "#000000",
      accent: "#000000",
      border: "#d4d4d4",
    },
  },
  {
    id: "vscode-dark",
    name: "Dark+",
    subtitle: "VS Code classic dark",
    category: "vscode",
    isDark: true,
    swatches: {
      bg: "#1e1e1e",
      surface: "#252526",
      fg: "#d4d4d4",
      accent: "#007acc",
      border: "#3c3c3c",
    },
  },
  {
    id: "vscode-light",
    name: "Light+",
    subtitle: "VS Code classic light",
    category: "vscode",
    isDark: false,
    swatches: {
      bg: "#f8f8f8",
      surface: "#ffffff",
      fg: "#24292f",
      accent: "#005fb8",
      border: "#d0d7de",
    },
  },
  {
    id: "monokai",
    name: "Monokai Pro",
    subtitle: "Signature lime & slate",
    category: "monokai",
    isDark: true,
    swatches: {
      bg: "#272822",
      surface: "#2d2e27",
      fg: "#f8f8f2",
      accent: "#a6e22e",
      border: "#49483e",
    },
  },
  {
    id: "monokai-dimmed",
    name: "Monokai Dimmed",
    subtitle: "Soft amber & charcoal",
    category: "monokai",
    isDark: true,
    swatches: {
      bg: "#1f1f1d",
      surface: "#272724",
      fg: "#c8cbc4",
      accent: "#f4bf75",
      border: "#42423c",
    },
  },
  {
    id: "apple-studio-dark",
    name: "CodeStudio Dark",
    subtitle: "Xcode-inspired dark",
    category: "apple",
    isDark: true,
    swatches: {
      bg: "#1c1c1e",
      surface: "#252529",
      fg: "#f5f5f7",
      accent: "#0a84ff",
      border: "#3a3a3f",
    },
  },
  {
    id: "apple-studio-light",
    name: "CodeStudio Light",
    subtitle: "Xcode-inspired light",
    category: "apple",
    isDark: false,
    swatches: {
      bg: "#f5f5f7",
      surface: "#ffffff",
      fg: "#1d1d1f",
      accent: "#007aff",
      border: "#d2d2d7",
    },
  },
  {
    id: "dracula",
    name: "Dracula",
    subtitle: "Purple & pink night",
    category: "popular",
    isDark: true,
    swatches: {
      bg: "#282a36",
      surface: "#21222c",
      fg: "#f8f8f2",
      accent: "#bd93f9",
      border: "#44475a",
    },
  },
  {
    id: "tokyo-night",
    name: "Tokyo Night",
    subtitle: "Deep indigo & cyan",
    category: "popular",
    isDark: true,
    swatches: {
      bg: "#1a1b26",
      surface: "#24283b",
      fg: "#c0caf5",
      accent: "#7aa2f7",
      border: "#3b4261",
    },
  },
  {
    id: "github-dark",
    name: "GitHub Dark",
    subtitle: "Official GitHub dim",
    category: "popular",
    isDark: true,
    swatches: {
      bg: "#0d1117",
      surface: "#161b22",
      fg: "#e6edf3",
      accent: "#58a6ff",
      border: "#30363d",
    },
  },
  {
    id: "nord",
    name: "Nord",
    subtitle: "Arctic frost palette",
    category: "popular",
    isDark: true,
    swatches: {
      bg: "#2e3440",
      surface: "#3b4252",
      fg: "#eceff4",
      accent: "#88c0d0",
      border: "#4c566a",
    },
  },
];

export const DEFAULT_THEME_ID = "dark";

export function getThemeById(id) {
  return THEMES.find((t) => t.id === id) || THEMES[0];
}

export function isValidThemeId(id) {
  return THEMES.some((t) => t.id === id);
}
