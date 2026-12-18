# WaterFlow Spring API Documentation

## API Information

- Base URL: `http://localhost:9096`
- Swagger UI: `http://localhost:9096/swagger-ui/index.html`
- OpenAPI JSON: `http://localhost:9096/v3/api-docs`
- OpenAPI version: 3.1.0
- Authentication: Not configured
- Test date: 2026-12-18
- Test environment: Local Spring Boot service

## Test Summary

The live Swagger/OpenAPI contract exposes 15 endpoints:

- 7 Reservoir endpoints
- 8 Water-level measurement endpoints

Both Swagger UI and `/v3/api-docs` returned HTTP 200.

| Area | Passed | Failed / Defective |
|---|---:|---:|
| Reservoirs | 7 | 0 |
| Measurements | 3 | 5 |

The measurement create operation could not be completed successfully. The pageable parameter is incorrectly declared as a path variable. Missing reservoir and measurement records can return HTTP 500 instead of 404.

Temporary reservoir `API_TEST_20261218160129` was created, updated, and deleted successfully. No test reservoir remained after the test pass.

## Common HTTP Statuses

- `200 OK`: Operation completed successfully.
- `400 Bad Request`: Invalid enum or request value.
- `404 Not Found`: The requested resource exists endpoint-specific handling did not find the resource.
- `500 Internal Server Error`: Framework, validation, or missing-data exception.

## Reservoir Endpoints

### Get reservoir by ID

```http
GET /api/reservoirs/{id}
```

Example:

```bash
curl "http://localhost:9096/api/reservoirs/1"
```

Test result: HTTP 200 for an existing ID. HTTP 500 for a missing ID.

### Get reservoir by name

```http
GET /api/reservoirs/nom/{nom}
```

Example:

```bash
curl "http://localhost:9096/api/reservoirs/nom/MyReservoir"
```

Test result: HTTP 200 for an existing name. HTTP 500 for a missing name.

### Get reservoirs by status

```http
GET /api/reservoirs/statut/{statut}
```

Allowed values:

- `NORMAL`
- `ALERTE`
- `CRITIQUE`

Example:

```bash
curl "http://localhost:9096/api/reservoirs/statut/NORMAL"
```

Test result: HTTP 200 for valid status values; HTTP 400 for an invalid status.

### Get all reservoirs

```http
GET /api/reservoirs/all
```

Example:

```bash
curl "http://localhost:9096/api/reservoirs/all"
```

Test result: HTTP 200.

### Create reservoir

```http
POST /api/reservoirs/add
Content-Type: application/json
```

Request body:

```json
{
  "nom": "Test Reservoir",
  "localisation": "Test Lab",
  "capacite": 1000,
  "niveauActuel": 250,
  "statut": "NORMAL",
  "mesuresNiveau": []
}
```

Example:

```bash
curl -X POST "http://localhost:9096/api/reservoirs/add" \
  -H "Content-Type: application/json" \
  -d '{"nom":"Test Reservoir","localisation":"Test Lab","capacite":1000,"niveauActuel":250,"statut":"NORMAL","mesuresNiveau":[]}'
```

Test result: HTTP 200 with `Reservoir added successfully`.

Constraints:

- `nom`: 3-50 characters and unique
- `localisation`: not blank
- `capacite`: not less than 0
- `niveauActuel`: not less than 0
- `statut`: `NORMAL`, `ALERTE`, or `CRITIQUE`

### Update reservoir

```http
PUT /api/reservoirs/update/{id}
Content-Type: application/json
```

Example:

```bash
curl -X PUT "http://localhost:9096/api/reservoirs/update/1" \
  -H "Content-Type: application/json" \
  -d '{"nom":"Updated Reservoir","localisation":"Updated Lab","capacite":1200,"niveauActuel":300,"statut":"ALERTE","mesuresNiveau":[]}'
```

Test result: HTTP 200 for an existing ID with `Reservoir updated successfully`. HTTP 404 for a missing ID.

### Delete reservoir

```http
DELETE /api/reservoirs/delete/{id}
```

Example:

```bash
curl -X DELETE "http://localhost:9096/api/reservoirs/delete/1"
```

Test result: HTTP 200 for an existing ID with `Reservoir deleted successfully`. HTTP 404 for a missing ID.

## Water-Level Measurement Endpoints

### Get measurement by ID

```http
GET /api/MesureNiveau/{id}
```

Test result: HTTP 500 for a missing ID because the service calls `Optional.get()` and does not map the absence to 404.

### Get all measurements

```http
GET /api/MesureNiveau/getAll
```

Example:

```bash
curl "http://localhost:9096/api/MesureNiveau/getAll"
```

Test result: HTTP 200.

### Get measurements by reservoir

```http
GET /api/MesureNiveau/getByReservoir/{id}
```

The contract declares only `id`, but the controller also declares `Pageable` with `@PathVariable`.

Test result: HTTP 500 with `Required URI template variable 'page' is not present`, even with `?page=0&size=10` query parameters.

Expected intended behavior:

```http
GET /api/MesureNiveau/getByReservoir/{reservoirId}?page=0&size=10
```

The implementation should use Spring paging as a request parameter rather than a path variable.

### Get measurements by date

```http
GET /api/MesureNiveau/getByDate/{id}/{from}/{to}
```

Use ISO-8601 local date-time values:

```bash
curl "http://localhost:9096/api/MesureNiveau/getByDate/1/2026-12-17T16:01:30/2026-12-18T16:01:30"
```

Test result: HTTP 200.

### Count measurements for a reservoir

```http
GET /api/MesureNiveau/count/{id}
```

Example:

```bash
curl "http://localhost:9096/api/MesureNiveau/count/1"
```

Test result: HTTP 200 and a numeric count. HTTP 404 for an unknown reservoir.

### Create measurement

```http
POST /api/MesureNiveau/create
```

The controller parameter is not annotated with `@RequestBody`, while the Swagger schema represents it as a query parameter:

```http
POST /api/MesureNiveau/create
Content-Type: application/json
```

Attempted request body:

```json
{
  "id": null,
  "volume": 42.5,
  "reservoirId": {
    "id": 1
  },
  "dateMesure": "2026-12-18T16:01:30"
}
```

Test result: HTTP 500 in both no-body and JSON-body attempts. The entity receives null `reservoir`, `volume`, and `dateMesure` through the current conversion path, so JPA validation rejects the record.

Root defect:

- `MesureNiveauController.create(...)` lacks `@RequestBody`.
- `MesureNiveauDto.toEntity(...)` does not copy `reservoirId` or validate it.
- `MesureNiveau.reservoir` is mandatory.

### Update measurement

```http
PUT /api/MesureNiveau/update/{id}
Content-Type: application/json
```

Test result: HTTP 500 for a missing ID in the tested request body case. The controller calls the create/save path instead of the service update method.

### Delete measurement

```http
DELETE /api/MesureNiveau/delete/{id}
```

Test result: HTTP 404 for a missing ID.

## Data Schemas

### ReservoirDto

```json
{
  "id": 1,
  "nom": "Main Reservoir",
  "localisation": "North District",
  "capacite": 1000,
  "niveauActuel": 250,
  "statut": "NORMAL",
  "mesuresNiveau": []
}
```

### MesureNiveauDto

```json
{
  "id": 1,
  "volume": 42.5,
  "reservoirId": {
    "id": 1
  },
  "dateMesure": "2026-12-18T16:01:30"
}
```

## Observed Defects

1. `GET /api/MesureNiveau/getByReservoir/{id}` incorrectly treats `Pageable` as `@PathVariable`; it should be a request parameter.
2. `POST /api/MesureNiveau/create` lacks `@RequestBody` and creates a null/invalid entity.
3. `MesureNiveauDto.toEntity(...)` does not map `reservoirId` to `MesureNiveau.reservoir`.
4. `PUT /api/MesureNiveau/update/{id}` calls the create/save service path instead of the update method.
5. Missing reservoir and missing measurement lookups expose HTTP 500 `NoSuchElementException` responses instead of HTTP 404.
6. Invalid reservoir status is consistently handled by HTTP 400.
