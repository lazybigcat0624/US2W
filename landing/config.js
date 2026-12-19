/*
 * US2W landing page links — the only file to edit when links change.
 * Leave a value empty ("") to hide that link; the page adjusts itself.
 */
window.US2W_LINKS = {
  // Google Play closed-test opt-in, e.g. "https://play.google.com/apps/testing/com.winsym.us2w"
  androidTest: "",
  // Public Google Play listing, e.g. "https://play.google.com/store/apps/details?id=com.winsym.us2w"
  playStore: "",
  // Direct APK download, e.g. "/downloads/us2w-demo.apk"
  apk: "",
  // WhatsApp group for testers
  whatsapp: "",
  // Playable web demo: demo.html frames ./play on desktop and forwards phones to it.
  // (./play is built by `npm run landing:build`)
  webDemo: "/demo.html",
  // iOS waitlist: a Google Form URL, or a mailto: link
  iosWaitlist: "mailto:winsyms@gmail.com?subject=US2W%20iPhone%20waitlist&body=Please%20let%20me%20know%20when%20US2W%20is%20on%20iPhone.",
};
