# WayVes

<figure>
  <img src="assets/logo.webp" alt="WayVes Logo">
  <figcaption>Rendered at 60 FPS using WayVes, <a href="starter-configs/wayves_logo.glsl">Configuration file here</a>
</figcaption>
</figure>

---
WayVes (**Way**land **V**isualis**e**r**s**) is an OpenGL-driven Visualiser Framework for Linux, on Wayland. Utilises PipeWire to capture Audio Data from Input or Output Devices, and displays the Visuals using the Wayland Layer Shell Protocol, specifically the GTK4 implementation of the Protocol.

## Getting Started

Check out the WayVes Wiki <a href="https://roonil.github.io">here</a>

# Features

- Multiple Visualiser types: NCS, Linear, Angular and Chain
- Modular Configuration specification via YAML
- Advanced Customisability for each Visualiser type
- Hot-reload for GLSL files: Watch your visual changes update in real-time!
- DMA-BUF exports (zero-copy, on the GPU): Export the final rendered Shader output to another Application
- Full control over various Audio capturing and transformation properties
- Supports real-time property updates for the Visualisers using Named Pipes
- Separate Post-Processing Configuration to chain multiple effects
- Manual attribute overrides for each Visualiser Configuration File - less clutter!

# Showcase

DMA-BUF exports used in Quickshell config: [WayVes Shell](https://github.com/Roonil/wayves-shell/) ![WayVes Shell](assets/Quickshell_DMA-BUF.png)<br>

Everything, Everywhere, All at once! (Wallpaper link: [Here](https://www.freepik.com/free-ai-image/batmobile-concept-car-with-neon-lights_233259012.htm#fromView=keyword&page=1&position=14&uuid=4847fb99-2cb4-4212-8c9d-b449f77feeeb&query=Gaming+car+wallpaper))

![BatMobile](assets/Batmobile_Extreme.png)<br>

Enabling Blur using layerrules in Hyprland (top-right Visualiser) (Wallpaper link: [Here](https://4kwallpapers.com/nature/mountains-reflections-minimal-render-digital-composition-5k-38.html)):<br>

![Sea Reflection](assets/Sea_Reflection.png)<br>

The Linear Shader (Wallpaper link: [Designed by upklyak / Freepik](https://www.freepik.com/free-vector/future-night-city-with-futuristic-skyscrapers_6612179.html)):<br>

![Linear](assets/Linear_ShowCase.png)<br>

Oh, you can get something like this too:<br>
![Clock](assets/Clock.webp)
<br>
Shows the current time, along with the currently-playing media's progress as colors that go around the clock, all made possible by just piping in the data you want!

# License

WayVes is licensed under the GNU General Public License v3.0 only (GPL-3.0-only), see [LICENSE](LICENSE).

Bundled third-party code keeps its own license:

- [CLI11](https://github.com/CLIUtils/CLI11) (`include/CLI/`): BSD-3-Clause, see [include/CLI/LICENSE](include/CLI/LICENSE)
- Periodic Perlin noise from [webgl-noise](https://github.com/stegu/webgl-noise) (`shaders/ncs/fragment/1.frag`): MIT, notice in the file
