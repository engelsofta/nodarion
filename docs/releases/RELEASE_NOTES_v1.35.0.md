**🔌 The cables have stage presence now.**

### FRITZ!Mesh

- Added Ethernet and Powerline devices to the Mesh map when the FRITZ!Box reports their links. This addresses [#27](https://github.com/engelsofta/nodarion/issues/27).
- Added independent visibility controls for Mesh nodes, Wi-Fi, Ethernet and Powerline clients. Turning Powerline off also hides adapters that have an Ethernet uplink.
- Improved names for switches and other devices. When the Mesh map only has a MAC address, it uses the matching name from the device list if the match is unambiguous.
- Allocated more space to busy access points, reduced overlapping icons and kept device labels closer to their icons.
- Made Mesh backhaul links easier to trace, including paths through Powerline adapters. Removed the redundant placeholder when a reported path already reaches the Mesh master.
- Added hover tooltips with reported link rates and clearer connection styling. Ethernet and Powerline use solid lines with distinct colors, and device icons match their filter colors.

### Dashboard and settings

- Improved light-mode contrast across the overview, settings, DNS Live and Mesh map.
- Moved the warning counters into the **Warnings and anomalies** card and refined numeric fields with units such as minutes and hours.
- Tightened the spacing in the Nodarion header and refreshed the anonymized Mesh map preview in both READMEs.
