# Mapbox + Expo Playground

A small React Native (Expo) project built to learn and experiment with the Mapbox SDK (`@rnmapbox/maps`). It covers map rendering, search/geocoding, routing, distance calculations, clustering, offline maps, and isochrones — using Cotonou and other Beninese cities as real-world test data.

> This is a learning/sandbox project, not a production app.

## Tech Stack

- **React Native** with **Expo** (Expo Router for navigation)
- **@rnmapbox/maps** — Mapbox SDK for React Native
- **Expo Dev Client** (required — Mapbox native modules are not supported in Expo Go)
- **EAS Build** — for cloud builds (notably iOS builds without a local up-to-date macOS machine)

## Project Structure

```
app/
  _layout.js          # Root layout, sets the Mapbox access token globally
  index.js            # Home screen with navigation to all demo screens
  map.js              # Basic map display + zoom controls
  search.js           # Address search with autocomplete (Search Box API) + reverse geocoding
  directions.js        # Point-to-point routing (Directions API)
  matrix.js            # Nearest producers from a fixed collection point (Matrix API)
  matrix-dynamic.js    # Same as above, but the collection point is chosen by tapping the map
  clustering.js        # Marker clustering for large datasets
  offline.js           # Offline map packs, grouped by region (South / Center / North)
  isochrone.js         # Accessibility zones (drive-time polygons) from a point

utils/
  uuid.js              # Custom UUID v4 generator (used for Search Box API session tokens)

secrets/
  secrets.js            # Mapbox tokens (gitignored)
```

## Setup

### 1. Install dependencies

```bash
npx expo install expo-dev-client
npm install @rnmapbox/maps
```

### 2. Configure your Mapbox tokens

Create `secrets/secrets.js` (gitignored):

```javascript
const secrets = {
  MAPBOX_DOWNLOAD_TOKEN: "sk.xxxxxxxx", // scope: DOWNLOADS:READ
  MAPBOX_ACCESS_TOKEN: "pk.xxxxxxxx", // public access token
};

export default secrets;
```

Get both tokens from [account.mapbox.com](https://account.mapbox.com) → Tokens.

### 3. App configuration

The project uses `app.json` + `app.config.js` together:

- `app.json` — minimal static config (name, slug)
- `app.config.js` — extends `app.json`, injects the Mapbox plugin config (including the download token from `secrets.js`)

### 4. Build & run (Android)

```bash
npx expo prebuild --clean
npx expo run:android
```

### 5. Build & run (iOS, including via cloud build)

If your local macOS version is too old to build iOS apps natively, use **EAS Build** to compile in the cloud:

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform ios --profile development
```

Mapbox tokens must also be registered as EAS secrets for cloud builds:

```bash
eas secret:create --scope project --name MAPBOX_DOWNLOAD_TOKEN --value sk.xxxxx
eas secret:create --scope project --name MAPBOX_ACCESS_TOKEN --value pk.xxxxx
```

## Features Explored

### 1. Basic Map Display (`map.js`)

- Rendering a `MapView` with `Camera` (center coordinate, zoom level)
- Custom zoom in / zoom out buttons using a `Camera` ref and `setCamera()`
- Native pinch-to-zoom is available by default

### 2. Search & Geocoding (`search.js`)

- **Search Box API** (`/suggest` + `/retrieve`) for real-time address autocomplete, scoped to Benin (`country=bj`) and biased toward Cotonou (`proximity`)
- **Reverse geocoding** (Geocoding API v6) — tapping the map resolves a human-readable address from coordinates
- Debounced search input (300ms) to avoid excessive API calls
- Session tokens (custom UUID generator, no native crypto dependency) to group suggest/retrieve calls for correct API billing

### 3. Directions API (`directions.js`)

- Calculates a driving route between a fixed origin and a user-selected destination
- Displays the route as a `LineLayer` over a `ShapeSource` (GeoJSON)
- Shows total distance (km) and duration (min)

### 4. Matrix API (`matrix.js`, `matrix-dynamic.js`)

- Computes distances/durations from one origin to multiple destinations in a single API call (`sources=0` optimization)
- Producers are sorted by proximity to the collection point
- **`matrix.js`**: fixed collection point
- **`matrix-dynamic.js`**: collection point selectable by tapping the map, with automatic recalculation

### 5. Clustering (`clustering.js`)

- Groups nearby markers into clusters at lower zoom levels using `ShapeSource` (`cluster={true}`) + `CircleLayer` + `SymbolLayer`
- Cluster color/size scales with point count (`point_count` expression)
- Clusters automatically break apart into individual markers when zooming in
- Solves readability and performance issues when displaying large numbers of points (e.g. hundreds of producers)

### 6. Offline Maps (`offline.js`)

- Downloads map regions for offline use via `offlineManager.createPack()`
- Multi-region support: each predefined region (city) has its own named pack, so multiple downloads coexist
- Regions grouped by zone using a `SectionList` (South / Center / North Benin), with sticky section headers
- Download progress tracking, deletion of individual packs, and persistence across app restarts

### 7. Isochrones (`isochrone.js`)

- Computes drive-time accessibility polygons (15 / 30 / 45 minutes) from a fixed point using the Isochrone API
- Rendered as overlapping, semi-transparent `FillLayer` polygons colored by time bracket

## Key Concepts & Gotchas

- **Coordinate order**: Mapbox always expects `[longitude, latitude]`, not `[latitude, longitude]`.
- **Expo Go is not supported**: Mapbox requires native code, so a Dev Client / custom build is mandatory.
- **Two different tokens**:
  - `sk.` (download token) — used only at **build time** by Gradle/Xcode to fetch the native SDK
  - `pk.` (access token) — used at **runtime** by the JS code (`Mapbox.setAccessToken()`, API requests)
- **`RNMapboxMapsDownloadToken` is deprecated** in favor of the `RNMAPBOX_MAPS_DOWNLOAD_TOKEN` environment variable, though the deprecated config option still works (with a warning).
- **Session tokens** matter for Search Box API billing — reusing the same token across an entire search session avoids being charged per keystroke.
- **Matrix API** is capped at 25 points (origin + destinations) per request with the `driving` profile.
- **Isochrone API** supports up to 4 time contours per request, capped at 60 minutes each.

## Test Regions (Benin)

| Zone   | Cities                                          |
| ------ | ----------------------------------------------- |
| South  | Cotonou, Porto-Novo, Abomey-Calavi, Ouidah      |
| Center | Bohicon, Abomey, Savalou, Dassa-Zoumè           |
| North  | Parakou, Djougou, Natitingou, Kandi, Malanville |

## Possible Next Steps

- Reusable `ZoomControls` component shared across all map screens
- Combine the address search screen with the dynamic collection point selector
- Draggable marker for manual position adjustment (useful for informal/rural addresses without formal street addresses)
- Display estimated storage size per offline pack
- Real producer data source (replace mock arrays with a database/API)
