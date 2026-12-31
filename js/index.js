// Global variables and utility functions
let axiscopeToolChangeInProgress = false;
window.axiscopeToolChangeInProgress = false;
let printerIp = '';
let WebcamPath = '/webcam?action=stream';
let path = '/webcam?action=stream';
let updateInterval = null;

function printerUrl(ip, endpoint) {
    ip = ip.replace(/^https?:\/\//, '');
    return `http://${ip}${endpoint}`;
}

function isValidIP(input) {
    input = input.trim();
    if (!input) return false;

    input = input.replace(/^https?:\/\//, '');
    
    const urlRegex = /^[a-zA-Z0-9][a-zA-Z0-9.-]*[a-zA-Z0-9](:[0-9]+)?$/;
    return urlRegex.test(input);
}

function updatePage() {
  // Query only objects shared by both backends. YUDX deliberately has no
  // Viesturz [toolchanger] object, so it must never be part of this request.
  $.get(printerUrl(printerIp,"/printer/objects/query?gcode_move&toolhead&quad_gantry_level&stepper_enable&axiscope"), function(data){
    if (!data || !data.result || !data.result.status) return;

    const status = data.result.status;
    const machine_pos = status.toolhead.position;
    const gcode_pos = status.gcode_move.gcode_position;
    // Keep the physical machine coordinates separate from the displayed
    // G-code coordinates. Per-tool camera calibration uses only machine_pos.
    if (Array.isArray(machine_pos) && machine_pos.length >= 3 &&
        machine_pos.slice(0, 3).every(value => Number.isFinite(Number(value)))) {
      window.axiscopeMachinePosition = {
        x: Number(machine_pos[0]),
        y: Number(machine_pos[1]),
        z: Number(machine_pos[2]),
        updatedAt: Date.now()
      };
    }
    const homed = status.toolhead.homed_axes === "xyz";
    const qgl_done = status.quad_gantry_level.applied;
    const steppers = status.stepper_enable.steppers;
    const axis_min = status.toolhead.axis_minimum;
    const axis_max = status.toolhead.axis_maximum;
    const axiscope = status.axiscope;

    updatePositions(machine_pos, gcode_pos);
    updateHoming(homed);
    updateQGL(qgl_done);
    updateMotor(checkActiveStepper(steppers));
    updateBedMap(axiscope, axis_min, axis_max, gcode_pos);
    updateLedControl(axiscope);

    if (axiscope && axiscope.yudx_mode) {
      // Apply the same strict sensor/active-tool consistency check used by
      // the dedicated YUDX poller. Never re-enable tool changes from a weaker
      // status path while the Hall sensor state is contradictory.
      const toolNumbers = axiscope.tool_numbers || [];
      const activeTool = Number(axiscope.active_tool_number ?? -1);
      const validYudxState = axiscope.yudx_tool_state === 'empty'
        ? activeTool === -1
        : axiscope.yudx_tool_state === 'mounted' &&
          toolNumbers.some(number => Number(number) === activeTool);
      updateTools(toolNumbers, activeTool, validYudxState);
    } else {
      // Keep the original Viesturz path, but query its object only when needed.
      $.get(printerUrl(printerIp, "/printer/objects/query?toolchanger"), function(tcData) {
        const toolchanger = tcData?.result?.status?.toolchanger;
        if (!toolchanger) {
          console.error("Viesturz toolchanger status unavailable");
          return;
        }
        updateTools(toolchanger.tool_numbers || [], toolchanger.tool_number);
      }).fail(error => console.error("Failed to query toolchanger status:", error));
    }
  }).fail(error => console.error("Failed to query printer status:", error));
}

let isLedSliderActive = false;

function updateLedControl(axiscope) {
    const $ledControl = $('#led-control');
    const $ledSlider = $('#led-range');

    if (!axiscope || !axiscope.has_led) {
        $ledControl.hide();
        return;
    }

    $ledControl.show();

    // Avoid fighting the user while they are actively dragging the slider
    if (!isLedSliderActive) {
        $ledSlider.val(Math.round(axiscope.led_value * 100));
    }
}

function updateBedMap(axiscope, axis_min, axis_max, gcode_pos) {
    if (!axiscope || !axis_min || !axis_max) {
        $('#endstop-section').hide();
        return;
    }
    $('#endstop-section').show();

    const svg = document.getElementById('bed-map-svg');
    if (!svg) return;

    const pad    = 24;
    const maxDim = 200; // max pixels for the longer axis

    const minX = axis_min[0], maxX = axis_max[0];
    const minY = axis_min[1], maxY = axis_max[1];
    const rangeX = maxX - minX || 1;
    const rangeY = maxY - minY || 1;

    // Scale so the longer axis = maxDim, shorter axis scales proportionally
    const scale  = maxDim / Math.max(rangeX, rangeY);
    const W      = Math.round(rangeX * scale) + pad * 2;
    const H      = Math.round(rangeY * scale) + pad * 2;
    const drawW  = W - pad * 2;
    const drawH  = H - pad * 2;

    svg.setAttribute('width',  W);
    svg.setAttribute('height', H);

    // Map a printer coordinate to SVG space (Y axis flipped)
    function toSVG(px, py) {
        return [
            pad + ((px - minX) / rangeX) * drawW,
            pad + ((maxY - py) / rangeY) * drawH
        ];
    }

    // Clear and redraw
    svg.innerHTML = '';

    // Bed boundary
    const [bx1, by1] = toSVG(minX, maxY);
    const [bx2, by2] = toSVG(maxX, minY);
    const bedRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bedRect.setAttribute('x', bx1);
    bedRect.setAttribute('y', by1);
    bedRect.setAttribute('width', bx2 - bx1);
    bedRect.setAttribute('height', by2 - by1);
    bedRect.setAttribute('fill', 'none');
    bedRect.setAttribute('stroke', '#555');
    bedRect.setAttribute('stroke-width', '1');
    svg.appendChild(bedRect);

    // Corner labels
    function addLabel(text, x, y, anchor) {
        const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        t.setAttribute('x', x); t.setAttribute('y', y);
        t.setAttribute('text-anchor', anchor);
        t.setAttribute('font-size', '8');
        t.setAttribute('fill', '#888');
        t.textContent = text;
        svg.appendChild(t);
    }
    addLabel(`${minX},${maxY}`, bx1 + 2,  by1 + 10, 'start');
    addLabel(`${maxX},${maxY}`, bx2 - 2,  by1 + 10, 'end');
    addLabel(`${minX},${minY}`, bx1 + 2,  by2 - 3,  'start');
    addLabel(`${maxX},${minY}`, bx2 - 2,  by2 - 3,  'end');

    // Endstop position marker (green crosshair)
    if (axiscope.endstop_x !== null && axiscope.endstop_y !== null) {
        const [ex, ey] = toSVG(axiscope.endstop_x, axiscope.endstop_y);
        const r = 5;

        const hLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        hLine.setAttribute('x1', ex - r); hLine.setAttribute('y1', ey);
        hLine.setAttribute('x2', ex + r); hLine.setAttribute('y2', ey);
        hLine.setAttribute('stroke', '#22c55e'); hLine.setAttribute('stroke-width', '1.5');
        svg.appendChild(hLine);

        const vLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        vLine.setAttribute('x1', ex); vLine.setAttribute('y1', ey - r);
        vLine.setAttribute('x2', ex); vLine.setAttribute('y2', ey + r);
        vLine.setAttribute('stroke', '#22c55e'); vLine.setAttribute('stroke-width', '1.5');
        svg.appendChild(vLine);

        const endLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        endLabel.setAttribute('x', ex + 6); endLabel.setAttribute('y', ey - 4);
        endLabel.setAttribute('font-size', '8'); endLabel.setAttribute('fill', '#22c55e');
        endLabel.textContent = `Z-switch (${axiscope.endstop_x.toFixed(1)}, ${axiscope.endstop_y.toFixed(1)})`;
        svg.appendChild(endLabel);
    }

    // Current nozzle position marker (blue dot)
    if (gcode_pos) {
        const [cx, cy] = toSVG(gcode_pos[0], gcode_pos[1]);

        const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        dot.setAttribute('cx', cx); dot.setAttribute('cy', cy);
        dot.setAttribute('r', '4');
        dot.setAttribute('fill', '#3b82f6');
        dot.setAttribute('fill-opacity', '0.8');
        svg.appendChild(dot);

        const posLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        posLabel.setAttribute('x', cx + 6); posLabel.setAttribute('y', cy + 4);
        posLabel.setAttribute('font-size', '8'); posLabel.setAttribute('fill', '#3b82f6');
        posLabel.textContent = `(${gcode_pos[0].toFixed(1)}, ${gcode_pos[1].toFixed(1)})`;
        svg.appendChild(posLabel);
    }
}

function updatePositions(positions, gcode_pos){
  // Display all axes in Klipper G-code coordinates. In YUDX mode this
  // includes the active tool offsets, matching Mainsail's coordinate fields.
  // In particular, the captured camera Z must remain the displayed G-code Z
  // (e.g. 9.800), not the raw machine position (e.g. 11.436).
  if (!positions || positions.length < 3) return;
  const x = gcode_pos && gcode_pos.length >= 3 ? gcode_pos[0] : positions[0];
  const y = gcode_pos && gcode_pos.length >= 3 ? gcode_pos[1] : positions[1];
  const z = gcode_pos && gcode_pos.length >= 3 ? gcode_pos[2] : positions[2];
  if ($("#pos-x").text() != x.toFixed(3)) $("#pos-x").text(x.toFixed(3));
  if ($("#pos-y").text() != y.toFixed(3)) $("#pos-y").text(y.toFixed(3));
  if ($("#pos-z").text() != z.toFixed(3)) $("#pos-z").text(z.toFixed(3));
}

function updateHoming(homed) {
    // Always update the data attribute first
    $("#home-all").data("homed", homed);

    // Force update the button states
    if (homed) {
        replaceClass("#home-all", "btn-danger", "btn-primary");
        replaceClass("#home-fine-x", "btn-dark", "btn-primary");
        replaceClass("#home-fine-y", "btn-dark", "btn-primary");
        replaceClass("#home-course-x", "btn-dark", "btn-primary");
        replaceClass("#home-course-y", "btn-dark", "btn-primary");
        replaceClass("#home-course-z", "btn-dark", "btn-primary");
    } else {
        replaceClass("#home-all", "btn-primary", "btn-danger");
        replaceClass("#home-fine-x", "btn-primary", "btn-dark");
        replaceClass("#home-fine-y", "btn-primary", "btn-dark");
        replaceClass("#home-course-x", "btn-primary", "btn-dark");
        replaceClass("#home-course-y", "btn-primary", "btn-dark");
        replaceClass("#home-course-z", "btn-primary", "btn-dark");
    }
}

function updateQGL(qgl_done) {
    // Always update the data attribute first
    $("#qgl").data("qgl", qgl_done);

    // Force update the button state
    if (qgl_done) {
        replaceClass("#qgl", "btn-danger", "btn-primary");
    } else {
        replaceClass("#qgl", "btn-primary", "btn-danger");
    }
}

function updateMotor(enabled) {
    // Always update the data attribute first
    $("#disable-motors").data("motoron", enabled);

    // Force update the button state
    if (enabled) {
        replaceClass("#disable-motors", "btn-danger", "btn-primary");
    } else {
        replaceClass("#disable-motors", "btn-primary", "btn-danger");
    }
}

function checkActiveStepper(array) {
  var result = false;

  $.each(array, function(key, value) {
      if (value === true) {
          result = true;
          return false;
      }
  });

  return result;
}

function replaceClass(id, old_class, new_class) {
  if ($(id).hasClass(old_class)) {
    $(id).removeClass(old_class);
    $(id).addClass(new_class);
  }
}

const bouncesComands = [
    'SAVE_GCODE_STATE NAME=bounce_move',
    'G91',
    '-bounce-',
    'RESTORE_GCODE_STATE NAME=bounce_move'
];
function ComandsUrl(axis, value) {
    let url = "";
    let bounce, move;
    
    if(value > 0){
        bounce = value + .5;
        move = -.5;
    } else {
        bounce = value - .5;
        move = .5;
    }
    
    $.each(bouncesComands, function(k, comand){
        if(comand == '-bounce-')
            url += 'G0 '+axis+bounce+ ' F500%0AG0 '+axis+move+' F500%0A';
        else
            url += comand +"%0A";
    });
    return url;
}

// Event handlers for printer modal
// Macro management
function saveMacro() {
    const name = $('#macro-name').val().trim();
    const command = $('#macro-command').val().trim();
    
    if (!name || !command) {
        console.log('Both name and command are required');
        return;
    }
    
    // Get existing macros or initialize empty array
    let macros = JSON.parse(localStorage.getItem('axiscope_macros') || '[]');
    
    // Add new macro
    macros.push({ name, command });
    
    // Save to localStorage
    localStorage.setItem('axiscope_macros', JSON.stringify(macros));
    
    // Clear inputs
    $('#macro-name').val('');
    $('#macro-command').val('');
    
    // Refresh macro list
    loadMacros();
}

function loadMacros() {
    const macros = JSON.parse(localStorage.getItem('axiscope_macros') || '[]');
    const $macroList = $('#macro-list');
    
    // Clear current list
    $macroList.empty();
    
    // Add each macro as a button
    macros.forEach((macro, index) => {
        const $item = $(`
            <div class="list-group-item d-flex justify-content-between align-items-center">
                <button 
                    type="button" 
                    class="btn btn-sm btn-secondary flex-grow-1 me-2"
                    onclick="executeMacro(${index})"
                >
                    ${macro.name}
                </button>
                <button 
                    type="button" 
                    class="btn btn-sm btn-danger"
                    onclick="deleteMacro(${index})"
                >
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        `);
        $macroList.append($item);
    });
}

function executeMacro(index) {
    const macros = JSON.parse(localStorage.getItem('axiscope_macros') || '[]');
    const macro = macros[index];
    
    if (!macro) return;
    
    const url = printerUrl(printerIp, `/printer/gcode/script?script=${encodeURIComponent(macro.command)}`);
    
    $.get(url)
        .done(function() {
            console.log(`Executed macro: ${macro.name}`);
        })
        .fail(function(error) {
            console.error(`Failed to execute macro: ${macro.name}`, error);
        });
}

function deleteMacro(index) {
    let macros = JSON.parse(localStorage.getItem('axiscope_macros') || '[]');
    
    macros.splice(index, 1);
    localStorage.setItem('axiscope_macros', JSON.stringify(macros));
    
    loadMacros();
}

$(document).ready(function() {
    $("#ChangePrinter").click(function(){
        $('#printerModal').modal('show');
    });

    // Pre-populate the printer IP with current host (without port)
    const currentHost = window.location.hostname;
    $('#printerIp').val(currentHost);

    // Initialize printer modal
    $('#printerModal').modal('show');

    // Handle IP input validation
    $('#printerIp').on('input', function() {
        const ip = $(this).val();
        if (ip && !isValidIP(ip)) {
            $('#ipError').show();
            $('#saveIpBtn').prop('disabled', true);
        } else {
            $('#ipError').hide();
            $('#saveIpBtn').prop('disabled', false);
        }
    });

    // Handle save IP button click
    // Initialize macro list
    loadMacros();

    // Macro save button handler
    $('#save-macro').on('click', saveMacro);

    // Allow saving macro with Enter key in command input
    $('#macro-command').on('keypress', function(e) {
        if (e.which === 13) { // Enter key
            saveMacro();
        }
    });

    // Set endstop position button handler
    $('#set-endstop-position').on('click', function() {
        const url = printerUrl(printerIp, '/printer/gcode/script?script=' + encodeURIComponent('AXISCOPE_SET_ENDSTOP_POSITION CURRENT=1'));
        
        $.get(url)
            .done(function() {
                console.log('Set endstop position to current location');
                // Show success feedback
                const button = $('#set-endstop-position');
                const originalText = button.html();
                button.html('<i class="bi bi-check-circle"></i> Position Set!');
                button.removeClass('btn-success').addClass('btn-outline-success');
                
                setTimeout(function() {
                    button.html(originalText);
                    button.removeClass('btn-outline-success').addClass('btn-success');
                }, 2000);
            })
            .fail(function(error) {
                console.error('Failed to set endstop position:', error);
                // Show error feedback
                const button = $('#set-endstop-position');
                const originalText = button.html();
                button.html('<i class="bi bi-x-circle"></i> Failed');
                button.removeClass('btn-success').addClass('btn-danger');
                
                setTimeout(function() {
                    button.html(originalText);
                    button.removeClass('btn-danger').addClass('btn-success');
                }, 2000);
            });
    });

    $('#saveIpBtn').on('click', function() {
        let ip = $('#printerIp').val();
        // Strip http:// or https:// when saving the IP
        ip = ip.replace(/^https?:\/\//, '');
        if (isValidIP(ip)) {
            console.log('Checking printer connection:', ip);
            
            // Disable the button and show loading state
            $(this).prop('disabled', true);
            $(this).html('<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Connecting...');
            
            // Make the connection request
            $.get(printerUrl(ip, "/server/info"), function(con_data) {
                console.log('Connection response:', con_data);
                
                if (con_data['result'] && con_data['result']['klippy_connected']) {
                    console.log('Successfully connected to printer');
                    // Show success state
                    $('#ipError').removeClass('text-danger').addClass('text-success').text('Connected successfully!').show();
                    
                    // Disable IP input and show disconnect button
                    $('#printerIp').prop('disabled', true);
                    $('#disconnectBtn').show();
                    
                    // Fetch camera list
                    $.get(printerUrl(ip, "/server/webcams/list"), function(cam_data) {
                        console.log('Camera data:', cam_data);
                        
                        if (cam_data['result'] && cam_data['result']['webcams']) {
                            const cams = cam_data['result']['webcams'];
                            
                            if (cams.length > 0) {
                                // Clear and populate camera list
                                const $cameraList = $('#cameraList');
                                $cameraList.empty();
                                
                                cams.forEach(function(cam) {
                                    // Use the full URL from Moonraker if it's a complete URL, otherwise construct it
                                    let streamUrl;
                                    try {
                                        const url = new URL(cam.stream_url);
                                        // It's a full URL, use it as-is
                                        streamUrl = cam.stream_url;
                                    } catch (e) {
                                        // Not a full URL, it's just a path - construct with printer IP
                                        streamUrl = printerUrl(ip, cam.stream_url);
                                    }
                                    const snapshotUrl = streamUrl.replace('?action=stream', '?action=snapshot');
                                    
                                    const cameraOption = `
                                        <div class="camera-option p-2" 
                                             data-url="${streamUrl}"
                                             data-flip-h="${cam.flip_horizontal}"
                                             data-flip-v="${cam.flip_vertical}"
                                        >
                                            <div class="d-flex align-items-center">
                                                <div class="me-3">
                                                    <img src="${snapshotUrl}" 
                                                         class="camera-preview"
                                                         alt="${cam.name}"
                                                         data-flip-h="${cam.flip_horizontal}"
                                                         data-flip-v="${cam.flip_vertical}"
                                                    >
                                                </div>
                                                <div>
                                                    <h6 class="mb-0">${cam.name}</h6>
                                                    <small class="text-muted">Click to select</small>
                                                </div>
                                            </div>
                                        </div>`;
                                    
                                    $cameraList.append(cameraOption);
                                });
                                
                                // Show camera selection
                                $('#camera-select').show();
                                // Update button for next step
                                $('#saveIpBtn').html('Select Camera').prop('disabled', false)
                                              .removeClass('btn-primary').addClass('btn-success');
                            } else {
                                $('#ipError').removeClass('text-success').addClass('text-danger')
                                           .text('No cameras found on this printer').show();
                            }
                        } else {
                            $('#ipError').removeClass('text-success').addClass('text-danger')
                                       .text('Error fetching camera list').show();
                        }
                    }).fail(function(error) {
                        console.error('Failed to fetch cameras:', error);
                        $('#ipError').removeClass('text-success').addClass('text-danger')
                                   .text('Could not fetch camera list from printer').show();
                    });
                } else {
                    console.log('Printer not ready');
                    $('#ipError').show().text('Printer is not ready. Please check if Klippy is connected.');
                    // Reset button
                    $('#saveIpBtn').prop('disabled', false).text('Retry Connection');
                }
            }).fail(function(error) {
                console.error('Connection failed:', error);
                $('#ipError').show().text('Could not connect to printer. Please check the IP address and ensure the printer is online.');
                // Reset button
                $('#saveIpBtn').prop('disabled', false).text('Retry Connection');
            });
        }
    });

    // Camera selection handler
    function connectCamera(selectedUrl, flipHorizontal, flipVertical) {
        // Stop any existing update interval
        if (updateInterval) {
            clearInterval(updateInterval);
            updateInterval = null;
        }

        const selectedIp = $('#printerIp').val();
        const webcamPath = selectedUrl.split(selectedIp)[1];  // Extract the path part
        
        // Update variables directly
        printerIp = selectedIp; // Update the global variable
        WebcamPath = webcamPath;
        
        // Reset flip button states first
        $('#flip-horizontal, #flip-vertical').removeClass('btn-primary').addClass('btn-secondary');
        
        // Update UI and set flip states
        const $zoomImage = $("#zoom-image");
        $zoomImage
            .attr("src", printerUrl(printerIp, WebcamPath))
            .data('flip-h', flipHorizontal)
            .data('flip-v', flipVertical);
            
        // Set initial flip states for buttons and apply transformations
        if (flipHorizontal) {
            $('#flip-horizontal').removeClass('btn-secondary').addClass('btn-primary');
            isFlippedHorizontal = true;
        }
        if (flipVertical) {
            $('#flip-vertical').removeClass('btn-secondary').addClass('btn-primary');
            isFlippedVertical = true;
        }
        // Apply the initial transform
        updateTransform();
        
        // Initialize button URLs and data attributes
        $("#home-all")
            .attr("data-url", printerUrl(printerIp, '/printer/gcode/script?script=G28'))
            .attr("data-homed", "false")
            .addClass("btn-danger").removeClass("btn-primary");
            
        $("#qgl")
            .attr("data-url", printerUrl(printerIp, '/printer/gcode/script?script=QUAD_GANTRY_LEVEL'))
            .attr("data-qgl", "false")
            .addClass("btn-danger").removeClass("btn-primary");
            
        $("#disable-motors")
            .attr("data-url", printerUrl(printerIp, '/printer/gcode/script?script=M84'))
            .attr("data-motoron", "false")
            .addClass("btn-danger").removeClass("btn-primary");
        
        // Show the camera container
        $('#camContainer').fadeIn();
        
        // Close the modal
        $('#printerModal').modal('hide');
        
        // Clear any existing position bars
        $('#BouncePositionBar, #BigPositionBar').empty();
        
        // Initialize position bars and other UI
        initializePositionBars();
        
        // Start the update cycle
        updatePage();
        getTools();
        updateInterval = setInterval(updatePage, 1000);
    }

    // Camera selection click handler
    $(document).on('click', '.camera-option', function() {
        const selectedUrl = $(this).data('url');
        const flipH = $(this).data('flip-h');
        const flipV = $(this).data('flip-v');
        
        if (selectedUrl) {
            console.log('Selected camera URL:', selectedUrl);
            console.log('Flip settings - H:', flipH, 'V:', flipV);
            
            // Update selection visual
            $('.camera-option').removeClass('selected');
            $(this).addClass('selected');
            
            // Update button state
            $('#saveIpBtn')
                .html('Connect to Camera')
                .prop('disabled', false)
                .removeClass('btn-success')
                .addClass('btn-primary')
                .off('click')
                .on('click', function() {
                    connectCamera(selectedUrl, flipH, flipV);
                });
        }
    });

    // Disconnect handler
    $('#disconnectBtn').on('click', function() {
        // Stop update interval
        if (updateInterval) {
            clearInterval(updateInterval);
            updateInterval = null;
        }

        // Reset global variables
        printerIp = '';
        WebcamPath = '/webcam?action=stream';
        path = '/webcam?action=stream';

        // Enable IP input
        $('#printerIp').prop('disabled', false);
        
        // Hide disconnect button
        $(this).hide();
        
        // Hide camera selection
        $('#camera-select').hide();
        
        // Hide camera container
        $('#camContainer').hide();
        
        // Reset button state
        $('#saveIpBtn').html('Save IP')
                       .prop('disabled', false)
                       .removeClass('btn-success btn-primary')
                       .addClass('btn-primary');
        
        // Clear error/success message
        $('#ipError').hide();
        
        // Clear camera list
        $('#cameraList').empty();

        // Clear position bars
        $('#BouncePositionBar, #BigPositionBar').empty();
    });

    // // Initialize UI components
    // $("#zoom-image").attr("src", printerUrl(printerIp, WebcamPath));
    // $("#home-all").attr("data-url", printerUrl(printerIp, '/printer/gcode/script?script=G28'));
    // $("#qgl").attr("data-url", printerUrl(printerIp, '/printer/gcode/script?script=QUAD_GANTRY_LEVEL'));
    // $("#disable-motors").attr("data-url", printerUrl(printerIp, '/printer/gcode/script?script=M84'));

    // dont think we need that just yet

    // Don't initialize anything until printer and camera are connected
});

// Initialize position bars
function initializePositionBars() {
    const bounceMove = (axis, value) => printerUrl(printerIp, '/printer/gcode/script?script=' + ComandsUrl(axis,value));
    // Clear both position bar containers
    $('#BouncePositionBar, #BigPositionBar').empty();
    const $container = $("#BouncePositionBar");
    const axes = ["X", "Y"];
    
    axes.forEach(axis => {
        const $row = $('<div class="row pb-1"></div>');
        const $toolbar = $('<div class="btn-toolbar justify-content-center" role="toolbar" aria-label="Movement Toolbar"></div>');
        const $btnGroup = $('<div class="btn-group btn-group-sm ps-5 pe-5" role="group"></div>');

        [-0.5, -0.1, -0.05, -0.01].forEach(value => {
            $('<button>', {
                type: "button",
                class: "btn btn-secondary border",
                "data-url": bounceMove(axis, value),
                text: value.toFixed(2)
            }).appendTo($btnGroup);
        });

        $('<button>', {
            type: "button",
            class: "btn btn-dark border border-dark",
            "data-url": printerUrl(printerIp, `/printer/gcode/script?script=G28${axis}`),
            id: `home-fine-${axis.toLowerCase()}`,
            text: axis
        }).appendTo($btnGroup);

        [0.01, 0.05, 0.1, 0.5].forEach(value => {
            $('<button>', {
                type: "button",
                class: "btn btn-secondary border",
                "data-url": bounceMove(axis, value),
                text: `+${value.toFixed(2)}`
            }).appendTo($btnGroup);
        });

        $toolbar.append($btnGroup);
        $row.append($toolbar);
        $container.append($row);
    });

    const $containerBigPos = $("#BigPositionBar");
    const axesBigPos = ["X", "Y", "Z"];
    
    axesBigPos.forEach(axis => {
        const $row = $('<div class="row pb-1"></div>');
        const $toolbar = $('<div class="btn-toolbar justify-content-center" role="toolbar" aria-label="Movement Toolbar"></div>');
        const $btnGroup = $('<div class="btn-group btn-group-sm ps-5 pe-5" role="group"></div>');

        const values = axis != "Z" ? [-50, -10, -5, -1] : [-25, -10, -1, -.1];
        values.forEach(value => {
            $('<button>', {
                type: "button",
                class: "btn btn-secondary border",
                "data-url": bounceMove(axis, value),
                text: value.toFixed(2)
            }).appendTo($btnGroup);
        });

        $('<button>', {
            type: "button",
            class: "btn btn-dark border border-dark",
            "data-url": printerUrl(printerIp, `/printer/gcode/script?script=G28${axis}`),
            id: `home-fine-${axis.toLowerCase()}`,
            text: axis
        }).appendTo($btnGroup);

        const reverseValues = axis != "Z" ? [50, 10, 5, 1].reverse() : [25, 10, 1, .1].reverse();
        reverseValues.forEach(value => {
            $('<button>', {
                type: "button",
                class: "btn btn-secondary border",
                "data-url": bounceMove(axis, value),
                text: `+${value.toFixed(2)}`
            }).appendTo($btnGroup);
        });

        $toolbar.append($btnGroup);
        $row.append($toolbar);
        $containerBigPos.append($row);
    });
}

// Convert Moonraker errors to readable text instead of displaying "[object Object]".
function formatMoonrakerError(xhr) {
    const formatValue = (value, seen = new WeakSet()) => {
        if (typeof value === "string") {
            const trimmed = value.trim();
            if (!trimmed) return "";
            if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
                try {
                    const parsed = JSON.parse(trimmed);
                    if (parsed && typeof parsed === "object") {
                        return formatValue(parsed, seen);
                    }
                } catch (error) {
                    // Keep non-JSON response text as-is.
                }
            }
            return trimmed;
        }
        if (value instanceof Error && value.message) return value.message;
        if (typeof value === "number" || typeof value === "boolean") return String(value);
        if (!value || typeof value !== "object" || seen.has(value)) return "";
        seen.add(value);

        for (const key of ["message", "error", "msg", "reason", "detail", "description"]) {
            if (value[key] !== undefined && value[key] !== value) {
                const nested = formatValue(value[key], seen);
                if (nested) return nested;
            }
        }
        try {
            return JSON.stringify(value);
        } catch (error) {
            return "";
        }
    };

    for (const candidate of [
        xhr?.responseJSON?.error,
        xhr?.responseJSON?.message,
        xhr?.responseJSON,
        xhr?.responseText,
        xhr?.statusText
    ]) {
        const message = formatValue(candidate);
        if (message) return message;
    }
    return "Unknown Moonraker error";
}

function measureYudxZForTool(toolNumber, $button) {
    if (window.axiscopeYudxZMeasurementInProgress) return;
    if (window.axiscopeYudxZCalibrationEnabled !== true) {
        getTools("Per-tool Z calibration is disabled in the Axiscope configuration.", "danger");
        return;
    }
    if (!Number.isInteger(toolNumber) || toolNumber < 0 || toolNumber > 7) return;
    if (toolNumber !== 0 && window.axiscopeYudxZReferenceAvailable !== true) {
        getTools("Measure the T0 Z reference first. No movement was issued.", "danger");
        return;
    }

    window.axiscopeYudxZMeasurementInProgress = true;
    $("#tool-list button").prop("disabled", true).addClass("disabled");
    $(".yudx-z-measure-btn").prop("disabled", true);
    if ($button && $button.length) $button.text("CHECKING …");

    const finish = (message, type) => {
        window.axiscopeYudxZMeasurementInProgress = false;
        getTools(message, type);
    };
    const failBeforeMove = message => finish(message, "danger");
    const failAfterMove = (stage, error) => {
        const detail = formatMoonrakerError(error);
        finish("T" + toolNumber + " Z measurement failed during " + stage + ". " +
          "No automatic recovery movement was issued. Check the actual toolhead position and sensor before continuing. " +
          "Error: " + detail, "danger");
    };

    $.get(printerUrl(printerIp, "/printer/objects/query?print_stats&toolhead&axiscope"))
      .done(function(data) {
        const status = data.result?.status || {};
        const axiscope = status.axiscope || {};
        const printState = status.print_stats?.state;
        const idleStates = ["standby", "complete", "cancelled", "error"];

        if (!idleStates.includes(printState)) {
            failBeforeMove("T" + toolNumber + " Z measurement blocked: printer state is " +
              String(printState || "unknown") + ". No movement was issued.");
            return;
        }
        if (String(status.toolhead?.homed_axes || "") !== "xyz") {
            failBeforeMove("T" + toolNumber + " Z measurement blocked: XYZ must be homed. No movement was issued.");
            return;
        }
        if (axiscope.yudx_mode !== true || axiscope.yudx_z_calibration_enabled !== true) {
            failBeforeMove("T" + toolNumber + " Z measurement blocked: YUDX Z calibration is not enabled. No movement was issued.");
            return;
        }
        if (axiscope.yudx_tool_state !== "mounted"
            || Number(axiscope.active_tool_number ?? -1) !== toolNumber) {
            failBeforeMove("T" + toolNumber + " Z measurement blocked: the requested tool is not confirmed as mounted by the Hall sensors. No movement was issued.");
            return;
        }
        if (axiscope.has_probe !== true) {
            failBeforeMove("T" + toolNumber + " Z measurement blocked: Axiscope has no configured probe input (check the PA0 pin setting). No movement was issued.");
            return;
        }
        const sensorPosition = [axiscope.endstop_x, axiscope.endstop_y, axiscope.endstop_z];
        if (!sensorPosition.every(value => value !== null && value !== undefined
            && Number.isFinite(Number(value)))) {
            failBeforeMove("T" + toolNumber + " Z measurement blocked: the Z sensor position is not fully configured in Axiscope. No movement was issued.");
            return;
        }
        if (toolNumber !== 0) {
            const reference = axiscope.probe_results?.["0"]?.z_trigger;
            if (reference === null || reference === undefined || !Number.isFinite(Number(reference))) {
                failBeforeMove("T0 Z reference is not available in the current Klipper session. Measure T0 first. No movement was issued.");
                return;
            }
        }

        // Use the backend's complete calibration command. It records the
        // camera-centering position, moves to the switch, probes, and returns
        // to that exact position on success. Calling MOVE_TO_ZSWITCH and
        // PROBE_ZSWITCH separately bypasses the camera-return sequence.
        if ($button && $button.length) $button.text("CALIBRATING …");
        const calibrateUrl = printerUrl(printerIp,
          "/printer/gcode/script?script=" + encodeURIComponent("CALIBRATE_Z_OFFSET"));
        $.get(calibrateUrl)
          .done(function() {
            finish("T" + toolNumber + " Z measurement completed. Axiscope returned to the saved camera position. The measured delta can be saved with the XY offsets.", "success");
          })
          .fail(error => failAfterMove("Z calibration and camera return", error));
      })
      .fail(function(error) {
        failBeforeMove("T" + toolNumber + " Z measurement blocked: printer state and Hall sensors could not be verified. No movement was issued. Error: " +
          formatMoonrakerError(error));
      });
}

// Button click handlers
$(document).on("click", "button", function(e) {
    if ($(this).data("url")) {
        const url = $(this).data("url");
        $.get(url, function(data){
            // TODO check if it worked
        });
    } else if ($(this).data("axis")){
        const tool = Number($(this).data("tool"));
        const axis = $(this).data("axis");
        // Fetch a fresh physical machine position. The visible position
        // fields are G-code coordinates and must not be used for calibration.
        $.get(printerUrl(printerIp, "/printer/objects/query?toolhead"))
          .done(function(data) {
            const position = data.result?.status?.toolhead?.position;
            if (!Array.isArray(position) || position.length < 3 ||
                !position.slice(0, 3).every(value => Number.isFinite(Number(value)))) {
              console.error("Could not capture a valid physical machine position for T" + tool);
              return;
            }
            const machinePosition = {
              x: Number(position[0]),
              y: Number(position[1]),
              z: Number(position[2])
            };
            window.axiscopeMachinePosition = { ...machinePosition, updatedAt: Date.now() };
            $("input[name=T"+tool+"-"+axis+"-pos]").val(machinePosition[axis].toFixed(3));
            if (window.axiscopeYudxMode &&
                !saveYudxToolCameraPosition(tool, machinePosition)) {
              console.error("Could not persist T" + tool + " camera machine position.");
              return;
            }
            updateOffset(tool, axis);
          })
          .fail(error => console.error("Failed to capture machine position for T" + tool + ":", error));
    } else if ($(this).hasClass("yudx-z-measure-btn")) {
        const toolNumber = Number($(this).data("tool"));
        measureYudxZForTool(toolNumber, $(this));
    } else if ($(this).hasClass("capture-camera-position")) {
        // Only T0 may capture the shared camera reference and its live G-code origin.
        const tool = Number($(this).data("tool"));
        const $button = $(this);
        if (tool !== 0) return;
        $.get(printerUrl(printerIp, "/printer/objects/query?toolhead&axiscope"))
          .done(function(data) {
            const position = data.result?.status?.toolhead?.position;
            const axiscope = data.result?.status?.axiscope;
            const referenceOrigin = axiscope?.tool_offsets?.["0"];
            if (!Array.isArray(position) || position.length < 3 ||
                !position.slice(0, 3).every(value => Number.isFinite(Number(value))) ||
                !referenceOrigin ||
                !["gcode_x_offset", "gcode_y_offset", "gcode_z_offset"].every(
                  key => Number.isFinite(Number(referenceOrigin[key])))) {
              console.error("Could not capture a valid T0 camera reference and G-code origin.");
              return;
            }
            const machinePosition = {
              x: Number(position[0]), y: Number(position[1]), z: Number(position[2])
            };
            if (!saveYudxCameraReference(machinePosition, {
              x: Number(referenceOrigin.gcode_x_offset),
              y: Number(referenceOrigin.gcode_y_offset),
              z: Number(referenceOrigin.gcode_z_offset)
            })) {
              console.error("Could not persist the shared T0 camera reference and offsets.");
              return;
            }
            const $card = $button.closest(".list-group-item");
            ["x", "y", "z"].forEach(axis => {
              const displayedValue = machinePosition[axis] - Number(referenceOrigin[
                axis === "x" ? "gcode_x_offset" :
                axis === "y" ? "gcode_y_offset" : "gcode_z_offset"
              ]);
              $card.find('span[data-axis="' + axis + '"]').find(">:first-child")
                .text(displayedValue.toFixed(3));
              $("#captured-" + axis).find(">:first-child")
                .text(displayedValue.toFixed(3));
            });
            console.info("Saved shared T0 camera reference:", machinePosition);
          })
          .fail(error => console.error("Failed to capture shared T0 camera reference:", error));
    } else if ($(this).is("#toolchange")) {
        if (axiscopeToolChangeInProgress) return;

        axiscopeToolChangeInProgress = true;
        window.axiscopeToolChangeInProgress = true;
        window.axiscopeToolChangeGeneration =
            (window.axiscopeToolChangeGeneration || 0) + 1;
        $("#tool-list button[id='toolchange']")
            .prop("disabled", true)
            .addClass("disabled");

        const tool = $(this).data("tool");
        const statusUrl = printerUrl(printerIp, "/printer/objects/query?axiscope");

        // Complete the physical tool change first, then verify the requested
        // tool with the Hall sensors before commanding its own camera position.
        console.info("[Axiscope] T" + tool + ": starting physical tool pickup.");
        $.get(toolChangeURL(tool))
            .done(function() {
                console.info("[Axiscope] T" + tool + ": physical pickup request completed.");
                if (!window.axiscopeYudxMode) {
                    finishToolChangeSuccess(tool);
                    return;
                }

                console.info("[Axiscope] T" + tool + ": checking Hall-sensor status.");
                $.get(statusUrl)
                    .done(function(statusData) {
                        const axiscope = statusData.result?.status?.axiscope || {};
                        console.info("[Axiscope] T" + tool + ": Hall status =", {
                            state: axiscope.yudx_tool_state,
                            activeTool: axiscope.active_tool_number
                        });
                        if (axiscope.yudx_tool_state !== "mounted" ||
                            Number(axiscope.active_tool_number ?? -1) !== Number(tool)) {
                            finishToolChangeBlocked(
                                "The physical tool change completed, but Hall sensors do not confirm T" +
                                tool + ". Camera return was not started."
                            );
                            return;
                        }

                        let returnUrl;
                        try {
                            returnUrl = toolChangeURL(tool, true);
                        } catch (error) {
                            finishToolChangeBlocked(
                                "The tool is mounted, but camera return was not started: " +
                                (error.message || String(error))
                            );
                            return;
                        }

                        console.info("[Axiscope] T" + tool + ": sending camera-return command.");
                        $.get(returnUrl)
                            .done(function() {
                                console.info("[Axiscope] T" + tool + ": camera-return command completed.");
                                finishToolChangeSuccess(tool);
                            })
                            .fail(function(xhr) {
                                console.error("[Axiscope] T" + tool + ": camera-return request failed.", formatMoonrakerError(xhr));
                                finishToolChangeFailure(tool, xhr);
                            });
                    })
                    .fail(function(xhr) {
                        finishToolChangeBlocked(
                            "The tool is mounted, but its Hall-sensor state could not be verified. " +
                            "Camera return was not started. " + formatMoonrakerError(xhr)
                        );
                    });
            })
            .fail(function(xhr) {
                finishToolChangeFailure(tool, xhr);
            });

        function finishToolChangeSuccess(toolNumber) {
            window.axiscopeToolChangeGeneration =
                (window.axiscopeToolChangeGeneration || 0) + 1;
            axiscopeToolChangeInProgress = false;
            window.axiscopeToolChangeInProgress = false;
            getTools("Tool T" + toolNumber + " successfully selected and returned to camera position.", "success");
        }

        function finishToolChangeBlocked(message) {
            window.axiscopeToolChangeGeneration =
                (window.axiscopeToolChangeGeneration || 0) + 1;
            axiscopeToolChangeInProgress = false;
            window.axiscopeToolChangeInProgress = false;
            getTools(message, "danger");
        }

        function finishToolChangeFailure(toolNumber, xhr) {
            window.axiscopeToolChangeGeneration =
                (window.axiscopeToolChangeGeneration || 0) + 1;
            axiscopeToolChangeInProgress = false;
            window.axiscopeToolChangeInProgress = false;
            const detail = formatMoonrakerError(xhr);
            console.error("Tool change to T" + toolNumber + " failed:", detail);
            const message = "Tool change to T" + toolNumber + " failed: " + detail;
            if (window.axiscopeYudxMode) {
                getTools(message, "danger");
            } else {
                getTools();
                window.alert(message);
            }
        }
    }
});

// Input change handlers
$(document).on("change", "input[type=number]", function(e) {
    const tool = $(this).data("tool");
    const axis = $(this).data("axis");
    updateOffset(tool, axis);
});