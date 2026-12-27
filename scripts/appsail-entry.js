"use strict";

const port =
  process.env.X_ZOHO_CATALYST_LISTEN_PORT || process.env.PORT || "3000";

process.env.PORT = String(port);
process.env.HOSTNAME = "0.0.0.0";

// eslint-disable-next-line @typescript-eslint/no-require-imports
require("./server.js");
