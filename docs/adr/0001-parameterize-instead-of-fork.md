# Parameterize gravel-m11n.brf instead of forking a new profile

We need a smoother, more-tarmac-mixed variant of `gravel-m11n.brf` for allroad bikes on 35-40mm tires. The repo's existing convention (visible in `gravel-m11n.brf`'s own header, "copy from fastbike-verylowtraffic.brf") is to fork a full profile file per use case, and BRouter's `.brf` format has no include mechanism, so forking was the default assumption going in.

We chose instead to add a boolean parameter, `smooth_gravel_mode`, directly to `gravel-m11n.brf`, using BRouter's `%paramName%` mechanism to expose it as a bikerouter.de UI toggle. This keeps the surface/tracktype/smoothness/mtb-scale tuning logic in one file with two explicit values per table, rather than duplicating and independently maintaining ~540 lines across two files. The trade-off is that the two riding modes are now coupled in one script — a change to shared logic (access rules, turn instructions, kinematic model) affects both modes at once, and the penalty tables carry two columns of values instead of one.

`smooth_gravel_mode` defaults to on, since it is now the primary mode this profile is tuned for; toggling it off recovers the original long-distance-gravel behavior.
