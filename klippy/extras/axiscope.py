
import os
import ast
import math

class Axiscope:
    def __init__(self, config):
        self.printer       = config.get_printer()
        self.gcode         = self.printer.lookup_object('gcode')
        self.gcode_move = self.printer.load_object(config, 'gcode_move')

        self.x_pos         = config.getfloat('zswitch_x_pos', None)
        self.y_pos         = config.getfloat('zswitch_y_pos', None)
        self.z_pos         = config.getfloat('zswitch_z_pos', None)
        self.lift_z        = config.getfloat('lift_z'       , 1)
        self.move_speed    = config.getint('move_speed'  , 60)
        self.z_move_speed  = config.getint('z_move_speed', 120)
        self.samples       = config.getint('samples'     , 10)

        self.pin              = config.get('pin'             , None)
        self.config_file_path = config.get('config_file_path', None)

        # Optional LED PWM pin (e.g. Ember Prototype V2 camera LED)
        self.led_pwm_pin = config.get('led_pwm_pin', None)
        if self.led_pwm_pin is not None:
            from . import output_pin
            ppins = self.printer.lookup_object('pins')
            self.led_mcu_pin = ppins.setup_pin('pwm', self.led_pwm_pin)
            max_duration = self.led_mcu_pin.get_mcu().max_nominal_duration()
            led_pwm_cycle_time = config.getfloat('led_pwm_cycle_time', 0.010,
                                                  above=0., maxval=max_duration)
            self.led_mcu_pin.setup_cycle_time(led_pwm_cycle_time)
            self.led_mcu_pin.setup_max_duration(0.)
            self.led_value = config.getfloat('led_pwm_initial_value', 0.,
                                              minval=0., maxval=1.)
            self.led_mcu_pin.setup_start_value(self.led_value, 0.)
            self.led_gcrq = output_pin.GCodeRequestQueue(
                config, self.led_mcu_pin.get_mcu(), self._set_led_pin)
        else:
            self.led_mcu_pin = None
            self.led_value = 0.
        
        # Load gcode_macro module for template support
        self.gcode_macro = self.printer.load_object(config, 'gcode_macro')
        
        # Custom gcode macros
        self.start_gcode = self.gcode_macro.load_template(config, 'start_gcode', '')
        self.before_pickup_gcode = self.gcode_macro.load_template(config, 'before_pickup_gcode', '')
        self.after_pickup_gcode = self.gcode_macro.load_template(config, 'after_pickup_gcode', '')
        self.finish_gcode = self.gcode_macro.load_template(config, 'finish_gcode', '')

        self.has_cfg_data     = False
        self.probe_results = {}
        self.calibration_state = 'idle'
        self.calibration_error = None

        # Check for tools_calibrate conflict
        if config.has_section('tools_calibrate'):
            raise config.error(
                "Cannot use [axiscope] when [tools_calibrate] is also configured. "
                "Both modules conflict with each other. "
                "Please use only one: either [axiscope] or [tools_calibrate]."
            )

        #setup endstop in query_endstops if pin is set
        if self.pin is not None:
            from . import tools_calibrate
            self.probe_multi_axis = tools_calibrate.PrinterProbeMultiAxis(
                config,
                tools_calibrate.ProbeEndstopWrapper(config, 'x'),
                tools_calibrate.ProbeEndstopWrapper(config, 'y'),
                tools_calibrate.ProbeEndstopWrapper(config, 'z')
            )
            query_endstops = self.printer.load_object(config, 'query_endstops')
            query_endstops.register_endstop(self.probe_multi_axis.mcu_probe[-1].mcu_endstop, "Axiscope")
        else:
            self.probe_multi_axis = None

        # Tool backend: preserve Viesturz as default; YUDX uses existing macros and Hall sensors.
        self.yudx_mode = config.getboolean('yudx_mode', False)
        self.yudx_tool_numbers = [int(x.strip()) for x in
                                  config.get('yudx_tool_numbers', '0,1,2,3,4,5,6,7').split(',')
                                  if x.strip()]
        self.yudx_tool_select_gcode = config.get(
            'yudx_tool_select_gcode', 'TOOL_SELECT TOOL={tool}')
        self.yudx_carriage_sensor = config.get('yudx_carriage_sensor', 'tool_present')
        self.yudx_dock_sensor_prefix = config.get('yudx_dock_sensor_prefix', 'tool')
        self.yudx_dock_sensor_suffix = config.get('yudx_dock_sensor_suffix', '_docked')
        # Automatic YUDX Z calibration is enabled by default. It can still be
        # explicitly disabled in the machine config with yudx_enable_z_calibration: False.
        self.yudx_enable_z_calibration = config.getboolean('yudx_enable_z_calibration', True)
        if self.yudx_mode:
            if (not self.yudx_tool_numbers
                    or any(number < 0 for number in self.yudx_tool_numbers)
                    or len(set(self.yudx_tool_numbers)) != len(self.yudx_tool_numbers)):
                raise config.error(
                    "yudx_tool_numbers must contain unique, non-negative tool numbers."
                )
            if 0 not in self.yudx_tool_numbers:
                raise config.error(
                    "yudx_tool_numbers must include tool 0 (T0 is the XY/Z reference tool)."
                )
            self.toolchanger = None
        else:
            self.toolchanger = self.printer.load_object(config, 'toolchanger')

        self.printer.register_event_handler("klippy:connect", self.handle_connect)

        #register gcode commands
        self.gcode.register_command('MOVE_TO_ZSWITCH', self.cmd_MOVE_TO_ZSWITCH, desc=self.cmd_MOVE_TO_ZSWITCH_help)
        self.gcode.register_command('PROBE_ZSWITCH',   self.cmd_PROBE_ZSWITCH, desc=self.cmd_PROBE_ZSWITCH_help)
        self.gcode.register_command('CALIBRATE_ALL_Z_OFFSETS',   self.cmd_CALIBRATE_ALL_Z_OFFSETS, desc=self.cmd_CALIBRATE_ALL_Z_OFFSETS_help)
        self.gcode.register_command('CALIBRATE_Z_OFFSET', self.cmd_CALIBRATE_Z_OFFSET, desc=self.cmd_CALIBRATE_Z_OFFSET_help)
        self.gcode.register_command('AXISCOPE_SELECT_TOOL', self.cmd_AXISCOPE_SELECT_TOOL, desc="Select a YUDX tool with Hall-sensor validation")

        self.gcode.register_command('AXISCOPE_START_GCODE', self.cmd_AXISCOPE_START_GCODE, desc="Execute the Axiscope start G-code macro")
        self.gcode.register_command('AXISCOPE_BEFORE_PICKUP_GCODE', self.cmd_AXISCOPE_BEFORE_PICKUP_GCODE, desc="Execute the Axiscope before pickup G-code macro")
        self.gcode.register_command('AXISCOPE_AFTER_PICKUP_GCODE', self.cmd_AXISCOPE_AFTER_PICKUP_GCODE, desc="Execute the Axiscope after pickup G-code macro")
        self.gcode.register_command('AXISCOPE_FINISH_GCODE', self.cmd_AXISCOPE_FINISH_GCODE, desc="Execute the Axiscope finish G-code macro")
        self.gcode.register_command('AXISCOPE_SAVE_TOOL_OFFSET',          self.cmd_AXISCOPE_SAVE_TOOL_OFFSET,          desc=self.cmd_AXISCOPE_SAVE_TOOL_OFFSET_help)
        self.gcode.register_command('AXISCOPE_SAVE_MULTIPLE_TOOL_OFFSETS', self.cmd_AXISCOPE_SAVE_MULTIPLE_TOOL_OFFSETS, desc=self.cmd_AXISCOPE_SAVE_MULTIPLE_TOOL_OFFSETS_help)
        self.gcode.register_command('AXISCOPE_SET_ENDSTOP_POSITION', self.cmd_AXISCOPE_SET_ENDSTOP_POSITION, desc=self.cmd_AXISCOPE_SET_ENDSTOP_POSITION_help)
        self.gcode.register_command('AXISCOPE_MOVE_TO_CAMERA', self.cmd_AXISCOPE_MOVE_TO_CAMERA, desc=self.cmd_AXISCOPE_MOVE_TO_CAMERA_help)
        self.gcode.register_command('AXISCOPE_SET_LED', self.cmd_AXISCOPE_SET_LED, desc=self.cmd_AXISCOPE_SET_LED_help)

    def handle_connect(self):
        if self.config_file_path is not None:
            expanded_path = os.path.expanduser(self.config_file_path)
            self.config_file_path = expanded_path
            
            if os.path.exists(self.config_file_path):
                self.has_cfg_data = True
                self.gcode.respond_info("Axiscope config file found (%s)." % self.config_file_path)
                self.gcode.respond_info("--Axiscope Loaded--")
            else:
                self.gcode.respond_info("Could not find Axiscope config file (%s)" % self.config_file_path)
                self.gcode.respond_info("Note: You can use ~ for home directory, e.g., ~/printer_data/config/axiscope.offsets")

        else:
            self.gcode.respond_info("Axiscope is missing config file location (config_file_path). You will need to update your tool offsets manually.")
            self.gcode.respond_info("You can set config_file_path: ~/printer_data/config/axiscope.offsets in your [axiscope] section.")


    def get_status(self, eventtime):
        yudx_state = self.get_yudx_tool_state() if self.yudx_mode else None
        active_tool = (yudx_state['tool_number']
                       if yudx_state and yudx_state['state'] == 'mounted' else -1)
        tool_offsets = {}
        z_offset_base = None
        if self.yudx_mode:
            # The common YUDX Z baseline belongs to Klipper's offset macro.
            # Expose its live variable so Axiscope never assumes a fixed value.
            offset_macro = self.printer.lookup_object('gcode_macro _TOOL_SET_OFFSET', None)
            if offset_macro is not None:
                try:
                    macro_status = offset_macro.get_status(eventtime)
                    candidate = macro_status.get('z_offset_base',
                                                 macro_status.get('variable_z_offset_base'))
                    candidate = float(candidate)
                    if math.isfinite(candidate):
                        z_offset_base = candidate
                except (TypeError, ValueError, AttributeError):
                    # Missing/invalid baseline stays unknown; the UI must not guess.
                    z_offset_base = None
            # YUDX applies the selected tool's XYZ correction through
            # SET_GCODE_OFFSET in _TOOL_SET_OFFSET. Klipper exposes the
            # currently active absolute offset as gcode_move.homing_origin.
            # Only the mounted tool can be reported reliably; offsets for
            # other tools remain unknown until each one is selected.
            tool_offsets = {
                str(number): {'gcode_x_offset': None, 'gcode_y_offset': None, 'gcode_z_offset': None}
                for number in self.yudx_tool_numbers
            }
            if active_tool >= 0:
                try:
                    move_status = self.gcode_move.get_status(eventtime)
                    origin = move_status.get('homing_origin')
                    if origin is not None and len(origin) >= 3:
                        x_offset = float(origin[0])
                        y_offset = float(origin[1])
                        z_offset = float(origin[2])
                        if all(math.isfinite(value) for value in
                               (x_offset, y_offset, z_offset)):
                            tool_offsets[str(active_tool)] = {
                                'gcode_x_offset': x_offset,
                                'gcode_y_offset': y_offset,
                                'gcode_z_offset': z_offset,
                            }
                except (TypeError, ValueError, IndexError, KeyError):
                    # Keep offsets unknown if Klipper status is unavailable or invalid.
                    pass
        return {
            'probe_results':   self.probe_results,
            'calibration_state': self.calibration_state,
            'calibration_error': self.calibration_error,
            'can_save_config': self.has_cfg_data is not False,
            'has_probe': self.probe_multi_axis is not None,
            'endstop_x':       self.x_pos,
            'endstop_y':       self.y_pos,
            'endstop_z':       self.z_pos,
            'has_led':         self.led_mcu_pin is not None,
            'led_value':       self.led_value,
            'yudx_mode':       self.yudx_mode,
            'tool_numbers':    self.yudx_tool_numbers if self.yudx_mode else [],
            'tool_names':      [f'T{x}' for x in self.yudx_tool_numbers] if self.yudx_mode else [],
            'tool_number':     active_tool if self.yudx_mode else None,
            'active_tool_number': active_tool if self.yudx_mode else None,
            'yudx_tool_state': yudx_state['state'] if yudx_state else None,
            'yudx_tool_state_reason': yudx_state['reason'] if yudx_state else None,
            'yudx_z_calibration_enabled': self.yudx_enable_z_calibration if self.yudx_mode else True,
            'z_offset_base': z_offset_base,
            'tool_offsets':    tool_offsets,
        }

    def _get_button_state(self, button_name):
        obj = self.printer.lookup_object('gcode_button ' + button_name)
        status = obj.get_status(self.printer.get_reactor().monotonic())
        return status.get('state')

    def get_yudx_tool_state(self):
        """Return empty, mounted, inconsistent, or sensor_error for YUDX sensors."""
        try:
            carriage = self._get_button_state(self.yudx_carriage_sensor)
            dock_states = {
                number: self._get_button_state(
                    f'{self.yudx_dock_sensor_prefix}{number}{self.yudx_dock_sensor_suffix}')
                for number in self.yudx_tool_numbers
            }
        except Exception as e:
            return {'state': 'sensor_error', 'tool_number': None, 'reason': str(e)}

        states = [carriage] + list(dock_states.values())
        if any(state not in ('PRESSED', 'RELEASED') for state in states):
            return {'state': 'sensor_error', 'tool_number': None,
                    'reason': 'One or more Hall sensors returned an unknown state.'}

        released_docks = [number for number, state in dock_states.items()
                          if state == 'RELEASED']
        if carriage == 'RELEASED' and not released_docks:
            return {'state': 'empty', 'tool_number': None, 'reason': None}
        if carriage == 'PRESSED' and len(released_docks) == 1:
            return {'state': 'mounted', 'tool_number': released_docks[0], 'reason': None}

        return {'state': 'inconsistent', 'tool_number': None,
                'reason': 'Carriage and dock Hall sensors do not describe one valid tool state.'}

    def get_active_tool_number(self):
        """Return the mounted YUDX tool, or -1 when no unambiguous tool is mounted."""
        if not self.yudx_mode:
            active = self.toolchanger.active_tool
            return active.tool_number if active is not None else -1
        state = self.get_yudx_tool_state()
        return state['tool_number'] if state['state'] == 'mounted' else -1

    def _require_valid_yudx_state(self, gcmd, require_mounted=False):
        if not self.yudx_mode:
            return True
        state = self.get_yudx_tool_state()
        if state['state'] == 'sensor_error':
            gcmd.respond_error('YUDX Hall sensor error: %s' % state['reason'])
            return False
        if state['state'] == 'inconsistent':
            gcmd.respond_error('YUDX Hall sensor state is inconsistent: %s' % state['reason'])
            return False
        if require_mounted and state['state'] != 'mounted':
            gcmd.respond_error('A YUDX tool must be mounted before this operation.')
            return False
        return True

    def _run_tool_select(self, tool_number):
        if tool_number not in self.yudx_tool_numbers:
            raise self.printer.command_error("Unknown YUDX tool number %s" % tool_number)
        state = self.get_yudx_tool_state()
        if state['state'] not in ('empty', 'mounted'):
            raise self.printer.command_error(
                'Refusing YUDX tool selection because Hall sensor state is %s: %s'
                % (state['state'], state['reason'] or 'no valid tool state'))
        self.gcode.run_script_from_command(
            self.yudx_tool_select_gcode.format(tool=tool_number))

    def cmd_AXISCOPE_SELECT_TOOL(self, gcmd):
        """Select a YUDX tool through the configured macro and verify the Hall sensors."""
        if not self.yudx_mode:
            raise self.printer.command_error(
                'AXISCOPE_SELECT_TOOL is only available when yudx_mode is enabled.')
        tool_number = gcmd.get_int('TOOL')
        self._run_tool_select(tool_number)
        selected = self.get_yudx_tool_state()
        if selected['state'] == 'sensor_error':
            raise self.printer.command_error(
                'YUDX Hall sensor error after selecting T%s: %s'
                % (tool_number, selected['reason'] or 'unknown sensor error'))
        if selected['state'] == 'inconsistent':
            raise self.printer.command_error(
                'YUDX Hall sensor state is inconsistent after selecting T%s: %s'
                % (tool_number, selected['reason'] or 'unknown sensor state'))
        if selected['state'] == 'empty':
            raise self.printer.command_error(
                'YUDX tool T%s was not detected as mounted after TOOL_SELECT.'
                % tool_number)
        if selected['tool_number'] != tool_number:
            raise self.printer.command_error(
                'YUDX detected T%s after T%s was requested.'
                % (selected['tool_number'], tool_number))
        gcmd.respond_info('YUDX tool T%s selected and confirmed by Hall sensors.' % tool_number)

    def _set_led_pin(self, print_time, value):
        if value == self.led_value:
            return "discard", 0.
        self.led_value = value
        self.led_mcu_pin.set_pwm(print_time, value)
        
    def run_gcode(self, name, template, extra_context):
        """Run gcode with template expansion and context"""
        curtime = self.printer.get_reactor().monotonic()
        if self.yudx_mode:
            active_number = self.get_active_tool_number()
            tool_context = {'name': f'T{active_number}', 'tool_number': active_number,
                            'active': active_number >= 0} if active_number >= 0 else {}
            toolchanger_context = {
                'tool_number': active_number,
                'tool_numbers': self.yudx_tool_numbers,
                'tool_names': [f'T{x}' for x in self.yudx_tool_numbers],
                'status': 'ready'
            }
        else:
            active_tool = self.toolchanger.active_tool
            tool_context = active_tool.get_status(curtime) if active_tool else {}
            toolchanger_context = self.toolchanger.get_status(curtime)
        context = {
            **template.create_template_context(),
            'tool': tool_context,
            'toolchanger': toolchanger_context,
            'axiscope': self.get_status(curtime),
            **extra_context,
        }
        template.run_gcode_from_command(context)


    def is_homed(self):
        toolhead   = self.printer.lookup_object('toolhead')
        ctime      = self.printer.get_reactor().monotonic()
        homed_axes = toolhead.get_kinematics().get_status(ctime)['homed_axes']

        return all(x in homed_axes for x in 'xyz')


    def has_switch_pos(self):
        return all(x is not None for x in [self.x_pos, self.y_pos, self.z_pos])

    def update_tool_offsets(self, cfg_data, tool_name, offsets):
        axis          = "xyz" if len(offsets) == 3 else "xy"
        section_name  = "[%s]" % tool_name
        section_start = None
        section_end   = None
        new_section   = None

        for i, line in enumerate(cfg_data):
            stripped_line = line.lstrip()
            if stripped_line.startswith(section_name):
                section_start = i+1
            
            elif section_start is not None:
                if stripped_line.startswith('['):
                    section_end = i-1
                    break

        for i, a in enumerate(axis):
            offset_name   = "gcode_%s_offset" % a
            offset_value  = offsets[i]
            offset_string = "%s: %.3f\n" % (offset_name, offset_value)

            if section_start is not None:
                if section_end is not None:
                    section_lines = cfg_data[section_start:section_end+1]
                else:
                    section_lines = cfg_data[section_start:]

                for line in section_lines:
                    stripped_line = line.lstrip()

                    if stripped_line.startswith(offset_name):
                        cfg_index = cfg_data.index(line)
                        cfg_data[cfg_index] = offset_string

            else:
                if new_section is not None:
                    new_section.append(offset_string)
                else:
                    new_section = ["\n", section_name+"\n", offset_string]

        if new_section is not None:
            new_section.append("\n")
            no_touch_index = None

            if self.config_file_path.endswith('printer.cfg'):
                for line in cfg_data:
                    if line.lstrip().startswith('#*#'):
                        no_touch_index = cfg_data.index(line)
                        break

            if no_touch_index is not None:
                cfg_data = cfg_data[:no_touch_index] + ["\n"] + new_section + cfg_data[no_touch_index:]

            else:
                cfg_data = cfg_data + ["\n"] + new_section
        
        return cfg_data

    cmd_MOVE_TO_ZSWITCH_help = "Move the toolhead over the Z switch"

    def cmd_MOVE_TO_ZSWITCH(self, gcmd):
        if not self._require_valid_yudx_state(gcmd, require_mounted=True):
            return
        if not self.is_homed():
            gcmd.respond_info('Must home first.')
            return

        if not self.has_switch_pos():
            gcmd.respond_error('Z switch positions are not valid.')
            return

        gcmd.respond_info('Moving to Z Switch')

        toolhead = self.printer.lookup_object('toolhead')
        toolhead.wait_moves()

        # Switch coordinates are MACHINE coordinates.
        # manual_move is independent of G90/G91.
        current_pos = toolhead.get_position()
        target_x = self.x_pos
        target_y = self.y_pos
        target_z = self.z_pos + self.lift_z

        # Raise to safe height before horizontal travel.
        safe_z = max(current_pos[2], target_z)
        if current_pos[2] < safe_z - 0.001:
            toolhead.manual_move([None, None, safe_z], self.z_move_speed)
            toolhead.wait_moves()

        toolhead.manual_move([target_x, target_y, None], self.move_speed)
        toolhead.wait_moves()

        if safe_z > target_z + 0.001:
            toolhead.manual_move([None, None, target_z], self.z_move_speed)
            toolhead.wait_moves()


    cmd_PROBE_ZSWITCH_help = "Probe the Z switch to determine offset."

    def cmd_PROBE_ZSWITCH(self, gcmd):
        if self.probe_multi_axis is None:
            gcmd.respond_error('Z probing requires the Axiscope probe pin configuration.')
            return
        if not self._require_valid_yudx_state(gcmd, require_mounted=True):
            return
        toolhead  = self.printer.lookup_object('toolhead')
        active_tool_number = self.get_active_tool_number()
        if active_tool_number < 0:
            gcmd.respond_error('No unambiguously mounted tool detected.')
            return
        tool_no   = str(active_tool_number)
        start_pos = toolhead.get_position()
        z_result  = self.probe_multi_axis.run_probe("z-", gcmd, speed_ratio=0.5, max_distance=10.0, samples=self.samples)[2]
        
        self.reactor = self.printer.get_reactor()
        measured_time = self.reactor.monotonic()

        if tool_no == "0":
            self.probe_results[tool_no] = {'z_trigger': z_result, 'z_offset': 0, 'last_run': measured_time}

        elif "0" in self.probe_results:
            z_offset = z_result - self.probe_results["0"]['z_trigger']

            self.probe_results[tool_no] = {
                'z_trigger': z_result, 
                'z_offset': z_offset,
                'last_run': measured_time
            }

        else:
            self.probe_results[tool_no] = {'z_trigger': z_result, 'z_offset': None, 'last_run': measured_time}


        toolhead.move(start_pos, self.z_move_speed)
        toolhead.wait_moves()

        return


    cmd_CALIBRATE_ALL_Z_OFFSETS_help = "Probe the Z switch for each tool to determine offset."

    def cmd_CALIBRATE_ALL_Z_OFFSETS(self, gcmd):
        if self.yudx_mode:
            gcmd.respond_error(
                'YUDX Z calibration is performed one mounted tool at a time. '
                'Use the Measure Z button in the active tool row. '
                'The automatic all-tools tool-change sequence is disabled in YUDX mode.'
            )
            return

        if self.calibration_state == 'running':
            gcmd.respond_error('Axiscope calibration is already running.')
            return

        if self.yudx_mode and not self.yudx_enable_z_calibration:
            gcmd.respond_error(
                'YUDX automatic Z calibration is disabled in the Axiscope configuration. '
                'Set yudx_enable_z_calibration: True to enable the T0-T7 sequence.'
            )
            return

        if not self.is_homed():
            gcmd.respond_info('Must home first.')
            return
        if self.probe_multi_axis is None:
            gcmd.respond_error('Z calibration requires the Axiscope probe pin configuration.')
            return

        toolhead = self.printer.lookup_object('toolhead')
        tool_numbers = self.yudx_tool_numbers if self.yudx_mode else self.toolchanger.tool_numbers
        if not tool_numbers:
            gcmd.respond_error('No tools are configured for calibration.')
            return
        if self.yudx_mode and 0 not in tool_numbers:
            gcmd.respond_error('YUDX calibration requires tool 0 as the reference tool.')
            return

        # Refuse to start a motion sequence if the YUDX sensors do not
        # describe a valid empty or mounted state.
        if not self._require_valid_yudx_state(gcmd):
            return

        # T0 is the reference measurement for every YUDX Z delta.
        # Always measure it first, regardless of the configured tool order.
        calibration_tool_numbers = list(tool_numbers)
        if self.yudx_mode:
            calibration_tool_numbers = [0] + [
                number for number in calibration_tool_numbers if number != 0
            ]

        # Do not mix results from a previous calibration run with this run.
        self.probe_results = {}
        self.calibration_state = 'running'
        self.calibration_error = None
        try:
            self.cmd_AXISCOPE_START_GCODE(gcmd)

            for tool_no in calibration_tool_numbers:
                self.cmd_AXISCOPE_BEFORE_PICKUP_GCODE(gcmd)
                if self.yudx_mode:
                    self._run_tool_select(tool_no)
                    selected = self.get_yudx_tool_state()
                    if selected['state'] != 'mounted' or selected['tool_number'] != tool_no:
                        raise self.printer.command_error(
                            'YUDX did not confirm that T%s is mounted after TOOL_SELECT.'
                            % tool_no)
                else:
                    self.gcode.run_script_from_command('T%i' % tool_no)
                self.cmd_AXISCOPE_AFTER_PICKUP_GCODE(gcmd)

                self.gcode.run_script_from_command('MOVE_TO_ZSWITCH')
                self.gcode.run_script_from_command('PROBE_ZSWITCH SAMPLES=%i' % self.samples)

            if self.yudx_mode:
                self._run_tool_select(0)
                selected = self.get_yudx_tool_state()
                if selected['state'] != 'mounted' or selected['tool_number'] != 0:
                    raise self.printer.command_error(
                        'YUDX did not confirm that reference tool T0 is mounted.')
            else:
                self.gcode.run_script_from_command('T0')

            toolhead.wait_moves()

            for tool_no in self.probe_results:
                if tool_no != "0":
                    gcmd.respond_info('T%s gcode_z_offset: %.3f'
                                      % (tool_no, self.probe_results[tool_no]['z_offset']))

            self.cmd_AXISCOPE_FINISH_GCODE(gcmd)
            self.calibration_state = 'completed'
        except Exception as e:
            # Do not attempt an automatic tool change or recovery move here:
            # after an interrupted pickup/drop, the physical state is unknown.
            self.calibration_state = 'failed'
            self.calibration_error = str(e)
            gcmd.respond_error(
                'Axiscope calibration failed. No automatic recovery movement was issued. '
                'Check the physical tool state before continuing. Error: %s' % e)
            return
    
    cmd_CALIBRATE_Z_OFFSET_help = "Calibrate the mounted tool's Z offset and return to the camera position."

    def cmd_CALIBRATE_Z_OFFSET(self, gcmd):
        """Measure the currently mounted tool and return to its camera-centering position."""
        if self.calibration_state == 'running':
            gcmd.respond_error('Axiscope calibration is already running.')
            return

        if self.yudx_mode and not self.yudx_enable_z_calibration:
            gcmd.respond_error(
                'YUDX Z calibration is disabled in the Axiscope configuration. '
                'Set yudx_enable_z_calibration: True to enable it.')
            return

        if not self.is_homed():
            gcmd.respond_error('Must home first.')
            return
        if self.probe_multi_axis is None:
            gcmd.respond_error('Z calibration requires the Axiscope probe pin configuration.')
            return
        if not self._require_valid_yudx_state(gcmd, require_mounted=True):
            return

        active_tool = self.get_active_tool_number()
        if active_tool < 0:
            gcmd.respond_error('A mounted tool must be confirmed before Z calibration.')
            return

        # The operator has manually centered this tool under the fixed camera.
        # Save that exact position before moving to the Z switch.
        toolhead = self.printer.lookup_object('toolhead')
        camera_pos = list(toolhead.get_position())

        # camera_pos comes directly from toolhead.get_position() and is
        # already in machine coordinates. Do not apply or remove any G-code
        # offset here: the YUDX Z correction must not alter camera focus.

        self.calibration_state = 'running'
        self.calibration_error = None
        try:
            self.gcode.run_script_from_command('MOVE_TO_ZSWITCH')
            self.gcode.run_script_from_command(
                'PROBE_ZSWITCH SAMPLES=%i' % self.samples)

            # PROBE_ZSWITCH returns to its own start position (above the switch).
            # Move back to the camera XY first while staying at that safe Z,
            # then restore the original camera Z height.
            safe_pos = list(camera_pos)
            current_pos = list(toolhead.get_position())
            safe_pos[2] = current_pos[2]
            toolhead.move(safe_pos, self.move_speed)
            toolhead.move(camera_pos, self.z_move_speed)
            toolhead.wait_moves()

            result = self.probe_results.get(str(active_tool), {})
            if active_tool == 0:
                gcmd.respond_info(
                    'T0 Z reference measured: %.3f. Returned to camera position.'
                    % result.get('z_trigger', 0.0))
            else:
                z_offset = result.get('z_offset')
                if z_offset is None:
                    gcmd.respond_info(
                        'T%s Z trigger measured, but T0 reference is not available. '
                        'Returned to camera position.' % active_tool)
                else:
                    gcmd.respond_info(
                        'T%s Z offset: %.3f. Returned to camera position.'
                        % (active_tool, z_offset))

            self.calibration_state = 'completed'
        except Exception as e:
            # Do not issue speculative recovery moves if probing or tool state fails.
            self.calibration_state = 'failed'
            self.calibration_error = str(e)
            gcmd.respond_error(
                'Axiscope Z calibration failed. No automatic recovery movement was issued. '
                'Check the physical tool state before continuing. Error: %s' % e)
            return

    # Command handlers for custom macro G-code commands
    def cmd_AXISCOPE_START_GCODE(self, gcmd):
        """Execute the Axiscope start G-code macro"""
        if self.start_gcode:
            self.run_gcode('start_gcode', self.start_gcode, {})
        else:
            gcmd.respond_info("No start_gcode configured for Axiscope")

    def cmd_AXISCOPE_BEFORE_PICKUP_GCODE(self, gcmd):
        """Execute the Axiscope before pickup G-code macro"""
        if self.before_pickup_gcode:
            self.run_gcode('before_pickup_gcode', self.before_pickup_gcode, {})
        else:
            gcmd.respond_info("No before_pickup_gcode configured for Axiscope")

    def cmd_AXISCOPE_AFTER_PICKUP_GCODE(self, gcmd):
        """Execute the Axiscope after pickup G-code macro"""
        if self.after_pickup_gcode:
            self.run_gcode('after_pickup_gcode', self.after_pickup_gcode, {})
        else:
            gcmd.respond_info("No after_pickup_gcode configured for Axiscope")

    def cmd_AXISCOPE_FINISH_GCODE(self, gcmd):
        """Execute the Axiscope finish G-code macro"""
        if self.finish_gcode:
            self.run_gcode('finish_gcode', self.finish_gcode, {})
        else:
            gcmd.respond_info("No finish_gcode configured for Axiscope")

    cmd_AXISCOPE_SAVE_TOOL_OFFSET_help = "Save a tool offset to your axiscope config file."
    
    def cmd_AXISCOPE_SAVE_TOOL_OFFSET(self, gcmd):
        """
        This function saves the tool offsets for the specified tool.

        Usage
        -----
        `AXISCOPE_SAVE_TOOL_OFFSET TOOL_NAME=<tool_name> OFFSETS=<offsets>`

        Example
        -----
        ```
        AXISCOPE_SAVE_TOOL_OFFSET TOOL_NAME="tool T0" OFFSETS="[-0.01, 0.03, 0.01]"
        ```
        """
        if self.has_cfg_data is not False:
            with open(self.config_file_path, 'r') as f:
                cfg_data = f.readlines()

            tool_name = gcmd.get('TOOL_NAME')
            offsets   = ast.literal_eval(gcmd.get('OFFSETS'))

            out_data = self.update_tool_offsets(cfg_data, tool_name, offsets)
            gcmd.respond_info("Writing %s offsets." % tool_name)

            with open(self.config_file_path, 'w') as f:
                for line in out_data:
                    f.write(line)

                f.close()
                gcmd.respond_info("Offsets written successfully.")

        else:
            gcmd.respond_info("Axiscope needs a valid config location (config_file_path) to save tool offsets.")


    cmd_AXISCOPE_SAVE_MULTIPLE_TOOL_OFFSETS_help = "Save multiple tool offsets to your axiscope config file."

    def cmd_AXISCOPE_SAVE_MULTIPLE_TOOL_OFFSETS(self, gcmd):
        """
        This function saves the offsets for multiple tools'.

        Usage
        -----
        `AXISCOPE_SAVE_MULTIPLE_TOOL_OFFSETS TOOLS=<tools> OFFSETS=<offsets>`

        Example
        -----
        ```
        AXISCOPE_SAVE_MULTIPLE_TOOL_OFFSETS TOOLS="['tool T0', 'tool T1']" OFFSETS="[[-0.01, 0.03, 0.01], [0.02, 0.02, -0.06]]"
        ```
        """
        if self.has_cfg_data is not False:
            with open(self.config_file_path, 'r') as f:
                cfg_data = f.readlines()

            tool_names = gcmd.get('TOOLS')
            offsets    = ast.literal_eval(gcmd.get('OFFSETS'))
            out_data   = cfg_data

            for i, tool_name in enumerate(tool_names):
                out_data = self.update_tool_offsets(cfg_data, tool_name, offsets[i])

            gcmd.respond_info("Writing %s offsets." % tool_name)

            with open(self.config_file_path, 'w') as f:
                for line in out_data:
                    f.write(line)

                f.close()
                gcmd.respond_info("Offsets written successfully.")

        else:
            gcmd.respond_info("Axiscope needs a valid config location (config_file_path) to save tool offsets.")

    cmd_AXISCOPE_MOVE_TO_CAMERA_help = "Move to a tool's saved camera position in machine coordinates"

    def cmd_AXISCOPE_MOVE_TO_CAMERA(self, gcmd):
        """Move directly to the saved physical camera coordinates supplied by Axiscope UI."""
        if not self.yudx_mode:
            gcmd.respond_error('AXISCOPE_MOVE_TO_CAMERA is only available in YUDX mode.')
            return
        if not self.is_homed():
            gcmd.respond_error('XYZ must be homed before returning to a camera position.')
            return
        if not self._require_valid_yudx_state(gcmd, require_mounted=True):
            return

        requested_tool = gcmd.get_int('TOOL')
        active_tool = self.get_active_tool_number()
        if requested_tool not in self.yudx_tool_numbers or active_tool != requested_tool:
            gcmd.respond_error(
                'Camera return blocked: requested T%s, but Hall sensors confirm T%s.'
                % (requested_tool, active_tool))
            return

        target_x = gcmd.get_float('X')
        target_y = gcmd.get_float('Y')
        target_z = gcmd.get_float('Z')
        reference_x = gcmd.get_float('REF_X')
        reference_y = gcmd.get_float('REF_Y')
        reference_z = gcmd.get_float('REF_Z')
        reference_origin = (reference_x, reference_y, reference_z)
        if not all(math.isfinite(value) for value in reference_origin):
            gcmd.respond_error('T0 camera reference offsets must be finite numbers.')
            return

        # manual_move() uses toolhead coordinates. Convert the shared T0
        # camera reference by the active tool's current G-code origin delta.
        move_status = self.gcode_move.get_status()
        active_origin = move_status.get('homing_origin')
        if active_origin is None or len(active_origin) < 3:
            gcmd.respond_error('Could not read the active tool G-code origin.')
            return
        try:
            active_origin = tuple(float(active_origin[i]) for i in range(3))
        except (TypeError, ValueError, IndexError):
            gcmd.respond_error('The active tool G-code origin is invalid.')
            return
        if not all(math.isfinite(value) for value in active_origin):
            gcmd.respond_error('The active tool G-code origin is not finite.')
            return

        target_x += active_origin[0] - reference_x
        target_y += active_origin[1] - reference_y
        target_z += active_origin[2] - reference_z
        target = (target_x, target_y, target_z)
        if not all(math.isfinite(value) for value in target):
            gcmd.respond_error('Camera machine coordinates must be finite numbers.')
            return

        # Reject invalid saved positions before scheduling any movement.
        # These limits match the printer's configured X/Y/Z travel ranges.
        axis_limits = (
            ('X', target_x, 0.0, 350.0),
            ('Y', target_y, 0.0, 350.0),
            ('Z', target_z, -5.0, 315.0),
        )
        for axis, value, minimum, maximum in axis_limits:
            if value < minimum or value > maximum:
                gcmd.respond_error(
                    'Camera %s position %.3f is outside the configured range %.3f to %.3f.'
                    % (axis, value, minimum, maximum))
                return

        toolhead = self.printer.lookup_object('toolhead')
        toolhead.wait_moves()

        # Camera return: Z first, then X, then Y.
        # Use direct machine coordinates without G-code offsets.
        toolhead.manual_move([None, None, target_z], self.z_move_speed)
        toolhead.wait_moves()

        toolhead.manual_move([target_x, None, None], self.move_speed)
        toolhead.wait_moves()

        toolhead.manual_move([None, target_y, None], self.move_speed)
        toolhead.wait_moves()

        gcmd.respond_info(
            'Returned T%s to camera machine position X=%.3f Y=%.3f Z=%.3f.'
            % (requested_tool, target_x, target_y, target_z))

    cmd_AXISCOPE_SET_ENDSTOP_POSITION_help = "Set kinematic position for X, Y, and/or Z axes"
    
    def cmd_AXISCOPE_SET_ENDSTOP_POSITION(self, gcmd):
        """
        Set axiscope endstop positions for specified axes. Can receive X, Y, and/or Z optionally.
        
        Usage
        -----
        AXISCOPE_SET_ENDSTOP_POSITION [X=<x_pos>] [Y=<y_pos>] [Z=<z_pos>] [CURRENT=<1|0>]
        
        Examples
        --------
        AXISCOPE_SET_ENDSTOP_POSITION X=150.0          # Set only X endstop position
        AXISCOPE_SET_ENDSTOP_POSITION Y=200.0          # Set only Y endstop position  
        AXISCOPE_SET_ENDSTOP_POSITION Z=0.0            # Set only Z endstop position
        AXISCOPE_SET_ENDSTOP_POSITION X=150.0 Y=200.0  # Set X and Y endstop positions
        AXISCOPE_SET_ENDSTOP_POSITION X=150.0 Y=200.0 Z=0.0  # Set all endstop positions
        AXISCOPE_SET_ENDSTOP_POSITION CURRENT=1        # Set all positions to current position
        AXISCOPE_SET_ENDSTOP_POSITION X=150.0 CURRENT=1  # Set X to 150.0, Y and Z to current
        """
        # Get current position
        toolhead = self.printer.lookup_object('toolhead')
        current_pos = toolhead.get_position()
        
        # Check if CURRENT parameter is set
        use_current = gcmd.get_int('CURRENT', 0)
        
        # Get optional parameters
        x_pos = gcmd.get_float('X', None)
        y_pos = gcmd.get_float('Y', None) 
        z_pos = gcmd.get_float('Z', None)
        
        # If CURRENT=1, use current position for unspecified axes
        if use_current:
            if x_pos is None:
                x_pos = current_pos[0]
            if y_pos is None:
                y_pos = current_pos[1]
            if z_pos is None:
                z_pos = current_pos[2]
        
        # Update axiscope's internal position variables
        set_axes = []
        if x_pos is not None:
            self.x_pos = x_pos
            set_axes.append(f"X={x_pos:.3f}")
        if y_pos is not None:
            self.y_pos = y_pos
            set_axes.append(f"Y={y_pos:.3f}")
        if z_pos is not None:
            self.z_pos = z_pos
            set_axes.append(f"Z={z_pos:.3f}")
            
        if set_axes:
            if use_current:
                gcmd.respond_info(f"Set axiscope endstop positions (using current): {' '.join(set_axes)}")
            else:
                gcmd.respond_info(f"Set axiscope endstop positions: {' '.join(set_axes)}")
        else:
            gcmd.respond_info("No axes specified. Use X=, Y=, Z=, and/or CURRENT=1 parameters.")

    cmd_AXISCOPE_SET_LED_help = "Set the Ember camera LED PWM brightness (0.0-1.0)"

    def cmd_AXISCOPE_SET_LED(self, gcmd):
        """
        Set the brightness of the optional Ember Prototype V2 camera LED.

        Usage
        -----
        AXISCOPE_SET_LED VALUE=<0.0-1.0>
        """
        if self.led_mcu_pin is None:
            gcmd.respond_error("Axiscope has no led_pwm_pin configured.")
            return

        value = gcmd.get_float('VALUE', minval=0., maxval=1.)
        self.led_gcrq.queue_gcode_request(value)

def load_config(config):
    return Axiscope(config)