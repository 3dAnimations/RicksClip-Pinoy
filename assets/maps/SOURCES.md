# Philippine locator map

Call `drawPhilippinesMap(g, {progress, lat, lon, label, subLabel})` from [ph_map.js](ph_map.js) in a 540 × 960 logical viewport. The scene scales the context by two for 1080 × 1920 output and handles its own mist wipe. No network, fonts or map service are required at render time.

- At progress 0, the Philippines is fully in view. At 0.60, the gold area is Metro Manila and the coral highlight is Quezon City. At 1, the red line identifies Balete Drive in New Manila. The subtitle band between y 810 and 878 stays free of labels.
- Default coordinates of 14.6167° N, 121.0398° E mark the story location near Aurora Boulevard. This approximate pin is about 10 m east of the mapped road centerline. The selected point is south of the road’s geometric midpoint.
- The street detail is specific to this location. Other Philippine locations use a regional zoom with the requested place name and pin. The relief, lights and offshore bands are illustrative. This is a geographic locator for a fictional story.
- Both datasets use WGS 84 source coordinates, with x equal to (longitude − 121) × 10,000 and y equal to (14 − latitude) × 10,000. The renderer applies a north-up equirectangular projection with a latitude-dependent longitude scale.

## Natural Earth

[ph_earth.js](ph_earth.js) contains Philippine features extracted from the public-domain Natural Earth 1:10m datasets on 2026-12-30. The national coastline and lakes were combined, regional borders were clipped to greater Manila, and polygons were simplified for screen use. Quezon City and the 17 National Capital Region units use the admin-1 data. The glow clusters use the locations and approximate relative sizes of populated places.

[Countries](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/) · [States and provinces](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/) · [Lakes](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-lakes/) · [Populated places](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-populated-places/) · [Public domain terms](https://www.naturalearthdata.com/about/terms-of-use/)

## Street detail

[ph_streets.js](ph_streets.js) is a separate database extract © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Keep the map credit visible when rendering street data. The extract contains a selection of roads and rivers around New Manila, clipped, joined by road class, simplified by distance from the destination, and quantized to 0.00001 degrees. Window lights are decorative and do not indicate real buildings.

The [Overpass API](https://overpass-api.de/api/interpreter) returned a snapshot dated 2026-12-30 14:28 UTC. [The road](https://www.openstreetmap.org/#map=16/14.6196/121.0379) runs from E. Rodriguez Sr. Avenue to N. Domingo Street, crossing Aurora Boulevard. Balete Drive Extension is excluded. The highlighted centerline combines ways [24521639](https://www.openstreetmap.org/way/24521639), [1232380373](https://www.openstreetmap.org/way/1232380373), [935619406](https://www.openstreetmap.org/way/935619406), [22918930](https://www.openstreetmap.org/way/22918930) and [1232380374](https://www.openstreetmap.org/way/1232380374).
