const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f || (m.f = ["./web-CaDDyaC_.js", "./dist-B2FW1Wim.js"]),
) => i.map((i) => d[i]);

import { i as e } from "./dist-B2FW1Wim.js";
import { t } from "./preload-helper-DYl5dUZ5.js";
var n = e(`Preferences`, {
  web: () =>
    t(
      () => import(`./web-CaDDyaC_.js`).then((e) => new e.PreferencesWeb()),
      __vite__mapDeps([0, 1]),
      import.meta.url,
    ),
});
export { n as Preferences };
