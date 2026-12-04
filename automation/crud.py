from datetime import datetime
from pathlib import Path

from netmiko import ConnectHandler
from netmiko.exceptions import (
    NetmikoAuthenticationException,
    NetmikoTimeoutException,
)

import ipaddress


def connect_device(device):
    """Connect to a device using details from the YAML inventory."""
    connection_details = {
        key: value for key, value in device.items() if key not in ("name", "role")
    }
    return ConnectHandler(**connection_details)


def read_command(device, command):
    """Connect, execute a show command, and return its output."""
    connection = None

    try:
        print(f"\nConnecting to {device['name']} ({device['host']})...")

        connection = connect_device(device)
        output = connection.send_command(command)

        print(f"\n--- {device['name']} | {command} ---")
        print(output)

        return output

    except NetmikoTimeoutException as error:
        print(f"Connection timed out: {device['name']}")
        print(f"Details: {error!r}")

    except NetmikoAuthenticationException as error:
        print(f"Authentication failed: {device['name']}")
        print(f"Details: {error!r}")

    except Exception as error:
        print(f"Error on {device['name']}: {error}")

    finally:
        if connection:
            connection.disconnect()

    return None


def read_interface_status(device):
    """Read interface status."""
    return read_command(device, "show ip interface brief")


def read_routing_table(device):
    """Read the routing table."""
    return read_command(device, "show ip route")


def read_vlan_database(device):
    """Read the VLAN database (normally used on the switch)."""
    return read_command(device, "show vlan brief")


def backup_running_config(device):
    """Save a device's running configuration to a timestamped text file."""
    connection = None

    try:
        print(f"\nConnecting to {device['name']} ({device['host']})...")

        connection = connect_device(device)
        output = connection.send_command("show running-config")

        # Create a backups folder beside this Python file.
        backup_folder = Path(__file__).parent / "backups"
        backup_folder.mkdir(exist_ok=True)

        timestamp = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
        filename = f"{device['name']}_{timestamp}.txt"
        backup_path = backup_folder / filename

        backup_path.write_text(output, encoding="utf-8")

        print(f"Backup saved: {backup_path}")
        return str(backup_path)

    except NetmikoTimeoutException as error:
        print(f"Connection timed out: {device['name']}")
        print(f"Details: {error!r}")

    except NetmikoAuthenticationException as error:
        print(f"Authentication failed: {device['name']}")
        print(f"Details: {error!r}")

    except Exception as error:
        print(f"Backup error on {device['name']}: {error}")

    finally:
        if connection:
            connection.disconnect()


def create_loopback(device, loopback_number, ip_address, subnet_mask):
    """Create a Loopback interface, save it, and verify it."""
    connection = None
    interface_name = f"Loopback{loopback_number}"

    try:
        print(f"\nConnecting to {device['name']} ({device['host']})...")

        connection = connect_device(device)

        # Check whether this Loopback already exists.
        existing = connection.send_command(
            f"show ip interface brief | include {interface_name}"
        )

        if existing.strip():
            message = f"{interface_name} already exists on {device['name']}."
            print(message)
            return {"success": False, "message": message, "output": existing}

        commands = [
            f"interface {interface_name}",
            f"ip address {ip_address} {subnet_mask}",
            "no shutdown",
        ]

        connection.send_config_set(commands)
        connection.save_config()

        # Verify the new interface.
        output = connection.send_command(
            f"show ip interface brief | include {interface_name}"
        )

        print(f"\n--- Verification: {device['name']} ---")
        print(output)

        if output.strip():
            message = f"{interface_name} created successfully."
            print(message)
            return {
                "success": True,
                "message": message,
                "output": output,
            }
        else:
            message = f"Could not verify {interface_name}."
            print(message)
            return {
                "success": False,
                "message": message,
                "output": output,
            }
    except NetmikoTimeoutException as error:
        message = f"Connection timed out: {device['name']}"
        print(message)
        print(f"Details: {error!r}")
        return {"success": False, "message": message, "output": ""}

    except NetmikoAuthenticationException as error:
        message = f"Authentication failed: {device['name']}"
        print(message)
        print(f"Details: {error!r}")
        return {"success": False, "message": message, "output": ""}

    except Exception as error:
        message = f"Create Loopback error on {device['name']}: {error}"
        print(message)
        return {"success": False, "message": message, "output": ""}

    finally:
        if connection:
            connection.disconnect()


def create_static_route(device, network, subnet_mask, next_hop):
    """Create a static route, save it, and verify it."""
    connection = None

    try:
        print(f"\nConnecting to {device['name']} ({device['host']})...")

        connection = connect_device(device)

        route_command = f"ip route {network} {subnet_mask} {next_hop}"

        # Check whether the route already exists.
        existing = connection.send_command(
            f"show running-config | include {route_command}"
        )

        if existing.strip():
            message = f"Static route already exists on {device['name']}."
            print(message)
            return {
                "success": False,
                "message": message,
                "output": existing,
            }

        connection.send_config_set([route_command])
        connection.save_config()

        # TODO Verify the route in the routing table.
        # output = connection.send_command(f"show ip route {network}")

        # Verify the configured route, even if its next hop is not reachable.
        output = connection.send_command(
            f"show running-config | include {route_command}"
        )

        if output.strip():
            message = "Static route created successfully."
            print(message)
            return {
                "success": True,
                "message": message,
                "output": output,
            }

        message = "Could not verify the static route in the running configuration."
        print(message)
        return {
            "success": False,
            "message": message,
            "output": output,
        }
        
    except NetmikoTimeoutException as error:
        message = f"Connection timed out: {device['name']}"
        print(message)
        print(f"Details: {error!r}")
        return {"success": False, "message": message, "output": ""}

    except NetmikoAuthenticationException as error:
        message = f"Authentication failed: {device['name']}"
        print(message)
        print(f"Details: {error!r}")
        return {"success": False, "message": message, "output": ""}

    except Exception as error:
        message = f"Create static route error on {device['name']}: {error}"
        print(message)
        return {"success": False, "message": message, "output": ""}

    finally:
        if connection:
            connection.disconnect()


def update_loopback_ip(device, loopback_number, ip_address, subnet_mask):
    """Update a Loopback IP address, save it, and verify it."""
    connection = None
    interface_name = f"Loopback{loopback_number}"

    try:
        print(f"\nConnecting to {device['name']} ({device['host']})...")

        connection = connect_device(device)

        # Confirm that the interface exists before changing it.
        existing = connection.send_command(
            f"show ip interface brief | include {interface_name}"
        )

        if not existing.strip():
            message = f"{interface_name} does not exist on {device['name']}."
            print(message)
            return {
                "success": False,
                "message": message,
                "output": existing,
            }

        commands = [
            f"interface {interface_name}",
            f"ip address {ip_address} {subnet_mask}",
            "no shutdown",
        ]

        connection.send_config_set(commands)
        connection.save_config()

        output = connection.send_command(
            f"show ip interface brief | include {interface_name}"
        )

        print(f"\n--- Verification: {device['name']} ---")
        print(output)
        
        if output.strip():
            message = f"{interface_name} updated successfully."
            print(message)
            return {
                "success": True,
                "message": message,
                "output": output,
            }

        message = f"Could not verify the update of {interface_name}."
        print(message)
        return {
            "success": False,
            "message": message,
            "output": output,
        }

    except NetmikoTimeoutException as error:
        message = f"Connection timed out: {device['name']}"
        print(message)
        print(f"Details: {error!r}")
        return {"success": False, "message": message, "output": ""}

    except NetmikoAuthenticationException as error:
        message = f"Authentication failed: {device['name']}"
        print(message)
        print(f"Details: {error!r}")
        return {"success": False, "message": message, "output": ""}

    except Exception as error:
        message = f"Update IP error on {device['name']}: {error}"
        print(message)
        return {"success": False, "message": message, "output": ""}

    finally:
        if connection:
            connection.disconnect()


def update_interface_state(device, interface_name, state):
    """Shut down or enable an interface, save it, and verify."""
    connection = None

    try:
        print(f"\nConnecting to {device['name']} ({device['host']})...")

        connection = connect_device(device)

        if state == "shutdown":
            command = "shutdown"
        elif state == "no shutdown":
            command = "no shutdown"
        else:
            message = "Invalid interface state."
            print(message)
            return {"success": False, "message": message, "output": ""}

        commands = [
            f"interface {interface_name}",
            command,
        ]

        connection.send_config_set(commands)
        connection.save_config()

        output = connection.send_command(
            f"show ip interface brief | include {interface_name}"
        )

        print(f"\n--- Verification: {device['name']} ---")
        print(output)
        
        if output.strip():
            message = f"{interface_name} updated successfully."
            print(message)
            return {
                "success": True,
                "message": message,
                "output": output,
            }

        message = f"Could not verify the update of {interface_name}."
        print(message)
        return {
            "success": False,
            "message": message,
            "output": output,
        }

    except NetmikoTimeoutException as error:
        message = f"Connection timed out: {device['name']}"
        print(message)
        print(f"Details: {error!r}")
        return {"success": False, "message": message, "output": ""}

    except NetmikoAuthenticationException as error:
        message = f"Authentication failed: {device['name']}"
        print(message)
        print(f"Details: {error!r}")
        return {"success": False, "message": message, "output": ""}

    except Exception as error:
        message = f"Update interface state error on {device['name']}: {error}"
        print(message)
        return {"success": False, "message": message, "output": ""}

    finally:
        if connection:
            connection.disconnect()


def delete_loopback(device, loopback_number):
    """Delete a Loopback interface, save, and verify."""
    connection = None
    interface_name = f"Loopback{loopback_number}"

    try:
        print(f"\nConnecting to {device['name']} ({device['host']})...")

        connection = connect_device(device)

        # Check whether the interface exists.
        existing = connection.send_command(
            f"show ip interface brief | include {interface_name}"
        )

        if not existing.strip():
            message = f"{interface_name} does not exist on {device['name']}."
            print(message)

            return {
                "success": False,
                "message": message,
                "output": existing,
            }

        connection.send_config_set([f"no interface {interface_name}"])

        connection.save_config()

        # Verify that the interface is gone.
        output = connection.send_command(
            f"show ip interface brief | include {interface_name}"
        )

        print(f"\n--- Verification: {device['name']} ---")
        print(output)
        
        if not output.strip():
            message = f"{interface_name} deleted successfully."
            print(message)

            return {
                "success": True,
                "message": message,
                "output": output,
            }

        message = f"Could not verify deletion of {interface_name}."
        print(message)

        return {
            "success": False,
            "message": message,
            "output": output,
        }

    except NetmikoTimeoutException as error:
        message = f"Connection timed out: {device['name']}"
        print(message)
        print(f"Details: {error!r}")
        return {"success": False, "message": message, "output": ""}

    except NetmikoAuthenticationException as error:
        message = f"Authentication failed: {device['name']}"
        print(message)
        print(f"Details: {error!r}")
        return {"success": False, "message": message, "output": ""}

    except Exception as error:
        message = f"Delete Loopback error on {device['name']}: {error}"
        print(message)
        return {"success": False, "message": message, "output": ""}

    finally:
        if connection:
            connection.disconnect()


def delete_static_route(device, network, subnet_mask, next_hop):
    """Delete a static route, save, and verify."""
    connection = None

    try:
        print(f"\nConnecting to {device['name']} ({device['host']})...")

        connection = connect_device(device)

        route_command = f"ip route {network} {subnet_mask} {next_hop}"

        # Check whether the exact route exists in the configuration.
        existing = connection.send_command(
            f"show running-config | include {route_command}"
        )

        if not existing.strip():
            message = f"Static route does not exist on {device['name']}."
            print(message)

            return {
                "success": False,
                "message": message,
                "output": existing,
            }

        connection.send_config_set([f"no {route_command}"])

        connection.save_config()

        # Verify that the route is no longer configured.
        output = connection.send_command(
            f"show running-config | include {route_command}"
        )

        print(f"\n--- Verification: {device['name']} ---")
        print(output)

        if not output.strip():
            message = "Static route deleted successfully."
            print(message)

            return {
                "success": True,
                "message": message,
                "output": output,
            }

        message = "Could not verify deletion of the static route."
        print(message)

        return {
            "success": False,
            "message": message,
            "output": output,
        }

    except NetmikoTimeoutException as error:
        message = f"Connection timed out: {device['name']}"
        print(message)
        print(f"Details: {error!r}")
        return {"success": False, "message": message, "output": ""}

    except NetmikoAuthenticationException as error:
        message = f"Authentication failed: {device['name']}"
        print(message)
        print(f"Details: {error!r}")
        return {"success": False, "message": message, "output": ""}

    except Exception as error:
        message = f"Delete static route error on {device['name']}: {error}"
        print(message)
        return {"success": False, "message": message, "output": ""}

    finally:
        if connection:
            connection.disconnect()
