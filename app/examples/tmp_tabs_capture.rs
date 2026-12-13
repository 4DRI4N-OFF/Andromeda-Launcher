//! TEMPORARY: captures Instances (tab 1) and Mods (tab 2) at 1600x900.
//! Created to verify the 32/40/48 row-scale pass; delete after use.
use slint::{
    platform::{
        software_renderer::{MinimalSoftwareWindow, RepaintBufferType},
        Platform, WindowAdapter,
    },
    ComponentHandle, ModelRc, Rgb8Pixel, VecModel,
};
use std::rc::Rc;
slint::include_modules!();
#[allow(dead_code)]
#[path = "../src/motion_ui.rs"]
mod motion_ui;
#[allow(dead_code)]
#[path = "../src/theme_ui.rs"]
mod theme_ui;
struct Offscreen(Rc<MinimalSoftwareWindow>);
impl Platform for Offscreen {
    fn create_window_adapter(&self) -> Result<Rc<dyn WindowAdapter>, slint::PlatformError> {
        Ok(self.0.clone())
    }
}
fn capture(window: &MinimalSoftwareWindow, path: &str, w: usize, h: usize) {
    use std::io::Write;
    window.request_redraw();
    let mut pixels = vec![Rgb8Pixel::default(); w * h];
    window.draw_if_needed(|r| {
        r.render(&mut pixels, w);
    });
    let stride = (w * 3 + 3) & !3;
    let mut f = std::fs::File::create(path).unwrap();
    let mut header = vec![0u8; 54];
    header[0..2].copy_from_slice(b"BM");
    header[2..6].copy_from_slice(&((54 + stride * h) as u32).to_le_bytes());
    header[10..14].copy_from_slice(&54u32.to_le_bytes());
    header[14..18].copy_from_slice(&40u32.to_le_bytes());
    header[18..22].copy_from_slice(&(w as i32).to_le_bytes());
    header[22..26].copy_from_slice(&(h as i32).to_le_bytes());
    header[26..28].copy_from_slice(&1u16.to_le_bytes());
    header[28..30].copy_from_slice(&24u16.to_le_bytes());
    f.write_all(&header).unwrap();
    for row in (0..h).rev() {
        let mut bytes = vec![0u8; stride];
        for x in 0..w {
            let p = pixels[row * w + x];
            bytes[x * 3..x * 3 + 3].copy_from_slice(&[p.b, p.g, p.r]);
        }
        f.write_all(&bytes).unwrap();
    }
}
fn main() -> Result<(), slint::PlatformError> {
    let window = MinimalSoftwareWindow::new(RepaintBufferType::NewBuffer);
    slint::platform::set_platform(Box::new(Offscreen(window.clone()))).unwrap();
    let ui = MainWindow::new()?;
    ui.window().set_size(slint::PhysicalSize::new(1600, 900));
    let timer = motion_ui::install(&ui);
    timer.stop();
    ui.set_reduce_animations(true);
    ui.set_instance_names(ModelRc::new(VecModel::from(vec![
        "Default profile".into(),
        "Fabric test".into(),
        "Quilt test".into(),
    ])));
    ui.set_profile_titles(ModelRc::new(VecModel::from(vec![
        "Default profile".into(),
        "Fabric test".into(),
        "Quilt test".into(),
    ])));
    ui.set_profile_details(ModelRc::new(VecModel::from(vec![
        "1.21.11 · Vanilla".into(),
        "1.21.11 · Fabric 0.20.1".into(),
        "1.21.11 · Quilt 0.30.2".into(),
    ])));
    ui.set_instance_index(1);
    ui.show()?;
    ui.set_active_tab(1);
    capture(&window, "tmp-tab1-instances.bmp", 1600, 900);
    ui.set_active_tab(2);
    capture(&window, "tmp-tab2-mods.bmp", 1600, 900);
    Ok(())
}
