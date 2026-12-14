# Hardware reconstruction

[Report](../README.md) · [Startup](RUNNING.md)

![Wiring reference](../assets/diagrams/sensor-wiring.png)

This is a logical reconstruction from the archived channel map, not a photograph-verified enclosure drawing. Before claiming exact mechanical reproducibility, add the adapter SKU, power supply specifications, cable lengths, mounting dimensions, board-axis photos, and utensil-to-sensor distances.

## Upstream connection: repeat independently for each Pi

With the Pi powered off, use a Pi I²C/Qwiic adapter or a correctly wired GPIO-to-Qwiic cable. Connect to the mux's **MAIN/upstream** connector, not a numbered downstream channel.

| Pi physical header pin | Signal | Qwiic convention |
|---|---|---|
| 1 | 3.3 V | Red |
| 3 | GPIO2 / SDA1 | Blue |
| 5 | GPIO3 / SCL1 | Yellow |
| 6 | Ground | Black |

Verify pin labels rather than relying on the colors of generic extension wires. Qwiic uses a four-pin JST-SH connector at 1 mm pitch. Do not connect 5 V to a Qwiic 3.3 V power line. Pi header reference: [Raspberry Pi hardware documentation](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html). Cable reference: [SparkFun Qwiic cable kit](https://www.sparkfun.com/sparkfun-qwiic-cable-kit.html).

The multiplexer's two MAIN connectors, when present, are the upstream bus; they do not create independent channels. Connect each same-address sensor to its own numbered channel. Each cable carries power and ground as well as SDA/SCL. The program selects the channel before a transaction and deselects it afterward. The Pi's I²C controller must be enabled. Each Pi has its own mux and power; do not join the two I²C buses together.

## Motion Pi branches

| Channel | Name | Device | Address | Measurement used |
|---|---|---|---|---|
| 0 | LH | LSM6DS3-family | 0x6A | Acceleration + angular velocity |
| 3 | HF | LSM6DS3-family | 0x6A | Acceleration + angular velocity; head commands use gyro |
| 4 | RH | BNO055 | 0x28 | Acceleration + angular velocity, mode 0x08 |
| 5 | HS | MSA311 | 0x62 | Acceleration only; monitored, not direction fusion |

Current LSM logged chip identity is `0x6A`, handled by LSM6DS3TRC; the initializer also has an original LSM6DS3 identity path. Inspect the startup output instead of assuming all similarly labeled boards have the same identity. Recorded configurations: LSM `CTRL1_XL=0x48`, `CTRL2_G=0x4C`, `CTRL3_C=0x44`; BNO normal power, units register 0, IMUPLUS mode 0x08. Do not hand-edit registers during acquisition.

Mount the left/right modules on the hand backs and HF at the forehead; attach HS at the right temple. Axis-specific rules depend on repeatable mounting. **ADD:** close-up photos showing printed axes and orientation relative to the wearer. “Top faces the forehead” alone is not enough to reproduce signed-axis thresholds.

## Utensil Pi branches and thresholds

| Channel | Station | Device / address | Pickup below | Return above |
|---|---|---|---:|---:|
| 0 | Chopsticks | APDS9960 / 0x39 | 81 | 150 |
| 1 | Knife | APDS9960 / 0x39 | 68 | 126 |
| 5 | Spatula | APDS9960 / 0x39 | 83 | 155 |
| 6 | Salt grinder | APDS9960 / 0x39 | 80 | 160 |
| 7 | Pepper grinder | VCNL4040 / 0x60 | 120 | 300 |

These are raw proximity thresholds from the code, not distances in millimetres. Check exact comparison behavior in [the publisher](../pi-utensils/utensil_detection.py). Sample interval is 0.15 s; debounce count is 3; periodic state interval is 1 s. Start with tools in their marked resting positions. Tool shape, distance, ambient conditions, and mounting can change readings; do not reuse thresholds untested after rearranging the station.

## Assembly and validation order

1. Power off; connect Pi → adapter → mux MAIN → sensor channels according to the tables.
2. Inspect joints and provide strain relief so moving the wearable does not pull connector contacts. Record actual cable lengths and mounting materials.
3. Power on, enable I²C, install dependencies, and run one acquisition process only.
4. Check device IDs, configuration, stationary readings, and natural movement. Invalid data must not be used to fit thresholds.
5. Check station presence with each tool in place, picked up, and returned. Log raw proximity and validity.
6. Run the full application; verify head commands, matching hand feedback, station transitions, and manual recovery. Use a safe rehearsal before a heated cooking test.
7. Record the tested commit, orientation, actual sampling timing, faults, and interventions. Do not infer long-term stability from a short successful run.

No flex sensor/ADC/NFC wiring belongs to this implementation. Those were exploration options only. A nearby display may use SPI; the inspected `screen_boot_script.py` did not access this I²C bus. BNO055 may still exhibit I²C/mux compatibility issues even with correct wiring; see [Adafruit's FAQ](https://learn.adafruit.com/adafruit-bno055-absolute-orientation-sensor/faqs).
