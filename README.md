# Serve Records from Grist Table

This pulls all the records from a Grist table and displays them.

## Setup Steps

Click on `package.json` then use the "Add Package" function in Glitch.  Then you can include and use `fetch()`.

```javascript
const fetch = require("node-fetch");
```

## Grist Data

Make a Document in Grist, add a table, then add some props like lat/lon.  Get an API key for Grist from your account page.

Get tables:
```shell
curl --location 'https://docs.getgrist.com/api/docs/<<id>>/tables' \
--header 'Authorization: Bearer <<key>>' \
```


## Grist API Call -> Map to GeoJSON

The `GRIST_API_KEY` must be set in the `.env` and then you can:

```javascript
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
        "geometry": {
          "coordinates": [
            t.lon,
            t.lat,
          ],
          "type": "Point"
        }
      }))
  });
});
```

## Rendering in Mapbox

Add a "source" for the GeoJSON data, then add a layer to display those points on the map.

```javascript
map.addSource("trailheads", {
  type: "geojson",
  data: "/trailheads.geojson"
});

map.addLayer({
  id: "trailhead-point",
  type: "circle",
  source: "trailheads",
  paint: {
    "circle-color": "#11b4da",
    "circle-radius": 4,
    "circle-stroke-width": 1,
    "circle-stroke-color": "#fff",
  },
});
```