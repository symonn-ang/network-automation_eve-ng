
from pathlib import Path

import yaml
from flask import Flask, jsonify, request
from flask_cors import CORS

from crud import (
    read_interface_status,
    read_routing_table,
    read_vlan_database,
    backup_running_config,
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

    return next(
        (device for device in devices if device["name"] == device_name),
        None
    )


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "success": True,
        "message": "Network Automation API is running!"
    })


@app.route("/api/devices", methods=["GET"])
def get_devices():
    devices = load_devices()

    safe_devices = [
        {
            "name": device["name"],
            "ip": device["host"],
            "type": device["device_type"],
            "role": device["role"],
        }
        for device in devices
    ]

    return jsonify({
        "success": True,
        "devices": safe_devices
    })


@app.route("/api/read", methods=["POST"])
def read_operation():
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

    read_operations = {
        "interfaces": read_interface_status,
        "routing": read_routing_table,
        "vlans": read_vlan_database,
        "backup": backup_running_config,
    }

    if operation not in read_operations:
        return jsonify({
            "success": False,
            "message": "Invalid Read operation."
        }), 400

    if operation == "vlans" and device.get("role") != "switch":
        return jsonify({
            "success": False,
            "message": "VLAN database is only available for switches."
        }), 400

    try:
        output = read_operations[operation](device)

        if output is None:
            return jsonify({
                "success": False,
                "message": "The operation failed. Check the Flask terminal for details."
            }), 500

        return jsonify({
            "success": True,
            "device": device_name,
            "operation": operation,
            "output": output,
        })

    except Exception as error:
        app.logger.exception("Read operation failed")

        return jsonify({
            "success": False,
            "message": str(error)
        }), 500


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
