from pathlib import Path

import yaml

from crud import (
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

def load_devices():
    """Load device inventory from devices.yaml."""
    yaml_path = Path(__file__).parent / "devices.yaml"

    with yaml_path.open("r", encoding="utf-8") as file:
        inventory = yaml.safe_load(file)

    return inventory["devices"]


def choose_devices(devices):
    """Let the user select one device or all devices."""
    print("\nAvailable devices:")

    for index, device in enumerate(devices, start=1):
        print(f"{index}. {device['name']} ({device['host']})")

    print("0. All devices")

    choice = input("Select device: ").strip()

    if choice == "0":
        return devices

    if choice.isdigit():
        index = int(choice) - 1

        if 0 <= index < len(devices):
            return [devices[index]]

    print("Invalid device selection.")
    return []


def read_menu(devices):
    """Display and handle Read operations."""
    while True:
        print("\n===== READ MENU =====")
        print("1. Read interface status")
        print("2. Read routing table")
        print("3. Read VLAN database")
        print("4. Backup running configuration")
        print("0. Back to main menu")

        choice = input("Choose a Read operation: ").strip()

        match choice:
            case "1":
                selected_devices = choose_devices(devices)

                for device in selected_devices:
                    read_interface_status(device)

            case "2":
                selected_devices = choose_devices(devices)

                for device in selected_devices:
                    read_routing_table(device)

            case "3":
                # VLAN database is relevant to S1, not R1 or R2.
                switch = next(
                    (device for device in devices if device["name"] == "S1"),
                    None,
                )

                if switch:
                    read_vlan_database(switch)
                else:
                    print("S1 was not found in the device inventory.")

            case "4":
                selected_devices = choose_devices(devices)

                for device in selected_devices:
                    backup_running_config(device)

            case "0":
                break

            case _:
                print("Invalid menu option. Try again.")

def create_menu(devices):
    """Display and handle Create operations."""
    while True:
        print("\n===== CREATE MENU =====")
        print("1. Create Loopback interface")
        print("2. Add static route")
        print("0. Back to main menu")

        choice = input("Choose a Create operation: ").strip()

        match choice:
            case "1":
                selected_devices = choose_devices(devices)

                if not selected_devices:
                    continue

                loopback_number = input("Enter Loopback number: ").strip()
                ip_address = input("Enter IP address: ").strip()
                subnet_mask = input("Enter subnet mask: ").strip()

                if not loopback_number.isdigit():
                    print("Loopback number must be a number.")
                    continue

                for device in selected_devices:
                    create_loopback(
                        device,
                        loopback_number,
                        ip_address,
                        subnet_mask,
                    )

            case "2":
                selected_devices = choose_devices(devices)

                if not selected_devices:
                    continue

                network = input("Enter destination network: ").strip()
                subnet_mask = input("Enter subnet mask: ").strip()
                next_hop = input("Enter next-hop IP address: ").strip()

                for device in selected_devices:
                    create_static_route(
                        device,
                        network,
                        subnet_mask,
                        next_hop,
                    )

            case "0":
                break

            case _:
                print("Invalid menu option. Try again.")

def update_menu(devices):
    """Display and handle Update operations."""
    while True:
        print("\n===== UPDATE MENU =====")
        print("1. Update Loopback IP address")
        print("2. Change interface state")
        print("0. Back to main menu")

        choice = input("Choose an Update operation: ").strip()

        match choice:
            case "1":
                selected_devices = choose_devices(devices)

                if not selected_devices:
                    continue

                loopback_number = input(
                    "Enter Loopback number to update: "
                ).strip()

                if not loopback_number.isdigit():
                    print("Loopback number must be a number.")
                    continue

                ip_address = input("Enter new IP address: ").strip()
                subnet_mask = input("Enter subnet mask: ").strip()

                for device in selected_devices:
                    update_loopback_ip(
                        device,
                        loopback_number,
                        ip_address,
                        subnet_mask,
                    )

            case "2":
                selected_devices = choose_devices(devices)

                if not selected_devices:
                    continue

                interface_name = input(
                    "Enter interface name (e.g. Loopback{num}): "
                ).strip()

                print("1. Shutdown interface")
                print("2. No shutdown")

                state_choice = input("Choose state: ").strip()

                match state_choice:
                    case "1":
                        state = "shutdown"
                    case "2":
                        state = "no shutdown"
                    case _:
                        print("Invalid state selection.")
                        continue

                for device in selected_devices:
                    update_interface_state(
                        device,
                        interface_name,
                        state,
                    )

            case "0":
                break

            case _:
                print("Invalid menu option. Try again.")

def delete_menu(devices):
    """Display and handle Delete operations."""
    while True:
        print("\n===== DELETE MENU =====")
        print("1. Delete Loopback interface")
        print("2. Delete static route")
        print("0. Back to main menu")

        choice = input("Choose a Delete operation: ").strip()

        match choice:
            case "1":
                selected_devices = choose_devices(devices)

                if not selected_devices:
                    continue

                loopback_number = input(
                    "Enter Loopback number to delete: "
                ).strip()

                if not loopback_number.isdigit():
                    print("Loopback number must be a number.")
                    continue

                for device in selected_devices:
                    delete_loopback(device, loopback_number)

            case "2":
                selected_devices = choose_devices(devices)

                if not selected_devices:
                    continue

                network = input("Enter destination network: ").strip()
                subnet_mask = input("Enter subnet mask: ").strip()
                next_hop = input("Enter next-hop IP address: ").strip()

                for device in selected_devices:
                    delete_static_route(
                        device,
                        network,
                        subnet_mask,
                        next_hop,
                    )

            case "0":
                break

            case _:
                print("Invalid menu option. Try again.")

def main():
    devices = load_devices()

    while True:
        print("""
==========================================================================================
=================================== NETWORK AUTOMATION ===================================
==========================================================================================""")
        print("1. Read")
        print("2. Create")
        print("3. Update")
        print("4. Delete")
        print("0. Exit")

        choice = input("Choose an operation: ").strip()

        match choice:
            case "1":
                read_menu(devices)

            case "2":
                create_menu(devices)

            case "3":
                update_menu(devices)

            case "4":
                delete_menu(devices)

            case "0":
                print("Exiting network automation.")
                break

            case _:
                print("Invalid menu option. Try again.")


if __name__ == "__main__":
    main()