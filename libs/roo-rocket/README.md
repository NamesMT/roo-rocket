> [!WARNING]
> **Deprecated.** Roo Code has been discontinued, and Roo Rocket is no longer maintained. Existing releases and the documentation below remain available for users maintaining older configurations. Avoid starting new projects with Roo Rocket.

# roo-rocket

**roo-rocket** is the core engine of `roo-rocket` monorepo, containing all of the core logics that allows you to create and ship your rocket-powered `troop` (dictionary: collective of kangaroos) to the world!

## Training your troop

### Start training

To start training your own `troop`, `Roo Rocket` requires a `rocket assembly`, which is these components:
  * `frame/`: the rocket frame, containing the base files that will be processed and built out, only the listed patterns are allowed:
    * `.roomodes`: the `.roomodes` definition to add custom modes for the user.
    * `.roo/*`: the `.roo` folder, containing files that will populate/override instructions for Roo modes, MCP configs, etc.
  * `fuel/`: the rocket fuel, containing the files that will be used as context to build the rocket, feel free to add any files as you need.
  * `rocket.config.ts`: the rocket config file, containing the instructions to for `RR` to assemble and allowing customization of the rocket.
    * Utilizes TypeScript on development side for type safety & autocomplete DX, bundles to JSON5 for safety and human-readability at client-side.

#### `rocket.config.ts` available configurations:

Please refer to [**Typedoc page**](https://namesmt.github.io/config-rocket/interfaces/RocketConfig.html)
