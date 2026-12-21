# WaterFlow Microservices API Test Report

Test date: 2026-12-21

## Summary

| Microservice | Port | Status |
|---|---:|---|
| Eureka Service | 9095 | Working |
| Reservoirs Service | 9096 | Working |
| Config Server | 9097 | Working |
| Distribution Service | 9098 | Working with API defects |

Live application API results:

- 15 Reservoir/Measurement endpoints: 15 passed
- 6 Distribution Region endpoints: 6 passed using the Swagger query-parameter format
- Eureka registry and health endpoints: passed
- Config Server configuration endpoints: passed

Temporary test reservoirs, measurements, and regions were cleaned up.

## Eureka Service

Base URL: `http://localhost:9095`

| Endpoint | Result | Status |
|---|---|---:|
| `GET /` | Eureka dashboard | 200 |
| `GET /eureka/apps` | XML registry applications | 200 |
| `GET /eureka/status` | Eureka status XML | 200 |
| `GET /actuator/health` | Health endpoint | 200 |

Registered applications observed:

- `RESERVOIRSSERVICE`
- `DISTRIBUTIONSERVICE`

Swagger/OpenAPI: Not exposed by this service.

## Config Server

Base URL: `http://localhost:9097`

| Endpoint | Result | Status |
|---|---|---:|
| `GET /swagger-ui/index.html` | Swagger UI | 200 |
| `GET /v3/api-docs` | OpenAPI document | 200 |
| `GET /actuator/health` | Health endpoint | 200 |
| `GET /ReservoirsService/default` | Reservoir service configuration | 200 |
| `GET /DistributionService/default` | Distribution service configuration | 200 |
| `GET /actuator/info` | Actuator information | 200 |

The Config Server successfully returned configuration for both application services.

## Reservoirs Service

Base URL: `http://localhost:9096`

Swagger UI: `http://localhost:9096/swagger-ui/index.html`

OpenAPI JSON: `http://localhost:9096/v3/api-docs`

### Reservoir endpoints

| Method | Endpoint | Result |
|---|---|---|
| GET | `/api/reservoirs/all` | 200 |
| GET | `/api/reservoirs/{id}` | 200 for existing ID |
| GET | `/api/reservoirs/nom/{nom}` | 200 for existing name |
| GET | `/api/reservoirs/statut/{statut}` | 200 for valid status |
| POST | `/api/reservoirs/add` | 200 |
| PUT | `/api/reservoirs/update/{id}` | 200 for existing ID |
| DELETE | `/api/reservoirs/delete/{id}` | 200 for existing ID |

Create example:

```bash
curl -X POST "http://localhost:9096/api/reservoirs/add" \
  -H "Content-Type: application/json" \
  -d '{
    "nom":"Test Reservoir",
    "localisation":"Test Lab",
    "capacite":500,
    "niveauActuel":100,
    "statut":"NORMAL",
    "mesuresNiveau":[]
  }'
```

Update example:

```bash
curl -X PUT "http://localhost:9096/api/reservoirs/update/1" \
  -H "Content-Type: application/json" \
  -d '{
    "nom":"Updated Reservoir",
    "localisation":"Updated Lab",
    "capacite":600,
    "niveauActuel":150,
    "statut":"ALERTE",
    "mesuresNiveau":[]
  }'
```

Allowed reservoir statuses:

- `NORMAL`
- `ALERTE`
- `CRITIQUE`

Negative results:

| Case | Status |
|---|---:|
| Missing reservoir ID | 404 |
| Missing reservoir name | 404 |
| Invalid status | 400 |

### Measurement endpoints

| Method | Endpoint | Result |
|---|---|---|
| GET | `/api/MesureNiveau/getAll` | 200 |
| GET | `/api/MesureNiveau/{id}` | 200 for existing ID |
| GET | `/api/MesureNiveau/getByReservoir/{id}?page=0&size=10` | 200 |
| GET | `/api/MesureNiveau/getByDate/{id}/{from}/{to}` | 200 |
| GET | `/api/MesureNiveau/count/{id}` | 200 |
| POST | `/api/MesureNiveau/create` | 200 |
| PUT | `/api/MesureNiveau/update/{id}` | 200 |
| DELETE | `/api/MesureNiveau/delete/{id}` | 200 |

Create example:

```bash
curl -X POST "http://localhost:9096/api/MesureNiveau/create" \
  -H "Content-Type: application/json" \
  -d '{
    "volume":55.5,
    "reservoirId":1,
    "dateMesure":"2026-12-21T12:00:00"
  }'
```

Update example:

```bash
curl -X PUT "http://localhost:9096/api/MesureNiveau/update/1" \
  -H "Content-Type: application/json" \
  -d '{
    "volume":65.5,
    "reservoirId":1,
    "dateMesure":"2026-12-21T12:30:00"
  }'
```

The paged endpoint uses query parameters:

```bash
curl "http://localhost:9096/api/MesureNiveau/getByReservoir/1?page=0&size=10"
```

Date ranges use ISO-8601 local date-time values:

```bash
curl "http://localhost:9096/api/MesureNiveau/getByDate/1/2026-12-20T12:00:00/2026-12-21T12:30:00"
```

Negative results:

| Case | Status |
|---|---:|
| Missing measurement ID | 404 |
| Missing measurement update ID | 404 |
| Missing measurement delete ID | 404 |
| Missing reservoir in measurement request | 404 |
| Missing reservoir in paged measurement request | 404 |
| Missing reservoir in count request | 404 |

## Distribution Service

Base URL: `http://localhost:9098`

Swagger UI: `http://localhost:9098/swagger-ui/index.html`

OpenAPI JSON: `http://localhost:9098/v3/api-docs`

Swagger UI and OpenAPI returned HTTP `200`.

Readiness and liveness probes returned `UP`.

### Region endpoints

| Method | Endpoint | Result |
|---|---|---|
| GET | `/regions/getAll` | 200 |
| GET | `/regions/getById/{id}` | 200 for existing ID |
| GET | `/regions/getByNom/{nom}` | 200 for existing name |
| POST | `/regions/create` | 200 using Swagger query parameters |
| PUT | `/regions/update/{id}` | 200 using Swagger query parameters |
| DELETE | `/regions/delete/{id}` | 200 for existing ID |

Create with the Swagger-compatible query format:

```bash
curl -X POST "http://localhost:9098/regions/create?nom=North&superficieAgricole=125.5&besoinEau=75.5"
```

Get by ID:

```bash
curl "http://localhost:9098/regions/getById/1"
```

Get by name:

```bash
curl "http://localhost:9098/regions/getByNom/North"
```

Update:

```bash
curl -X PUT "http://localhost:9098/regions/update/1?nom=North&superficieAgricole=150.5&besoinEau=90.5"
```

Delete:

```bash
curl -X DELETE "http://localhost:9098/regions/delete/1"
```

### Region negative-test results

| Case | Status |
|---|---:|
| Missing region by ID | 500 |
| Missing region by name | 500 |
| Missing region update | 404 |
| Missing region delete | 404 |

### Distribution API defects

1. `POST /regions/create` with a JSON request body returns HTTP `500` because the controller parameter is not bound with `@RequestBody`. The live Swagger contract exposes `regionDto` as a query parameter.
2. `GET /regions/getById/{id}` returns HTTP `500` instead of `404` for an unknown ID.
3. `GET /regions/getByNom/{nom}` returns HTTP `500` instead of `404` for an unknown name.
4. The `getRegionBySuperficieAgricole` method has no `@GetMapping`, so it is not exposed as an API endpoint.
5. No PlanDistribution controller or REST endpoints are currently exposed.

### Current infrastructure health

- Eureka root, registry, status, and health: working.
- Config Swagger, OpenAPI, health, and configuration retrieval: working.
- Distribution liveness and readiness: `UP`.

## Common HTTP Statuses

- `200 OK`: Successful operation.
- `400 Bad Request`: Invalid enum or malformed request.
- `404 Not Found`: Resource or delete/update target does not exist.
- `500 Internal Server Error`: Missing-resource handling or incorrect request binding defect.

## Cleanup

All temporary reservoirs, measurements, and regions created during testing were deleted after verification.
