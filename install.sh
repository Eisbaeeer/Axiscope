#!/bin/bash
set -euo pipefail

# Refuse root before making any changes. Run as the normal Klipper user.
if [ "${EUID}" -eq 0 ]; then
    echo "Please run this installer as the normal Klipper user, not as root or with sudo."
    exit 1
fi

# Default values
AXISCOPE_ENV="axiscope-env"
INSTALL_DIR="$HOME/axiscope"
KLIPPER_EXTRAS="$HOME/klipper/klippy/extras"
AXISCOPE_LINK="${KLIPPER_EXTRAS}/axiscope.py"

# Preflight the Klipper target before cloning or changing any files.
if [ ! -d "${KLIPPER_EXTRAS}" ]; then
    echo "Klipper extras directory not found: ${KLIPPER_EXTRAS}"
    echo "Set up the expected Klipper path before running this installer."
    exit 1
fi
if [ -e "${AXISCOPE_LINK}" ] || [ -L "${AXISCOPE_LINK}" ]; then
    echo "Refusing to overwrite existing Klipper extension: ${AXISCOPE_LINK}"
    echo "Inspect the existing file or symlink before proceeding."
    exit 1
fi
REPO_URL="https://github.com/Eisbaeeer/Axiscope.git"
BRANCH="feature/yudx-compatibility"

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --branch)
            if [[ $# -lt 2 || -z "$2" || "$2" == -* ]]; then
                echo "Error: --branch requires a branch name."
                exit 1
            fi
            BRANCH="$2"
            shift 2
            ;;
        *)
            echo "Unknown parameter: $1"
            exit 1
            ;;
    esac
done

# Validate an existing Moonraker update-manager section before making changes.
# Never silently keep a section that points to another checkout or branch.
MOONRAKER_CONF="${HOME}/printer_data/config/moonraker.conf"
if [ -f "${MOONRAKER_CONF}" ] && grep -qE '^\[update_manager axiscope\][[:space:]]*; then
    AXISCOPE_UPDATE_SECTION=$(awk '
        /^\[update_manager axiscope\][[:space:]]*$/ { in_section=1; next }
        /^\[/ { if (in_section) exit }
        in_section { print }
    ' "${MOONRAKER_CONF}")

    REQUIRED_UPDATE_LINES=(
        "type: git_repo"
        "path: ${INSTALL_DIR}"
        "origin: ${REPO_URL}"
        "primary_branch: ${BRANCH}"
        "is_system_service: True"
        "managed_services: axiscope"
    )
    for required_line in "${REQUIRED_UPDATE_LINES[@]}"; do
        if ! grep -Fqx "${required_line}" <<< "${AXISCOPE_UPDATE_SECTION}"; then
            echo "Existing [update_manager axiscope] does not match this installation."
            echo "Expected: ${required_line}"
            echo "Nothing was changed. Review the section in ${MOONRAKER_CONF} manually."
            exit 1
        fi
    done
    echo "Existing Moonraker update-manager configuration matches this installation."
fi
echo "Installing AxisScope..."
echo "Using branch: ${BRANCH}"

# Never move or overwrite an existing installation automatically.
if [ -e "${INSTALL_DIR}" ]; then
    echo "An existing path already exists: ${INSTALL_DIR}"
    echo "Nothing was changed. Move or back up that directory manually before retrying."
    exit 1
fi

# Clone repository only after all preflight checks above have passed.
echo "Cloning AxisScope repository..."
git clone --branch "${BRANCH}" -- "${REPO_URL}" "${INSTALL_DIR}"

# Check for python3-venv
echo "Checking for python3-venv..."
if ! dpkg -l | grep -q python3-venv; then
    echo "python3-venv not found. Installing..."
    sudo apt-get update || {
        echo "Failed to update package list"
        exit 1
    }
    sudo apt-get install -y python3-venv || {
        echo "Failed to install python3-venv"
        exit 1
    }
    echo "python3-venv installed successfully"
else
    echo "python3-venv is already installed"
fi

# Verify python3 -m venv works
echo "Verifying python3 venv functionality..."
python3 -m venv --help > /dev/null 2>&1 || {
    echo "Error: python3 venv module not working properly"
    echo "Trying to fix by reinstalling..."
    sudo apt-get install --reinstall python3-venv || {
        echo "Failed to reinstall python3-venv"
        exit 1
    }
}

# Create and activate virtual environment
echo "Setting up Python virtual environment..."
python3 -m venv "${INSTALL_DIR}/${AXISCOPE_ENV}" || {
    echo "Failed to create virtual environment"
    echo "Python version: $(python3 --version)"
    echo "Venv version: $(dpkg -l | grep python3-venv)"
    exit 1
}

if [ ! -f "${INSTALL_DIR}/${AXISCOPE_ENV}/bin/activate" ]; then
    echo "Virtual environment files not created properly"
    exit 1
fi

echo "Activating virtual environment..."
source "${INSTALL_DIR}/${AXISCOPE_ENV}/bin/activate" || {
    echo "Failed to activate virtual environment"
    exit 1
}

# Verify activation
if [[ "$VIRTUAL_ENV" != "${INSTALL_DIR}/${AXISCOPE_ENV}" ]]; then
    echo "Virtual environment not activated correctly"
    exit 1
fi

# Install Python dependencies
echo "Installing Python dependencies..."
pip install --upgrade pip
pip install flask waitress  # Install Flask and Waitress WSGI server

# Create the service file
echo "Creating service file..."
SERVICE_FILE="${INSTALL_DIR}/axiscope.service"
cat > "${SERVICE_FILE}" << EOL
[Unit]
Description=AxisScope - Tool Alignment Interface for Klipper
After=network.target moonraker.service
StartLimitIntervalSec=0

[Service]
Type=simple
User=${USER}
WorkingDirectory=${HOME}/axiscope
ExecStart=${HOME}/axiscope/axiscope-env/bin/python3 ${HOME}/axiscope/app.py
Environment="PATH=${HOME}/axiscope/axiscope-env/bin"
Restart=always
RestartSec=1

[Install]
WantedBy=multi-user.target
EOL

# Verify service file was created correctly
if [ ! -f "${SERVICE_FILE}" ]; then
    echo "Failed to create service file"
    exit 1
fi

# Install service file
echo "Installing service file..."
sudo cp "${SERVICE_FILE}" /etc/systemd/system/
sudo systemctl daemon-reload

# Add to moonraker allowed services
echo "Adding to moonraker.asvc..."
ASVC_FILE="${HOME}/printer_data/moonraker.asvc"

# Create file if it doesn't exist
if [ ! -f "${ASVC_FILE}" ]; then
    touch "${ASVC_FILE}"
fi

# Check if axiscope is already in the file
if ! grep -q "^axiscope$" "${ASVC_FILE}"; then
    # Ensure there's a newline at the end of file
    [ -s "${ASVC_FILE}" ] && echo >> "${ASVC_FILE}"
    # Add axiscope
    echo "axiscope" >> "${ASVC_FILE}"
    echo "Added axiscope to moonraker.asvc"
else
    echo "axiscope already in moonraker.asvc"
fi

# Add update manager configuration
echo "Adding update manager configuration..."
if [ -f "${HOME}/printer_data/config/moonraker.conf" ]; then
    # Check if the section already exists
    if ! grep -qE '^\[update_manager axiscope\][[:space:]]*
        cat >> "${HOME}/printer_data/config/moonraker.conf" << EOL


[update_manager axiscope]
type: git_repo
path: ${INSTALL_DIR}
origin: ${REPO_URL}
primary_branch: ${BRANCH}
is_system_service: True
managed_services: axiscope
EOL
        echo "Added update manager configuration to moonraker.conf"
    else
        echo "Update manager configuration already exists and was validated"
    fi
else
    echo "Warning: moonraker.conf not found in expected location"
fi

# Reload systemd and enable the service
echo "Reloading systemd..."
sudo systemctl daemon-reload

# Enable and start the service
echo "Enabling and starting AxisScope service..."
sudo systemctl enable axiscope.service
echo "Axiscope service enabled but not started. Start it manually after reviewing the installation."

# Restart moonraker to recognize the new service
echo "Moonraker configuration updated. Restart Moonraker manually after reviewing the configuration."

# Add the Axiscope extension without overwriting an existing file.
echo "Adding Axiscope symlink to Klipper extras..."
sudo ln -s "${INSTALL_DIR}/klippy/extras/axiscope.py" "${AXISCOPE_LINK}"
echo "Axiscope Klipper extension linked. Restart Klipper manually after reviewing the configuration."

echo "Installation complete!"
echo "AxisScope service has been enabled"
echo "The service can be controlled through Mainsail's service control popup"

# Get and display the printer's IP address
PRINTER_IP=$(hostname -I | awk '{print $1}')
echo "When running, it will be hosted at http://${PRINTER_IP}:3000" "${MOONRAKER_CONF}"; then
    AXISCOPE_UPDATE_SECTION=$(awk '
        /^\\[update_manager axiscope\\][[:space:]]*$/ { in_section=1; next }
        /^\\[/ { if (in_section) exit }
        in_section { print }
    ' "${MOONRAKER_CONF}")

    REQUIRED_UPDATE_LINES=(
        "type: git_repo"
        "path: ${INSTALL_DIR}"
        "origin: ${REPO_URL}"
        "primary_branch: ${BRANCH}"
        "is_system_service: True"
        "managed_services: axiscope"
    )
    for required_line in "${REQUIRED_UPDATE_LINES[@]}"; do
        if ! grep -Fqx "${required_line}" <<< "${AXISCOPE_UPDATE_SECTION}"; then
            echo "Existing [update_manager axiscope] does not match this installation."
            echo "Expected: ${required_line}"
            echo "Nothing was changed. Review the section in ${MOONRAKER_CONF} manually."
            exit 1
        fi
    done
    echo "Existing Moonraker update-manager configuration matches this installation."
fi

cd "${HOME}"
echo "Installing AxisScope..."
echo "Using branch: ${BRANCH}"

# Never move or overwrite an existing installation automatically.
if [ -e "${INSTALL_DIR}" ]; then
    echo "An existing path already exists: ${INSTALL_DIR}"
    echo "Nothing was changed. Move or back up that directory manually before retrying."
    exit 1
fi

# Clone repository only after all preflight checks above have passed.
echo "Cloning AxisScope repository..."
git clone --branch "${BRANCH}" -- "${REPO_URL}" "${INSTALL_DIR}"

# Check for python3-venv
echo "Checking for python3-venv..."
if ! dpkg -l | grep -q python3-venv; then
    echo "python3-venv not found. Installing..."
    sudo apt-get update || {
        echo "Failed to update package list"
        exit 1
    }
    sudo apt-get install -y python3-venv || {
        echo "Failed to install python3-venv"
        exit 1
    }
    echo "python3-venv installed successfully"
else
    echo "python3-venv is already installed"
fi

# Verify python3 -m venv works
echo "Verifying python3 venv functionality..."
python3 -m venv --help > /dev/null 2>&1 || {
    echo "Error: python3 venv module not working properly"
    echo "Trying to fix by reinstalling..."
    sudo apt-get install --reinstall python3-venv || {
        echo "Failed to reinstall python3-venv"
        exit 1
    }
}

# Create and activate virtual environment
echo "Setting up Python virtual environment..."
python3 -m venv "${INSTALL_DIR}/${AXISCOPE_ENV}" || {
    echo "Failed to create virtual environment"
    echo "Python version: $(python3 --version)"
    echo "Venv version: $(dpkg -l | grep python3-venv)"
    exit 1
}

if [ ! -f "${INSTALL_DIR}/${AXISCOPE_ENV}/bin/activate" ]; then
    echo "Virtual environment files not created properly"
    exit 1
fi

echo "Activating virtual environment..."
source "${INSTALL_DIR}/${AXISCOPE_ENV}/bin/activate" || {
    echo "Failed to activate virtual environment"
    exit 1
}

# Verify activation
if [[ "$VIRTUAL_ENV" != "${INSTALL_DIR}/${AXISCOPE_ENV}" ]]; then
    echo "Virtual environment not activated correctly"
    exit 1
fi

# Install Python dependencies
echo "Installing Python dependencies..."
pip install --upgrade pip
pip install flask waitress  # Install Flask and Waitress WSGI server

# Create the service file
echo "Creating service file..."
SERVICE_FILE="${INSTALL_DIR}/axiscope.service"
cat > "${SERVICE_FILE}" << EOL
[Unit]
Description=AxisScope - Tool Alignment Interface for Klipper
After=network.target moonraker.service
StartLimitIntervalSec=0

[Service]
Type=simple
User=${USER}
WorkingDirectory=${HOME}/axiscope
ExecStart=${HOME}/axiscope/axiscope-env/bin/python3 ${HOME}/axiscope/app.py
Environment="PATH=${HOME}/axiscope/axiscope-env/bin"
Restart=always
RestartSec=1

[Install]
WantedBy=multi-user.target
EOL

# Verify service file was created correctly
if [ ! -f "${SERVICE_FILE}" ]; then
    echo "Failed to create service file"
    exit 1
fi

# Install service file
echo "Installing service file..."
sudo cp "${SERVICE_FILE}" /etc/systemd/system/
sudo systemctl daemon-reload

# Add to moonraker allowed services
echo "Adding to moonraker.asvc..."
ASVC_FILE="${HOME}/printer_data/moonraker.asvc"

# Create file if it doesn't exist
if [ ! -f "${ASVC_FILE}" ]; then
    touch "${ASVC_FILE}"
fi

# Check if axiscope is already in the file
if ! grep -q "^axiscope$" "${ASVC_FILE}"; then
    # Ensure there's a newline at the end of file
    [ -s "${ASVC_FILE}" ] && echo >> "${ASVC_FILE}"
    # Add axiscope
    echo "axiscope" >> "${ASVC_FILE}"
    echo "Added axiscope to moonraker.asvc"
else
    echo "axiscope already in moonraker.asvc"
fi

# Add update manager configuration
echo "Adding update manager configuration..."
if [ -f "${HOME}/printer_data/config/moonraker.conf" ]; then
    # Check if the section already exists
    if ! grep -q "\[update_manager axiscope\]" "${HOME}/printer_data/config/moonraker.conf"; then
        cat >> "${HOME}/printer_data/config/moonraker.conf" << EOL


[update_manager axiscope]
type: git_repo
path: ${INSTALL_DIR}
origin: ${REPO_URL}
primary_branch: ${BRANCH}
is_system_service: True
managed_services: axiscope
EOL
        echo "Added update manager configuration to moonraker.conf"
    else
        echo "Update manager configuration already exists"
    fi
else
    echo "Warning: moonraker.conf not found in expected location"
fi

# Reload systemd and enable the service
echo "Reloading systemd..."
sudo systemctl daemon-reload

# Enable and start the service
echo "Enabling and starting AxisScope service..."
sudo systemctl enable axiscope.service
echo "Axiscope service enabled but not started. Start it manually after reviewing the installation."

# Restart moonraker to recognize the new service
echo "Moonraker configuration updated. Restart Moonraker manually after reviewing the configuration."

# Add the Axiscope extension without overwriting an existing file.
echo "Adding Axiscope symlink to Klipper extras..."
sudo ln -s "${INSTALL_DIR}/klippy/extras/axiscope.py" "${AXISCOPE_LINK}"
echo "Axiscope Klipper extension linked. Restart Klipper manually after reviewing the configuration."

echo "Installation complete!"
echo "AxisScope service has been enabled"
echo "The service can be controlled through Mainsail's service control popup"

# Get and display the printer's IP address
PRINTER_IP=$(hostname -I | awk '{print $1}')
echo "When running, it will be hosted at http://${PRINTER_IP}:3000" "${MOONRAKER_CONF}"; then
    AXISCOPE_UPDATE_SECTION=$(awk '
        $0 == "[update_manager axiscope]" { in_section=1; next }
        /^\[/ { if (in_section) exit }
        in_section { print }
    ' "${MOONRAKER_CONF}")

    REQUIRED_UPDATE_LINES=(
        "type: git_repo"
        "path: ${INSTALL_DIR}"
        "origin: ${REPO_URL}"
        "primary_branch: ${BRANCH}"
        "is_system_service: True"
        "managed_services: axiscope"
    )
    for required_line in "${REQUIRED_UPDATE_LINES[@]}"; do
        if ! grep -Fqx "${required_line}" <<< "${AXISCOPE_UPDATE_SECTION}"; then
            echo "Existing [update_manager axiscope] does not match this installation."
            echo "Expected: ${required_line}"
            echo "Nothing was changed. Review the section in ${MOONRAKER_CONF} manually."
            exit 1
        fi
    done
    echo "Existing Moonraker update-manager configuration matches this installation."
fi
echo "Installing AxisScope..."
echo "Using branch: ${BRANCH}"

# Never move or overwrite an existing installation automatically.
if [ -e "${INSTALL_DIR}" ]; then
    echo "An existing path already exists: ${INSTALL_DIR}"
    echo "Nothing was changed. Move or back up that directory manually before retrying."
    exit 1
fi

# Clone repository only after all preflight checks above have passed.
echo "Cloning AxisScope repository..."
git clone --branch "${BRANCH}" -- "${REPO_URL}" "${INSTALL_DIR}"

# Check for python3-venv
echo "Checking for python3-venv..."
if ! dpkg -l | grep -q python3-venv; then
    echo "python3-venv not found. Installing..."
    sudo apt-get update || {
        echo "Failed to update package list"
        exit 1
    }
    sudo apt-get install -y python3-venv || {
        echo "Failed to install python3-venv"
        exit 1
    }
    echo "python3-venv installed successfully"
else
    echo "python3-venv is already installed"
fi

# Verify python3 -m venv works
echo "Verifying python3 venv functionality..."
python3 -m venv --help > /dev/null 2>&1 || {
    echo "Error: python3 venv module not working properly"
    echo "Trying to fix by reinstalling..."
    sudo apt-get install --reinstall python3-venv || {
        echo "Failed to reinstall python3-venv"
        exit 1
    }
}

# Create and activate virtual environment
echo "Setting up Python virtual environment..."
python3 -m venv "${INSTALL_DIR}/${AXISCOPE_ENV}" || {
    echo "Failed to create virtual environment"
    echo "Python version: $(python3 --version)"
    echo "Venv version: $(dpkg -l | grep python3-venv)"
    exit 1
}

if [ ! -f "${INSTALL_DIR}/${AXISCOPE_ENV}/bin/activate" ]; then
    echo "Virtual environment files not created properly"
    exit 1
fi

echo "Activating virtual environment..."
source "${INSTALL_DIR}/${AXISCOPE_ENV}/bin/activate" || {
    echo "Failed to activate virtual environment"
    exit 1
}

# Verify activation
if [[ "$VIRTUAL_ENV" != "${INSTALL_DIR}/${AXISCOPE_ENV}" ]]; then
    echo "Virtual environment not activated correctly"
    exit 1
fi

# Install Python dependencies
echo "Installing Python dependencies..."
pip install --upgrade pip
pip install flask waitress  # Install Flask and Waitress WSGI server

# Create the service file
echo "Creating service file..."
SERVICE_FILE="${INSTALL_DIR}/axiscope.service"
cat > "${SERVICE_FILE}" << EOL
[Unit]
Description=AxisScope - Tool Alignment Interface for Klipper
After=network.target moonraker.service
StartLimitIntervalSec=0

[Service]
Type=simple
User=${USER}
WorkingDirectory=${HOME}/axiscope
ExecStart=${HOME}/axiscope/axiscope-env/bin/python3 ${HOME}/axiscope/app.py
Environment="PATH=${HOME}/axiscope/axiscope-env/bin"
Restart=always
RestartSec=1

[Install]
WantedBy=multi-user.target
EOL

# Verify service file was created correctly
if [ ! -f "${SERVICE_FILE}" ]; then
    echo "Failed to create service file"
    exit 1
fi

# Install service file
echo "Installing service file..."
sudo cp "${SERVICE_FILE}" /etc/systemd/system/
sudo systemctl daemon-reload

# Add to moonraker allowed services
echo "Adding to moonraker.asvc..."
ASVC_FILE="${HOME}/printer_data/moonraker.asvc"

# Create file if it doesn't exist
if [ ! -f "${ASVC_FILE}" ]; then
    touch "${ASVC_FILE}"
fi

# Check if axiscope is already in the file
if ! grep -q "^axiscope$" "${ASVC_FILE}"; then
    # Ensure there's a newline at the end of file
    [ -s "${ASVC_FILE}" ] && echo >> "${ASVC_FILE}"
    # Add axiscope
    echo "axiscope" >> "${ASVC_FILE}"
    echo "Added axiscope to moonraker.asvc"
else
    echo "axiscope already in moonraker.asvc"
fi

# Add update manager configuration
echo "Adding update manager configuration..."
if [ -f "${HOME}/printer_data/config/moonraker.conf" ]; then
    # Check if the section already exists
    if ! grep -q "\[update_manager axiscope\]" "${HOME}/printer_data/config/moonraker.conf"; then
        cat >> "${HOME}/printer_data/config/moonraker.conf" << EOL


[update_manager axiscope]
type: git_repo
path: ${INSTALL_DIR}
origin: ${REPO_URL}
primary_branch: ${BRANCH}
is_system_service: True
managed_services: axiscope
EOL
        echo "Added update manager configuration to moonraker.conf"
    else
        echo "Update manager configuration already exists and was validated"
    fi
else
    echo "Warning: moonraker.conf not found in expected location"
fi

# Reload systemd and enable the service
echo "Reloading systemd..."
sudo systemctl daemon-reload

# Enable and start the service
echo "Enabling and starting AxisScope service..."
sudo systemctl enable axiscope.service
echo "Axiscope service enabled but not started. Start it manually after reviewing the installation."

# Restart moonraker to recognize the new service
echo "Moonraker configuration updated. Restart Moonraker manually after reviewing the configuration."

# Add the Axiscope extension without overwriting an existing file.
echo "Adding Axiscope symlink to Klipper extras..."
sudo ln -s "${INSTALL_DIR}/klippy/extras/axiscope.py" "${AXISCOPE_LINK}"
echo "Axiscope Klipper extension linked. Restart Klipper manually after reviewing the configuration."

echo "Installation complete!"
echo "AxisScope service has been enabled"
echo "The service can be controlled through Mainsail's service control popup"

# Get and display the printer's IP address
PRINTER_IP=$(hostname -I | awk '{print $1}')
echo "When running, it will be hosted at http://${PRINTER_IP}:3000" "${MOONRAKER_CONF}"; then
    AXISCOPE_UPDATE_SECTION=$(awk '
        /^\\[update_manager axiscope\\][[:space:]]*$/ { in_section=1; next }
        /^\\[/ { if (in_section) exit }
        in_section { print }
    ' "${MOONRAKER_CONF}")

    REQUIRED_UPDATE_LINES=(
        "type: git_repo"
        "path: ${INSTALL_DIR}"
        "origin: ${REPO_URL}"
        "primary_branch: ${BRANCH}"
        "is_system_service: True"
        "managed_services: axiscope"
    )
    for required_line in "${REQUIRED_UPDATE_LINES[@]}"; do
        if ! grep -Fqx "${required_line}" <<< "${AXISCOPE_UPDATE_SECTION}"; then
            echo "Existing [update_manager axiscope] does not match this installation."
            echo "Expected: ${required_line}"
            echo "Nothing was changed. Review the section in ${MOONRAKER_CONF} manually."
            exit 1
        fi
    done
    echo "Existing Moonraker update-manager configuration matches this installation."
fi

cd "${HOME}"
echo "Installing AxisScope..."
echo "Using branch: ${BRANCH}"

# Never move or overwrite an existing installation automatically.
if [ -e "${INSTALL_DIR}" ]; then
    echo "An existing path already exists: ${INSTALL_DIR}"
    echo "Nothing was changed. Move or back up that directory manually before retrying."
    exit 1
fi

# Clone repository only after all preflight checks above have passed.
echo "Cloning AxisScope repository..."
git clone --branch "${BRANCH}" -- "${REPO_URL}" "${INSTALL_DIR}"

# Check for python3-venv
echo "Checking for python3-venv..."
if ! dpkg -l | grep -q python3-venv; then
    echo "python3-venv not found. Installing..."
    sudo apt-get update || {
        echo "Failed to update package list"
        exit 1
    }
    sudo apt-get install -y python3-venv || {
        echo "Failed to install python3-venv"
        exit 1
    }
    echo "python3-venv installed successfully"
else
    echo "python3-venv is already installed"
fi

# Verify python3 -m venv works
echo "Verifying python3 venv functionality..."
python3 -m venv --help > /dev/null 2>&1 || {
    echo "Error: python3 venv module not working properly"
    echo "Trying to fix by reinstalling..."
    sudo apt-get install --reinstall python3-venv || {
        echo "Failed to reinstall python3-venv"
        exit 1
    }
}

# Create and activate virtual environment
echo "Setting up Python virtual environment..."
python3 -m venv "${INSTALL_DIR}/${AXISCOPE_ENV}" || {
    echo "Failed to create virtual environment"
    echo "Python version: $(python3 --version)"
    echo "Venv version: $(dpkg -l | grep python3-venv)"
    exit 1
}

if [ ! -f "${INSTALL_DIR}/${AXISCOPE_ENV}/bin/activate" ]; then
    echo "Virtual environment files not created properly"
    exit 1
fi

echo "Activating virtual environment..."
source "${INSTALL_DIR}/${AXISCOPE_ENV}/bin/activate" || {
    echo "Failed to activate virtual environment"
    exit 1
}

# Verify activation
if [[ "$VIRTUAL_ENV" != "${INSTALL_DIR}/${AXISCOPE_ENV}" ]]; then
    echo "Virtual environment not activated correctly"
    exit 1
fi

# Install Python dependencies
echo "Installing Python dependencies..."
pip install --upgrade pip
pip install flask waitress  # Install Flask and Waitress WSGI server

# Create the service file
echo "Creating service file..."
SERVICE_FILE="${INSTALL_DIR}/axiscope.service"
cat > "${SERVICE_FILE}" << EOL
[Unit]
Description=AxisScope - Tool Alignment Interface for Klipper
After=network.target moonraker.service
StartLimitIntervalSec=0

[Service]
Type=simple
User=${USER}
WorkingDirectory=${HOME}/axiscope
ExecStart=${HOME}/axiscope/axiscope-env/bin/python3 ${HOME}/axiscope/app.py
Environment="PATH=${HOME}/axiscope/axiscope-env/bin"
Restart=always
RestartSec=1

[Install]
WantedBy=multi-user.target
EOL

# Verify service file was created correctly
if [ ! -f "${SERVICE_FILE}" ]; then
    echo "Failed to create service file"
    exit 1
fi

# Install service file
echo "Installing service file..."
sudo cp "${SERVICE_FILE}" /etc/systemd/system/
sudo systemctl daemon-reload

# Add to moonraker allowed services
echo "Adding to moonraker.asvc..."
ASVC_FILE="${HOME}/printer_data/moonraker.asvc"

# Create file if it doesn't exist
if [ ! -f "${ASVC_FILE}" ]; then
    touch "${ASVC_FILE}"
fi

# Check if axiscope is already in the file
if ! grep -q "^axiscope$" "${ASVC_FILE}"; then
    # Ensure there's a newline at the end of file
    [ -s "${ASVC_FILE}" ] && echo >> "${ASVC_FILE}"
    # Add axiscope
    echo "axiscope" >> "${ASVC_FILE}"
    echo "Added axiscope to moonraker.asvc"
else
    echo "axiscope already in moonraker.asvc"
fi

# Add update manager configuration
echo "Adding update manager configuration..."
if [ -f "${HOME}/printer_data/config/moonraker.conf" ]; then
    # Check if the section already exists
    if ! grep -q "\[update_manager axiscope\]" "${HOME}/printer_data/config/moonraker.conf"; then
        cat >> "${HOME}/printer_data/config/moonraker.conf" << EOL


[update_manager axiscope]
type: git_repo
path: ${INSTALL_DIR}
origin: ${REPO_URL}
primary_branch: ${BRANCH}
is_system_service: True
managed_services: axiscope
EOL
        echo "Added update manager configuration to moonraker.conf"
    else
        echo "Update manager configuration already exists"
    fi
else
    echo "Warning: moonraker.conf not found in expected location"
fi

# Reload systemd and enable the service
echo "Reloading systemd..."
sudo systemctl daemon-reload

# Enable and start the service
echo "Enabling and starting AxisScope service..."
sudo systemctl enable axiscope.service
echo "Axiscope service enabled but not started. Start it manually after reviewing the installation."

# Restart moonraker to recognize the new service
echo "Moonraker configuration updated. Restart Moonraker manually after reviewing the configuration."

# Add the Axiscope extension without overwriting an existing file.
echo "Adding Axiscope symlink to Klipper extras..."
sudo ln -s "${INSTALL_DIR}/klippy/extras/axiscope.py" "${AXISCOPE_LINK}"
echo "Axiscope Klipper extension linked. Restart Klipper manually after reviewing the configuration."

echo "Installation complete!"
echo "AxisScope service has been enabled"
echo "The service can be controlled through Mainsail's service control popup"

# Get and display the printer's IP address
PRINTER_IP=$(hostname -I | awk '{print $1}')
echo "When running, it will be hosted at http://${PRINTER_IP}:3000" "${HOME}/printer_data/config/moonraker.conf"; then
        cat >> "${HOME}/printer_data/config/moonraker.conf" << EOL


[update_manager axiscope]
type: git_repo
path: ${INSTALL_DIR}
origin: ${REPO_URL}
primary_branch: ${BRANCH}
is_system_service: True
managed_services: axiscope
EOL
        echo "Added update manager configuration to moonraker.conf"
    else
        echo "Update manager configuration already exists and was validated"
    fi
else
    echo "Warning: moonraker.conf not found in expected location"
fi

# Reload systemd and enable the service
echo "Reloading systemd..."
sudo systemctl daemon-reload

# Enable and start the service
echo "Enabling and starting AxisScope service..."
sudo systemctl enable axiscope.service
echo "Axiscope service enabled but not started. Start it manually after reviewing the installation."

# Restart moonraker to recognize the new service
echo "Moonraker configuration updated. Restart Moonraker manually after reviewing the configuration."

# Add the Axiscope extension without overwriting an existing file.
echo "Adding Axiscope symlink to Klipper extras..."
sudo ln -s "${INSTALL_DIR}/klippy/extras/axiscope.py" "${AXISCOPE_LINK}"
echo "Axiscope Klipper extension linked. Restart Klipper manually after reviewing the configuration."

echo "Installation complete!"
echo "AxisScope service has been enabled"
echo "The service can be controlled through Mainsail's service control popup"

# Get and display the printer's IP address
PRINTER_IP=$(hostname -I | awk '{print $1}')
echo "When running, it will be hosted at http://${PRINTER_IP}:3000" "${MOONRAKER_CONF}"; then
    AXISCOPE_UPDATE_SECTION=$(awk '
        /^\\[update_manager axiscope\\][[:space:]]*$/ { in_section=1; next }
        /^\\[/ { if (in_section) exit }
        in_section { print }
    ' "${MOONRAKER_CONF}")

    REQUIRED_UPDATE_LINES=(
        "type: git_repo"
        "path: ${INSTALL_DIR}"
        "origin: ${REPO_URL}"
        "primary_branch: ${BRANCH}"
        "is_system_service: True"
        "managed_services: axiscope"
    )
    for required_line in "${REQUIRED_UPDATE_LINES[@]}"; do
        if ! grep -Fqx "${required_line}" <<< "${AXISCOPE_UPDATE_SECTION}"; then
            echo "Existing [update_manager axiscope] does not match this installation."
            echo "Expected: ${required_line}"
            echo "Nothing was changed. Review the section in ${MOONRAKER_CONF} manually."
            exit 1
        fi
    done
    echo "Existing Moonraker update-manager configuration matches this installation."
fi

cd "${HOME}"
echo "Installing AxisScope..."
echo "Using branch: ${BRANCH}"

# Never move or overwrite an existing installation automatically.
if [ -e "${INSTALL_DIR}" ]; then
    echo "An existing path already exists: ${INSTALL_DIR}"
    echo "Nothing was changed. Move or back up that directory manually before retrying."
    exit 1
fi

# Clone repository only after all preflight checks above have passed.
echo "Cloning AxisScope repository..."
git clone --branch "${BRANCH}" -- "${REPO_URL}" "${INSTALL_DIR}"

# Check for python3-venv
echo "Checking for python3-venv..."
if ! dpkg -l | grep -q python3-venv; then
    echo "python3-venv not found. Installing..."
    sudo apt-get update || {
        echo "Failed to update package list"
        exit 1
    }
    sudo apt-get install -y python3-venv || {
        echo "Failed to install python3-venv"
        exit 1
    }
    echo "python3-venv installed successfully"
else
    echo "python3-venv is already installed"
fi

# Verify python3 -m venv works
echo "Verifying python3 venv functionality..."
python3 -m venv --help > /dev/null 2>&1 || {
    echo "Error: python3 venv module not working properly"
    echo "Trying to fix by reinstalling..."
    sudo apt-get install --reinstall python3-venv || {
        echo "Failed to reinstall python3-venv"
        exit 1
    }
}

# Create and activate virtual environment
echo "Setting up Python virtual environment..."
python3 -m venv "${INSTALL_DIR}/${AXISCOPE_ENV}" || {
    echo "Failed to create virtual environment"
    echo "Python version: $(python3 --version)"
    echo "Venv version: $(dpkg -l | grep python3-venv)"
    exit 1
}

if [ ! -f "${INSTALL_DIR}/${AXISCOPE_ENV}/bin/activate" ]; then
    echo "Virtual environment files not created properly"
    exit 1
fi

echo "Activating virtual environment..."
source "${INSTALL_DIR}/${AXISCOPE_ENV}/bin/activate" || {
    echo "Failed to activate virtual environment"
    exit 1
}

# Verify activation
if [[ "$VIRTUAL_ENV" != "${INSTALL_DIR}/${AXISCOPE_ENV}" ]]; then
    echo "Virtual environment not activated correctly"
    exit 1
fi

# Install Python dependencies
echo "Installing Python dependencies..."
pip install --upgrade pip
pip install flask waitress  # Install Flask and Waitress WSGI server

# Create the service file
echo "Creating service file..."
SERVICE_FILE="${INSTALL_DIR}/axiscope.service"
cat > "${SERVICE_FILE}" << EOL
[Unit]
Description=AxisScope - Tool Alignment Interface for Klipper
After=network.target moonraker.service
StartLimitIntervalSec=0

[Service]
Type=simple
User=${USER}
WorkingDirectory=${HOME}/axiscope
ExecStart=${HOME}/axiscope/axiscope-env/bin/python3 ${HOME}/axiscope/app.py
Environment="PATH=${HOME}/axiscope/axiscope-env/bin"
Restart=always
RestartSec=1

[Install]
WantedBy=multi-user.target
EOL

# Verify service file was created correctly
if [ ! -f "${SERVICE_FILE}" ]; then
    echo "Failed to create service file"
    exit 1
fi

# Install service file
echo "Installing service file..."
sudo cp "${SERVICE_FILE}" /etc/systemd/system/
sudo systemctl daemon-reload

# Add to moonraker allowed services
echo "Adding to moonraker.asvc..."
ASVC_FILE="${HOME}/printer_data/moonraker.asvc"

# Create file if it doesn't exist
if [ ! -f "${ASVC_FILE}" ]; then
    touch "${ASVC_FILE}"
fi

# Check if axiscope is already in the file
if ! grep -q "^axiscope$" "${ASVC_FILE}"; then
    # Ensure there's a newline at the end of file
    [ -s "${ASVC_FILE}" ] && echo >> "${ASVC_FILE}"
    # Add axiscope
    echo "axiscope" >> "${ASVC_FILE}"
    echo "Added axiscope to moonraker.asvc"
else
    echo "axiscope already in moonraker.asvc"
fi

# Add update manager configuration
echo "Adding update manager configuration..."
if [ -f "${HOME}/printer_data/config/moonraker.conf" ]; then
    # Check if the section already exists
    if ! grep -q "\[update_manager axiscope\]" "${HOME}/printer_data/config/moonraker.conf"; then
        cat >> "${HOME}/printer_data/config/moonraker.conf" << EOL


[update_manager axiscope]
type: git_repo
path: ${INSTALL_DIR}
origin: ${REPO_URL}
primary_branch: ${BRANCH}
is_system_service: True
managed_services: axiscope
EOL
        echo "Added update manager configuration to moonraker.conf"
    else
        echo "Update manager configuration already exists"
    fi
else
    echo "Warning: moonraker.conf not found in expected location"
fi

# Reload systemd and enable the service
echo "Reloading systemd..."
sudo systemctl daemon-reload

# Enable and start the service
echo "Enabling and starting AxisScope service..."
sudo systemctl enable axiscope.service
echo "Axiscope service enabled but not started. Start it manually after reviewing the installation."

# Restart moonraker to recognize the new service
echo "Moonraker configuration updated. Restart Moonraker manually after reviewing the configuration."

# Add the Axiscope extension without overwriting an existing file.
echo "Adding Axiscope symlink to Klipper extras..."
sudo ln -s "${INSTALL_DIR}/klippy/extras/axiscope.py" "${AXISCOPE_LINK}"
echo "Axiscope Klipper extension linked. Restart Klipper manually after reviewing the configuration."

echo "Installation complete!"
echo "AxisScope service has been enabled"
echo "The service can be controlled through Mainsail's service control popup"

# Get and display the printer's IP address
PRINTER_IP=$(hostname -I | awk '{print $1}')
echo "When running, it will be hosted at http://${PRINTER_IP}:3000" "${MOONRAKER_CONF}"; then
    AXISCOPE_UPDATE_SECTION=$(awk '
        $0 == "[update_manager axiscope]" { in_section=1; next }
        /^\[/ { if (in_section) exit }
        in_section { print }
    ' "${MOONRAKER_CONF}")

    REQUIRED_UPDATE_LINES=(
        "type: git_repo"
        "path: ${INSTALL_DIR}"
        "origin: ${REPO_URL}"
        "primary_branch: ${BRANCH}"
        "is_system_service: True"
        "managed_services: axiscope"
    )
    for required_line in "${REQUIRED_UPDATE_LINES[@]}"; do
        if ! grep -Fqx "${required_line}" <<< "${AXISCOPE_UPDATE_SECTION}"; then
            echo "Existing [update_manager axiscope] does not match this installation."
            echo "Expected: ${required_line}"
            echo "Nothing was changed. Review the section in ${MOONRAKER_CONF} manually."
            exit 1
        fi
    done
    echo "Existing Moonraker update-manager configuration matches this installation."
fi
echo "Installing AxisScope..."
echo "Using branch: ${BRANCH}"

# Never move or overwrite an existing installation automatically.
if [ -e "${INSTALL_DIR}" ]; then
    echo "An existing path already exists: ${INSTALL_DIR}"
    echo "Nothing was changed. Move or back up that directory manually before retrying."
    exit 1
fi

# Clone repository only after all preflight checks above have passed.
echo "Cloning AxisScope repository..."
git clone --branch "${BRANCH}" -- "${REPO_URL}" "${INSTALL_DIR}"

# Check for python3-venv
echo "Checking for python3-venv..."
if ! dpkg -l | grep -q python3-venv; then
    echo "python3-venv not found. Installing..."
    sudo apt-get update || {
        echo "Failed to update package list"
        exit 1
    }
    sudo apt-get install -y python3-venv || {
        echo "Failed to install python3-venv"
        exit 1
    }
    echo "python3-venv installed successfully"
else
    echo "python3-venv is already installed"
fi

# Verify python3 -m venv works
echo "Verifying python3 venv functionality..."
python3 -m venv --help > /dev/null 2>&1 || {
    echo "Error: python3 venv module not working properly"
    echo "Trying to fix by reinstalling..."
    sudo apt-get install --reinstall python3-venv || {
        echo "Failed to reinstall python3-venv"
        exit 1
    }
}

# Create and activate virtual environment
echo "Setting up Python virtual environment..."
python3 -m venv "${INSTALL_DIR}/${AXISCOPE_ENV}" || {
    echo "Failed to create virtual environment"
    echo "Python version: $(python3 --version)"
    echo "Venv version: $(dpkg -l | grep python3-venv)"
    exit 1
}

if [ ! -f "${INSTALL_DIR}/${AXISCOPE_ENV}/bin/activate" ]; then
    echo "Virtual environment files not created properly"
    exit 1
fi

echo "Activating virtual environment..."
source "${INSTALL_DIR}/${AXISCOPE_ENV}/bin/activate" || {
    echo "Failed to activate virtual environment"
    exit 1
}

# Verify activation
if [[ "$VIRTUAL_ENV" != "${INSTALL_DIR}/${AXISCOPE_ENV}" ]]; then
    echo "Virtual environment not activated correctly"
    exit 1
fi

# Install Python dependencies
echo "Installing Python dependencies..."
pip install --upgrade pip
pip install flask waitress  # Install Flask and Waitress WSGI server

# Create the service file
echo "Creating service file..."
SERVICE_FILE="${INSTALL_DIR}/axiscope.service"
cat > "${SERVICE_FILE}" << EOL
[Unit]
Description=AxisScope - Tool Alignment Interface for Klipper
After=network.target moonraker.service
StartLimitIntervalSec=0

[Service]
Type=simple
User=${USER}
WorkingDirectory=${HOME}/axiscope
ExecStart=${HOME}/axiscope/axiscope-env/bin/python3 ${HOME}/axiscope/app.py
Environment="PATH=${HOME}/axiscope/axiscope-env/bin"
Restart=always
RestartSec=1

[Install]
WantedBy=multi-user.target
EOL

# Verify service file was created correctly
if [ ! -f "${SERVICE_FILE}" ]; then
    echo "Failed to create service file"
    exit 1
fi

# Install service file
echo "Installing service file..."
sudo cp "${SERVICE_FILE}" /etc/systemd/system/
sudo systemctl daemon-reload

# Add to moonraker allowed services
echo "Adding to moonraker.asvc..."
ASVC_FILE="${HOME}/printer_data/moonraker.asvc"

# Create file if it doesn't exist
if [ ! -f "${ASVC_FILE}" ]; then
    touch "${ASVC_FILE}"
fi

# Check if axiscope is already in the file
if ! grep -q "^axiscope$" "${ASVC_FILE}"; then
    # Ensure there's a newline at the end of file
    [ -s "${ASVC_FILE}" ] && echo >> "${ASVC_FILE}"
    # Add axiscope
    echo "axiscope" >> "${ASVC_FILE}"
    echo "Added axiscope to moonraker.asvc"
else
    echo "axiscope already in moonraker.asvc"
fi

# Add update manager configuration
echo "Adding update manager configuration..."
if [ -f "${HOME}/printer_data/config/moonraker.conf" ]; then
    # Check if the section already exists
    if ! grep -q "\[update_manager axiscope\]" "${HOME}/printer_data/config/moonraker.conf"; then
        cat >> "${HOME}/printer_data/config/moonraker.conf" << EOL


[update_manager axiscope]
type: git_repo
path: ${INSTALL_DIR}
origin: ${REPO_URL}
primary_branch: ${BRANCH}
is_system_service: True
managed_services: axiscope
EOL
        echo "Added update manager configuration to moonraker.conf"
    else
        echo "Update manager configuration already exists and was validated"
    fi
else
    echo "Warning: moonraker.conf not found in expected location"
fi

# Reload systemd and enable the service
echo "Reloading systemd..."
sudo systemctl daemon-reload

# Enable and start the service
echo "Enabling and starting AxisScope service..."
sudo systemctl enable axiscope.service
echo "Axiscope service enabled but not started. Start it manually after reviewing the installation."

# Restart moonraker to recognize the new service
echo "Moonraker configuration updated. Restart Moonraker manually after reviewing the configuration."

# Add the Axiscope extension without overwriting an existing file.
echo "Adding Axiscope symlink to Klipper extras..."
sudo ln -s "${INSTALL_DIR}/klippy/extras/axiscope.py" "${AXISCOPE_LINK}"
echo "Axiscope Klipper extension linked. Restart Klipper manually after reviewing the configuration."

echo "Installation complete!"
echo "AxisScope service has been enabled"
echo "The service can be controlled through Mainsail's service control popup"

# Get and display the printer's IP address
PRINTER_IP=$(hostname -I | awk '{print $1}')
echo "When running, it will be hosted at http://${PRINTER_IP}:3000" "${MOONRAKER_CONF}"; then
    AXISCOPE_UPDATE_SECTION=$(awk '
        /^\\[update_manager axiscope\\][[:space:]]*$/ { in_section=1; next }
        /^\\[/ { if (in_section) exit }
        in_section { print }
    ' "${MOONRAKER_CONF}")

    REQUIRED_UPDATE_LINES=(
        "type: git_repo"
        "path: ${INSTALL_DIR}"
        "origin: ${REPO_URL}"
        "primary_branch: ${BRANCH}"
        "is_system_service: True"
        "managed_services: axiscope"
    )
    for required_line in "${REQUIRED_UPDATE_LINES[@]}"; do
        if ! grep -Fqx "${required_line}" <<< "${AXISCOPE_UPDATE_SECTION}"; then
            echo "Existing [update_manager axiscope] does not match this installation."
            echo "Expected: ${required_line}"
            echo "Nothing was changed. Review the section in ${MOONRAKER_CONF} manually."
            exit 1
        fi
    done
    echo "Existing Moonraker update-manager configuration matches this installation."
fi

cd "${HOME}"
echo "Installing AxisScope..."
echo "Using branch: ${BRANCH}"

# Never move or overwrite an existing installation automatically.
if [ -e "${INSTALL_DIR}" ]; then
    echo "An existing path already exists: ${INSTALL_DIR}"
    echo "Nothing was changed. Move or back up that directory manually before retrying."
    exit 1
fi

# Clone repository only after all preflight checks above have passed.
echo "Cloning AxisScope repository..."
git clone --branch "${BRANCH}" -- "${REPO_URL}" "${INSTALL_DIR}"

# Check for python3-venv
echo "Checking for python3-venv..."
if ! dpkg -l | grep -q python3-venv; then
    echo "python3-venv not found. Installing..."
    sudo apt-get update || {
        echo "Failed to update package list"
        exit 1
    }
    sudo apt-get install -y python3-venv || {
        echo "Failed to install python3-venv"
        exit 1
    }
    echo "python3-venv installed successfully"
else
    echo "python3-venv is already installed"
fi

# Verify python3 -m venv works
echo "Verifying python3 venv functionality..."
python3 -m venv --help > /dev/null 2>&1 || {
    echo "Error: python3 venv module not working properly"
    echo "Trying to fix by reinstalling..."
    sudo apt-get install --reinstall python3-venv || {
        echo "Failed to reinstall python3-venv"
        exit 1
    }
}

# Create and activate virtual environment
echo "Setting up Python virtual environment..."
python3 -m venv "${INSTALL_DIR}/${AXISCOPE_ENV}" || {
    echo "Failed to create virtual environment"
    echo "Python version: $(python3 --version)"
    echo "Venv version: $(dpkg -l | grep python3-venv)"
    exit 1
}

if [ ! -f "${INSTALL_DIR}/${AXISCOPE_ENV}/bin/activate" ]; then
    echo "Virtual environment files not created properly"
    exit 1
fi

echo "Activating virtual environment..."
source "${INSTALL_DIR}/${AXISCOPE_ENV}/bin/activate" || {
    echo "Failed to activate virtual environment"
    exit 1
}

# Verify activation
if [[ "$VIRTUAL_ENV" != "${INSTALL_DIR}/${AXISCOPE_ENV}" ]]; then
    echo "Virtual environment not activated correctly"
    exit 1
fi

# Install Python dependencies
echo "Installing Python dependencies..."
pip install --upgrade pip
pip install flask waitress  # Install Flask and Waitress WSGI server

# Create the service file
echo "Creating service file..."
SERVICE_FILE="${INSTALL_DIR}/axiscope.service"
cat > "${SERVICE_FILE}" << EOL
[Unit]
Description=AxisScope - Tool Alignment Interface for Klipper
After=network.target moonraker.service
StartLimitIntervalSec=0

[Service]
Type=simple
User=${USER}
WorkingDirectory=${HOME}/axiscope
ExecStart=${HOME}/axiscope/axiscope-env/bin/python3 ${HOME}/axiscope/app.py
Environment="PATH=${HOME}/axiscope/axiscope-env/bin"
Restart=always
RestartSec=1

[Install]
WantedBy=multi-user.target
EOL

# Verify service file was created correctly
if [ ! -f "${SERVICE_FILE}" ]; then
    echo "Failed to create service file"
    exit 1
fi

# Install service file
echo "Installing service file..."
sudo cp "${SERVICE_FILE}" /etc/systemd/system/
sudo systemctl daemon-reload

# Add to moonraker allowed services
echo "Adding to moonraker.asvc..."
ASVC_FILE="${HOME}/printer_data/moonraker.asvc"

# Create file if it doesn't exist
if [ ! -f "${ASVC_FILE}" ]; then
    touch "${ASVC_FILE}"
fi

# Check if axiscope is already in the file
if ! grep -q "^axiscope$" "${ASVC_FILE}"; then
    # Ensure there's a newline at the end of file
    [ -s "${ASVC_FILE}" ] && echo >> "${ASVC_FILE}"
    # Add axiscope
    echo "axiscope" >> "${ASVC_FILE}"
    echo "Added axiscope to moonraker.asvc"
else
    echo "axiscope already in moonraker.asvc"
fi

# Add update manager configuration
echo "Adding update manager configuration..."
if [ -f "${HOME}/printer_data/config/moonraker.conf" ]; then
    # Check if the section already exists
    if ! grep -q "\[update_manager axiscope\]" "${HOME}/printer_data/config/moonraker.conf"; then
        cat >> "${HOME}/printer_data/config/moonraker.conf" << EOL


[update_manager axiscope]
type: git_repo
path: ${INSTALL_DIR}
origin: ${REPO_URL}
primary_branch: ${BRANCH}
is_system_service: True
managed_services: axiscope
EOL
        echo "Added update manager configuration to moonraker.conf"
    else
        echo "Update manager configuration already exists"
    fi
else
    echo "Warning: moonraker.conf not found in expected location"
fi

# Reload systemd and enable the service
echo "Reloading systemd..."
sudo systemctl daemon-reload

# Enable and start the service
echo "Enabling and starting AxisScope service..."
sudo systemctl enable axiscope.service
echo "Axiscope service enabled but not started. Start it manually after reviewing the installation."

# Restart moonraker to recognize the new service
echo "Moonraker configuration updated. Restart Moonraker manually after reviewing the configuration."

# Add the Axiscope extension without overwriting an existing file.
echo "Adding Axiscope symlink to Klipper extras..."
sudo ln -s "${INSTALL_DIR}/klippy/extras/axiscope.py" "${AXISCOPE_LINK}"
echo "Axiscope Klipper extension linked. Restart Klipper manually after reviewing the configuration."

echo "Installation complete!"
echo "AxisScope service has been enabled"
echo "The service can be controlled through Mainsail's service control popup"

# Get and display the printer's IP address
PRINTER_IP=$(hostname -I | awk '{print $1}')
echo "When running, it will be hosted at http://${PRINTER_IP}:3000"