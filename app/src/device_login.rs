//! Microsoft device-code sign-in, the primary path. The launcher shows a code and
//! a Microsoft link; the user approves in their own browser. No embedded web view.
use crate::MainWindow;
use andromeda_core::auth::{self, AuthError, Http, Session};
use slint::Weak;
use std::sync::atomic::AtomicBool;

pub fn sign_in(ui: &Weak<MainWindow>, cancel: &AtomicBool) -> Result<Session, AuthError> {
    let http = Http::new()?;
    let code = auth::begin(&http)?;
    let status = format!(
        "Enter code {} at {} to approve the launcher. Waiting for approval...",
        code.user_code, code.verification_uri
    );
    let _ = ui.upgrade_in_event_loop(move |ui| ui.set_account_status(status.into()));
    open_link(&code.verification_uri);
    auth::finish(&http, &code, cancel)
}

/// The URI was already restricted to Microsoft's device-login pages by `auth::begin`.
/// `rundll32 FileProtocolHandler` opens it in the default browser without a shell.
#[cfg(target_os = "windows")]
fn open_link(uri: &str) {
    let _ = std::process::Command::new("rundll32")
        .args(["url.dll,FileProtocolHandler", uri])
        .spawn();
}

#[cfg(not(target_os = "windows"))]
fn open_link(_uri: &str) {}
