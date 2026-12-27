# Earlier-system verification drivers

Run Verify-history.py beside the supplied evidence in the Legacy reports directory using Python 3. It cross-checks the archived hashes, counts, scenario assertions, native receipts and comparison rows. It never starts a server.

The remaining drivers document the isolated verification workspaces. The historical harness scripts rely on the original private development directory layout, earlier test sources, a Java 11 toolchain with Nashorn and a Node runtime supporting isolated VM contexts. They are retained for review. They are not a one-click public gameplay suite. Do not point them at a running or personal world.

The standalone decision probes accept deployed Autonomy11.js files. boundaries.cjs takes the path, number of synthetic residents and optional CSV output file. diversity.cjs takes the path. replay.cjs takes the path and reads a synthetic saved object on standard input. portals.cjs expects the prepared A and B subfolders alongside C, followed by the superseded C2 script path.

The native and skills directories contain the Java 11 host probes and accelerated XP drivers for review. They require the original private fixture tree, the earlier v1.3 synthetic test hooks and host, and the original server classes. Machine-specific paths use JAVA_HOME, LW_TEST_BRIDGE and LW_SYNTHETIC_GAME here. The last two refer only to the private test tools and a synthetic fixture, respectively. Asset caches, private profiles, test worlds, economy databases and generated Java class files are excluded.
