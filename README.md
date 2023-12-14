# Serve Records from Grist Table

This pulls all the records from a Grist table and displays them.

## Setup Steps

Click on `package.json` then use the "Add Package" function in Glitch.  Then you can include and use `fetch()`.

```javascript
const fetch = require("node-fetch");
```

## Grist API Call

The `GRIST_API_KEY` must be set in the `.env` and then you can:

```javascript
var response = await fetch(
  "https://docs.getgrist.com/api/docs/ctScWaoTj7UAKGxm1mVpuK/tables/Tours/records",
  { method: 'GET', redirect: 'follow', headers: { "Authorization": `Bearer ${process.env.GRIST_API_KEY}` } }
);
var json = await response.text();
return reply.view("/src/pages/index.hbs", { greeting: json });
```

## Rendering in Mapbox

