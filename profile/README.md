# Kerkenez Ecosystem

High-performance, platform-native Windows utilities engineered for zero bloat, mechanical sympathy, and absolute local privacy.

---

### Engineering Principles

* **Platform-Native by Design:** Built exclusively for the Windows NT ecosystem using modern C# / .NET and native C++ / Win32. We do not wrap websites in headless browsers or ship 200 MB of webview runtimes for a tray icon.
* **Local-First & Offline:** Your credentials, configurations, and data never touch our servers — not that we have a server. Sensitive storage uses Windows DPAPI, AES-256-GCM, or Windows Hello TPM sealing directly on your machine.
* **System Resource Efficiency:** Background daemons idle in kilobytes or single-digit megabytes, not gigabytes. If an asset exists inside a native Windows binary (like `wpdshext.dll`), we use it rather than bundling duplicate bloat.
* **Single-File Portability:** Software is distributed as clean single-file executables. Extract, run, and get to work — no complex dependency webs or fragile installers required.

---

### The Suite

| Project | Description | Latest | Status |
| :--- | :--- | :--- | :--- |
| **[KerkenezDesk](https://github.com/KerkenezDev/KerkenezDesk)** | 3D multi-monitor spatial calibration & layout studio with DirectX 11 CAD, ChArUco photo-based 3D pose solver, and open `desk.v1.json` protocol. | `v1.0.0` | Active |
| **[KerkenezMail](https://github.com/KerkenezDev/KerkenezMail)** | Native Win32/.NET 10 email client with full IMAP/SMTP, AES-256-GCM encrypted SQLite cache, `<5 MB` tray daemon, and optional local/cloud AI. | `v1.3.0` | Active |
| **[KerkenezNews](https://github.com/KerkenezDev/KerkenezNews)** | Track the news feeds you want with zero telemetry and optional local summarization. | `v1.2.0` | Active |
| **[KerkenezConnect](https://github.com/KerkenezDev/KerkenezConnect)** | Lightweight native Windows KDE Connect daemon (`<8 MB` idle) in pure .NET 10 with zero external deps, SMS, notifications, clipboard sync, and Explorer Send-To sharing. | `v1.1.1` | Active |
| **[KerkenezConnect-Display-Android](https://github.com/KerkenezDev/KerkenezConnect-Display-Android)** | Android companion for Kerkenez Connect's Second Display — turns a tablet/phone into a low-latency wireless/USB Windows monitor with HEVC/H.264, stylus pressure/tilt, and multi-touch. | `v1.1.0` | Active |
| **[KerkenezGaming](https://github.com/KerkenezDev/KerkenezGaming)** | Monorepo for Kerkenez gaming utilities on Windows (system-tray launcher, click-through party HUD timer overlay, optional native macro engine). | `v1.0.0` | Active |
| **[summarization-engine](https://github.com/KerkenezDev/summarization-engine)** | Minimal pinned AVX2 + Vulkan `llama.cpp` drop-in inference engine bundled with a fine-tuned Qwen3-1.7B (`IQ4_XS`) model for KerkenezMail and KerkenezNews. | `v1.0.0` | Active |
| **[KerkenezCalendar](https://github.com/KerkenezDev/KerkenezCalendar)** | Fast, local desktop calendar with mail account sync and agenda planner. | `v0.6.0` | Open Beta |
| **[KerkenezPeripheral](https://github.com/KerkenezDev/KerkenezPeripheral)** | Ultra-lightweight pure Win32 native battery monitor and system tray companion for Razer wireless peripherals (mice and headsets). | `v0.5.0` | Open Beta |
| **[KerkenezTicket](https://github.com/KerkenezDev/KerkenezTicket)** | Local, zero-telemetry, DPAPI-encrypted ticket & issue tracker desktop app and CLI tailored for solo developers. | `v0.3.1` | Open Beta |
| **[KerkenezSnap](https://github.com/KerkenezDev/KerkenezSnap)** | Lightweight zero-daemon Windows screenshot, markup, WinRT OCR, and GPU screen recorder in C++20 (`~740 KB` standalone EXE). | `v0.2.1` | Open Beta |
| **[KerkenezMusic](https://github.com/KerkenezDev/KerkenezMusic)** | Native Windows desktop music player with headless playback daemon, Windows Media Foundation DSP, and zero-cloud Daily Mixes. | `v0.2.0` | Open Beta |
| **[KerkenezUninstaller](https://github.com/KerkenezDev/KerkenezUninstaller)** | Native Win32/.NET 10 uninstaller with 3-tier leftover scanning, Quarantine Vault backups, Hunter Mode, SCM/firewall cleanup, and opt-in CLI/MCP (`kuni`). | `v0.2.0` | Open Beta |
| **[KerkenezVault](https://github.com/KerkenezDev/KerkenezVault)** | Lightweight native Windows system-tray password vault (.NET 10 NativeAOT) with Bitwarden/Vaultwarden & KeePass (`.kdbx 4.x`) support and Windows Hello TPM sealing. | `v0.1.0` | Open Beta |
| **[KerkenezSpeech](https://github.com/KerkenezDev/KerkenezSpeech)** | Local lightweight speech-to-text system tray tool with selectable models and sub-MB idle working set goal. | `v0.1.0` | Open Beta |
| **[KerkenezVoice](https://github.com/KerkenezDev/KerkenezVoice)** | Lightweight UI and management board for Kokoro with advanced tooling. | — | Open Beta |

---

### Contributing Device Telemetry (`KerkenezPeripheral`)

Want your Razer wireless hardware supported without running Synapse? Help us map the USB HID reports:

1. Capture a clean Wireshark / USBPcap trace filtered on `usb.idVendor == 0x1532` while launching Synapse once to let it query battery levels.
2. Export the capture as a `.pcapng` file.
3. Open an issue in [KerkenezPeripheral](https://github.com/KerkenezDev/KerkenezPeripheral) with your exact hardware model name, firmware version, and the attached capture.

---

> *"Build for the OS. Don't shape the OS around your app."*
