import { Redirect } from 'expo-router';

// Legacy per-year "unlock" / campaign landing page. Disabled for the
// Level-1-only release: every entry now redirects Home so the old unlock flow
// (and its wins/losses/pivots sub-pages) is unreachable. The route files are
// kept temporarily and slated for deletion in a follow-up cleanup.
export default function WCUnlockPage() {
  return <Redirect href="/" />;
}
