const path = require("path");
const fetch = require("node-fetch");

// Require the fastify framework and instantiate it
const fastify = require("fastify")({
  // set this to true for detailed logging:
  logger: false,
});

// Setup our static files
fastify.register(require("@fastify/static"), {
  root: path.join(__dirname, "public"),
  prefix: "/", // optional: default '/'
});

// fastify-formbody lets us parse incoming forms
fastify.register(require("@fastify/formbody"));

// point-of-view is a templating manager for fastify
fastify.register(require("@fastify/view"), {
  engine: {
    handlebars: require("handlebars"),
  },
});

// Our main GET home page route, pulls from src/pages/index.hbs
fastify.get("/", async (request, reply) => {
  var response = await fetch(
    "https://docs.getgrist.com/api/docs/ctScWaoTj7UAKGxm1mVpuK/tables/Tours/records",
    { method: 'GET', redirect: 'follow', headers: { "Authorization": `Bearer ${process.env.GRIST_API_KEY}` } }
  );
  var json = await response.text();
  return reply.view("/src/pages/index.hbs", { greeting: json });
});

// Our main GET home page route, pulls from src/pages/index.hbs
fastify.get("/trailheads.geojson", async (request, reply) => {
  // Pull records from Grist
  var response = await fetch(
    "https://docs.getgrist.com/api/docs/ctScWaoTj7UAKGxm1mVpuK/tables/Tours/records",
    { method: 'GET', redirect: 'follow', headers: { "Authorization": `Bearer ${process.env.GRIST_API_KEY}` } }
  );
  var json = await response.text();
  var data = JSON.parse(json);
  
  // Map Grist records into a basic "trailhead" object
  var trailheads = data.records.map(r => ({ 
    id: r.id,
    lat: r.fields.Lat,
    lon: r.fields.Lon,
    name: r.fields.Name,
  }));

  return reply.send({
    "type": "FeatureCollection",
    "features":
      // map the trailheads objects into GeoJSON features
      trailheads.map(t => ({
        "type": "Feature",
        "properties": { id: t.id, name: t.name },
        // earthquake example "properties": { "id": "ak16994521", "mag": 2.3, "time": 1507425650893, "felt": null, "tsunami": 0 },
        // "geometry": { "type": "Point", "coordinates": [ -151.5129, 63.1016, 0.0 ] } },
        "geometry": {
          "coordinates": [
            t.lon,
            t.lat,
            // altitude 0
          ],
          "type": "Point"
        }
      }))
  });
});

// A POST route to handle form submissions
fastify.post("/", function (request, reply) {
  let params = {
    greeting: "Hello Form!",
  };
  // request.body.paramName <-- a form post example
  return reply.view("/src/pages/index.hbs", params);
});

// Run the server and report out to the logs
fastify.listen(
  { port: process.env.PORT, host: "0.0.0.0" },
  function (err, address) {
    if (err) {
      console.error(err);
      process.exit(1);
    }
    console.log(`Your app is listening on ${address}`);
  }
);
