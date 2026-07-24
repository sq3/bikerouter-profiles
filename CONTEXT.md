# BRouter Profiles

Custom BRouter routing profiles (`.brf` files) for use with bikerouter.de. Each profile encodes a riding-style preference (surface tolerance, traffic tolerance, etc.) as a cost function over OSM way/node tags.

## Language

**smooth_gravel_mode**:
A boolean parameter on `gravel-m11n.brf` that shifts the surface/tracktype/smoothness/mtb-scale penalty tables to suit an allroad bike on 35-40mm tires: tarmac and fine-gravel/compacted forest tracks become roughly equally preferred, plain "gravel" is discouraged (not excluded), and natural surfaces (dirt/mud/sand) and easy technical trails are excluded more aggressively than the base profile. Defaults to on.
_Avoid_: allroad_mode, low_offroad_mode, tire_width

**ridable-for-mode surface**:
The set of OSM `surface`/`tracktype`/`smoothness` tag values a profile treats as low-penalty (attractive) versus high-penalty (avoided). `gravel-m11n.brf`'s base mode targets `tracktype=grade2` + `surface=gravel|fine_gravel`; `smooth_gravel_mode` narrows this to `fine_gravel|compacted` and tarmac, discouraging plain `gravel`, `pebblestone`, and `unpaved`.
_Avoid_: rideability, surface quality

### Profile generator

**bike tier**:
A generated-profile setting (Road / Allroad-Gravel / Mountain bike) that fixes the surface/tracktype/mtb-scale *ceiling* — which surfaces are excluded outright because a given tire width/tread physically can't handle them. Independent of preference; a Road tier stays near-pavement-only regardless of the paved-vs-offroad mix setting.
_Avoid_: bike type, profile mode

**paved-vs-offroad mix**:
A generated-profile setting (Prefer gravel/tracks / Balanced / Prefer tarmac) that adjusts how strongly tarmac is preferred over the offroad surfaces a bike tier already permits. Only affects surfaces that are viable for the chosen tier — it cannot make an excluded surface attractive.
_Avoid_: surface preference, gravel slider

**hilliness level**:
A generated-profile setting (None / Mild / Moderate / Strong) that scales `uphillcost`/`downhillcost` magnitude. Replaces the boolean `consider_elevation` for profiles built via the generator.
_Avoid_: elevation preference, hill avoidance
