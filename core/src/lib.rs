//! Andromeda core: logic without UI. Everything here is testable without opening a window.
pub mod auth;
pub mod catalog;
pub mod instances;
pub mod launch;
pub mod paths;
pub mod session_store;
pub mod settings;
pub mod vanilla;

pub mod babric;
pub mod babric_install;
pub mod fabric;
pub mod fabric_install;
pub mod legacyfabric;
pub mod legacyfabric_install;
pub mod liteloader;
pub mod liteloader_install;
pub mod modrinth;
pub mod modrinth_install;
pub mod mods;
pub mod ornithe;
pub mod ornithe_install;
pub mod pkce;
pub mod quilt;
pub mod quilt_install;
pub mod upstream_install;

pub mod themes;

pub mod motion;
