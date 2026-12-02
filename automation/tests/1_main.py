from pathlib import Path

import yaml

from crud import (
    read_interface_status,
    read_routing_table,
    read_vlan_database,
    backup_running_config,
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


def main():
    devices = load_devices()

    while True:
        print("\n===== NETWORK AUTOMATION =====")
        print("1. Read interface status")
        print("2. Read routing table")
        print("3. Read VLAN database")
        print("4. Backup running configuration")
        print("0. Exit")

        choice = input("Choose an operation: ").strip()

        if choice == "0":
            print("Exiting network automation.")
            break

        elif choice in ("1", "2", "4"):
            selected_devices = choose_devices(devices)

            for device in selected_devices:
                if choice == "1":
                    read_interface_status(device)

                elif choice == "2":
                    read_routing_table(device)

                elif choice == "4":
                    backup_running_config(device)

        elif choice == "3":
            print("\nThe VLAN database is most relevant on S1.")
            selected_devices = choose_devices(devices)

            for device in selected_devices:
                read_vlan_database(device)

        else:
            print("Invalid menu option. Try again.")


if __name__ == "__main__":
    main()
