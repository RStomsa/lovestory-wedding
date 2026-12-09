#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::net::{SocketAddr, TcpStream};
use std::path::{Path, PathBuf};
use std::process::{Child, Command};
use std::sync::Mutex;
use std::time::Duration;
use tauri::{Manager, RunEvent};

#[cfg(target_os = "windows")]
use std::os::windows::process::CommandExt;

#[cfg(target_os = "windows")]
const CREATE_NO_WINDOW: u32 = 0x08000000;

struct ServerState {
    child: Mutex<Option<Child>>,
    target_url: String,
    started_by_app: Mutex<bool>,
}

fn is_port_open(port: u16) -> bool {
    let addr: SocketAddr = ([127, 0, 0, 1], port).into();
    TcpStream::connect_timeout(&addr, Duration::from_millis(250)).is_ok()
}

fn find_project_root() -> Option<PathBuf> {
    if let Ok(env_dir) = std::env::var("LOVESTORY_APP_DIR") {
        let p = PathBuf::from(env_dir);
        if p.join("package.json").exists() {
            return Some(p);
        }
    }

    // Walk upwards from current working directory and executable directory
    let mut roots: Vec<PathBuf> = Vec::new();
    if let Ok(cwd) = std::env::current_dir() {
        roots.push(cwd);
    }
    if let Ok(exe) = std::env::current_exe() {
        if let Some(parent) = exe.parent() {
            roots.push(parent.to_path_buf());
        }
    }

    for start in roots {
        let mut cur: Option<&Path> = Some(start.as_path());
        while let Some(dir) = cur {
            if dir.join("package.json").exists() && dir.join("src").exists() {
                return Some(dir.to_path_buf());
            }
            cur = dir.parent();
        }
    }

    None
}

fn spawn_local_server() -> Option<Child> {
    let project_dir = find_project_root()?;
    let has_prod_build = project_dir.join(".next").join("BUILD_ID").exists();
    let script = if has_prod_build { "start" } else { "dev" };

    // Prefer bun, fallback to npm
    let runners: [(&str, [&str; 2]); 2] = [
        ("bun", ["run", script]),
        ("npm", ["run", script]),
    ];

    for (bin, args) in runners {
        #[cfg(target_os = "windows")]
        let mut cmd = {
            let mut c = Command::new("cmd");
            c.args(["/C", bin, args[0], args[1]]);
            c.creation_flags(CREATE_NO_WINDOW);
            c
        };

        #[cfg(not(target_os = "windows"))]
        let mut cmd = {
            let mut c = Command::new(bin);
            c.args(args);
            c
        };

        cmd.current_dir(&project_dir);
        if let Ok(child) = cmd.spawn() {
            return Some(child);
        }
    }

    None
}

#[derive(serde::Serialize)]
struct StudioStatus {
    target_url: String,
    server_ready: bool,
    started_by_app: bool,
}

#[tauri::command]
fn get_studio_status(state: tauri::State<'_, ServerState>) -> StudioStatus {
    let is_local = state.target_url.contains("localhost:3000")
        || state.target_url.contains("127.0.0.1:3000");
    let server_ready = if is_local { is_port_open(3000) } else { true };
    let started_by_app = *state.started_by_app.lock().unwrap_or_else(|e| e.into_inner());

    StudioStatus {
        target_url: state.target_url.clone(),
        server_ready,
        started_by_app,
    }
}

fn main() {
    let target_url = std::env::var("LOVESTORY_STUDIO_URL")
        .unwrap_or_else(|_| "http://localhost:3000/admin/studio".to_string());

    let is_local = target_url.contains("localhost:3000") || target_url.contains("127.0.0.1:3000");
    let mut initial_child: Option<Child> = None;
    let mut started_by_app = false;

    if is_local && !is_port_open(3000) {
        if let Some(child) = spawn_local_server() {
            initial_child = Some(child);
            started_by_app = true;
        }
    }

    let app = tauri::Builder::default()
        .manage(ServerState {
            child: Mutex::new(initial_child),
            target_url,
            started_by_app: Mutex::new(started_by_app),
        })
        .invoke_handler(tauri::generate_handler![get_studio_status])
        .build(tauri::generate_context!())
        .expect("Failed to build LoveStory Studio Desktop application");

    app.run(|app_handle, event| {
        if let RunEvent::Exit = event {
            if let Some(state) = app_handle.try_state::<ServerState>() {
                if let Ok(mut guard) = state.child.lock() {
                    if let Some(mut child) = guard.take() {
                        let _ = child.kill();
                    }
                }
            }
        }
    });
}
