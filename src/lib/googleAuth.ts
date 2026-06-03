import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import firebaseConfig from "../../firebase-applet-config.json";

// Initialize Firebase App
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Use Google Auth Provider with Google Sheets API scope
export const provider = new GoogleAuthProvider();
provider.addScope("https://www.googleapis.com/auth/spreadsheets");

// Flag to track sign-in state
let isSigningIn = false;
// Cache the Google OAuth access token in-memory ONLY
let cachedAccessToken: string | null = null;

/**
 * Initialize Firebase authentication state listener.
 */
export const initAuth = (
  onAuthSuccess: (user: User, token: string) => void,
  onAuthFailure: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        // If user is logged into Firebase but we don't have the in-memory access token (e.g. from page refresh)
        // they can click Sign In to re-establish the session, or we can handle it gracefully.
        cachedAccessToken = null;
        onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure();
    }
  });
};

/**
 * Sign In with Google popup handler (must be triggered by user action)
 */
export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error("Gagal memperoleh token akses Google dari autentikasi.");
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error("Kesalahan Sign-In:", error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

/**
 * Request access token
 */
export const getAccessToken = (): string | null => {
  return cachedAccessToken;
};

/**
 * Sign Out from current account and clear state
 */
export const logout = async () => {
  await auth.signOut();
  cachedAccessToken = null;
};

/**
 * Fetch spreadsheet data securely using the Google Sheets REST API v4.
 */
export const fetchGoogleSheetSecurely = async (
  spreadsheetId: string,
  sheetNameOption?: string
): Promise<{ sheetTitle: string; values: string[][] }> => {
  const token = getAccessToken();
  if (!token) {
    throw new Error("Sesi Google Anda tidak aktif. Silakan masuk terlebih dahulu.");
  }

  let sheetTitle = sheetNameOption?.trim() || "";

  // 1. If Sheet Tab Name is not specified, query Spreadsheet Metadata to detect the first tab name
  if (!sheetTitle) {
    const metadataUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?fields=sheets.properties.title`;
    const metaResponse = await fetch(metadataUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!metaResponse.ok) {
      const errText = await metaResponse.text();
      console.error("Gagal mendapatkan metadata spreadsheet:", errText);
      throw new Error(`Google Sheets API error: ${metaResponse.status} ${metaResponse.statusText}. Pastikan Anda memiliki izin akses ke file ini.`);
    }

    const metadata = await metaResponse.json();
    if (!metadata.sheets || metadata.sheets.length === 0) {
      throw new Error("Spreadsheet tidak memiliki tab lembar kerja.");
    }

    sheetTitle = metadata.sheets[0].properties.title;
  }

  // 2. Fetch the values of the sheet
  const valuesUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(sheetTitle)}`;
  const valuesResponse = await fetch(valuesUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!valuesResponse.ok) {
    const errText = await valuesResponse.text();
    console.error("Gagal mendapatkan data sheet:", errText);
    throw new Error(`Google Sheets API error: Gagal membaca data dari tab "${sheetTitle}".`);
  }

  const data = await valuesResponse.json();
  if (!data.values || data.values.length === 0) {
    throw new Error(`Lembar kerja "${sheetTitle}" tidak memiliki baris data.`);
  }

  return {
    sheetTitle,
    values: data.values,
  };
};
