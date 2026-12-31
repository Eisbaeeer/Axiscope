
const zeroListItem = ({tool_number, disabled, tc_disabled}) => `
<li class="list-group-item bg-body-tertiary p-2">
  <div class="container">
    <div class="row">
      <div class="col-2">
        <button 
          type="button"
          class="btn btn-secondary btn-sm w-100 h-100 ${tc_disabled}"
          id="toolchange"
          name="T${tool_number}"
          data-tool="${tool_number}"
        >
          <h1>T${tool_number}</h1>
        </button>
      </div>

      <div class="col-6" >
        <button 
          type="button" 
          class="btn btn-sm btn-secondary fs-6 border text-center h-100 w-100 ps-5 pe-5 ${disabled} capture-camera-position" 
          style="padding-bottom:5px; padding-top:5px;"
          data-tool="${tool_number}"
          >
            CAPTURE <br/> CURRENT <br/> POSITION
          </button>
          <button type="button" class="btn btn-outline-primary btn-sm w-100 mt-2 yudx-z-measure-btn"
                  id="T0-measure-z-btn" data-tool="0" style="display:none" disabled>
            MEASURE T0 Z REFERENCE
          </button>
      </div>

      <div class="col-4 border rounded bg-dark">
        <div class="row">
          <span class="fs-6 lh-sm pt-1 pb-1"><small>Captured Position</small></span>
          <div class="row justify-content-center">
            <div class="col-1 ms-4">
              <span class="fs-5 lh-sm"><small>X:</small></span>
            </div>
            <div class="col-6">
              <span class="fs-5 lh-sm" id="captured-x" data-axis="x"><small></small></span>
            </div>
          </div>
          <div class="row justify-content-center">
            <div class="col-1 ms-4">
              <span class="fs-5 lh-sm"><small>Y:</small></span>
            </div>
            <div class="col-6">
              <span class="fs-5 lh-sm" id="captured-y" data-axis="y"><small></small></span>
            </div>
          </div>
          <div class="row justify-content-center">
            <div class="col-1 ms-4">
              <span class="fs-5 lh-sm"><small>Z:</small></span>
            </div>
            <div class="col-6">
              <span class="fs-5 lh-sm" id="captured-z" data-axis="z"><small></small></span>
            </div>
          </div>
          <div class="row justify-content-center">
            <div class="col-4">
              <span class="fs-6 lh-sm"><small>Z-Trigger:</small></span>
            </div>
            <div class="col-6">
              <span class="fs-5 lh-sm" id="T${tool_number}-z-trigger"><small>-</small></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</li>
`;

const nonZeroListItem = ({tool_number, cx_offset, cy_offset, disabled, tc_disabled}) => `
<li class="list-group-item bg-body-tertiary p-2">
  <div class="container">
    <div class="row">
      <div class="col-2">
        <button 
          type="button"
          class="btn btn-secondary btn-sm w-100 h-100 ${tc_disabled}"
          id="toolchange"
          name="T${tool_number}"
          data-tool="${tool_number}"
        >
          <h1>T${tool_number}</h1>
        </button>
      </div>

      <div class="col-6">
        <div class="row pb-4">
            <div class="input-group ps-1 pe-1">
              <button 
                class="btn btn-secondary ${disabled}" 
                type="button" 
                id="T${tool_number}-fetch-x" 
                data-axis="x" 
                data-tool="${tool_number}" 
              >X</button>
              <input 
                type="number" 
                name="T${tool_number}-x-pos"
                class="form-control" 
                placeholder="0.0" 
                aria-label="Grab Current X Position" 
                aria-describedby="x-axis" 
                data-axis="x" 
                data-tool="${tool_number}" 
                ${disabled}
              >
            </div>
        </div>

        <div class="row">
            <div class="input-group ps-1 pe-1">
              <button 
                class="btn btn-secondary ${disabled}" 
                type="button" 
                id="T${tool_number}-fetch-y" 
                data-axis="y" 
                data-tool="${tool_number}" 
              >Y</button>
              <input 
                type="number" 
                name="T${tool_number}-y-pos"
                class="form-control" 
                placeholder="0.0" 
                aria-label="Grab Current Y Position" 
                aria-describedby="y-axis" 
                data-axis="y" 
                data-tool="${tool_number}" 
                ${disabled}
              >
            </div>
        </div>
        <button type="button"
                class="btn btn-secondary btn-sm w-100 mt-2 capture-camera-position"
                data-tool="${tool_number}" disabled>
          CAPTURE CURRENT POSITION
        </button>
      </div>

      <div class="col-4 border rounded bg-dark">
        <div class="row">
          <div class="col-6 pt-1 pb-1">
            <div class="row pb-1">
              <span class="fs-6 lh-sm text-secondary"><small>Camera X</small></span>
              <span class="fs-6 lh-sm" data-axis="x"><small></small></span>
            </div>
            <div class="row pb-1">
              <span class="fs-6 lh-sm text-secondary"><small>Camera Y</small></span>
              <span class="fs-6 lh-sm" data-axis="y"><small></small></span>
            </div>
            <div class="row pb-1">
              <span class="fs-6 lh-sm text-secondary"><small>Camera Z</small></span>
              <span class="fs-6 lh-sm" data-axis="z"><small></small></span>
            </div>
          </div>
          <div class="col-6 pt-1 pb-1">
            <div class="row pb-1">
              <span class="fs-6 lh-sm text-secondary"><small>Current X</small></span>
              <span class="fs-5 lh-sm text-secondary" id="T${tool_number}-x-offset"><small>${cx_offset}</small></span>
            </div>
            <div class="row">
              <span class="fs-6 lh-sm text-secondary"><small>Current Y</small></span>
              <span class="fs-5 lh-sm text-secondary" id="T${tool_number}-y-offset"><small>${cy_offset}</small></span>
            </div>
            <div class="z-fields d-none">
              <div class="row">
                <span class="fs-6 lh-sm text-secondary"><small>Z-Trigger</small></span>
                <span class="fs-5 lh-sm text-secondary" id="T${tool_number}-z-trigger"><small>-</small></span>
              </div>
              <button type="button" class="btn btn-outline-primary btn-sm w-100 mt-2 yudx-z-measure-btn"
                      id="T${tool_number}-measure-z-btn" data-tool="${tool_number}"
                      style="display:none" disabled>
                MEASURE Z
              </button>
            </div>
          </div>

          <div class="col-6 pt-2 pb-2 getGcodes" toolId="${tool_number}">
            <div class="row pb-1">
              <span class="fs-6 lh-sm"><small>New X</small></span>
              <span class="fs-5 lh-sm" id="T${tool_number}-x-new"><small>0.0</small></span>
            </div>
            <div class="row pb-1">
              <span class="fs-6 lh-sm"><small>New Y</small></span>
              <span class="fs-5 lh-sm" id="T${tool_number}-y-new"><small>0.0</small></span>
            </div>
            <div class="row pb-1">
              <span class="fs-6 lh-sm"><small>Z Delta (Measured)</small></span>
              <span class="fs-5 lh-sm" id="T${tool_number}-z-new"><small>0.0</small></span>
            </div>
            <div class="row text-end">
              <button 
                class="btn btn-link btn-sm p-0" 
                id="T${tool_number}-copy-all" 
                title="Copy all offsets"
                disabled
              >
              Copy
                <i class="bi bi-clipboard-data fs-5"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</li>
`;



const YUDX_CALIBRATION_STORAGE_KEY = "axiscope.yudx.calibration.v4";
const YUDX_CALIBRATION_PREVIOUS_STORAGE_KEY = "axiscope.yudx.calibration.v3";
const YUDX_CALIBRATION_LEGACY_STORAGE_KEY = "axiscope.yudx.calibration.v2";

function readYudxCalibrationState() {
  try {
    const currentRaw = localStorage.getItem(YUDX_CALIBRATION_STORAGE_KEY);
    if (currentRaw) {
      const current = JSON.parse(currentRaw);
      current.captured = current.captured && typeof current.captured === "object"
        ? current.captured : {};
      current.tools = current.tools && typeof current.tools === "object"
        ? current.tools : {};
      return current;
    }

    // Migrate the former shared T0 reference to explicit machine coordinates.
    // XY were captured with T0's zero XY offset. The fixed YUDX Z baseline is
    // added once because the old stored Z was a G-code coordinate.
    const previousV3 = localStorage.getItem(YUDX_CALIBRATION_PREVIOUS_STORAGE_KEY);
    const previousRaw = previousV3 || localStorage.getItem(YUDX_CALIBRATION_LEGACY_STORAGE_KEY);
    if (!previousRaw) return null;
    const previous = JSON.parse(previousRaw);
    const oldCaptured = previous && previous.captured && typeof previous.captured === "object"
      ? previous.captured : {};
    const x = Number(oldCaptured.x);
    const y = Number(oldCaptured.y);
    const oldZ = Number(oldCaptured.z);
    const captured = {
      x: Number.isFinite(x) ? x.toFixed(3) : "",
      y: Number.isFinite(y) ? y.toFixed(3) : "",
      z: Number.isFinite(oldZ)
        ? (oldZ + (previousV3 ? 1.900 : 0)).toFixed(3) : ""
    };
    const tools = previous && previous.tools && typeof previous.tools === "object"
      ? previous.tools : {};
    if (captured.x && captured.y && captured.z) {
      tools["0"] = tools["0"] || {};
      tools["0"].camera_position = {
        x: Number(captured.x), y: Number(captured.y), z: Number(captured.z)
      };
    }
    const migrated = { captured, tools };
    localStorage.setItem(YUDX_CALIBRATION_STORAGE_KEY, JSON.stringify(migrated));
    return migrated;
  } catch (error) {
    console.warn("Could not read saved YUDX calibration:", error);
    return null;
  }
}

function saveYudxCalibrationState() {
  if (!window.axiscopeYudxMode) return;
  try {
    const previousState = readYudxCalibrationState() || {};
    const state = {
      captured: {},
      tools: {},
      reference_origin: previousState.reference_origin || null,
      camera_machine_position: previousState.camera_machine_position || null
    };
    ["x", "y"].forEach(axis => {
      const displayedValue = $("#captured-" + axis).find("small").text().trim();
      // Never replace a valid saved T0 reference with an empty value during
      // an asynchronous UI rebuild or status refresh.
      state.captured[axis] = displayedValue !== ""
        ? displayedValue
        : (previousState.captured?.[axis] || "");
    });
    const displayedZ = $("#captured-z").find("small").text().trim();
    state.captured.z = displayedZ !== ""
      ? displayedZ
      : (previousState.captured?.z || "");
    document.querySelectorAll('button[id="toolchange"]').forEach(button => {
      const tool = String(button.getAttribute("data-tool"));
      state.tools[tool] = {};
      const savedCameraPosition = previousState.tools?.[tool]?.camera_position;
      if (savedCameraPosition && ["x", "y", "z"].every(axis =>
          Number.isFinite(Number(savedCameraPosition[axis])))) {
        state.tools[tool].camera_position = {
          x: Number(savedCameraPosition.x),
          y: Number(savedCameraPosition.y),
          z: Number(savedCameraPosition.z)
        };
      }
      ["x", "y"].forEach(axis => {
        const $input = $('input[name="T' + tool + "-" + axis + '-pos"]');
        const $result = $("#T" + tool + "-" + axis + "-new");
        state.tools[tool][axis] = {
          position: $input.length ? $input.val() : "",
          result: $result.length ? $result.find(">:first-child").text() : "—",
          valid: $result.attr("data-valid") === "true",
          delta: $result.attr("delta") || 0
        };
      });
      const previousZ = previousState.tools?.[tool]?.z || {};
      const triggerText = $("#T" + tool + "-z-trigger").find(">:first-child").text().trim();
      const deltaText = $("#T" + tool + "-z-new").find(">:first-child").text().trim();
      const trigger = triggerText !== "" && triggerText !== "-"
        ? triggerText : (previousZ.trigger || "");
      const delta = deltaText !== "" ? deltaText : "—";
      const triggerValid = trigger !== "" && Number.isFinite(Number(trigger));
      const deltaValid = $("#T" + tool + "-z-new").attr("data-valid") === "true";
      state.tools[tool].z = {
        trigger: trigger,
        delta: delta,
        valid: tool === "0" ? triggerValid : deltaValid
      };
    });
    localStorage.setItem(YUDX_CALIBRATION_STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("Could not save YUDX calibration:", error);
  }
}

function restoreYudxCalibrationState(toolNumbers) {
  const state = readYudxCalibrationState();
  if (!state) return;
  ["x", "y", "z"].forEach(axis => {
    const value = state.captured?.[axis];
    if (typeof value === "string" && value !== "") {
      $("#captured-" + axis).find("small").text(value);
    }
  });
  (toolNumbers || []).forEach(tool => {
    ["x", "y"].forEach(axis => {
      const draft = state.tools?.[String(tool)]?.[axis];
      if (!draft) return;
      const $input = $('input[name="T' + tool + "-" + axis + '-pos"]');
      const $result = $("#T" + tool + "-" + axis + "-new");
      if ($input.length && draft.position !== undefined) $input.val(draft.position);
      if ($result.length) {
        $result.find(">:first-child").text(draft.result ?? "—");
        $result.attr("data-valid", draft.valid === true ? "true" : "false");
        $result.attr("delta", draft.delta ?? 0);
      }
    });
    const zDraft = state.tools?.[String(tool)]?.z;
    if (zDraft) {
      if (zDraft.trigger !== undefined && zDraft.trigger !== "") {
        $("#T" + tool + "-z-trigger").find(">:first-child").text(zDraft.trigger);
      }
      if ($("#T" + tool + "-z-new").length && zDraft.delta !== undefined) {
        $("#T" + tool + "-z-new").find(">:first-child").text(zDraft.delta);
        $("#T" + tool + "-z-new").attr("data-valid", zDraft.valid === true ? "true" : "false");
      }
    }
    const xValid = state.tools?.[String(tool)]?.x?.valid === true;
    const yValid = state.tools?.[String(tool)]?.y?.valid === true;
    $("#T" + tool + "-copy-all").prop("disabled", !(xValid && yValid));
  });
}




function saveYudxCameraReference(machinePosition, referenceOrigin) {
  if (!window.axiscopeYudxMode || !machinePosition || !referenceOrigin ||
      !["x", "y", "z"].every(axis =>
        Number.isFinite(Number(machinePosition[axis])) &&
        Number.isFinite(Number(referenceOrigin[axis])))) return false;
  try {
    const state = readYudxCalibrationState() || { captured: {}, tools: {} };
    state.camera_machine_position = {
      x: Number(machinePosition.x),
      y: Number(machinePosition.y),
      z: Number(machinePosition.z)
    };
    // UI/calibration coordinates are G-code coordinates; retain the physical
    // machine position separately for the backend's direct manual_move().
    state.captured = {
      x: (Number(machinePosition.x) - Number(referenceOrigin.x)).toFixed(3),
      y: (Number(machinePosition.y) - Number(referenceOrigin.y)).toFixed(3),
      z: (Number(machinePosition.z) - Number(referenceOrigin.z)).toFixed(3)
    };
    state.reference_origin = {
      x: Number(referenceOrigin.x),
      y: Number(referenceOrigin.y),
      z: Number(referenceOrigin.z)
    };
    localStorage.setItem(YUDX_CALIBRATION_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.warn("Could not save shared T0 camera reference:", error);
    return false;
  }
}

function clearYudxCalibrationToolDrafts() {
  document.querySelectorAll('button[id="toolchange"]').forEach(button => {
    const tool = Number(button.getAttribute("data-tool"));
    if (!Number.isInteger(tool)) return;
    ["x", "y"].forEach(axis => {
      const $input = $('input[name="T' + tool + "-" + axis + '-pos"]');
      const $result = $("#T" + tool + "-" + axis + "-new");
      if ($input.length) $input.val("");
      if ($result.length) {
        $result.find(">:first-child").text("—");
        $result.attr("data-valid", "false").attr("delta", 0);
      }
    });
    $("#T" + tool + "-copy-all").prop("disabled", true);
  });
  try {
    const state = readYudxCalibrationState() || {};
    const preservedZ = {};
    Object.keys(state.tools || {}).forEach(tool => {
      if (state.tools[tool]?.z) preservedZ[tool] = { z: state.tools[tool].z };
    });
    state.tools = preservedZ;
    state.captured = state.captured || {};
    localStorage.setItem(YUDX_CALIBRATION_STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("Could not clear old YUDX measurement drafts:", error);
  }
  updateYudxSaveButton();
}

function getValidYudxOffsetUpdates() {
  const updates = [];
  document.querySelectorAll('button[id="toolchange"]').forEach(button => {
    const tool = Number(button.getAttribute("data-tool"));
    if (!Number.isInteger(tool) || tool <= 0) return; // T0 is the XY and Z reference.

    const update = { tool: tool };
    const $x = $("#T" + tool + "-x-new");
    const $y = $("#T" + tool + "-y-new");
    if ($x.attr("data-valid") === "true" && $y.attr("data-valid") === "true") {
      const x = Number($x.find(">:first-child").text());
      const y = Number($y.find(">:first-child").text());
      if (Number.isFinite(x) && Number.isFinite(y)) {
        update.x = x;
        update.y = y;
      }
    }

    const $z = $("#T" + tool + "-z-new");
    if ($z.attr("data-valid") === "true") {
      const z = Number($z.find(">:first-child").text());
      if (Number.isFinite(z)) update.z = z;
    }

    if ((Number.isFinite(update.x) && Number.isFinite(update.y))
        || Number.isFinite(update.z)) {
      updates.push(update);
    }
  });
  return updates.sort((a, b) => a.tool - b.tool);
}

function updateYudxSaveButton() {
  const $button = $("#save-yudx-offsets-btn");
  if (!$button.length) return;
  const updates = getValidYudxOffsetUpdates();
  $button.prop("disabled", updates.length === 0);
  $button.text(updates.length
    ? "SAVE " + updates.length + " MEASURED TOOL OFFSET(S) TO KLIPPER"
    : "SAVE MEASURED TOOL OFFSETS TO KLIPPER");
}

function yudxSaveOffsetsButton() {
  return '<li class="list-group-item bg-body-tertiary p-2" id="yudx-config-save-panel">' +
    '<div class="d-grid gap-2">' +
    '<button type="button" class="btn btn-success" id="save-yudx-offsets-btn" ' +
    'onclick="saveYudxOffsetsToKlipper()" disabled>SAVE MEASURED TOOL OFFSETS TO KLIPPER</button>' +
    '<div id="yudx-offset-save-status" class="border border-2 rounded p-3 fw-semibold text-center" ' +
    'style="font-size:1rem; line-height:1.45; min-height:4.5rem; white-space:pre-line" ' +
    'role="status" aria-live="assertive">' +
    'READY TO SAVE\nMeasured XY pairs and valid Z deltas will be written to Klipper.\nUnmeasured tools and axes will remain unchanged.' +
    '</div>' +
    '<button type="button" class="btn btn-secondary" id="dock-yudx-tool-btn" ' +
    'onclick="dockYudxToolBeforeRestart()" style="display:none">' +
    'DOCK CURRENT TOOL BEFORE RESTART</button>' +
    '<button type="button" class="btn btn-warning" id="restart-yudx-klipper-btn" ' +
    'onclick="restartKlipperAfterYudxOffsetSave()" style="display:none" disabled>' +
    'RESTART KLIPPER TO APPLY OFFSETS</button>' +
    '</div></li>';
}

function yudxConfigPathUrl(path) {
  return printerUrl(printerIp, "/server/files/config/" +
    String(path).split("/").map(segment => encodeURIComponent(segment)).join("/"));
}

async function readMoonrakerConfigFile(path) {
  // Bypass browser caching without adding non-simple request headers.
  // Custom Cache-Control headers trigger a CORS preflight on cross-origin
  // Moonraker requests and may cause the browser to reject the file read.
  const url = yudxConfigPathUrl(path) +
    "?_axiscope_nocache=" + encodeURIComponent(String(Date.now()));
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Cannot read config/" + path + " (" + response.status + "): " + await response.text());
  }
  return response.text();
}

async function uploadMoonrakerConfigFile(path, contents) {
  const parts = String(path).split("/");
  const filename = parts.pop();
  const form = new FormData();
  form.append("root", "config");
  if (parts.length) form.append("path", parts.join("/"));
  form.append("file", new Blob([contents], { type: "text/plain" }), filename);
  const response = await fetch(printerUrl(printerIp, "/server/files/upload"), {
    method: "POST",
    body: form
  });
  if (!response.ok) {
    throw new Error("Cannot upload config/" + path + " (" + response.status + "): " + await response.text());
  }
  return response.json().catch(() => ({}));
}

async function moveMoonrakerConfigFile(source, destination) {
  const response = await fetch(printerUrl(printerIp, "/server/files/move"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      source: "config/" + source,
      dest: "config/" + destination
    })
  });
  if (!response.ok) {
    throw new Error("Cannot replace config/" + destination + " (" + response.status + "): " + await response.text());
  }
  return response.json().catch(() => ({}));
}

function parseYudxOffsetMacro(content) {
  const lines = String(content).split(/\r?\n/);
  const headers = [];
  const headerPattern = /^\s*\[gcode_macro\s+_TOOL_SET_OFFSET\]\s*(?:[#;].*)?$/i;
  for (let i = 0; i < lines.length; i++) {
    if (headerPattern.test(lines[i])) headers.push(i);
  }
  if (headers.length !== 1) return null;

  const start = headers[0];
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\s*\[/.test(lines[i])) {
      end = i;
      break;
    }
  }

  const arrays = {};
  for (const name of ["x_offsets", "y_offsets", "z_offsets"]) {
    const pattern = new RegExp(
      "^(\\s*\\{%[-+]?\\s*set\\s+" + name +
      "\\s*=\\s*\\[)([^\\]]*)(\\]\\s*[-+]?%\\}\\s*(?:#.*)?)$"
    );
    const matches = [];
    for (let i = start + 1; i < end; i++) {
      const match = lines[i].match(pattern);
      if (match) matches.push({ index: i, prefix: match[1], valuesText: match[2], suffix: match[3] });
    }
    if (name !== "z_offsets" && matches.length !== 1) return null;
    if (name === "z_offsets" && matches.length > 1) return null;
    if (!matches.length) continue;

    const values = matches[0].valuesText.split(",").map(value => Number(value.trim()));
    if (values.length !== 8 || values.some(value => !Number.isFinite(value))) return null;
    arrays[name] = { ...matches[0], values: values };
  }
  return { lines: lines, arrays: arrays, start: start, end: end };
}

function applyYudxOffsetUpdates(content, updates) {
  const parsed = parseYudxOffsetMacro(content);
  if (!parsed) {
    throw new Error("No unique [gcode_macro _TOOL_SET_OFFSET] with valid 8-entry X/Y offset arrays was found.");
  }

  const x = parsed.arrays.x_offsets;
  const y = parsed.arrays.y_offsets;
  const zUpdates = updates.filter(update => update.z !== undefined && update.z !== null);

  updates.forEach(update => {
    if (!Number.isInteger(update.tool) || update.tool < 1 || update.tool > 7) {
      throw new Error("Invalid tool number in offset update: " + update.tool);
    }
    if (update.x !== undefined || update.y !== undefined) {
      if (!Number.isFinite(update.x) || !Number.isFinite(update.y)) {
        throw new Error("Both valid X and Y values are required for T" + update.tool);
      }
      x.values[update.tool] = update.x;
      y.values[update.tool] = update.y;
    }
    if (update.z !== undefined && update.z !== null && !Number.isFinite(update.z)) {
      throw new Error("Invalid Z delta for T" + update.tool);
    }
  });

  if (zUpdates.length) {
    let z = parsed.arrays.z_offsets;
    if (!z) {
      const yArray = parsed.arrays.y_offsets;
      z = {
        index: yArray.index + 1,
        prefix: "    {% set z_offsets = [",
        suffix: "] %}",
        values: Array(8).fill(0)
      };
      parsed.lines.splice(z.index, 0,
        z.prefix + z.values.map(value => value.toFixed(3)).join(", ") + z.suffix);
    }

    zUpdates.forEach(update => { z.values[update.tool] = update.z; });

    const offsetCommandLines = [];
    for (let i = parsed.start + 1; i < parsed.end + (parsed.arrays.z_offsets ? 0 : 1); i++) {
      const line = parsed.lines[i] || "";
      if (/SET_GCODE_OFFSET/i.test(line)
          && /x_offsets\s*\[\s*n\s*\]/i.test(line)
          && /y_offsets\s*\[\s*n\s*\]/i.test(line)) {
        offsetCommandLines.push(i);
      }
    }
    if (offsetCommandLines.length !== 1) {
      throw new Error("Cannot safely enable per-tool Z offsets: expected exactly one SET_GCODE_OFFSET line using x_offsets[n] and y_offsets[n].");
    }

    let commandIndex = offsetCommandLines[0];
    const commandLine = parsed.lines[commandIndex];
    const macroHeader = parsed.start;
    const baseMatches = [];
    for (let i = macroHeader + 1; i < parsed.end; i++) {
      const match = parsed.lines[i].match(/^\s*variable_z_offset_base\s*:\s*(-?(?:\d+(?:\.\d*)?|\.\d+))\s*(?:#.*)?$/i);
      if (match) baseMatches.push({ index: i, value: Number(match[1]) });
    }
    if (baseMatches.length > 1 || (baseMatches.length === 1 && !Number.isFinite(baseMatches[0].value))) {
      throw new Error("Cannot safely read a unique variable_z_offset_base from _TOOL_SET_OFFSET.");
    }

    const directVariableBase = /Z\s*=\s*\{\s*printer\s*\[\s*["']gcode_macro _TOOL_SET_OFFSET["']\s*\]\s*\.z_offset_base\s*\+\s*z_offsets\s*\[\s*n\s*\]\s*\}/i.test(commandLine);
    const baseAliasDefined = parsed.lines.slice(macroHeader + 1, parsed.end).some(line =>
      /{%[-+]?\s*set\s+base\s*=\s*printer\s*\[\s*["']gcode_macro _TOOL_SET_OFFSET["']\s*\]\s*\.z_offset_base\s*[-+]?%}/i.test(line)
    );
    const aliasVariableBase = baseAliasDefined && /Z\s*=\s*\{\s*base\s*\+\s*z_offsets\s*\[\s*n\s*\]\s*\}/i.test(commandLine);
    const usesVariableBase = directVariableBase || aliasVariableBase;
    if (!usesVariableBase) {
      const existingExpression = commandLine.match(/Z\s*=\s*\{\s*(-?(?:\d+(?:\.\d*)?|\.\d+))\s*\+\s*z_offsets\s*\[\s*n\s*\]\s*\}/i);
      const existingConstant = commandLine.match(/Z\s*=\s*(-?(?:\d+(?:\.\d*)?|\.\d+))\b/i);
      const base = baseMatches.length === 1 ? baseMatches[0].value
        : existingExpression ? Number(existingExpression[1])
        : existingConstant ? Number(existingConstant[1]) : NaN;
      if (!Number.isFinite(base)) {
        throw new Error("Cannot safely enable per-tool Z offsets: the common Z baseline is not a readable number or macro variable.");
      }
      if (!baseMatches.length) {
        parsed.lines.splice(macroHeader + 1, 0, "variable_z_offset_base: " + base.toFixed(3));
        commandIndex += 1;
        parsed.end += 1;
        for (const arrayName of ["x_offsets", "y_offsets", "z_offsets"]) {
          if (parsed.arrays[arrayName]) parsed.arrays[arrayName].index += 1;
        }
        if (parsed.arrays.z_offsets) z.index = parsed.arrays.z_offsets.index;
        else z.index += 1;
      }
      parsed.lines[commandIndex] = commandLine.replace(
        /Z\s*=\s*(?:\{\s*-?(?:\d+(?:\.\d*)?|\.\d+)\s*\+\s*z_offsets\s*\[\s*n\s*\]\s*\}|-?(?:\d+(?:\.\d*)?|\.\d+)\b)/i,
        'Z={printer["gcode_macro _TOOL_SET_OFFSET"].z_offset_base + z_offsets[n]}'
      );
    }
    const responseLines = [];
    for (let i = parsed.start + 1; i < parsed.end; i++) {
      if (/RESPOND\s+MSG=/i.test(parsed.lines[i]) && /offsets applied/i.test(parsed.lines[i])) {
        responseLines.push(i);
      }
    }
    if (responseLines.length === 1) {
      const responseIndex = responseLines[0];
      parsed.lines[responseIndex] = parsed.lines[responseIndex].replace(
        /\bZ=-?(?:\d+(?:\.\d*)?|\.\d+)/i,
        'Z={printer["gcode_macro _TOOL_SET_OFFSET"].z_offset_base + z_offsets[n]}'
      );
    }

    parsed.lines[z.index] = z.prefix +
      z.values.map(value => value.toFixed(3)).join(", ") + z.suffix;
  }

  parsed.lines[x.index] = x.prefix + x.values.map(value => value.toFixed(3)).join(", ") + x.suffix;
  parsed.lines[y.index] = y.prefix + y.values.map(value => value.toFixed(3)).join(", ") + y.suffix;
  const newline = String(content).includes("\r\n") ? "\r\n" : "\n";
  return parsed.lines.join(newline);
}

async function discoverYudxOffsetConfigFile() {
  const response = await fetch(printerUrl(printerIp, "/server/files/list?root=config"));
  if (!response.ok) {
    throw new Error("Cannot list Klipper config files (" + response.status + "): " + await response.text());
  }
  const payload = await response.json();

  // Moonraker's /server/files/list response uses { result: [...] }.
  // Keep compatibility with alternate wrappers that expose files/files.result.
  const files = Array.isArray(payload) ? payload
    : Array.isArray(payload.result) ? payload.result
    : Array.isArray(payload.files) ? payload.files
    : Array.isArray(payload.result?.files) ? payload.result.files
    : null;

  if (!files) {
    throw new Error("Unexpected Moonraker file-list response: expected an array in result or files.");
  }

  const candidates = files.filter(item =>
    item && typeof item.path === "string" &&
    item.path.toLowerCase().endsWith(".cfg") &&
    item.permissions === "rw"
  );

  const matches = [];
  const readErrors = [];
  const macroCandidates = [];
  const parseErrors = [];
  const batchSize = 8;
  for (let offset = 0; offset < candidates.length; offset += batchSize) {
    const batch = candidates.slice(offset, offset + batchSize);
    const results = await Promise.all(batch.map(async item => {
      try {
        const fileContent = await readMoonrakerConfigFile(item.path);
        const hasMacroHeader = /^\s*\[gcode_macro\s+_TOOL_SET_OFFSET\]\s*(?:[#;].*)?$/im
          .test(fileContent);
        if (hasMacroHeader) macroCandidates.push(item.path);
        const parsed = parseYudxOffsetMacro(fileContent);
        if (parsed) return { path: item.path, content: fileContent };
        if (hasMacroHeader) {
          parseErrors.push(item.path + ": macro header exists, but the X/Y arrays were not parsed as exactly eight numeric entries.");
        }
        return null;
      } catch (error) {
        const message = error && error.message ? error.message : String(error);
        readErrors.push(item.path + ": " + message);
        console.warn("Cannot inspect config file:", item.path, error);
        return null;
      }
    }));
    results.filter(Boolean).forEach(item => matches.push(item));
  }

  if (matches.length !== 1) {
    if (matches.length > 1) {
      throw new Error("More than one config file contains _TOOL_SET_OFFSET: " +
        matches.map(item => item.path).join(", ") +
        ". Automatic saving is disabled to avoid editing the wrong file.");
    }
    const details = [
      "CFG files with rw permission: " + candidates.length,
      "Readable files containing the macro header: " +
        (macroCandidates.length ? macroCandidates.join(", ") : "none"),
      parseErrors.length ? "Parser details: " + parseErrors.join(" | ") : "",
      readErrors.length ? "Moonraker read errors (first 5): " + readErrors.slice(0, 5).join(" | ") : ""
    ].filter(Boolean).join(" — ");
    throw new Error("No matching YUDX offset config file found. " + details);
  }
  return matches[0];
}

async function saveYudxOffsetsToKlipper() {
  const updates = getValidYudxOffsetUpdates();
  const $button = $("#save-yudx-offsets-btn");
  const $status = $("#yudx-offset-save-status");
  const $restart = $("#restart-yudx-klipper-btn");

  if (!updates.length) {
    $status.text("No valid XY measurements are available. Nothing was written.");
    return;
  }
  if (!window.axiscopeYudxMode || !printerIp) {
    $status.text("YUDX mode or the Moonraker connection is unavailable.");
    return;
  }
  const summary = updates.map(item => {
    const parts = [];
    if (Number.isFinite(item.x) && Number.isFinite(item.y)) {
      parts.push("XY=(" + item.x.toFixed(3) + ", " + item.y.toFixed(3) + ")");
    }
    if (Number.isFinite(item.z)) parts.push("Z delta=" + item.z.toFixed(3));
    return "T" + item.tool + ": " + parts.join(", ");
  }).join("\n");
  if (!window.confirm(
    "Write only these measured XY and Z offsets to the existing YUDX _TOOL_SET_OFFSET macro?\n\n" +
    summary +
    "\n\nA timestamped backup will be created first. Unmeasured tools will remain unchanged."
  )) return;

  // A new save invalidates any prior dock/restart authorization.
  window.axiscopeYudxOffsetsSaved = false;
  window.axiscopeYudxDockVerified = false;
  $("#dock-yudx-tool-btn").hide().prop("disabled", true);
  $restart.hide().prop("disabled", true);
  $button.prop("disabled", true).text("SAVING TO KLIPPER …");
  $status.removeClass("text-danger text-success").addClass("text-muted")
    .text("Finding the YUDX config file and creating a backup …");
  $restart.hide();

  try {
    const target = await discoverYudxOffsetConfigFile();
    const targetPath = target.path;
    const updatedContent = applyYudxOffsetUpdates(target.content, updates);
    if (updatedContent === target.content) {
      window.axiscopeYudxOffsetsSaved = true;
      window.axiscopeYudxDockVerified = false;
      $status.removeClass("text-muted text-danger").addClass("text-success")
        .text("All measured XY offsets already match the Klipper configuration. No file write was needed. Verify the tool is docked before restarting Klipper.");
      $("#dock-yudx-tool-btn").show().prop("disabled", false)
        .text("DOCK CURRENT TOOL BEFORE RESTART");
      $restart.hide().prop("disabled", true);
      return;
    }

    const slash = targetPath.lastIndexOf("/");
    const directory = slash >= 0 ? targetPath.slice(0, slash + 1) : "";
    const basename = slash >= 0 ? targetPath.slice(slash + 1) : targetPath;
    const stem = basename.replace(/\.cfg$/i, "");
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    const backupPath = directory + stem + ".axiscope-backup-" + stamp + ".bak";
    const temporaryPath = directory + stem + ".axiscope-tmp-" + stamp + ".tmp";

    await uploadMoonrakerConfigFile(backupPath, target.content);
    await uploadMoonrakerConfigFile(temporaryPath, updatedContent);
    await moveMoonrakerConfigFile(temporaryPath, targetPath);

    const verifiedContent = await readMoonrakerConfigFile(targetPath);
    const verified = parseYudxOffsetMacro(verifiedContent);
    const expected = parseYudxOffsetMacro(updatedContent);
    const mismatches = [];
    if (!verified) {
      mismatches.push("the file read back from Moonraker no longer contains a parseable offset macro");
    } else if (!expected) {
      mismatches.push("the prepared file could not be parsed for verification");
    } else {
      ["x_offsets", "y_offsets"].forEach(name => {
        verified.arrays[name].values.forEach((value, index) => {
          const expectedValue = expected.arrays[name].values[index];
          if (Math.abs(value - expectedValue) >= 0.0005) {
            mismatches.push(name + "[T" + index + "] expected " +
              expectedValue.toFixed(3) + ", read back " + value.toFixed(3));
          }
        });
      });
    }
    if (verified && expected) {
      const readBase = content => {
        const lines = content.split(/\r?\n/);
        const values = [];
        for (let i = 0; i < lines.length; i++) {
          if (/^\s*\[gcode_macro\s+_TOOL_SET_OFFSET\]\s*(?:[#;].*)?$/i.test(lines[i])) {
            for (let j = i + 1; j < lines.length && !/^\s*\[/.test(lines[j]); j++) {
              const match = lines[j].match(/^\s*variable_z_offset_base\s*:\s*(-?(?:\d+(?:\.\d*)?|\.\d+))/i);
              if (match) values.push(Number(match[1]));
            }
          }
        }
        return values.length === 1 ? values[0] : null;
      };

      const expectedBase = readBase(updatedContent);
      const actualBase = readBase(verifiedContent);

      if (!Number.isFinite(expectedBase) || !Number.isFinite(actualBase) ||
          Math.abs(expectedBase - actualBase) >= 0.0005) {
        mismatches.push("common Z base value was not preserved");
      }

      const verifiedMacro = parseYudxOffsetMacro(verifiedContent);
      const hasVariableZExpression = verifiedMacro &&
        verifiedMacro.lines.slice(verifiedMacro.start + 1, verifiedMacro.end).some(line =>
          /Z\s*=\s*\{\s*(?:base|printer\s*\[\s*["']gcode_macro _TOOL_SET_OFFSET["']\s*\]\.z_offset_base)\s*\+\s*z_offsets\s*\[\s*n\s*\]\s*\}/i.test(line)
        );

      if (!hasVariableZExpression) {
        mismatches.push("variable common Z expression was not preserved");
      }
    }

    if (verified && expected && expected.arrays.z_offsets) {
      if (!verified.arrays.z_offsets) {
        mismatches.push("z_offsets array is missing after write");
      } else {
        verified.arrays.z_offsets.values.forEach((value, index) => {
          const expectedValue = expected.arrays.z_offsets.values[index];
          if (Math.abs(value - expectedValue) >= 0.0005) {
            mismatches.push("z_offsets[T" + index + "] expected " +
              expectedValue.toFixed(3) + ", read back " + value.toFixed(3));
          }
        });
      }
    }
    if (mismatches.length) {
      const restorePath = directory + stem + ".axiscope-restore-" + stamp + ".tmp";
      try {
        await uploadMoonrakerConfigFile(restorePath, target.content);
        await moveMoonrakerConfigFile(restorePath, targetPath);
        const restoredContent = await readMoonrakerConfigFile(targetPath);
        if (restoredContent !== target.content) {
          throw new Error("Restored file differs from the original.");
        }
      } catch (restoreError) {
        throw new Error("Verification failed (" + mismatches.join("; ") +
          "). IMPORTANT: automatic restoration could not be verified. Backup: config/" +
          backupPath + ". Restoration error: " + restoreError.message);
      }
      throw new Error("Verification failed (" + mismatches.join("; ") +
        "). The original config was restored and verified. Backup: config/" + backupPath);
    }

    $status.removeClass("text-muted text-danger").addClass("text-success")
      .text("SAVE SUCCESSFUL — FILE READ-BACK VERIFIED\n" +
        "Updated " + updates.length + " measured tool offset(s).\n\n" +
        "Values written:\n" + summary + "\n\n" +
        "Config: config/" + targetPath + "\n" +
        "Backup: config/" + backupPath + "\n\n" +
        "Next: dock the mounted tool. Only then restart Klipper.");
    window.axiscopeYudxOffsetsSaved = true;
    window.axiscopeYudxDockVerified = false;
    $("#dock-yudx-tool-btn").show().prop("disabled", false)
      .text("DOCK CURRENT TOOL BEFORE RESTART");
    $restart.hide().prop("disabled", true);
  } catch (error) {
    console.error("Failed to save YUDX offsets to Klipper config:", error);
    $status.removeClass("text-muted text-success").addClass("text-danger")
      .text("SAVE FAILED — KLIPPER CONFIG WAS NOT CONFIRMED\\n" +
        (error.message || "Saving YUDX offsets failed.") +
        "\\n\\nDo not restart Klipper based on this attempt.");
  } finally {
    updateYudxSaveButton();
  }
}

function getYudxRestartStatus() {
  return $.get(printerUrl(
    printerIp,
    "/printer/objects/query?print_stats&axiscope&toolhead"
  ));
}

function isYudxPrinterIdle(status) {
  const printState = status?.print_stats?.state;
  return ["standby", "complete", "cancelled", "error"].includes(printState)
    ? { idle: true, state: printState }
    : { idle: false, state: printState };
}

function markYudxDockVerified(message) {
  window.axiscopeYudxDockVerified = true;
  $("#dock-yudx-tool-btn").hide().prop("disabled", false);
  $("#restart-yudx-klipper-btn").show().prop("disabled", false);
  $("#yudx-offset-save-status")
    .removeClass("text-muted text-danger")
    .addClass("text-success")
    .text(message);
}

function showYudxDockRequired(message) {
  window.axiscopeYudxDockVerified = false;
  $("#restart-yudx-klipper-btn").hide().prop("disabled", true);
  $("#dock-yudx-tool-btn").show().prop("disabled", false);
  $("#yudx-offset-save-status")
    .removeClass("text-muted text-success")
    .addClass("text-danger")
    .text(message);
}

function pollForYudxEmptyCarriage(attempt) {
  const maxAttempts = 40;
  $.get(printerUrl(printerIp, "/printer/objects/query?axiscope"))
    .done(function(data) {
      const axiscope = data.result?.status?.axiscope;
      const state = axiscope?.yudx_tool_state;
      const activeTool = Number(axiscope?.active_tool_number ?? -1);

      if (axiscope?.yudx_mode === true && state === "empty" && activeTool === -1) {
        markYudxDockVerified(
          "Tool successfully returned to its dock. Hall sensors confirm an empty carriage and all tools docked. Klipper restart is now available."
        );
        return;
      }

      if (attempt + 1 < maxAttempts) {
        setTimeout(function() {
          pollForYudxEmptyCarriage(attempt + 1);
        }, 500);
        return;
      }

      showYudxDockRequired(
        "TOOL_DROP was sent, but Axiscope could not confirm an empty carriage. " +
        "Current sensor state: " + String(state || "unavailable") +
        ", active tool: " + String(activeTool) +
        ". Klipper was not restarted. Inspect TOOL_STATUS before moving anything."
      );
    })
    .fail(function(error) {
      if (attempt + 1 < maxAttempts) {
        setTimeout(function() {
          pollForYudxEmptyCarriage(attempt + 1);
        }, 500);
        return;
      }
      showYudxDockRequired(
        "Tool-drop verification failed because Moonraker could not read Axiscope sensor status. " +
        "Klipper was not restarted. " +
        (error.responseText || error.statusText || "status query failed")
      );
    });
}

function dockYudxToolBeforeRestart() {
  if (window.axiscopeYudxOffsetsSaved !== true) return;

  const $dock = $("#dock-yudx-tool-btn");
  const $status = $("#yudx-offset-save-status");
  $dock.prop("disabled", true).text("CHECKING TOOL AND PRINTER STATE …");
  $status.removeClass("text-success text-danger").addClass("text-muted")
    .text("Checking printer state and YUDX Hall sensors before docking …");

  getYudxRestartStatus()
    .done(function(data) {
      const status = data.result?.status || {};
      const idle = isYudxPrinterIdle(status);
      if (!idle.idle) {
        showYudxDockRequired(
          "Tool was not moved: printer state is " + String(idle.state) +
          ". Wait until the printer is idle before docking and restarting."
        );
        return;
      }

      const axiscope = status.axiscope;
      if (!axiscope || axiscope.yudx_mode !== true) {+        showYudxDockRequired(
          "Tool was not moved: YUDX sensor status is unavailable. Klipper restart is blocked."
        );
        return;
      }

      const toolState = axiscope.yudx_tool_state;
      const activeTool = Number(axiscope.active_tool_number ?? -1);

      if (toolState === "empty" && activeTool === -1) {
        markYudxDockVerified(
          "Carriage is already empty. Axiscope confirms all tools are docked. Klipper restart is now available."
        );
        return;
      }

      if (toolState !== "mounted" || !Number.isInteger(activeTool) || activeTool < 0) {
        showYudxDockRequired(
          "Tool was not moved because the Hall-sensor state is " +
          String(toolState || "unknown") + ". Check TOOL_STATUS and resolve the sensor state first."
        );
        return;
      }

      const homedAxes = String(status.toolhead?.homed_axes || "");
      if (homedAxes !== "xyz") {
        showYudxDockRequired(
          "Tool was not moved: TOOL_DROP requires XYZ homed, current homed axes are '" +
          homedAxes + "'. Home all axes first."
        );
        return;
      }

      if (!window.confirm(
        "Axiscope will now run your existing TOOL_DROP macro to return the mounted tool T" +
        activeTool + " to its own dock. The macro's existing interlocks and Hall-sensor checks remain in control. " +
        "Klipper will not restart until Axiscope confirms that the carriage is empty and all tools are docked. Continue?"
      )) {
        $dock.prop("disabled", false).text("DOCK CURRENT TOOL BEFORE RESTART");
        $status.text("Docking cancelled. Klipper has not been restarted.");
        return;
      }

      $dock.prop("disabled", true).text("DOCKING T" + activeTool + " …");
      $status.removeClass("text-success text-danger").addClass("text-muted")
        .text("Running TOOL_DROP for T" + activeTool + ". Waiting for Hall-sensor confirmation …");

      $.get(printerUrl(
        printerIp,
        "/printer/gcode/script?script=" + encodeURIComponent("TOOL_DROP")
      ))
        .done(function() {
          pollForYudxEmptyCarriage(0);
        })
        .fail(function(error) {
          showYudxDockRequired(
            "TOOL_DROP failed. Klipper was not restarted. Inspect the printer console and TOOL_STATUS. " +
            (error.responseJSON?.error || error.responseText || error.statusText || "unknown error")
          );
        });
    })
    .fail(function(error) {
      showYudxDockRequired(
        "Could not verify printer and Hall-sensor state. No movement or restart was issued. " +
        (error.responseText || error.statusText || "status query failed")
      );
    });
}

function restartKlipperAfterYudxOffsetSave() {
  if (window.axiscopeYudxOffsetsSaved !== true) return;

  const $status = $("#yudx-offset-save-status");
  const $restart = $("#restart-yudx-klipper-btn");
  $restart.prop("disabled", true);
  $status.removeClass("text-success text-danger").addClass("text-muted")
    .text("Rechecking printer idle state and empty carriage before restart …");

  getYudxRestartStatus()
    .done(function(data) {
      const printerStatus = data.result?.status || {};
      const idle = isYudxPrinterIdle(printerStatus);
      if (!idle.idle) {
        $restart.prop("disabled", false);
        $status.removeClass("text-muted").addClass("text-danger")
          .text("Klipper was not restarted: printer state is " + String(idle.state) +
            ". Wait until the printer is idle.");
        return;
      }

      const axiscope = printerStatus.axiscope;
      const isEmpty = axiscope?.yudx_mode === true &&
        axiscope.yudx_tool_state === "empty" &&
        Number(axiscope.active_tool_number ?? -1) === -1;

      if (!isEmpty || window.axiscopeYudxDockVerified !== true) {
        showYudxDockRequired(
          "Klipper restart blocked: the carriage must first be confirmed empty by all YUDX Hall sensors. " +
          "Use DOCK CURRENT TOOL BEFORE RESTART."
        );
        return;
      }

      if (!window.confirm(
        "All YUDX tools are confirmed docked. Restart Klipper now? " +
        "The printer will briefly disconnect and the updated XY/Z offsets will become active after reconnecting."
      )) {
        $restart.prop("disabled", false);
        $status.text("Config saved and tool docked. Klipper restart postponed.");
        return;
      }

      $status.text("Sending FIRMWARE_RESTART …");
      $.get(printerUrl(printerIp,
        "/printer/gcode/script?script=" + encodeURIComponent("FIRMWARE_RESTART")))
        .done(function() {
          $status.text("Klipper restart requested. Wait for the printer to return to Ready.");
          $restart.prop("disabled", true);
          $("#dock-yudx-tool-btn").prop("disabled", true);
        })
        .fail(function(error) {
          $restart.prop("disabled", false);
          $status.removeClass("text-muted").addClass("text-danger")
            .text("Config saved and tool docked, but restart request failed. Restart Klipper manually: " +
              (error.responseText || error.statusText || "unknown error"));
        });
    })
    .fail(function(error) {
      $restart.prop("disabled", false);
      $status.removeClass("text-muted").addClass("text-danger")
        .text("Could not verify print state and Hall sensors; restart was blocked. " +
          (error.responseText || error.statusText || "status query failed"));
    });
}

function toolChangeURL(tool, returnOnly = false) {
  // The initial request only performs the physical YUDX tool change.
  if (!returnOnly) {
    const selectCommand = window.axiscopeYudxMode
      ? `AXISCOPE_SELECT_TOOL TOOL=${tool}`
      : `T${tool}`;
    let url = printerUrl(printerIp, "/printer/gcode/script?script=") +
      "AXISCOPE_BEFORE_PICKUP_GCODE%0A" +
      selectCommand.replace(/ /g, "%20") +
      "%0AAXISCOPE_AFTER_PICKUP_GCODE";
    if (!window.axiscopeYudxMode) {
      const x = parseFloat($("#captured-x").find(":first-child").text());
      const y = parseFloat($("#captured-y").find(":first-child").text());
      const z = parseFloat($("#captured-z").find(":first-child").text());
      if ([x, y, z].every(Number.isFinite)) {
        url += "%0ASAVE_GCODE_STATE%20NAME%3DRESTORE_POS" +
          "%0AG90%0AG0%20Z" + z.toFixed(3) + "%20F7200" +
          "%0AG0%20X" + x.toFixed(3) + "%20Y" + y.toFixed(3) + "%20F12000" +
          "%0ARESTORE_GCODE_STATE%20NAME%3DRESTORE_POS";
      }
    }
    return url;
  }

  if (window.axiscopeYudxMode) {
    const state = readYudxCalibrationState();
    const referenceOrigin = state?.reference_origin;
    // Backward compatibility: captures saved before camera_machine_position
    // was introduced stored the physical machine coordinates in captured.
    const cameraPosition = state?.camera_machine_position || state?.captured;
    if (!cameraPosition || !referenceOrigin ||
        !["x", "y", "z"].every(axis =>
          Number.isFinite(Number(cameraPosition[axis])) &&
          Number.isFinite(Number(referenceOrigin[axis])))) {
      throw new Error("The shared T0 camera reference is incomplete. Capture the camera position with T0 mounted first.");
    }

    const command = "AXISCOPE_MOVE_TO_CAMERA TOOL=" + Number(tool) +
      " X=" + Number(cameraPosition.x).toFixed(3) +
      " Y=" + Number(cameraPosition.y).toFixed(3) +
      " Z=" + Number(cameraPosition.z).toFixed(3) +
      " REF_X=" + Number(referenceOrigin.x).toFixed(3) +
      " REF_Y=" + Number(referenceOrigin.y).toFixed(3) +
      " REF_Z=" + Number(referenceOrigin.z).toFixed(3);
    return printerUrl(printerIp, "/printer/gcode/script?script=") +
      encodeURIComponent(command);
  }

  const x = parseFloat($("#captured-x").find(":first-child").text());
  const y = parseFloat($("#captured-y").find(":first-child").text());
  const z = parseFloat($("#captured-z").find(":first-child").text());
  if (![x, y, z].every(Number.isFinite)) {
    throw new Error("Camera reference is incomplete; return movement was not started.");
  }
  return printerUrl(printerIp, "/printer/gcode/script?script=") +
    "SAVE_GCODE_STATE%20NAME%3DRESTORE_POS" +
    "%0AG90%0AG0%20Z" + z.toFixed(3) + "%20F7200" +
    "%0AG0%20X" + x.toFixed(3) + "%20Y" + y.toFixed(3) + "%20F12000" +
    "%0ARESTORE_GCODE_STATE%20NAME%3DRESTORE_POS";
}

function updateCalibrationStatus(axiscope) {
  const $status = $('#axiscope-calibration-status');
  if (!$status.length || !axiscope) return;

  const state = axiscope.calibration_state || 'idle';
  const labels = {
    idle: 'Ready',
    running: 'Calibration in progress …',
    completed: 'Calibration complete',
    failed: 'Calibration failed'
  };
  const label = labels[state] || 'Unknown status';
  const error = state === 'failed' && axiscope.calibration_error
    ? ': ' + axiscope.calibration_error
    : '';

  $status
    .text(label + error)
    .removeClass('text-success text-danger text-warning text-muted')
    .addClass(state === 'completed' ? 'text-success'
      : state === 'failed' ? 'text-danger'
      : state === 'running' ? 'text-warning'
      : 'text-muted');
}

function getProbeResults() {
  var url = printerUrl(printerIp, "/printer/objects/query?axiscope");
  return $.get(url).then(function(data) {
    const axiscope = data.result?.status?.axiscope;
    updateCalibrationStatus(axiscope);
    const hasProbeResults = axiscope?.probe_results != null;
    const calibrationAllowed = axiscope?.yudx_mode
      ? axiscope.yudx_z_calibration_enabled === true
      : hasProbeResults;
    const calibrationRunning = axiscope?.calibration_state === 'running';
    // Keep the control disabled while a probe/movement sequence is active.
    const $calibrateBtn = $('#calibrate-all-btn');
    if ($calibrateBtn.length) {
      if (calibrationAllowed && !calibrationRunning) {
        $calibrateBtn.removeClass('btn-secondary').addClass('btn-primary').prop('disabled', false);
      } else {
        $calibrateBtn.removeClass('btn-primary').addClass('btn-secondary').prop('disabled', true);
      }
    }
    
    if (hasProbeResults) {
      return data.result.status.axiscope.probe_results;
    }
    return {};
  }).catch(function(error) {
    console.error('Error fetching probe results:', error);
    return {};
  });
}

function updateProbeResults(tool_number, probeResults) {
  const $trigger = $("#T" + tool_number + "-z-trigger").find('>:first-child');
  const $delta = $("#T" + tool_number + "-z-new");
  const result = probeResults[tool_number];

  if (result) {
    if (tool_number === "0" || tool_number === 0) {
      const previousT0 = readYudxCalibrationState()?.tools?.["0"]?.z;
      const previousTrigger = Number(previousT0?.trigger);
      const newTrigger = Number(result.z_trigger);
      const referenceChanged = previousT0?.valid === true
        && Number.isFinite(previousTrigger) && Number.isFinite(newTrigger)
        && Math.abs(newTrigger - previousTrigger) > 0.05;

      if (referenceChanged) {
        // Old per-tool deltas are relative to the previous T0 trigger.
        // Invalidate only browser drafts; values already stored in Klipper remain untouched.
        document.querySelectorAll('button[id="toolchange"]').forEach(button => {
          const tool = Number(button.getAttribute("data-tool"));
          if (tool <= 0) return;
          const $toolDelta = $("#T" + tool + "-z-new");
          if ($toolDelta.length) {
            $toolDelta.find(">:first-child").text("—");
            $toolDelta.attr("data-valid", "false");
          }
        });
      }

      $trigger.text(Number.isFinite(newTrigger) ? newTrigger.toFixed(3) : "-");
      window.axiscopeYudxZReferenceAvailable = Number.isFinite(newTrigger);
      if ($delta.length) {
        $delta.find('>:first-child').text("0.000");
        $delta.attr("data-valid", "true");
      }
    } else {
      const reference = probeResults["0"];
      const referenceRun = Number(reference?.last_run);
      const toolRun = Number(result.last_run);
      const staleAgainstT0 = Number.isFinite(referenceRun) && Number.isFinite(toolRun)
        && toolRun < referenceRun;
      if (staleAgainstT0) {
        $trigger.text(Number.isFinite(Number(result.z_trigger))
          ? Number(result.z_trigger).toFixed(3) : "-");
        $delta.find(">:first-child").text("—");
        $delta.attr("data-valid", "false");
        if (window.axiscopeYudxMode) {
          saveYudxCalibrationState();
          updateYudxSaveButton();
        }
        return;
      }

      $trigger.text(Number.isFinite(Number(result.z_trigger))
        ? Number(result.z_trigger).toFixed(3) : "-");
      if (result.z_offset !== null && result.z_offset !== undefined
          && Number.isFinite(Number(result.z_offset))) {
        $delta.find('>:first-child').text(Number(result.z_offset).toFixed(3));
        $delta.attr("data-valid", "true");
      } else {
        $delta.find('>:first-child').text("—");
        $delta.attr("data-valid", "false");
      }
    }

    if (window.axiscopeYudxMode) {
      saveYudxCalibrationState();
      updateYudxSaveButton();
    }
    return;
  }

  // Klipper's in-memory probe_results are cleared by FIRMWARE_RESTART.
  // Keep the browser's confirmed calibration values visible after reconnect.
  if (window.axiscopeYudxMode) {
    const saved = readYudxCalibrationState()?.tools?.[String(tool_number)]?.z;
    if (saved) {
      if (saved.trigger !== undefined && saved.trigger !== "") $trigger.text(saved.trigger);
      if ($delta.length && saved.delta !== undefined) {
        $delta.find('>:first-child').text(saved.delta);
        $delta.attr("data-valid", saved.valid === true ? "true" : "false");
      }
      if (String(tool_number) === "0") {
        window.axiscopeYudxZReferenceAvailable = saved.valid === true;
      }
    } else {
      $trigger.text("-");
      if ($delta.length) {
        $delta.find('>:first-child').text("—");
        $delta.attr("data-valid", "false");
      }
      if (String(tool_number) === "0") {
        window.axiscopeYudxZReferenceAvailable = false;
      }
    }
    return;
  }

  $trigger.text("-");
  if ($delta.length) {
    $delta.find('>:first-child').text("—");
    $delta.attr("data-valid", "false");
  }
}

// Keep a single polling timer even when getTools() refreshes the UI
// after each YUDX tool selection.
let probeResultsInterval = null;

// Start periodic probe results updates
function startProbeResultsUpdates() {
  // Update immediately whenever the tool list is refreshed.
  updateAllProbeResults();

  // Do not create another timer on every tool change / UI refresh.
  if (probeResultsInterval === null) {
    probeResultsInterval = setInterval(updateAllProbeResults, 2000);
  }
}

// Function to update all probe results
function updateAllProbeResults() {
  getProbeResults().then(function(probeResults) {
    // Get all tool numbers from the page
    const toolButtons = document.querySelectorAll('button[id="toolchange"]');
    toolButtons.forEach(button => {
      const toolNumber = button.getAttribute('data-tool');
      if (toolNumber !== null) {
        updateProbeResults(toolNumber, probeResults);
      }
    });
  });
}

// Keep YUDX Hall-sensor state fresh without rebuilding the tool list.
// Rebuilding would discard calibration values currently entered by the user.
let yudxStatusInterval = null;
let yudxStatusRequestPending = false;


let yudxHallSensorRequestPending = false;

function updateYudxHallSensorPanel() {
  if (!window.axiscopeYudxMode || !printerIp || yudxHallSensorRequestPending) return;

  yudxHallSensorRequestPending = true;

  const sensors = [
    "tool_present",
    ...Array.from({length: 8}, (_, i) => `tool${i}_docked`)
  ];

  const query = sensors
    .map(name => "gcode_button%20" + encodeURIComponent(name))
    .join("&");

  $.get(printerUrl(printerIp, "/printer/objects/query?" + query))
    .done(function(data) {
      const status = data.result?.status || {};
      const carriage = status["gcode_button tool_present"]?.state;

      const sensorLabel = state => {
        if (state === "PRESSED") return "Occupied";
        if (state === "RELEASED") return "Free";
        return "Unknown";
      };

      const sensorClass = state => {
        if (state === "PRESSED") return "bg-success";
        if (state === "RELEASED") return "bg-secondary";
        return "bg-warning text-dark";
      };

      let $panel = $("#yudx-hall-sensor-panel");
      if (!$panel.length) {
        $panel = $('<li>', {
          id: "yudx-hall-sensor-panel",
          class: "list-group-item"
        }).prependTo("#tool-list");
      }

      let html = '<div class="fw-bold mb-2">YUDX Hall Sensors</div>';
      html += '<div class="mb-2">Carriage: ';
      html += `<span class="badge ${sensorClass(carriage)}">${sensorLabel(carriage)}</span>`;
      html += '</div><div class="d-flex flex-wrap gap-2">';

      for (let i = 0; i < 8; i++) {
        const state = status[`gcode_button tool${i}_docked`]?.state;
        html += `<span class="badge ${sensorClass(state)}">T${i}: ${sensorLabel(state)}</span>`;
      }

      html += '</div>';
      $panel.html(html);
    })
    .fail(function() {
      const $panel = $("#yudx-hall-sensor-panel");
      if ($panel.length) {
        $panel.text("YUDX Hall Sensors: Request failed");
      }
    })
    .always(function() {
      yudxHallSensorRequestPending = false;
    });
}

function showYudxSensorWarning(message) {
  let $warning = $("#yudx-sensor-warning");
  if (!$warning.length) {
    $warning = $('<li>', {
      id: 'yudx-sensor-warning',
      class: 'list-group-item list-group-item-warning',
      role: 'status',
      'aria-live': 'polite'
    }).prependTo("#tool-list");
  }
  $warning.text(message).show();
}

function isValidYudxActiveToolState(state, activeTool, toolNumbers) {
  if (state === 'empty') return activeTool === -1;
  if (state === 'mounted') {
    return toolNumbers.some(number => Number(number) === activeTool);
  }
  return false;
}

function updateYudxToolStatus() {
  if (!window.axiscopeYudxMode || !printerIp || yudxStatusRequestPending) return;
  yudxStatusRequestPending = true;
  // Ignore responses that started before or during a tool change. They may
  // describe the previous mounted tool even if they arrive after selection.
  const requestGeneration = window.axiscopeToolChangeGeneration || 0;

  $.get(printerUrl(printerIp, "/printer/objects/query?axiscope"))
    .done(function(data) {
      if (requestGeneration !== (window.axiscopeToolChangeGeneration || 0)) return;
      const axiscope = data.result?.status?.axiscope;
      if (!axiscope || axiscope.yudx_mode !== true) {
        const buttons = $("#tool-list button[id='toolchange']");
        buttons.prop("disabled", true).addClass("disabled");
        showYudxSensorWarning(
          "YUDX status unavailable. Tool changes are disabled until sensor status is restored."
        );
        return;
      }

      const toolNumbers = axiscope.tool_numbers || [];
      const activeTool = Number(axiscope.active_tool_number ?? -1);
      const state = axiscope.yudx_tool_state;
      const validYudxState = isValidYudxActiveToolState(
        state, activeTool, toolNumbers
      );

      updateTools(toolNumbers, activeTool, validYudxState);

      if (!validYudxState) {
        const reason = axiscope.yudx_tool_state_reason
          ? " " + axiscope.yudx_tool_state_reason
          : "";
        showYudxSensorWarning(
          "YUDX sensor state is " + String(state || "unknown") + "." + reason +
          " Tool changes are disabled. Check the carriage and dock Hall sensors."
        );
      } else {
        $("#yudx-sensor-warning").hide();
      }
    })
    .fail(function() {
      // Fail closed: never leave stale tool-change buttons enabled when
      // the latest sensor state could not be retrieved.
      $("#tool-list button[id='toolchange']")
        .prop("disabled", true)
        .addClass("disabled");
      showYudxSensorWarning(
        "YUDX sensor status could not be read. Tool changes are disabled."
      );
    })
    .always(function() {
      yudxStatusRequestPending = false;
    });
}

function startYudxToolStatusUpdates() {
  updateYudxToolStatus();
  updateYudxHallSensorPanel();
  if (yudxStatusInterval === null) {
    yudxStatusInterval = setInterval(function() {
      updateYudxToolStatus();
      updateYudxHallSensorPanel();
    }, 2000);
  }
}

function yudxZCalibrationPanel(enabled) {
  const message = enabled
    ? "Measure T0 first as the Z reference. Then measure each mounted tool from its own row; its Z delta is calculated against T0."
    : "Per-tool Z measurement is disabled. Set yudx_enable_z_calibration: True in the Axiscope configuration.";
  return '<li class="list-group-item bg-body-tertiary p-2" id="yudx-z-calibration-panel">' +
    '<div class="fw-bold mb-1">YUDX Per-Tool Z Calibration</div>' +
    '<div class="small text-muted">' + message + '</div>' +
    '</li>';
}

function calibrateButton(isEnabled = false, yudxMode = false) {
  const buttonClass = isEnabled ? 'btn-primary' : 'btn-secondary';
  const disabledAttr = isEnabled ? '' : 'disabled';
  const label = yudxMode ? 'Z-CALIBRATE' : 'CALIBRATE ALL Z-OFFSETS';
  const action = yudxMode ? 'calibrateActiveTool()' : 'calibrateAllTools()';
  return `
<li class="list-group-item bg-body-tertiary p-2">
  <div class="container">
    <div class="row">
      <div class="col-12" >
        <button
          type="button"
          class="btn btn-sm ${buttonClass} fs-6 border text-center h-100 w-100"
          style="padding-top:15px;"
          onclick="${action}"
          ${disabledAttr}
          id="calibrate-all-btn"
        >
          ${label}
        </button>
        <div id="axiscope-calibration-status" class="small text-muted text-center mt-2"
             role="status" aria-live="polite">Ready</div>
      </div>
    </div>
  </div>
</li>
`;
}

function calibrateActiveTool() {
  const url = printerUrl(printerIp, "/printer/gcode/script?script=CALIBRATE_Z_OFFSET");
  $.get(url)
    .done(function() {
      console.log("Started Z calibration for the mounted tool");
    })
    .fail(function(error) {
      console.error("Failed to start Z calibration:", error);
    });
}

function calibrateAllTools() {
  const url = printerUrl(printerIp, "/printer/gcode/script?script=CALIBRATE_ALL_Z_OFFSETS");
  $.get(url)
    .done(function() {
      console.log("Started Z-offset calibration");
    })
    .fail(function(error) {
      console.error("Failed to start calibration:", error);
    });
}

function getTools(statusMessage = null, statusType = 'danger') {
  // Axiscope exposes a common tool list for both Viesturz and YUDX.
  // YUDX must not query the Viesturz [toolchanger] object.
  $.get(printerUrl(printerIp, "/printer/objects/query?axiscope"), function(axiscopeData) {
    const axiscope = axiscopeData.result?.status?.axiscope;
    if (!axiscope) {
      console.error("Axiscope status unavailable");
      return;
    }
    window.axiscopeYudxMode = axiscope.yudx_mode === true;
    window.axiscopeYudxZCalibrationEnabled =
      axiscope.yudx_z_calibration_enabled === true;
    window.axiscopeYudxZReferenceAvailable =
      !!(axiscope.probe_results && axiscope.probe_results["0"]
        && Number.isFinite(Number(axiscope.probe_results["0"].z_trigger)));

    if (axiscope.yudx_mode) {
      const tool_numbers = axiscope.tool_numbers || [];
      const active_tool = Number(axiscope.active_tool_number ?? -1);
      const offsets = axiscope.tool_offsets || {};

      // Preserve the T0 reference and each tool's in-progress XY calibration
      // draft when rebuilding the list after a tool change or status refresh.
      const capturedPositions = {};
      ["x", "y", "z"].forEach(axis => {
        capturedPositions[axis] = $("#captured-" + axis).find("small").text();
      });
      const calibrationDrafts = {};
      tool_numbers.forEach(tool => {
        calibrationDrafts[tool] = {};
        ["x", "y"].forEach(axis => {
          const $input = $(`input[name=T${tool}-${axis}-pos]`);
          const $result = $(`#T${tool}-${axis}-new`);
          calibrationDrafts[tool][axis] = {
            position: $input.length ? $input.val() : "",
            result: $result.length ? $result.find(">:first-child").text() : "—",
            valid: $result.attr("data-valid") === "true",
            delta: $result.attr("delta") || 0
          };
        });
      });
      $("#tool-list").empty();

      tool_numbers.forEach(function(tool_number) {
        const offset = offsets[String(tool_number)] || {};
        const formatOffset = value => Number.isFinite(Number(value)) && value !== null
          ? Number(value).toFixed(3) : '—';
        const cx_offset = formatOffset(offset.gcode_x_offset);
        const cy_offset = formatOffset(offset.gcode_y_offset);
        const disabled = Number(tool_number) === active_tool ? "" : "disabled";
        const tc_disabled = Number(tool_number) === active_tool ? "disabled" : "";

        if (Number(tool_number) === 0) {
          $("#tool-list").append(zeroListItem({
            tool_number, disabled, tc_disabled
          }));
        } else {
          $("#tool-list").append(nonZeroListItem({
            tool_number, cx_offset, cy_offset, disabled, tc_disabled
          }));
        }
      });

      ["x", "y", "z"].forEach(axis => {
        if (capturedPositions[axis] !== "") {
          $("#captured-" + axis).find("small").text(capturedPositions[axis]);
        }
      });

      // Restore measured coordinates and their calculated results for tools
      // that are not currently mounted. The active tool is recalculated below
      // against its freshly queried Klipper offset baseline.
      tool_numbers.forEach(tool => {
        ["x", "y"].forEach(axis => {
          const draft = calibrationDrafts[tool]?.[axis];
          if (!draft) return;
          const $input = $(`input[name=T${tool}-${axis}-pos]`);
          const $result = $(`#T${tool}-${axis}-new`);
          if ($input.length) $input.val(draft.position);
          if ($result.length) {
            $result.find(">:first-child").text(draft.result);
            $result.attr("data-valid", draft.valid ? "true" : "false");
            $result.attr("delta", draft.delta);
          }
        });
        const xValid = calibrationDrafts[tool]?.x?.valid === true;
        const yValid = calibrationDrafts[tool]?.y?.valid === true;
        $(`#T${tool}-copy-all`).prop("disabled", !(xValid && yValid));
      });

      restoreYudxCalibrationState(tool_numbers);
      $("#tool-list").append(yudxSaveOffsetsButton());
      updateYudxSaveButton();

      getProbeResults().then(() => {
        $("#tool-list").append(yudxZCalibrationPanel(
          axiscope.yudx_z_calibration_enabled === true
        ));
        $("#tool-list").append(calibrateButton(
          axiscope.yudx_z_calibration_enabled === true,
          true
        ));
      });
      $(".z-fields").removeClass("d-none");

      if (axiscope.probe_results != null) {
        $(".z-fields").removeClass("d-none");
      }

      tool_numbers.forEach(tool => {
        $(`#T${tool}-copy-all`).off("click").on("click", function() {
          const $this = $(this);
          const $xResult = $(`#T${tool}-x-new`);
          const $yResult = $(`#T${tool}-y-new`);
          const xOffset = $xResult.find(">:first-child").text();
          const yOffset = $yResult.find(">:first-child").text();
          const zValue = $(`#T${tool}-z-new`).find(">:first-child").text();

          // Revalidate at click time as a final guard against stale or
          // programmatically triggered copy actions.
          if ($xResult.attr("data-valid") !== "true"
              || $yResult.attr("data-valid") !== "true"
              || !Number.isFinite(Number(xOffset))
              || !Number.isFinite(Number(yOffset))) {
            console.warn(`Cannot copy T${tool} offsets: valid X and Y measurements are required.`);
            $this.prop("disabled", true);
            return;
          }

          const zValid = $("#T" + tool + "-z-new").attr("data-valid") === "true"
            && Number.isFinite(Number(zValue));
          const commands = [
            "# YUDX T" + tool + " - Axiscope calibration fallback",
            "# Set these values in the _TOOL_SET_OFFSET arrays:",
            "# x_offsets[" + tool + "] = " + xOffset,
            "# y_offsets[" + tool + "] = " + yOffset,
            zValid
              ? "# z_offsets[" + tool + "] = " + Number(zValue).toFixed(3) + "  # delta relative to T0"
              : "# z_offsets[" + tool + "] has not been measured yet",
            "# The shared Z baseline is variable_z_offset_base in _TOOL_SET_OFFSET; keep it unchanged."
          ];
          const clipboardText = commands.join("\n");
          const showCopySuccess = () => {
            const icon = $this.find("i");
            icon.removeClass("bi-clipboard-data").addClass("bi-clipboard-check-fill text-success");
            setTimeout(() => icon.removeClass("bi-clipboard-check-fill text-success")
              .addClass("bi-clipboard-data"), 1000);
          };
          const copyWithLegacyFallback = () => {
            const textarea = document.createElement("textarea");
            textarea.value = clipboardText;
            textarea.setAttribute("readonly", "");
            textarea.style.position = "fixed";
            textarea.style.opacity = "0";
            textarea.style.pointerEvents = "none";
            document.body.appendChild(textarea);
            textarea.select();
            textarea.setSelectionRange(0, textarea.value.length);
            let copied = false;
            try {
              copied = document.execCommand("copy");
            } catch (error) {
              console.error("Legacy clipboard fallback failed:", error);
            }
            textarea.remove();
            return copied;
          };

          if (navigator.clipboard?.writeText && window.isSecureContext) {
            navigator.clipboard.writeText(clipboardText).then(showCopySuccess).catch(error => {
              console.warn("Clipboard API failed; trying legacy copy:", error);
              if (copyWithLegacyFallback()) {
                showCopySuccess();
              } else {
                console.error("Could not copy offsets. Please copy them manually:", clipboardText);
              }
            });
          } else if (copyWithLegacyFallback()) {
            showCopySuccess();
          } else {
            console.error("Could not copy offsets. Please copy them manually:", clipboardText);
          }
        });
      });

      updateTools(tool_numbers, active_tool);

      // Display the initial sensor state; periodic polling below keeps it current.
      const validYudxState = isValidYudxActiveToolState(
        axiscope.yudx_tool_state, active_tool, tool_numbers
      );
      if (!validYudxState) {
        const reason = axiscope.yudx_tool_state_reason
          ? " " + axiscope.yudx_tool_state_reason
          : "";
        showYudxSensorWarning(
          "YUDX sensor state is " + String(axiscope.yudx_tool_state || "unknown") + "." +
          reason + " Tool changes are disabled. Check the carriage and dock Hall sensors."
        );
        $("#tool-list button[id='toolchange']").prop("disabled", true).addClass("disabled");
      }

      if (statusMessage) {
        const isSuccess = statusType === 'success';
        $('<li>', {
          class: 'list-group-item ' +
            (isSuccess ? 'list-group-item-success' : 'list-group-item-danger'),
          role: isSuccess ? 'status' : 'alert',
          'aria-live': isSuccess ? 'polite' : 'assertive'
        }).text(statusMessage).prependTo("#tool-list");
      }

      startProbeResultsUpdates();
      startYudxToolStatusUpdates();
      return;
    }

    // Original Viesturz toolchanger path, kept unchanged.
    $.get(printerUrl(printerIp, "/printer/objects/query?toolchanger"), function(data) {
      const tool_names = data.result.status.toolchanger.tool_names;
      const tool_numbers = data.result.status.toolchanger.tool_numbers;
      const active_tool = data.result.status.toolchanger.tool_number;
      let queryUrl = printerUrl(printerIp, "/printer/objects/query?");
      tool_names.forEach(name => { queryUrl += name + "&"; });
      queryUrl = queryUrl.slice(0, -1);

      $.get(queryUrl, function(toolData) {
        $("#tool-list").empty();
        tool_numbers.forEach(function(tool_number, index) {
          const status = toolData.result.status[tool_names[index]];
          const cx_offset = status.gcode_x_offset.toFixed(3);
          const cy_offset = status.gcode_y_offset.toFixed(3);
          const disabled = tool_number === active_tool ? "" : "disabled";
          const tc_disabled = tool_number === active_tool ? "disabled" : "";
          if (tool_number === 0) {
            $("#tool-list").append(zeroListItem({tool_number, disabled, tc_disabled}));
          } else {
            $("#tool-list").append(nonZeroListItem({tool_number, cx_offset, cy_offset, disabled, tc_disabled}));
          }
        });
        getProbeResults().then(results => {
          $("#tool-list").append(calibrateButton(Object.keys(results).length > 0));
        });
        updateTools(tool_numbers, active_tool);
        startProbeResultsUpdates();
      });
    });
  }).fail(error => console.error("Failed to query Axiscope status:", error));
}


function updateTools(tool_numbers, tn, toolChangeAllowed = true){
  const activeTool = Number(tn);
  $("#yudx-sensor-warning").toggle(!toolChangeAllowed);
  $(".capture-camera-position").each(function() {
    const captureTool = Number($(this).data("tool"));
    const enabled = captureTool === 0 && activeTool === 0 && toolChangeAllowed;
    $(this).toggleClass("disabled", !enabled).prop("disabled", !enabled);
  });
  const $t0Z = $("#T0-measure-z-btn");
  const zEnabled = window.axiscopeYudxZCalibrationEnabled === true;
  $t0Z.toggle(zEnabled).prop("disabled",
    !zEnabled || activeTool !== 0 || !toolChangeAllowed
    || window.axiscopeYudxZMeasurementInProgress === true);

  tool_numbers.forEach(function(tool_no) {
    const isActive = activeTool === Number(tool_no);
    const $zMeasure = $("#T" + tool_no + "-measure-z-btn");
    $zMeasure.toggle(zEnabled);
    $zMeasure.prop("disabled",
      !zEnabled || !toolChangeAllowed || !isActive
      || window.axiscopeYudxZMeasurementInProgress === true
      || (Number(tool_no) !== 0 && window.axiscopeYudxZReferenceAvailable !== true));
    // Only the mounted tool has a reliable live offset baseline in YUDX mode.
    // Keep inactive tools' saved calculations instead of invalidating them.
    if (isActive) {
      updateOffset(tool_no, "x");
      updateOffset(tool_no, "y");
    }
    const $toolButton = $("button[name=T"+tool_no+"]");
    // Reflect the current YUDX Hall-sensor state on every status refresh.
    // The backend macro still performs its own interlock; this is UI protection.
    $toolButton.prop("disabled", !toolChangeAllowed || isActive
      || window.axiscopeToolChangeInProgress === true
      || window.axiscopeYudxZMeasurementInProgress === true);
    if (isActive || !toolChangeAllowed || window.axiscopeToolChangeInProgress === true) {
      $toolButton.addClass("disabled");
    } else {
      $toolButton.removeClass("disabled");
    }

    if (isActive) {
      $("#T"+tool_no+"-fetch-x").removeClass("disabled");
      $("#T"+tool_no+"-fetch-y").removeClass("disabled");
      $("input[name=T"+tool_no+"-x-pos]").prop("disabled", false);
      $("input[name=T"+tool_no+"-y-pos]").prop("disabled", false);
    } else {
      $("#T"+tool_no+"-fetch-x").addClass("disabled");
      $("#T"+tool_no+"-fetch-y").addClass("disabled");
      $("input[name=T"+tool_no+"-x-pos]").prop("disabled", true);
      $("input[name=T"+tool_no+"-y-pos]").prop("disabled", true);
    }
  });
}


function updateOffset(tool, axis) {
    const positionValue = $("input[name=T"+tool+"-"+axis+"-pos]").val();
    const capturedValue = $("#captured-"+axis).text();
    const $newOffset = $(`#T${tool}-${axis}-new`);

    // An explicitly entered 0 is a valid coordinate, not an empty field.
    const hasPosition = positionValue !== "" && positionValue != null
        && Number.isFinite(Number(positionValue));
    const hasCapturedPosition = capturedValue !== ""
        && Number.isFinite(parseFloat(capturedValue));
    const old_offset = parseFloat($("#T"+tool+"-"+axis+"-offset").text());

    if (hasPosition && hasCapturedPosition && Number.isFinite(old_offset)) {
        const position = Number(positionValue);
        const captured_pos = parseFloat(capturedValue);
        // Both positions are Klipper G-code coordinates. Convert the
        // measured displacement into the new absolute offset by retaining
        // the current tool offset: new = old + current - reference.
        // This also works when the captured T0 reference has a non-zero offset.
        var new_offset = old_offset + position - captured_pos;

        var offset_delta;
        if(new_offset == old_offset){
            offset_delta = 0;
        }else{
            offset_delta = Math.abs(new_offset) > Math.abs(old_offset) ?
                -(Math.abs(new_offset) - Math.abs(old_offset)) :
                Math.abs(old_offset) - Math.abs(new_offset);
        }

        $newOffset.attr('delta', offset_delta).attr('data-valid', 'true');
        $newOffset.find('>:first-child').text(new_offset.toFixed(3));
    } else {
        // Do not let the default display value 0.0 be mistaken for a
        // measured offset, especially when a YUDX tool's live baseline is unknown.
        $newOffset.attr('delta', 0).attr('data-valid', 'false');
        $newOffset.find('>:first-child').text('—');
    }

    const xValid = $(`#T${tool}-x-new`).attr('data-valid') === 'true';
    const yValid = $(`#T${tool}-y-new`).attr('data-valid') === 'true';
    $(`#T${tool}-copy-all`).prop('disabled', !(xValid && yValid));
    saveYudxCalibrationState();
    updateYudxSaveButton();
}