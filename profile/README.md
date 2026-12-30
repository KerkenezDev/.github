# Kerkenez Ecosystem

High-performance, platform-native Windows utilities engineered for zero bloat, mechanical sympathy, and absolute local privacy.

**[kerkenez.dev](https://kerkenez.dev)** · **[Repositories](https://github.com/orgs/KerkenezDev/repositories)**

---

### Engineering Principles

* **Platform-Native by Design:** Built exclusively for the Windows NT ecosystem using modern C# / .NET, Rust, and native C++ / Win32 (with focused Go and Kotlin companions where needed). We do not wrap websites in headless browsers or ship 200 MB of webview runtimes for a tray icon.
* **Local-First & Offline:** Your credentials, configurations, and data never touch our servers — not that we have a server. Sensitive storage uses Windows DPAPI, AES-256-GCM, or Windows Hello TPM sealing directly on your machine.
* **System Resource Efficiency:** Background daemons idle in kilobytes or single-digit megabytes, not gigabytes. If an asset exists inside a native Windows binary (like `wpdshext.dll`), we use it rather than bundling duplicate bloat.
* **Single-File Portability:** Software is distributed as clean single-file executables. Extract, run, and get to work — no complex dependency webs or fragile installers required.

---

<!-- BEGIN:AUTO-GENERATED-CATALOG -->

### The Suite

#### Core Suite (Active)

| Project | Stack | Description | Latest | Status |
| :--- | :--- | :--- | :--- | :--- |
| **[KerkenezMail](https://github.com/KerkenezDev/KerkenezMail)** | `C#` | Native Win32/.NET 10 Windows email client with full IMAP/SMTP, AES-256-GCM encrypted SQLite cache, <5MB tray daemon, and optional local/cloud AI. | `v1.3.0` | Active |
| **[KerkenezNews](https://github.com/KerkenezDev/KerkenezNews)** | `C#` | Local-first native Windows RSS/Atom news reader (.NET 10) with zero telemetry, on-device recommendations, companion CLI (knews), and optional local/cloud AI summaries. | `v1.2.2` | Active |
| **[KerkenezConnect](https://github.com/KerkenezDev/KerkenezConnect)** | `C#` | Lightweight native Windows KDE Connect daemon (<8 MB idle footprint) in pure .NET 10 with zero external dependencies, split daemon/UI architecture, SMS, notifications, clipboard sync, and Explorer Send-To sharing. | `v1.3.2` | Active |
| **[KerkenezInstaller](https://github.com/KerkenezDev/KerkenezInstaller)** | `Rust` | Lightweight native Windows installer, multi-app queue, and zero-idle update checker for the KerkenezDev suite. | `v0.1.3` | Active |

#### Main Desktop Suite (Open Beta)

| Project | Stack | Description | Latest | Status |
| :--- | :--- | :--- | :--- | :--- |
| **[KerkenezCalendar](https://github.com/KerkenezDev/KerkenezCalendar)** | `C#` | Fast, lightweight native Windows desktop calendar (.NET 10) with mail account sync, agenda planner, reminders, and sub-MB background system-tray daemon alongside KerkenezMail. | `v0.6.1` | Open Beta |
| **[KerkenezTicket](https://github.com/KerkenezDev/KerkenezTicket)** | `C#` | Local, zero-telemetry, DPAPI-encrypted ticket and issue tracking desktop application and CLI tailored specifically for solo developers and independent software engineers. | `v0.3.2` | Open Beta |
| **[KerkenezConverter](https://github.com/KerkenezDev/KerkenezConverter)** | `C#` | A fast, local-first Windows desktop app and CLI for converting, compressing, OCR-ing, and transforming images, PDFs, audio, video, and data—replacing shady online converters for good. | `v0.2.1` | Open Beta |
| **[KerkenezPeripheral](https://github.com/KerkenezDev/KerkenezPeripheral)** | `C++` | Ultra-lightweight, pure Win32 native battery monitor and system tray companion for Razer wireless peripherals (mice and headsets) | `v0.6.2` | Open Beta |
| **[KerkenezMental](https://github.com/KerkenezDev/KerkenezMental)** | `C#` | Calm, local-first Windows journaling app with encrypted SQLite drop-box capture, offline IQ4_XS evaluation, and zero-PII coded telemetry reflection. | `v0.2.0` | Open Beta |
| **[KerkenezMusic](https://github.com/KerkenezDev/KerkenezMusic)** | `C#` | Native Windows desktop music player with a headless playback daemon, local Windows Media Foundation sonic DSP, and zero-cloud algorithmic Daily Mixes. | `v0.2.0` | Open Beta |
| **[KerkenezUninstaller](https://github.com/KerkenezDev/KerkenezUninstaller)** | `C#` | Native Win32/.NET 10 Windows uninstaller with 3-tier leftover scanning, Quarantine Vault backups, Hunter Mode, SCM/firewall/shell extension cleanup, and opt-in CLI & MCP server (kuni). | `v0.2.0` | Open Beta |

#### Specialized & Emerging Tools

| Project | Stack | Description | Latest | Status |
| :--- | :--- | :--- | :--- | :--- |
| **[KerkenezDesk](https://github.com/KerkenezDev/KerkenezDesk)** | `C#` | 3D multi-monitor spatial calibration & layout studio for Windows — DirectX 11 CAD, ChArUco photo-based 3D pose solver, and open desk.v1.json spatial protocol. | `v1.0.1` | Active |
| **[KerkenezSnap](https://github.com/KerkenezDev/KerkenezSnap)** | `C++` | Lightweight, zero-daemon Windows 10/11 screenshot, markup, WinRT OCR text extractor, and GPU screen recorder in C++20 (~740 KB standalone EXE). Drop-in OEM+ Snipping Tool replacement with auto Light/Dark Fluent UI, HDR tonemapping, swapchain-free overlay, and ms-screenclip integration. | `v0.2.2` | Open Beta |
| **[KerkenezWindow](https://github.com/KerkenezDev/KerkenezWindow)** | `Rust` | Native fused window groups and 3D multi-monitor cursor bridge for Windows 11 — pure Rust, Win32, Direct2D/DirectComposition, and open KerkenezDesk desk.v1.json integration (<1 MB idle). | `v0.2.2` | Open Beta |
| **[KerkenezSound](https://github.com/KerkenezDev/KerkenezSound)** | `Rust` | Clean-room pure-Rust Windows 11 spatial audio engine, CompositeFX APO, Gardner hybrid HeSuVi HRIR convolver, pill OSD, and DX12 configurator. | `v0.1.1` | Open Beta |
| **[KerkenezSpeech](https://github.com/KerkenezDev/KerkenezSpeech)** | `Rust` | Ultra-lightweight native Rust always-on Windows system-tray voice keyboard daemon (<100 KB idle) powered by local streaming Nemotron ASR via on-demand Sherpa-ONNX worker. | `v0.1.1` | Open Beta |
| **[KerkenezVault](https://github.com/KerkenezDev/KerkenezVault)** | `C#` | Lightweight native Windows system-tray password vault built with .NET 10 NativeAOT, Win32 Acrylic & Fluent Reveal UI, Bitwarden/Vaultwarden & KeePass (.kdbx 4.x) support, and Windows Hello TPM sealing. | `v0.1.1` | Open Beta |
| **[KerkenezVoice](https://github.com/KerkenezDev/KerkenezVoice)** | `C#` | Offline native Windows desktop text-to-speech (TTS) studio (.NET 10) powered by Kokoro-82M, ONNX Runtime, pure C# DSP effects, voice blending, and SRT export. | `v0.0.3` | Open Beta |

#### Gaming Utilities (KerkenezGaming)

| Project | Stack | Description | Latest | Status |
| :--- | :--- | :--- | :--- | :--- |
| **[Genshin Overlay & Launcher](https://github.com/KerkenezDev/KerkenezGaming/tree/main/GenshinOverlay%26Launcher)** | `C#` | Lightweight system-tray launcher, click-through party HUD timer overlay, and optional native macro engine for Genshin Impact. | `v1.0.2` | Active |

---

### Companion Apps & Engines

| Project | Stack | Description | Latest | Status |
| :--- | :--- | :--- | :--- | :--- |
| **[KerkenezConnect-Display-Android](https://github.com/KerkenezDev/KerkenezConnect-Display-Android)** | `Kotlin` | Android companion for Kerkenez Connect's Second Display — turns a tablet/phone into a low-latency wireless or USB Windows monitor with HEVC/H.264, stylus pressure/tilt, and multi-touch. | `v1.1.1` | Active |
| **[evaluation-engine](https://github.com/KerkenezDev/evaluation-engine)** | `C++` | Minimal, pinned AVX2 + Vulkan llama.cpp (b10000) drop-in inference engine bundled with a fine-tuned bilingual EN/TR Qwen3-1.7B (IQ4_XS) telemetry encoder for KerkenezMental. | `v1.0.0` | Active |
| **[summarization-engine](https://github.com/KerkenezDev/summarization-engine)** | `C++` | Minimal, pinned AVX2 + Vulkan llama.cpp (b10000) drop-in inference engine bundled with a fine-tuned Qwen3-1.7B (IQ4_XS) model for KerkenezMail and KerkenezNews. | `v1.0.0` | Active |
| **[KerkenezConnect-Rclone](https://github.com/KerkenezDev/KerkenezConnect-Rclone)** | `Go` | Minimal, security-hardened slim-importer Windows rclone engine (local + loopback SFTP + read-only LAN HTTP serve) for Kerkenez Connect LAN Share. | `v0.1.0` | Open Beta |

<!-- END:AUTO-GENERATED-CATALOG -->

---

### Contributing Device Telemetry (`KerkenezPeripheral`)

Want your Razer wireless hardware supported without running Synapse? Help us map the USB HID reports:

1. Capture a clean Wireshark / USBPcap trace filtered on `usb.idVendor == 0x1532` while launching Synapse once to let it query battery levels.
2. Export the capture as a `.pcapng` file.
3. Open an issue in [KerkenezPeripheral](https://github.com/KerkenezDev/KerkenezPeripheral) with your exact hardware model name, firmware version, and the attached capture.

---

> *"Build for the OS. Don't shape the OS around your app."*
