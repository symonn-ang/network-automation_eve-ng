# Networking 2: Automated Network (CRUD)

A network automation application built with Python, Netmiko, Flask, React, and TypeScript. The project automates Create, Read, Update, and Delete (CRUD) operations on Cisco network devices through SSH in an EVE-NG virtualized environment.

The application provides both a command-line interface (CLI) and a graphical web interface, allowing users to manage network configurations and view operation results.

## Technologies Used

### Backend
- **Python** – Main programming language for network automation.
- **Netmiko** – Establishes SSH connections and executes commands on network devices.
- **Paramiko** – SSH library used by Netmiko.
- **PyYAML** – Loads network device information from a YAML inventory.
- **Flask** – Provides API endpoints for the frontend.
- **Flask-CORS** – Enables communication between the frontend and backend.

### Frontend
- **React** – Builds the graphical user interface.
- **TypeScript** – Provides static typing for frontend development.
- **Vite** – Frontend development and build tool.
- **Axios** – Handles HTTP requests to the Flask API.
- **Tailwind CSS** – Styles the user interface.

### Network Environment
- **EVE-NG Community Edition** – Network virtualization platform.
- **Cisco IOSv and IOSvL2** – Virtual routers and switches.
- **Oracle VM VirtualBox** – Hosts the EVE-NG virtual machine.

## Project Structure

```text
Networking2/
├── automation/
│   ├── netauto-env/
│   ├── main.py
│   ├── app.py
│   ├── crud.py
│   ├── devices.yaml
│   ├── requirements.txt
│   └── backups/
│
├── app/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── README.md
└── .gitignore
```

## Features

### Dashboard
- Displays network device information and connection statuses.
- Shows device statistics.
- Provides quick access to network automation operations.
- Allows users to launch the command-line interface.

### Device Management
- Retrieves registered devices from the YAML inventory.
- Displays device IP addresses, roles, and connection statuses.
- Supports multiple network devices.

### Create Operations
- Create Loopback interfaces.
- Add static routes.

### Read Operations
- Retrieve interface status.
- Display routing tables.
- Retrieve VLAN information from switches.
- Back up running configurations.

### Update Operations
- Modify Loopback IP addresses.
- Change network interface states through shutdown and no shutdown commands.

### Delete Operations
- Remove Loopback interfaces.
- Remove static routes.

### SSH Terminal
- Opens an SSH terminal for a selected network device through Command Prompt.

### Command-Line Interface
- Provides a separate CLI for performing CRUD operations.
- Allows users to select individual devices or perform operations across multiple devices.

### Configuration Management
- Automatically saves configuration changes.
- Executes verification commands after configuration operations.
- Stores running-configuration backups in the `backups` directory.

## Setup

### 1. Clone the Repository

```bash
git clone https://github.com/symonn-ang/network-automation_eve-ng.git
cd network-automation_eve-ng
```

### 2. Set Up the Python Backend

Open a terminal in the `automation` directory.

Create a Python virtual environment:

```bash
python -m venv netauto-env
```

Activate the virtual environment.

**Windows:**

```bash
netauto-env\Scripts\activate
```

**Linux/macOS:**

```bash
source netauto-env/bin/activate
```

Install the required dependencies:

```bash
python -m pip install -r requirements.txt
```

### 3. Configure the Network Devices

Open `automation/devices.yaml` and configure the device inventory.

Each device entry should contain its:
- Name
- Role
- Netmiko device type
- Management IP address
- SSH username
- SSH password

Make sure the EVE-NG devices are running, configured for SSH access, and reachable from the host computer.

### Run the Command-Line Interface (Optional)

To use the standalone CLI instead of the graphical interface, open a terminal in the `automation` directory, activate the virtual environment, and run:

```bash
python main.py
```
### CLI Interface

![CLI Interface](img/cli-input.png)

### 4. Set Up the Frontend

Open another terminal in the `app` directory.

Install the frontend dependencies:

```bash
npm install
```

## Running the Application

The application requires the Flask backend and React frontend to run separately.

### 1. Start the Flask Backend

Open a terminal in the `automation` directory, activate the Python virtual environment, and run:

```bash
python app.py
```

The Flask API runs at:

```text
http://127.0.0.1:5000
```

### 2. Start the React Frontend

Open another terminal in the `app` directory and run:

```bash
npm run dev
```

Vite will provide a local development address, normally:

```text
http://localhost:5173
```

Open the address in your browser to access the application.

### Frontend Dashboard

![Frontend Dashboard](img/dashboard.png)


Follow the menu instructions to select a device and perform CRUD operations.

## Notes

- Device credentials are stored locally in `automation/devices.yaml`.
- Do not commit actual device credentials or the Python virtual environment to a public repository.
- Ensure that `devices.yaml` is included in `.gitignore`.
- Running-configuration backups are stored in the `automation/backups/` directory.
- The Flask backend must be running for the React frontend to communicate with the network devices.
- Network devices must be running and reachable through SSH before performing automation operations.