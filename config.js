// Speak-Up Bot configuration. Fill in the values below before deploying.
// See README.md for where to find each value.
// Do NOT put a Gemini API key here: the repo is public. Gemini runs through Firebase AI Logic instead.
window.CIVILSHIFT_CONFIG = {
  // Firebase console > Project settings > General > Your apps > Web app > SDK setup (Config).
  // These values are safe to make public.
  firebase: {
    apiKey: "AIzaSyDBttAAoO5oWJ1o93CLBVVxYfpz-unVwok",
    authDomain: "speakup-bot-31493.firebaseapp.com",
    projectId: "speakup-bot-31493",
    storageBucket: "speakup-bot-31493.firebasestorage.app",
    messagingSenderId: "183006660306",
    appId: "1:183006660306:web:cb4901f4fd8e834ad30f0b"
  },
  // Firebase console > App Check > reCAPTCHA Enterprise site key (public, safe to share).
  appCheckSiteKey: "6Lf0VkUuAAAAAAwtNAYvvCNWL4AOlsJJp5n30Qwz",
  // Gemini model used through Firebase AI Logic (no key needed here).
  gemini: {
    model: "gemini-3.8-flash"
  }
};
