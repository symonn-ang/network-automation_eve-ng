
from pathlib import Path

import yaml
from netmiko import ConnectHandler
from netmiko.exceptions import (
    NetmikoAuthenticationException,
    NetmikoTimeoutException,
)


def load_devices():
    """Load device inventory from the YAML file."""
    yaml_path = Path(__file__).parent / "devices.yaml"

    with yaml_path.open("r", encoding="utf-8") as file:
        inventory = yaml.safe_load(file)

    return inventory["devices"]


def test_connection(device):
    """Connect to a device and display its interface status."""
    print(f"\nConnecting to {device['name']} ({device['host']})...")

    connection = None

    try:
        # Remove our inventory label; Netmiko doesn't accept "name"
        connection_details = {
            key: value
            for key, value in device.items()
            if key != "name"
        }

        connection = ConnectHandler(**connection_details)

        print(f"Connected to {device['name']} successfully!\n")

        output = connection.send_command("show ip interface brief")
        print(output)

    except NetmikoTimeoutException:
        print(f"Connection timed out: {device['name']}")

    except NetmikoAuthenticationException:
        print(f"Authentication failed: {device['name']}")
        print("Check the username and SSH password in devices.yaml.")

    except Exception as error:
        print(f"Connection error: {error}")

    finally:
        if connection:
            connection.disconnect()


def main():
    devices = load_devices()

    # For our first test, connect only to R1.
    test_connection(devices[0])


if __name__ == "__main__":
    main()
