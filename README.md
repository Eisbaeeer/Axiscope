# Axiscope

Camera-assisted XY (and optional Z) tool alignment for multi-tool 3D printers running either the [Viesturz Klipper Tool Changer](https://github.com/viesturz/klipper-toolchanger) or a supported YUDX tool-changer setup. No manual math — align each tool over the crosshair and Axiscope calculates the offset for you.

<br/>
<img src="media/axiscope.png" alt="Axiscope UI" width="500"/><br/>

## Table of Contents

- [Overview](#overview)
- [Hardware](#hardware)
- [Installation](#installation)
- [Mainsail Navigation](#mainsail-navigation)
- [Configuration](#configuration)
  - [Basic Setup](#basic-setup)
  - [Finding the Endstop Position](#finding-the-endstop-position)
  - [Live Endstop Position Update](#live-endstop-position-update)
  - [LED Control](#led-control-ember-prototype-v2-camera)
  - [G-code Macro Options](#g-code-macro-options)
  - [Remote Access (Hostname/Moonraker)](#remote-access-hostnamemoonraker)
- [Usage Guide](#usage-guide)
- [Troubleshooting & FAQ](#troubleshooting--faq)
- [Credits](#credits)
- [License](#license)

## Overview

Axiscope provides:

- **Manual XY calibration** using live camera feedback
- **Quick T0 → Tn alignment**, tool by tool
- **Automatic offset calculation** — just align and capture, no math required
- **Optional automatic Z calibration** via a fixed or portable endstop switch
- **Optional camera LED control** (Ember Prototype CXC V2 camera)

## Hardware

### Camera

| Option | Details |
|---|---|
| **DIY** | [XY Nozzle Alignment Camera](https://www.printables.com/model/1099576-xy-nozzle-alignment-camera) (3D printed parts) + OV9726 camera module + 4x 5V 3mm round white (6000-6500K) LEDs |
| **Pre-assembled** | [Ember Prototypes CXC](https://www.emberprototypes.com/products/cxc) — long USB cable, ready to mount, portable z endstop |

> The CXC V2 camera from Ember Prototypes has an onboard PWM-controlled LED that Axiscope can drive directly from a spare MCU PWM pin. See [LED Control](#led-control-ember-prototype-v2-camera).

### Z Calibration (Optional)

To use automatic Z calibration you need:

- An endstop switch mounted at a known (or portable) position
- The corresponding config added to `printer.cfg` — see [Configuration](#configuration)

## Installation

**Prerequisites:**

- Klipper installed and running
- Either the Viesturz Klipper Tool Changer, or a supported YUDX setup (see below)
- Moonraker configured
- Camera set up in Crowsnest & Mainsail
- SSH access to your printer

**Install:**

```bash
curl -sSL https://raw.githubusercontent.com/Eisbaeeer/Axiscope/feature/yudx-compatibility/install.sh | bash
```

This script will:

- Create a Python virtual environment
- Install required dependencies
- Set up the systemd service
- Configure Moonraker integration

**Start the service:**

1. Open Mainsail
2. Go to **Klipper → Service → Host Control** and find `axiscope`
3. Use the Start/Stop button

<img style="padding-bottom: 10px;" src="media/ServiceControl.png" alt="Service control" width="250"/><br/>


## Mainsail Navigation

You can add a direct **Axiscope** link to the Mainsail sidebar. The entry is placed between **Webcam** and **Console** and opens Axiscope in a new browser tab.

The navigation template is available at [integrations/mainsail/navi.json](integrations/mainsail/navi.json). To install it on the printer, run the included installer from the Axiscope repository:

```bash
bash ~/axiscope/install-mainsail-navigation.sh
```

By default, the link points to `http://voron.fritz.box:3000`. Override the URL when using a different hostname or IP:

```bash
AXISCOPE_URL="http://<printer-hostname-or-ip>:3000" bash ~/axiscope/install-mainsail-navigation.sh
```

The installer writes to `~/printer_data/config/.theme/navi.json`. If a navigation file already exists, it creates a timestamped backup and replaces only the Axiscope entry, preserving other custom links. No Klipper or Moonraker restart is required. Reload Mainsail; if the entry is hidden, enable it under **Settings → Navigation**.

## Configuration

### Basic Setup

Add an `[axiscope]` section to `printer.cfg`. Only `pin` and the three `zswitch_*_pos` values are required (and only if you want automatic Z calibration).

#### YUDX mode

For YUDX, Axiscope does not load or require the Viesturz `toolchanger` module. It reads the existing Hall sensors and requests tool changes through your existing `TOOL_SELECT TOOL=n` macro. It does not redefine or replace your `T0`–`T7`, `TOOL_SELECT`, pickup, drop, or interlock macros.

Add these options to the same `[axiscope]` section:

```ini
yudx_mode: True
yudx_tool_numbers: 0,1,2,3,4,5,6,7
yudx_tool_select_gcode: TOOL_SELECT TOOL={tool}
yudx_carriage_sensor: tool_present
yudx_dock_sensor_prefix: tool
yudx_dock_sensor_suffix: _docked
yudx_enable_z_calibration: False
```

Per-tool Z measurement in YUDX mode is deliberately disabled by default. Do not enable it until the PA0 probe input, configured `zswitch_x_pos`, `zswitch_y_pos`, `zswitch_z_pos`, travel limits and probe clearance have been checked on the actual machine. The option is an explicit opt-in, not a confirmation that the sequence is safe.

The default sensor names therefore resolve to `tool_present` and `tool0_docked` through `tool7_docked`. The carriage sensor must report `PRESSED` when a tool is mounted; exactly one dock sensor must report `RELEASED` for that same tool.

Do not configure the Viesturz `[toolchanger]` or `[tools_calibrate]` modules solely for Axiscope in YUDX mode. Keep your existing YUDX macros as the owner of all physical pickup/drop motions.

**Important:** YUDX mode compatibility is for Axiscope's tool selection, camera alignment UI and optional Z measurement sequence. Axiscope does not rewrite your pickup/drop, interlock, dock-position, fan or Hall-sensor macros.

**Capture Current Position** stores the T0 camera reference in the browser's persistent Axiscope calibration state. It does not change Klipper configuration and does not require a Klipper restart. The v2 calibration-state migration preserves the saved T0 reference but discards legacy per-tool XY drafts, because drafts measured against an earlier camera reference must not be used for a later save. Recapturing a different T0 reference invalidates existing XY drafts but preserves independently measured Z results; offsets already stored in Klipper are not changed.

For Z calibration, measure each tool while it is already mounted for the normal XY workflow. First mount T0 and use **Measure T0 Z Reference**. Then, for each mounted T1–T7, use **Measure Z** in that tool's row. The UI runs the existing `MOVE_TO_ZSWITCH` and `PROBE_ZSWITCH` commands only for the active tool; it does not start a second all-tools docking cycle. T0 must be remeasured first after every Klipper restart before measuring another tool, because the live T0 probe reference is kept in Klipper memory.

For YUDX, **Save measured tool offsets to Klipper** writes only valid XY pairs and/or measured Z deltas. Axiscope searches the Moonraker config root for exactly one CFG file containing the YUDX `_TOOL_SET_OFFSET` macro and its eight-entry X/Y arrays. When the first Z delta is saved, it adds an eight-entry `z_offsets` array and changes only the macro's Z expression to `1.460 + z_offsets[n]`; the shared 1.460 mm baseline remains intact. Before replacing the file, Axiscope creates a timestamped backup, uploads a temporary updated copy, replaces the target through Moonraker's file manager, and reads the result back for verification. Only measured tool indexes and axes are changed; unmeasured tools and axes remain unchanged. Klipper must be restarted to activate the updated macro values. The Moonraker config root must be writable and its CORS/authorization settings must allow Axiscope's origin to access the file API.

After a successful save, Axiscope does not immediately enable the Klipper restart. In YUDX mode, first use **Dock current tool before restart**. Axiscope checks that the printer is idle, XYZ are homed when a tool is mounted, and the Hall-sensor state is consistent. It then invokes the existing `TOOL_DROP` macro (it does not select T0 or replace the machine's docking sequence) and waits until the Axiscope status confirms an empty carriage and all tools docked. Only then is **Restart Klipper to apply offsets** enabled. The empty-carriage state is checked again immediately before restarting. If sensor verification fails or the printer is busy, restart remains blocked. T0–T7 are handled through the configured YUDX docking macro; normal Hall-sensor and homing interlocks remain in control.

The per-tool **Copy** button remains available as a manual XY fallback. Measured Z deltas are included in the combined automatic save.

When a YUDX tool is selected, Axiscope reads its currently active X/Y offsets from Klipper's `gcode_move.homing_origin`. Offsets for tools that are not currently mounted are shown as unavailable because Axiscope cannot reliably infer them from arbitrary user macros. After a tool selection, the UI refreshes so the selected tool's active offsets are used as the baseline for the next measurement. The per-tool Z values are measured against the T0 probe trigger and are stored separately from the shared Z baseline.

```ini
[axiscope]
pin: !PG15                # Endstop pin
zswitch_x_pos: 226.71     # REQUIRED - X position of the endstop switch
zswitch_y_pos: -18.46     # REQUIRED - Y position of the endstop switch
zswitch_z_pos: 7.8        # REQUIRED - Z position + clearance of the endstop switch

lift_z: 1                 # OPTIONAL - Z lift before XY moves (default: 1)
move_speed: 60            # OPTIONAL - XY move speed, mm/s (default: 60)
z_move_speed: 10          # OPTIONAL - Z move speed, mm/s (default: 10)

led_pwm_pin: PB3               # OPTIONAL - PWM pin driving the camera LED
led_pwm_cycle_time: 0.010      # OPTIONAL - PWM cycle time, s (default: 0.010)
led_pwm_initial_value: 0       # OPTIONAL - Initial LED brightness 0.0-1.0 (default: 0)

# Safe example hooks; add machine-specific actions only after testing.
start_gcode: M118 Axiscope calibration starting
before_pickup_gcode: M118 Axiscope is about to request a tool change
after_pickup_gcode: M118 Axiscope tool-change request completed
finish_gcode: M118 Axiscope calibration sequence finished

# In YUDX mode, do not use printer.toolchanger.* in these templates.
# Axiscope exposes the YUDX tool list through printer.axiscope.tool_numbers.
# These hooks do not replace or modify your existing YUDX macros.
```

| Option | Required | Default | Description |
|---|---|---|---|
| `pin` | Yes* | — | Endstop pin used for Z calibration |
| `zswitch_x_pos` | Yes* | — | X position of the endstop switch |
| `zswitch_y_pos` | Yes* | — | Y position of the endstop switch |
| `zswitch_z_pos` | Yes* | — | Z position + clearance of the endstop switch |
| `lift_z` | No | `1` | Z lift (mm) before XY moves |
| `move_speed` | No | `60` | XY move speed (mm/s) |
| `z_move_speed` | No | `10` | Z move speed (mm/s) |
| `led_pwm_pin` | No | — | MCU PWM pin driving the camera LED |
| `led_pwm_cycle_time` | No | `0.010` | LED PWM cycle time (s) |
| `led_pwm_initial_value` | No | `0` | Initial LED brightness (`0.0`-`1.0`) |
| `yudx_enable_z_calibration` | No | `False` | Explicit opt-in for the unvalidated YUDX Z-calibration sequence |

*Only required if using automatic Z calibration.

### Finding the Endstop Position

1. Home the printer with `T0` selected
2. Jog the nozzle so it's centered directly over the endstop pin
3. Note the current X, Y, Z position from your interface
4. Use X and Y directly for `zswitch_x_pos` / `zswitch_y_pos`
5. Add ~3mm clearance to Z for `zswitch_z_pos` (more if hotends vary in length)

**Example:** readings of `X:226.71 Y:-18.46 Z:4.8` become:

```ini
zswitch_x_pos: 226.71
zswitch_y_pos: -18.46
zswitch_z_pos: 7.8  # 4.8 + 3mm clearance
```

### Live Endstop Position Update

If you use a portable endstop (e.g. the CXC V2 camera), you don't need to manually edit `zswitch_*_pos` and restart Klipper every time you reposition it — update it live instead:

1. Home the printer and jog the nozzle 1-2mm above the endstop switch
2. In the Axiscope UI, click **Set Endstop Position** in the positioning panel
3. Axiscope immediately updates its in-memory X/Y/Z endstop position to the toolhead's current position

Equivalent G-code:

```gcode
AXISCOPE_SET_ENDSTOP_POSITION CURRENT=1                  # X, Y, Z = current toolhead position
AXISCOPE_SET_ENDSTOP_POSITION X=150.0                    # Only X
AXISCOPE_SET_ENDSTOP_POSITION X=150.0 Y=200.0 CURRENT=1  # X, Y explicit; Z from current position
```

> **Note:** This updates the in-memory position for the current session only. To persist it across restarts, copy the reported values into `zswitch_x_pos`, `zswitch_y_pos`, and `zswitch_z_pos` in the `[axiscope]` section of `printer.cfg`.

### LED Control (Ember Prototype V2 Camera)

If your camera has an onboard LED (e.g. Ember Prototype V2 / CXC), Axiscope can drive it via PWM directly from the printer's MCU:

1. Wire the LED PWM input to a spare PWM-capable MCU pin
2. Set `led_pwm_pin` in `[axiscope]` (see [Basic Setup](#basic-setup))
3. Restart Klipper

Once configured, a brightness slider (light bulb icon) automatically appears in the Axiscope camera panel — drag it to set brightness 0-100%. It stays hidden if `led_pwm_pin` isn't set.

Control it directly from the console or a macro:

```gcode
AXISCOPE_SET_LED VALUE=0.5   # 0.0 (off) to 1.0 (full brightness)
```

### G-code Macro Options

Axiscope supports templated G-code macros with full Jinja support:

| Macro | Runs |
|---|---|
| `start_gcode` | At the start of calibration |
| `before_pickup_gcode` | Before each tool change |
| `after_pickup_gcode` | After each tool change |
| `finish_gcode` | After calibration completes |

### Remote Access (Hostname/Moonraker)

If you connect using a hostname (e.g. `voron.local:3000`), add `*.local:*` to `moonraker.conf`:

```ini
[authorization]
trusted_clients:
    192.168.0.0/16
    10.0.0.0/8
    127.0.0.0/8
    169.254.0.0/16
    172.16.0.0/12
    FE80::/10
    ::1/128
cors_domains:
    *.lan
    *.local
    *.local:*
    *://localhost
    *://localhost:*
    *://my.mainsail.xyz
    *://app.fluidd.xyz
```

## Usage Guide

1. Open `http://<your-printer-ip>:3000`
2. Select the printer to calibrate (autofill support coming soon)
3. Select the camera to use
4. Align `T0` perfectly to the crosshair, then **Capture Position**
5. Switch to `Tn`, re-align to center, then press **X** and **Y** in the side navigator to compute the offset

<img style="padding-bottom: 10px;" src="media/T0-Aligment.gif" alt="T0 alignment" width="500"/><br/>
<img style="padding-bottom: 10px;" src="media/CapturePosChangeT1.gif" alt="Capture and switch tool" width="500"/><br/>
<img style="padding-bottom: 10px;" src="media/GrabOffset.gif" alt="Grab offset" width="500"/><br/>

## Troubleshooting & FAQ

### Camera doesn't show up in Axiscope

Make sure the camera is configured in both Crowsnest and Mainsail:

- [Configuring a camera in Crowsnest](https://mellow.klipper.cn/en/docs/DebugDoc/BasicTutorial/camera/)
- [Configuring the camera in Mainsail](https://docs.mainsail.xyz/settings/webcams)

### Camera only loads if plugged in before boot

Some cameras aren't auto-detected by Crowsnest if plugged in after boot. Restart the Crowsnest service instead of rebooting the whole printer.

### Error: `Duplicate chip name 'probe_multi_axis'`

<img src="media/duplicate_chip_error.png" alt="Duplicate chip name error" width="600"/><br/>

**Cause:** Both the toolchanger's `calibrate_offsets.cfg` and Axiscope are configured, and both use the `probe_multi_axis` chip name.

**Fix:**

1. Remove/comment out the `calibrate_offsets.cfg` include in `printer.cfg`, **or**
2. Only use one of the two calibration methods, not both

Only Axiscope should own the `probe_multi_axis` module.

## Credits

[Nic335](https://github.com/nic335) and [N3MI-DG](https://github.com/N3MI-DG)

## License

MIT License — see [LICENSE](LICENSE) or the full text below.

<details>
<summary>MIT License text</summary>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

</details>
