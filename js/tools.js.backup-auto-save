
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
          class="btn btn-sm btn-secondary fs-6 border text-center h-100 w-100 ps-5 pe-5 ${disabled}" 
          style="padding-bottom:5px; padding-top:5px;" 
          id="capture-pos"
          >
            CAPTURE <br/> CURRENT <br/> POSITION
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
      </div>

      <div class="col-4 border rounded bg-dark">
        <div class="row">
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
              <div class="row">
                <span class="fs-6 lh-sm text-secondary"><small>Z-Delta (Messwert)</small></span>
              </div>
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
              <span class="fs-6 lh-sm"><small>New Z</small></span>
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



const YUDX_CALIBRATION_STORAGE_KEY = "axiscope.yudx.calibration.v1";

function readYudxCalibrationState() {
  try {
    const raw = localStorage.getItem(YUDX_CALIBRATION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.warn("Could not read saved YUDX calibration:", error);
    return null;
  }
}

function saveYudxCalibrationState() {
  if (!window.axiscopeYudxMode) return;
  try {
    const previousState = readYudxCalibrationState() || {};
    const state = { captured: {}, tools: {} };
    ["x", "y", "z"].forEach(axis => {
      const displayedValue = $("#captured-" + axis).find("small").text().trim();
      // Never replace a valid saved T0 reference with an empty value during
      // an asynchronous UI rebuild or status refresh.
      state.captured[axis] = displayedValue !== ""
        ? displayedValue
        : (previousState.captured?.[axis] || "");
    });
    document.querySelectorAll('button[id="toolchange"]').forEach(button => {
      const tool = String(button.getAttribute("data-tool"));
      state.tools[tool] = {};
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
    const xValid = state.tools?.[String(tool)]?.x?.valid === true;
    const yValid = state.tools?.[String(tool)]?.y?.valid === true;
    $("#T" + tool + "-copy-all").prop("disabled", !(xValid && yValid));
  });
}

function toolChangeURL(tool) {
  var x_pos = $("#captured-x").find(":first-child").text();
  var y_pos = $("#captured-y").find(":first-child").text();
  var z_pos = $("#captured-z").find(":first-child").text();

  // Convert to numbers and validate
  x_pos = parseFloat(x_pos);
  y_pos = parseFloat(y_pos);
  z_pos = parseFloat(z_pos);

  // Check if we have valid numbers for all positions
  if (isNaN(x_pos) || isNaN(y_pos) || isNaN(z_pos)) {
    // Even without positions, we still need the proper macro sequence
    var url = printerUrl(printerIp, "/printer/gcode/script?script=AXISCOPE_BEFORE_PICKUP_GCODE");
    const selectCommand = window.axiscopeYudxMode
      ? `AXISCOPE_SELECT_TOOL TOOL=${tool}`
      : `T${tool}`;
    url = url + "%0A" + selectCommand.replace(/ /g, "%20");
    url = url + "%0AAXISCOPE_AFTER_PICKUP_GCODE";
    return url;
  }

  // For T0, always use the captured reference position.
  // For Tn, apply each entered axis position independently. Zero is a
  // valid coordinate, so only an empty/invalid field means "keep captured".
  if (String(tool) !== "0") {
    const toolXValue = $("input[name=T"+tool+"-x-pos]").val();
    const toolYValue = $("input[name=T"+tool+"-y-pos]").val();
    const toolX = toolXValue === "" || toolXValue == null ? NaN : Number(toolXValue);
    const toolY = toolYValue === "" || toolYValue == null ? NaN : Number(toolYValue);

    if (Number.isFinite(toolX)) x_pos = toolX;
    if (Number.isFinite(toolY)) y_pos = toolY;
  }
  
  // Format positions to 3 decimal places
  x_pos = x_pos.toFixed(3);
  y_pos = y_pos.toFixed(3);
  z_pos = z_pos.toFixed(3);

  // Start with AXISCOPE_BEFORE_PICKUP_GCODE macro
  var url = printerUrl(printerIp, "/printer/gcode/script?script=AXISCOPE_BEFORE_PICKUP_GCODE");
  
  // Perform the tool change
  const selectCommand = window.axiscopeYudxMode
      ? `AXISCOPE_SELECT_TOOL TOOL=${tool}`
      : `T${tool}`;
    url = url + "%0A" + selectCommand.replace(/ /g, "%20");
  
  // Run AXISCOPE_AFTER_PICKUP_GCODE macro
  url = url + "%0AAXISCOPE_AFTER_PICKUP_GCODE";
  
  // Add the movement commands
  url = url + "%0ASAVE_GCODE_STATE NAME=RESTORE_POS";
  url = url + "%0AG90";
  url = url + "%0AG0 Z" + z_pos + " F3000";
  url = url + "%0AG0 X" + x_pos + " Y" + y_pos + " F12000";
  url = url + "%0ARESTORE_GCODE_STATE NAME=RESTORE_POS";

  return url;
}


function updateCalibrationStatus(axiscope) {
  const $status = $('#axiscope-calibration-status');
  if (!$status.length || !axiscope) return;

  const state = axiscope.calibration_state || 'idle';
  const labels = {
    idle: 'Bereit',
    running: 'Kalibrierung läuft …',
    completed: 'Kalibrierung abgeschlossen',
    failed: 'Kalibrierung fehlgeschlagen'
  };
  const label = labels[state] || 'Status unbekannt';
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
    // YUDX calibration must be controlled by its explicit safety opt-in.
    // Viesturz keeps the original requirement for existing probe results.
    const $calibrateBtn = $('#calibrate-all-btn');
    if ($calibrateBtn.length) {
      if (calibrationAllowed) {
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
  // Clear the previous display first. A new calibration run resets the
  // backend results, and missing entries must not leave stale values visible.
  $(`#T${tool_number}-z-trigger`).find('>:first-child').text('-');
  $(`#T${tool_number}-z-new`).find('>:first-child').text('-');

  const result = probeResults[tool_number];
  if (!result) return;

  // Update Z-Trigger when a numeric measurement is available.
  if (Number.isFinite(Number(result.z_trigger))) {
    $(`#T${tool_number}-z-trigger`).find('>:first-child').text(Number(result.z_trigger).toFixed(3));
  }

  // A non-reference tool has no Z delta until T0 has been measured.
  if (tool_number !== '0' && tool_number !== 0
      && result.z_offset !== null && result.z_offset !== undefined
      && Number.isFinite(Number(result.z_offset))) {
    $(`#T${tool_number}-z-new`).find('>:first-child').text(Number(result.z_offset).toFixed(3));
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
        if (state === "PRESSED") return "Belegt";
        if (state === "RELEASED") return "Frei";
        return "Unbekannt";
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

      let html = '<div class="fw-bold mb-2">YUDX Hall-Sensoren</div>';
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
        $panel.text("YUDX Hall-Sensoren: Abfrage fehlgeschlagen");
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

function calibrateButton(isEnabled = false) {
  const buttonClass = isEnabled ? 'btn-primary' : 'btn-secondary';
  const disabledAttr = isEnabled ? '' : 'disabled';
  return `
<li class="list-group-item bg-body-tertiary p-2">
  <div class="container">
    <div class="row">
      <div class="col-12" >
        <button 
          type="button" 
          class="btn btn-sm ${buttonClass} fs-6 border text-center h-100 w-100" 
          style="padding-top:15px;" 
          onclick="calibrateAllTools()"
          ${disabledAttr}
          id="calibrate-all-btn"
        >
          CALIBRATE ALL Z-OFFSETS
        </button>
        <div id="axiscope-calibration-status" class="small text-muted text-center mt-2"
             role="status" aria-live="polite">Bereit</div>
      </div>
    </div>
  </div>
</li>
`;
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

      getProbeResults().then(() => {
        $("#tool-list").append(calibrateButton(
          axiscope.yudx_z_calibration_enabled === true
        ));
      });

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

          const commands = [
            `# YUDX T${tool} - XY offsets measured by Axiscope`,
            `# Add this command to the T${tool} branch of _TOOL_SET_OFFSET.`,
            `SET_GCODE_OFFSET X=${xOffset} Y=${yOffset} MOVE=0`,
            `# Z-Delta measured against T0: ${zValue}`,
            `# Z is diagnostic only; do not copy it into the common Z offset.`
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
  const $captureBtn = $("#capture-pos");
  $captureBtn.toggleClass("disabled", activeTool !== 0)
    .prop("disabled", activeTool !== 0);

  tool_numbers.forEach(function(tool_no) {
    const isActive = activeTool === Number(tool_no);
    // Only the mounted tool has a reliable live offset baseline in YUDX mode.
    // Keep inactive tools' saved calculations instead of invalidating them.
    if (isActive) {
      updateOffset(tool_no, "x");
      updateOffset(tool_no, "y");
    }
    const $toolButton = $("button[name=T"+tool_no+"]");
    // Reflect the current YUDX Hall-sensor state on every status refresh.
    // The backend macro still performs its own interlock; this is UI protection.
    $toolButton.prop("disabled", !toolChangeAllowed || isActive || window.axiscopeToolChangeInProgress === true);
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
}