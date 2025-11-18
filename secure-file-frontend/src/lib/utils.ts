// --- Imports ---
import CryptoJS from "crypto-js";            
import { io, Socket } from "socket.io-client";
import JSZip from "jszip";
import DOMPurify from "dompurify";
import { v4 as uuidv4 } from "uuid";

// --- Types ---
export type UserRole = "admin" | "user" | "guest";

// --- Encryption Helpers ---
export function encryptFile(file: File, password: string): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const arrayBuffer = e.target?.result as ArrayBuffer;
      const wordArray = CryptoJS.lib.WordArray.create(arrayBuffer);
      const encrypted = CryptoJS.AES.encrypt(wordArray, password).toString();
      resolve(encrypted);
    };
    reader.readAsArrayBuffer(file);
  });
}

export async function decryptFile(encrypted: string, password: string): Promise<Blob> {
  const decrypted = CryptoJS.AES.decrypt(encrypted, password);
  const typedArray = CryptoJS.enc.Base64.parse(
    decrypted.toString(CryptoJS.enc.Base64)
  );
  return new Blob([typedArray]);
}

// --- Local File Storage (Mock) ---
export let files: {
  id: string;
  name: string;
  encryptedData: string;
  sharedLink?: string;
  expires?: Date;
}[] = [];

if (typeof window !== "undefined") {
  const stored = localStorage.getItem("files");
  if (stored) files = JSON.parse(stored);
}

export const saveFiles = () =>
  localStorage.setItem("files", JSON.stringify(files));

export const addLog = (action: string) => {
  const logs = JSON.parse(localStorage.getItem("logs") || "[]");
  logs.push({ action, timestamp: new Date().toISOString() });
  localStorage.setItem("logs", JSON.stringify(logs));
};

// --- Socket.io Client ---
export let socket: Socket | null = null;

export const initSocket = () => {
  if (typeof window !== "undefined" && !socket) {
    socket = io("http://localhost:3001");
    socket.on("notification", (data: { message: string; type: "info" | "warning" }) => {
      alert(`[${data.type}] ${data.message}`); // replace toast for now
    });
  }
  return socket;
};

export const disconnectSocket = () => socket?.disconnect();

// --- OTP & Password Reset Helpers ---
export const generateOTP = (): string =>
  Math.floor(100000 + Math.random() * 900000).toString();

// --- Mock Auth Object (Single Definition) ---
export const mockAuth = {
  roles: ["admin", "user", "guest"] as UserRole[],

  login(email: string, password: string, role: UserRole = "user") {
    const token = btoa(`${email}:${password}`);
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify({ email, role }));

    // auto-logout after 30min of inactivity
    let inactivityTimer: NodeJS.Timeout;
    const resetTimer = () => {
      clearTimeout(inactivityTimer);
      inactivityTimer = setTimeout(() => {
        mockAuth.logout();
        window.location.href = "/login?expired=true";
      }, 30 * 60 * 1000);
    };
    window.addEventListener("mousemove", resetTimer);
    window.addEventListener("keydown", resetTimer);
    resetTimer();

    return token;
  },

  logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem("token");
  },

  getUser(): { email: string; role: UserRole } | null {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  },

  getRole(): UserRole {
    const user = mockAuth.getUser();
    return user?.role || "guest";
  },

  isAdmin(): boolean {
    return mockAuth.getRole() === "admin";
  },

  // --- OTP / Reset Mock Logic ---
  async sendOTP(email: string): Promise<string> {
    const otp = generateOTP();
    localStorage.setItem(`otp_${email}`, otp);
    console.log(`OTP for ${email}: ${otp}`);
    return otp;
  },

  verifyOTP(email: string, otp: string): boolean {
    const stored = localStorage.getItem(`otp_${email}`);
    const valid = stored === otp;
    if (valid) localStorage.removeItem(`otp_${email}`);
    return valid;
  },

  async sendResetEmail(email: string): Promise<string> {
    const token = btoa(email + Date.now());
    localStorage.setItem(`reset_${email}`, token);
    console.log(`Reset token for ${email}: ${token}`);
    return token;
  },

  resetPassword(email: string, token: string, newPassword: string): boolean {
    const stored = localStorage.getItem(`reset_${email}`);
    if (stored === token) {
      localStorage.setItem("user", JSON.stringify({ email, role: "user" }));
      localStorage.setItem("token", btoa(`${email}:${newPassword}`));
      localStorage.removeItem(`reset_${email}`);
      return true;
    }
    return false;
  },
};

// --- File Tree + Validation + Sanitization ---
export interface FileNode {
  id: string;
  name: string;
  type: "file" | "folder";
  children?: FileNode[];
  encryptedData?: string;
  tags?: string[];
  size?: number;
  sharedLink?: string;
  expires?: Date;
  accessLogs?: { user: string; action: string; timestamp: string }[];
}

export let fileTree: FileNode[] = [];
if (typeof window !== "undefined") {
  const stored = localStorage.getItem("fileTree");
  if (stored) fileTree = JSON.parse(stored);
}

export const saveFileTree = () =>
  localStorage.setItem("fileTree", JSON.stringify(fileTree));

export const validateFile = (file: File): { valid: boolean; error?: string } => {
  const maxSize = 10 * 1024 * 1024; // 10MB
  const allowedTypes = ["image/", "application/pdf", "text/"];
  if (file.size > maxSize)
    return { valid: false, error: "File too large (max 10MB)" };
  if (!allowedTypes.some((t) => file.type.startsWith(t)))
    return { valid: false, error: "Invalid file type" };
  return { valid: true };
};

export const sanitize = (input: string) => DOMPurify.sanitize(input);

// --- Analytics ---
export const getUserAnalytics = () => ({
  storageUsed: fileTree.reduce((acc, node) => acc + (node.size || 0), 0),
  fileCount: fileTree.length,
  recentActivity: 42,
});

// --- Logs Export ---
export const exportLogs = () => {
  const logs = JSON.parse(localStorage.getItem("logs") || "[]");
  const csv =
    "Action,Timestamp\n" +
    logs.map((log: any) => `${log.action},${log.timestamp}`).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "audit-logs.csv";
  a.click();
  URL.revokeObjectURL(url);
};

// --- Realtime Events ---
export const socketEvents = {
  presence: (userId: string) => socket?.emit("joinPresence", { userId }),
  liveSync: (update: Partial<FileNode>) => socket?.emit("fileUpdate", update),
  initListeners: () => {
    socket?.on("userOnline", (users: string[]) => console.log("Online:", users));
    socket?.on("fileUpdated", (update: Partial<FileNode>) =>
      console.log("File updated:", update)
    );
  },
};

// --- Backup ZIP ---
export const createBackupZip = async (files: any[]): Promise<Blob> => {
  const zip = new JSZip();
  for (const file of files) {
    zip.file(`${file.name}.encrypted`, file.encryptedData);
  }
  return await zip.generateAsync({ type: "blob" });
};
