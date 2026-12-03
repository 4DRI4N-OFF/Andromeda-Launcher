# Microsoft client ID

**Status: not yet cleared for public release.**

## Current value

- Client ID: `e38aa735-6b06-4111-9d58-5190f3d754db`
- Hardcoded in `core/src/auth.rs` (`CLIENT_ID`). It is also used by the Device Code flow, the PKCE flow, token refresh, and the stored-session check in `core/src/session_store.rs`.
- Public client IDs are not secrets, so hardcoding is acceptable. The problem is ownership and authorization, not secrecy.

## Open questions before a public release

1. **Ownership.** [PHASE4.md](../PHASE4.md) describes this ID as "Kimberlite's public client ID" and mentions reuse of a Kimberlite token cache. The Azure registration inspected on November 10, 2026 is named "Andromeda Launcher". These two records do not agree. Confirm which account or tenant owns the registration.
2. **Minecraft Services authorization.** The token exchange calls `api.minecraftservices.com`. Confirm that this client ID is approved to access Minecraft services. Without that approval, sign-in may fail for real accounts even if Microsoft sign-in succeeds.
3. **End-to-end test.** Device Code sign-in has not been tested against a live account with this ID.

## If the ID is not valid or not authorized

1. In the Azure portal, register a new app: **Microsoft Entra ID → App registrations → New registration**.
2. Set **Supported account types** to match the endpoint in use. The code uses `consumers`, so personal Microsoft accounts are required.
3. Under **Authentication**, add a redirect URI of type **Mobile and desktop applications**: `https://login.microsoftonline.com/common/oauth2/nativeclient`.
4. Set **Allow public client flows** to **Yes**. No client secret is needed.
5. Request Minecraft Services access for the new client ID through the approval process that Mojang/Microsoft requires for launchers.
6. Replace `CLIENT_ID` in `core/src/auth.rs` and update this document.
7. Existing stored sessions are discarded when the ID changes, because `session_store.rs` rejects sessions with a different `client_id`. Users must sign in again.
