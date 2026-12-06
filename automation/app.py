from pathlib import Path
import ipaddress
import re
import yaml
import subprocess
from flask import Flask, jsonify, request
from flask_cors import CORS
from netmiko.exceptions import (
    NetmikoAuthenticationException,
    NetmikoTimeoutException,
)

from crud import (
    connect_device,
    read_interface_status,
    read_routing_table,
    read_vlan_database,
    backup_running_config,
    create_loopback,
    create_static_route,
    update_loopback_ip,
    update_interface_state,
    delete_loopback,
    delete_static_route,
)

app = Flask(__name__)

CORS(app, origins=["http://localhost:5173"])


def load_devices():
    """Load device inventory from devices.yaml."""
    yaml_path = Path(__file__).parent / "devices.yaml"

    with yaml_path.open("r", encoding="utf-8") as file:
        inventory = yaml.safe_load(file)

    return inventory["devices"]


def find_device(device_name):
    """Find a device using its name."""
    devices = load_devices()

    return next((device for device in devices if device["name"] == device_name), None)


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"success": True, "message": "Network Automation API is running!"})



@app.route("/api/devices", methods=["GET"])
def get_devices():
    devices = load_devices()
    device_statuses = []

    for device in devices:
        connection = None
        status = "Offline"

        try:
            # using a copy to modify the original YAML inventory.
            connection_details = {
                **device,
                "conn_timeout": 5,
                "auth_timeout": 5,
                "banner_timeout": 5,
            }

            connection = connect_device(connection_details)
            status = "Online"

        except NetmikoTimeoutException:
            app.logger.warning(
                "SSH connection timed out for %s (%s)",
                device["name"],
                device["host"],
            )

        except NetmikoAuthenticationException:
            app.logger.warning(
                "SSH authentication failed for %s (%s)",
                device["name"],
                device["host"],
            )

        except Exception:
            app.logger.exception(
                "Could not check SSH status for %s",
                device["name"],
            )

        finally:
            if connection:
                connection.disconnect()

        device_statuses.append({
            "name": device["name"],
            "ip": device["host"],
            "type": device["device_type"],
            "role": device["role"],
            "status": status,
        })

    return jsonify({
        "success": True,
        "devices": device_statuses,
    })



@app.route("/api/read", methods=["POST"])
def read_operation():
    data = request.get_json(silent=True) or {}

    device_name = data.get("device")
    operation = data.get("operation")

    if not device_name or not operation:
        return jsonify(
            {"success": False, "message": "Device and operation are required."}
        ), 400

    device = find_device(device_name)

    if not device:
        return jsonify(
            {"success": False, "message": f"Device '{device_name}' was not found."}
        ), 404

    read_operations = {
        "interfaces": read_interface_status,
        "routing": read_routing_table,
        "vlans": read_vlan_database,
        "backup": backup_running_config,
    }

    if operation not in read_operations:
        return jsonify({"success": False, "message": "Invalid Read operation."}), 400

    if operation == "vlans" and device.get("role") != "switch":
        return jsonify(
            {
                "success": False,
                "message": "VLAN database is only available for switches.",
            }
        ), 400

    try:
        output = read_operations[operation](device)

        if output is None:
            return jsonify(
                {
                    "success": False,
                    "message": "The operation failed. Check the Flask terminal for details.",
                }
            ), 500

        return jsonify(
            {
                "success": True,
                "device": device_name,
                "operation": operation,
                "output": output,
            }
        )

    except Exception as error:
        app.logger.exception("Read operation failed")

        return jsonify({"success": False, "message": str(error)}), 500


@app.route("/api/create", methods=["POST"])
def create_operation():
    data = request.get_json(silent=True) or {}

    device_name = data.get("device")
    operation = data.get("operation")

    if not device_name or not operation:
        return jsonify({
            "success": False,
            "message": "Device and operation are required."
        }), 400

    device = find_device(device_name)

    if not device:
        return jsonify({
            "success": False,
            "message": f"Device '{device_name}' was not found."
        }), 404

    if device.get("role") != "router":
        return jsonify({
            "success": False,
            "message": "Create operations are currently available for routers only."
        }), 400

    try:
        if operation == "loopback":
            loopback_number = data.get("loopbackNumber")
            ip_address = data.get("ipAddress")
            subnet_mask = data.get("subnetMask")

            if (
                loopback_number is None
                or not str(loopback_number).isdigit()
                or not ip_address
                or not subnet_mask
            ):
                return jsonify({
                    "success": False,
                    "message": "Loopback number, IP address, and subnet mask are required."
                }), 400

            if int(loopback_number) < 0 or int(loopback_number) > 2147483647:
                return jsonify({
                    "success": False,
                    "message": "Loopback number is outside the allowed range."
                }), 400

            try:
                ipaddress.IPv4Address(ip_address)
                ipaddress.IPv4Address(subnet_mask)
            except ipaddress.AddressValueError:
                return jsonify({
                    "success": False,
                    "message": "Enter a valid IPv4 address and subnet mask."
                }), 400

            result = create_loopback(
                device,
                int(loopback_number),
                ip_address,
                subnet_mask,
            )

        elif operation == "static-route":
            network = data.get("network")
            subnet_mask = data.get("subnetMask")
            next_hop = data.get("nextHop")

            if not network or not subnet_mask or not next_hop:
                return jsonify({
                    "success": False,
                    "message": "Destination network, subnet mask, and next hop are required."
                }), 400

            try:
                ipaddress.IPv4Address(network)
                ipaddress.IPv4Address(subnet_mask)
                ipaddress.IPv4Address(next_hop)
            except ipaddress.AddressValueError:
                return jsonify({
                    "success": False,
                    "message": "Enter valid IPv4 addresses for the network, subnet mask, and next hop."
                }), 400

            result = create_static_route(
                device,
                network,
                subnet_mask,
                next_hop,
            )

        else:
            return jsonify({
                "success": False,
                "message": "Invalid Create operation."
            }), 400

        return jsonify({
            "success": result["success"],
            "device": device_name,
            "operation": operation,
            "message": result["message"],
            "output": result["output"],
        }), (200 if result["success"] else 400)

    except Exception:
        app.logger.exception("Create operation failed")
        return jsonify({
            "success": False,
            "message": "An unexpected error occurred while executing the Create operation."
        }), 500


@app.route("/api/update", methods=["POST"])
def update_operation():
    data = request.get_json(silent=True) or {}

    device_name = data.get("device")
    operation = data.get("operation")

    if not device_name or not operation:
        return jsonify({
            "success": False,
            "message": "Device and operation are required."
        }), 400

    device = find_device(device_name)

    if not device:
        return jsonify({
            "success": False,
            "message": f"Device '{device_name}' was not found."
        }), 404

    if device.get("role") != "router":
        return jsonify({
            "success": False,
            "message": "Update operations are currently available for routers only."
        }), 400

    try:
        if operation == "loopback-ip":
            loopback_number = data.get("loopbackNumber")
            ip_address = data.get("ipAddress")
            subnet_mask = data.get("subnetMask")

            if (
                loopback_number is None
                or not str(loopback_number).isdigit()
                or not ip_address
                or not subnet_mask
            ):
                return jsonify({
                    "success": False,
                    "message": "Loopback number, IP address, and subnet mask are required."
                }), 400

            if int(loopback_number) < 0 or int(loopback_number) > 2147483647:
                return jsonify({
                    "success": False,
                    "message": "Loopback number is outside the allowed range."
                }), 400

            try:
                ipaddress.IPv4Address(ip_address)
                ipaddress.IPv4Address(subnet_mask)
            except ipaddress.AddressValueError:
                return jsonify({
                    "success": False,
                    "message": "Enter a valid IPv4 address and subnet mask."
                }), 400

            result = update_loopback_ip(
                device,
                int(loopback_number),
                ip_address,
                subnet_mask,
            )

        elif operation == "interface-state":
            interface_name = data.get("interfaceName")
            state = data.get("state")

            if not interface_name or state not in ("shutdown", "no shutdown"):
                return jsonify({
                    "success": False,
                    "message": "A valid interface name and state are required."
                }), 400

            # Only permit ordinary physical and Loopback interfaces.
            import re

            if not re.fullmatch(
                r"(?:GigabitEthernet|FastEthernet|Ethernet|Loopback)\d+(?:/\d+)*",
                interface_name,
                re.IGNORECASE,
            ):
                return jsonify({
                    "success": False,
                    "message": "Invalid interface name."
                }), 400

            result = update_interface_state(
                device,
                interface_name,
                state,
            )

        else:
            return jsonify({
                "success": False,
                "message": "Invalid Update operation."
            }), 400

        return jsonify({
            "success": result["success"],
            "device": device_name,
            "operation": operation,
            "message": result["message"],
            "output": result["output"],
        }), (200 if result["success"] else 400)

    except Exception:
        app.logger.exception("Update operation failed")
        return jsonify({
            "success": False,
            "message": "An unexpected error occurred while executing the Update operation."
        }), 500


@app.route("/api/delete", methods=["POST"])
def delete_operation():
    data = request.get_json(silent=True) or {}

    device_name = data.get("device")
    operation = data.get("operation")

    if not device_name or not operation:
        return jsonify({
            "success": False,
            "message": "Device and operation are required."
        }), 400

    device = find_device(device_name)

    if not device:
        return jsonify({
            "success": False,
            "message": f"Device '{device_name}' was not found."
        }), 404

    if device.get("role") != "router":
        return jsonify({
            "success": False,
            "message": "Delete operations are currently available for routers only."
        }), 400

    try:
        if operation == "loopback":
            loopback_number = data.get("loopbackNumber")

            if (
                loopback_number is None
                or not str(loopback_number).isdigit()
            ):
                return jsonify({
                    "success": False,
                    "message": "A valid Loopback number is required."
                }), 400

            if int(loopback_number) < 0 or int(loopback_number) > 2147483647:
                return jsonify({
                    "success": False,
                    "message": "Loopback number is outside the allowed range."
                }), 400

            result = delete_loopback(
                device,
                int(loopback_number)
            )

        elif operation == "static-route":
            network = data.get("network")
            subnet_mask = data.get("subnetMask")
            next_hop = data.get("nextHop")

            if not network or not subnet_mask or not next_hop:
                return jsonify({
                    "success": False,
                    "message": "Destination network, subnet mask, and next hop are required."
                }), 400

            try:
                ipaddress.IPv4Address(network)
                ipaddress.IPv4Address(subnet_mask)
                ipaddress.IPv4Address(next_hop)

            except ipaddress.AddressValueError:
                return jsonify({
                    "success": False,
                    "message": "Enter valid IPv4 addresses for the network, subnet mask, and next hop."
                }), 400

            result = delete_static_route(
                device,
                network,
                subnet_mask,
                next_hop
            )

        else:
            return jsonify({
                "success": False,
                "message": "Invalid Delete operation."
            }), 400

        return jsonify({
            "success": result["success"],
            "device": device_name,
            "operation": operation,
            "message": result["message"],
            "output": result["output"],
        }), (200 if result["success"] else 400)

    except Exception:
        app.logger.exception("Delete operation failed")

        return jsonify({
            "success": False,
            "message": "An unexpected error occurred while executing the Delete operation."
        }), 500

@app.route("/api/open-cli", methods=["POST"])
def open_cli():
    try:
        subprocess.Popen(
            ["cmd.exe", "/C", "python main.py & prompt #$G"],
            cwd=r"C:\wizard\NetProj\automation",
            creationflags=subprocess.CREATE_NEW_CONSOLE
        )

        return jsonify({
            "success": True,
            "message": "Command Prompt opened successfully."
        })

    except Exception:
        app.logger.exception("Failed to open Command Prompt")

        return jsonify({
            "success": False,
            "message": "Unable to open Command Prompt."
        }), 500


@app.route("/api/ssh/connect", methods=["POST"])
def ssh_connect():
    data = request.get_json(silent=True) or {}

    device_name = data.get("device")

    if not device_name:
        return jsonify({
            "success": False,
            "message": "Please select a device."
        }), 400

    device = find_device(device_name)

    if not device:
        return jsonify({
            "success": False,
            "message": f"Device '{device_name}' was not found."
        }), 404

    host = device.get("host", "")
    username = device.get("username", "")
    role = device.get("role", "")

    # Validate inventory values before building the command.
    try:
        ipaddress.IPv4Address(host)
    except ipaddress.AddressValueError:
        return jsonify({
            "success": False,
            "message": "Invalid device IP address in inventory."
        }), 400

    if not re.fullmatch(r"[A-Za-z0-9_.-]+", username):
        return jsonify({
            "success": False,
            "message": "Invalid SSH username in inventory."
        }), 400

    if role not in ("router", "switch"):
        return jsonify({
            "success": False,
            "message": "Unsupported device role."
        }), 400

    try:
        ssh_options = (
            "ssh "
            "-o KexAlgorithms=+diffie-hellman-group14-sha1 "
            "-o HostKeyAlgorithms=+ssh-rsa "
        )

        # The EVE-NG switch requires an additional MAC algorithm.
        if role == "switch":
            ssh_options += "-o MACs=+hmac-sha1 "

        ssh_command = f"{ssh_options}{username}@{host}"

        subprocess.Popen(
            ["cmd.exe", "/C", ssh_command],
            cwd=str(Path(__file__).parent),
            creationflags=subprocess.CREATE_NEW_CONSOLE
        )

        return jsonify({
            "success": True,
            "message": f"SSH terminal opened for {device_name}."
        })

    except Exception:
        app.logger.exception("Failed to open SSH terminal")

        return jsonify({
            "success": False,
            "message": "Unable to open SSH terminal."
        }), 500

        
if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
