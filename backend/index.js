const express = require("express");
const { exec } = require("child_process");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

/* HEALTH CHECK */
app.get("/", (req, res) => {
  res.send("Urumi Store Orchestrator Running");
});

/* CREATE STORE */
app.post("/stores", (req, res) => {
  const storeName = req.body.name;

  if (!storeName) {
    return res.status(400).send("Store name required");
  }

  const cmd = `helm install ${storeName} ../helm/store \
    --set store.name=${storeName} \
    --set ingress.host=${storeName}.localhost`;

  exec(cmd, (error, stdout, stderr) => {
    if (error) {
      console.error(stderr);
      return res.status(500).send("Store creation failed");
    }

    res.send("Provisioning started");
  });
});

/* DELETE STORE */
app.delete("/stores/:name", (req, res) => {
  const storeName = req.params.name;

  exec(`helm uninstall ${storeName}`, (err) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Helm uninstall failed");
    }

    exec(`kubectl delete ns store-${storeName}`, () => {
      res.send("Store deleted");
    });
  });
});

/* LIST STORES WITH STATUS */
app.get("/stores", (req, res) => {
  exec("helm list -q", (error, stdout) => {
    if (error) {
      console.error(error);
      return res.status(500).send("Helm list failed");
    }

    const releases = stdout
      .split("\n")
      .filter(name => name.trim() !== "");

    if (releases.length === 0) {
      return res.json([]);
    }

    const stores = [];
    let completed = 0;

    releases.forEach(storeName => {
      const namespace = `store-${storeName}`;

      exec(
        `kubectl get pods -n ${namespace} --no-headers`,
        (err, podOutput) => {

          let status = "Provisioning";

          if (err) {
            status = "Failed";
          } else if (podOutput.includes("Running")) {
            status = "Ready";
          }

          stores.push({
            name: storeName,
            namespace: namespace,
            status: status,
            url: `http://${storeName}.localhost`,
            createdAt: new Date().toISOString()
          });


          completed++;

          if (completed === releases.length) {
            res.json(stores);
          }
        }
      );
    });
  });
});

app.listen(4000, () => {
  console.log("Backend running on port 4000");
});
