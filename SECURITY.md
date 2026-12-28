# Security and privacy

Report security problems privately to the repository owner using GitHub's private vulnerability reporting if available. Do not publish personal data, access tokens, or a playable exploit. No public profile names, contact records, shared leaderboards, transactions or paid rewards are stored.

Firebase authentication supplies the UID; production Firestore access is denied to signed-out visitors and other users' paths. Schema limits bound counters and the allowed cosmetic IDs. Progress is intentionally not anti-cheat: it is private, nonmonetized and self-directed. The web API key is public Firebase client configuration, not an administrator credential.

Browser-local study tasks are keyed by guest or account UID. Data is rendered as text, never inserted as HTML. Sign-out clears current account UI and restores separate guest state. Deleting a saved game record does not delete the Google account. A completed but unsaved focus session is held in session storage for its own UID only; successful deletion clears it in that tab. Random receipt IDs and timestamps are saved atomically with the private game totals, expire for retry after seven days, and are pruned on later focus saves. No additional collection, contact information, or access permission is introduced.

External music links open new tabs using noopener and noreferrer. Content Security Policy limits executable scripts and authorized Firebase endpoints.
