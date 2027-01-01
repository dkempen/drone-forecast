<div align="center">
  <a href="https://github.com/dkempen/drone-forecast">
    <span>
      <img
        src="https://raw.githubusercontent.com/dkempen/drone-forecast/master/src/assets/icons/favicon.svg"
        alt=""
        width="100"
      >
    </span>
  </a>

# Drone Forecast

</div>

<div align="center">

[![Website][website-badge]][website]
[![Version][version-badge]][version]
[![GitHub Container Registry][ghcr-badge]][ghcr]
[![Docker Hub][dockerhub-badge]][dockerhub]
[![Image size][size-badge]][dockerhub]
[![Pulls][pulls-badge]][dockerhub]
[![CI][ci-badge]][ci]
[![Vulnerabilities][vulnerabilities-badge]][vulnerabilities]
[![Stars][stars-badge]][stars]

</div>

<p align="center"><font size="3"><b>
  Weather forecasts for drone pilots. Track hourly conditions, set custom flying limits, and find the best time to fly.
</b></font></p>

<p align="center">
  <a href="https://droneforecast.nl"><strong>Try the live app</strong></a>
</p>

<div align="center">
  <a href="https://droneforecast.nl">
    <img src="https://raw.githubusercontent.com/dkempen/drone-forecast/master/images/demo.gif" alt="Open the live Drone Forecast app">
  </a>
</div>

## Features

- **Simple** - Get an instant overview of whether weather conditions are good, fair, or poor for flying your drone.
- **Detailed** - View hourly forecasts for temperature, wind speed and direction, wind gusts, precipitation, cloud cover, visibility, weather conditions, sunrise, and sunset.
- **Customizable** - Configure individual thresholds to determine which weather conditions are suitable for your drone.
- **Drone presets** - Quickly configure temperature and wind limits for popular drones.
- **Flexible** - Reorder or hide forecast cards, and configure separate limits for individual weather conditions.
- **Time selection** - Browse forecasts by hour and day, with visual indicators showing the overall flying conditions throughout the forecast period.
- **Location** - Automatically use your current location or search for any town, city, or region. Save favorite locations for quick access.
- **Localized** - Available in English and Dutch.
- **Installable** - Progressive Web App (PWA) support allows installation on desktop and mobile devices.
- **Efficient** - Automatically refreshes forecasts every hour, supports manual refresh, and persists cached weather data locally for faster loading and offline use.
- **Open source** - Built with Angular and powered by the free Open-Meteo weather and geocoding APIs.

## Try it online

Use the hosted version at **[droneforecast.nl](https://droneforecast.nl)**.

No installation is required. Add it to your home screen for an app-like experience.

## Self-hosting

The recommended way to run Drone Forecast is using Docker Compose.

Copy the example below or use the [`compose.yaml`] file from this repository.

```yaml
services:
  drone-forecast:
    image: ghcr.io/dkempen/drone-forecast:1
    container_name: drone-forecast
    restart: unless-stopped
    ports:
      - 8080:8080
    user: 10001:10001
    read_only: true
    security_opt:
      - no-new-privileges:true
    cap_drop:
      - ALL
```

Once running, open `http://<host>:8080` in your browser, or access it through your reverse proxy.

**HTTPS is required for browser geolocation on remote hosts.** Browsers only expose the geolocation API in secure contexts, such as HTTPS. HTTP is supported for localhost, but remote deployments should use a reverse proxy that provides HTTPS. Location search and manual location selection remain available when accessing the app over HTTP.

### Docker images

Images are published to both [GitHub Container Registry][ghcr] and [Docker Hub][dockerhub].

| Tag     | Description                                        |
| ------- | -------------------------------------------------- |
| `dev`   | Latest build from the default branch.              |
| `1`     | Latest release within major version 1.             |
| `1.2`   | Latest release within major and minor version 1.2. |
| `1.2.3` | Specific release version.                          |

Replace the tags above with the version you want to run. The `dev` tag is intended for testing and may contain unreleased changes.

Images are automatically built for the following platforms:

- `linux/amd64`
- `linux/arm64`
- `linux/arm/v7`
- `linux/arm/v6`

## Configuration

Drone Forecast is configured through the application settings, accessible using the gear icon.

### App settings

| Setting                         | Description                                                |
| ------------------------------- | ---------------------------------------------------------- |
| Language                        | Choose English or Dutch.                                   |
| Animations                      | Enable or disable interface animations.                    |
| Show seconds                    | Display seconds in the current-time indicator.             |
| Forecast days                   | Configure the number of days shown in the forecast.        |
| Assessment altitude             | Choose the altitude used to assess flying conditions.      |
| Show additional altitude values | Display forecast values for the other supported altitudes. |

### Forecast settings

Every forecast metric can be configured individually.

| Setting      | Description                                         |
| ------------ | --------------------------------------------------- |
| Drone preset | Select a supported drone or use custom settings.    |
| Limits       | Define minimum or maximum acceptable values.        |
| Show         | Show or hide individual forecast cards.             |
| Order        | Drag and drop forecast cards to change their order. |

Drone presets automatically configure the temperature and wind-speed limits. Changing those limits manually switches the selection back to Custom.

Hiding a forecast also excludes that metric and its configured limits from the overall flying-condition assessment. Visibility and assessment participation intentionally share a single setting.

### Flying conditions

Each forecast metric is evaluated independently against its configured limits. The overall assessment uses the least favourable result.

| Result  | Description                                                |
| ------- | ---------------------------------------------------------- |
| Good    | All enabled conditions are within their acceptable limits. |
| Fair    | At least one condition exceeds a fair limit.               |
| Poor    | At least one condition exceeds a poor limit.               |
| Unknown | Forecast data is unavailable for the selected time.        |

Wind conditions are evaluated at the selected assessment altitude. Additional altitude values can be displayed for comparison.

Metrics without configured thresholds do not negatively affect the overall assessment.

When a configured metric has unavailable data, its unknown result does not override the assessment from other available metrics.

## Security

The published Docker image:

- Runs as a non-root user (`10001:10001`).
- Uses a minimal Static Web Server runtime image.
- Contains the built static application files, rather than the Node.js build environment.

The recommended Docker Compose configuration additionally:

- Uses a read-only container filesystem.
- Drops all Linux capabilities.
- Disables privilege escalation with `no-new-privileges`.

These Compose restrictions are runtime configuration and are not embedded in the published image. Apply equivalent restrictions when deploying with another container orchestrator.

Images are built for multiple platforms using Docker. Build provenance attestations are published to GitHub.

## Development

1. Install [Node.js].
2. Install [pnpm].
3. Clone this repository.
4. Start the app:

```shell
pnpm start
```

### Available commands

| Command               | Description                                       |
| --------------------- | ------------------------------------------------- |
| `pnpm start`          | Start the Angular development server.             |
| `pnpm build`          | Create a production build.                        |
| `pnpm test`           | Run unit tests.                                   |
| `pnpm prettier`       | Format the repository.                            |
| `pnpm prettier:check` | Check formatting without modifying files.         |
| `pnpm lint`           | Run ESLint with automatic fixes.                  |
| `pnpm lint:check`     | Check linting without automatic fixes.            |
| `pnpm audit`          | Count dependency vulnerabilities.                 |
| `pnpm docker`         | Build and start the development Docker container. |

### Continuous integration

GitHub Actions automatically runs the following checks on pull requests and pushes to the default branch:

- Prettier formatting checks.
- ESLint checks.
- Unit tests.
- Production build.
- Dependency vulnerability audit.

On pushes to the default branch or version tags, the workflow also builds and publishes multi-platform Docker images to GitHub Container Registry and Docker Hub.

## Technologies used

- **Build tooling** - [Node.js] & [pnpm]
- **Application framework** - [Angular]
- **UI toolkit** - [Bootstrap]
- **Weather and geocoding data** - [Open-Meteo]
- **Data fetching and caching** - [TanStack Query]
- **Deployment** - [Cloudflare Workers]
- **Self-hosted web server** - [Static Web Server]

## Data sources

Weather forecasts and location search are provided by [Open-Meteo][open-meteo].

- Weather data is provided under the [CC BY 4.0 license][open-meteo-license].
- Location search data is attributed to [GeoNames][geonames].
- The free Open-Meteo API is for **non-commercial use only**. Applications with advertising or subscriptions require a commercial API plan.
- The free API is subject to rate limits of 10,000 calls per day, 5,000 per hour, and 600 per minute. Open-Meteo may block applications or IP addresses that misuse the service.
- See the [Open-Meteo terms of use][open-meteo-terms] for the current conditions and limits.

## Flight safety

Weather forecasts are estimates and may not reflect actual local conditions. Always assess current conditions, follow applicable regulations and manufacturer guidance, and use your own judgement when deciding whether it is safe to fly. The pilot is responsible for the flight and its safety.

[website-badge]: https://img.shields.io/badge/Website-1284c5
[website]: https://droneforecast.nl
[version-badge]: https://img.shields.io/github/v/release/dkempen/drone-forecast?label=Version
[version]: https://github.com/dkempen/drone-forecast/releases
[ghcr-badge]: https://img.shields.io/badge/GHCR-5f5f5f?logo=docker&logoColor=fff
[ghcr]: https://github.com/dkempen/drone-forecast/pkgs/container/drone-forecast
[dockerhub-badge]: https://img.shields.io/badge/Docker%20Hub-1284c5?logo=docker&logoColor=fff
[dockerhub]: https://hub.docker.com/r/dkempen/drone-forecast
[size-badge]: https://img.shields.io/docker/image-size/dkempen/drone-forecast?label=Size
[pulls-badge]: https://img.shields.io/docker/pulls/dkempen/drone-forecast?color=1284c5&label=Pulls
[ci-badge]: https://img.shields.io/github/actions/workflow/status/dkempen/drone-forecast/ci.yaml?logo=github&logoColor=fff&label=CI
[ci]: https://github.com/dkempen/drone-forecast/actions/workflows/ci.yaml
[vulnerabilities-badge]: https://img.shields.io/endpoint?url=https://gist.githubusercontent.com/dkempen/53a33a94fb3ba48996d4284b44d26584/raw/audit.json
[vulnerabilities]: package.json
[stars-badge]: https://img.shields.io/github/stars/dkempen/drone-forecast
[stars]: https://github.com/dkempen/drone-forecast
[`compose.yaml`]: docker/compose.yaml
[open-meteo]: https://open-meteo.com/
[open-meteo-license]: https://creativecommons.org/licenses/by/4.0/
[open-meteo-terms]: https://open-meteo.com/en/terms
[geonames]: https://www.geonames.org/
[node.js]: https://nodejs.org/
[pnpm]: https://pnpm.io/
[angular]: https://angular.dev/
[bootstrap]: https://getbootstrap.com/
[tanstack query]: https://tanstack.com/query/latest/docs/framework/angular/overview
[cloudflare workers]: https://workers.cloudflare.com/
[static web server]: https://static-web-server.net/
