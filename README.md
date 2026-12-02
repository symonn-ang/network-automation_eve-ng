# Networking 2: Automated Network (CRUD)

A Python-based network automation tool that uses Netmiko to manage Cisco network devices through SSH in an EVE-NG environment.

## Technologies Used
- Python
- Netmiko
- PyYAML
- Paramiko
- Flask and Flask-CORS
- EVE-NG
- Oracle VM VirtualBox

## Project Structure

```text
Networking2/
├── automation/
│   ├── netauto-env/
│   ├── main.py
│   ├── crud.py
│   ├── devices.yaml
│   ├── requirements.txt
│   └── backups/
├── website/
└── README.md
```

## Setup

Open a terminal in the `automation` folder.

### 1. Create a virtual environment

```bash
python -m venv netauto-env
```

### 2. Activate the virtual environment

**Windows:**

```bash
netauto-env\Scripts\activate
```

**Linux/macOS:**

```bash
source netauto-env/bin/activate
```

### 3. Install dependencies

```bash
python -m pip install -r requirements.txt
```

### 4. Configure the devices

Edit `devices.yaml` and enter the device names, IP addresses, SSH usernames, and passwords.

Make sure the EVE-NG devices are running and reachable through SSH.

## Running the Application

```bash
python main.py
```

Use the CLI menu to select Read, Create, Update, or Delete operations.

## Features

- Create Loopback interfaces and static routes
- Read interface status, routing tables, VLAN information, and running configurations
- Update Loopback IP addresses and interface states
- Delete Loopback interfaces and static routes
- Save configuration changes and verify results automatically

## Notes

- Device credentials are stored in the local `devices.yaml` file.
- Do not commit actual credentials or the virtual environment to a public repository.
- Running-configuration backups are saved in the `backups` folder.