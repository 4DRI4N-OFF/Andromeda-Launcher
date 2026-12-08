# Microsoft client ID

**Status: verified end-to-end on December 8, 2026. No further work on this ID is required before release.**

## Current value

- Client ID: `e38aa735-6b06-4111-9d58-5190f3d754db`
- Hardcoded in `core/src/auth.rs` (`CLIENT_ID`). It is also used by the Device Code flow, the PKCE flow, token refresh, the stored-session check in `core/src/session_store.rs`, and the `clientid` launch argument in `core/src/launch.rs`.
- Public client IDs are not secrets, so hardcoding is acceptable. The problem was ownership and authorization, not secrecy.

## Verified configuration (December 8, 2026)

The registration was inspected in the Azure portal by the project owner:

- Display name **Andromeda Launcher**, App ID matching the constant above, created 2026-09-07.
- Controlled by the project in the owner's Entra tenant; the portal allows editing its manifest, so the older "Kimberlite" note in PHASE4.md was stale. Ownership is resolved.
- `signInAudience` is `AzureADandPersonalMicrosoftAccount`: the `consumers` endpoints used by the code accept personal Microsoft accounts.
- `isFallbackPublicClient` is `true` and **Allow public client flows** is enabled. No client secret is configured or needed.
- Redirect URIs under **Mobile and desktop applications**: `https://login.microsoftonline.com/common/oauth2/nativeclient` (used by the PKCE fallback) and the AAD broker plugin URI.

## Verification log

- **December 8, 2026: Device Code sign-in.** Signed in through the launcher with the account `_4DRI4N_`. The full chain completed: `consumers` device code, Xbox Live, XSTS (`rp://api.minecraftservices.com/`), `login_with_xbox`, entitlements and profile. This also confirms that Minecraft Services accepts this client ID, so the `403` / `AppNotApproved` path is not triggered.
- **December 8, 2026: session restore.** The launcher was closed and reopened and restored the signed-in account without a new code. The debug build's `data/auth/session.dpapi` is a 774-byte DPAPI blob with no readable token strings, so the refresh token is not stored in plaintext.
- **December 8, 2026: authenticated launch.** Installed 1.21.11 through the CLI (77 client/libraries, 4593 asset objects, 402 Java runtime files), then pressed Play in the launcher with the stored session. The game started (PID 11428) and `data/vanilla/game/logs/latest.log` shows `Setting user: _4DRI4N_`, so the launch used the Microsoft account.
- **December 8, 2026: skin.** In a singleplayer world the player model rendered the account's custom skin (not the default Steve/Alex), so the authenticated profile and skin delivery both work. Nothing about this client ID remains unverified.

## If the ID has to change

1. In the Azure portal, register a new app: **Microsoft Entra ID -> App registrations -> New registration**.
2. Set **Supported account types** to match the endpoint in use. The code uses `consumers`, so personal Microsoft accounts are required.
3. Under **Authentication**, add a redirect URI of type **Mobile and desktop applications**: `https://login.microsoftonline.com/common/oauth2/nativeclient`.
4. Set **Allow public client flows** to **Yes**. No client secret is needed.
5. Confirm the ID is accepted by Minecraft Services.
6. Replace `CLIENT_ID` in `core/src/auth.rs` and update this document.
7. Existing stored sessions are discarded when the ID changes, because `session_store.rs` rejects sessions with a different `client_id`. Users must sign in again.
