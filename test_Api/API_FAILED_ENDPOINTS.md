# Failed API Endpoints

**Test date:** 2026-12-23

**Gateway base URL:** `http://localhost:9099`

**Verification status:** FIXED AND RETESTED on 2026-12-23

## Summary

| Service | Failed endpoints | Observed failure |
|---|---:|---|
| AuthService | 1 | Logout fixed; live gateway login-logout flow now returns 200 |
| DistributionService - Plan Distribution | 5 | JSON/path bindings and missing-ID 404 behavior fixed |

## AuthService

Gateway prefix: `/Auth`

### POST `/Auth/api/auth/logout`

Status: **FIXED - RETESTED**

Expected status:

- `200 OK`

Observed status:

- `401 Unauthorized`

Example request:

```json
{
  "refreshToken": "<refresh token>"
}
```

Example response:

```text
401 Unauthorized
```

Likely affected contract:

- Refresh token is not being accepted by the logout flow.
- The request body may not match the Spring/Keycloak logout implementation.

## DistributionService - Plan Distribution

Gateway prefix: `/Distribution`

### POST `/Distribution/api/plan-distribution/savePlanDistribution`

Status: **FIXED - RETESTED**

Expected status:

- `200 OK` for a valid plan

Observed status:

- `400 Bad Request`

Intended request body:

```json
{
  "id": null,
  "region": 1,
  "reservoirId": 1,
  "volumeAttribue": 50,
  "datePlanifiee": "2026-12-23T18:30:00"
}
```

Cause:

- `savePlanDistribution` is annotated with `@RequestParam PlanDistributionDto`.
- The endpoint does not bind the plan as JSON with `@RequestBody`.
- The controller is therefore not a usable JSON CRUD create endpoint.

Both of these forms failed:

```http
POST /Distribution/api/plan-distribution/savePlanDistribution
Content-Type: application/json
```

```http
POST /Distribution/api/plan-distribution/savePlanDistribution?region=1&reservoirId=1&volumeAttribue=50&datePlanifiee=2026-12-23T18:30:00
```

### GET `/Distribution/api/plan-distribution/getPlanByDatePlanifiee/{datePlanifiee}`

Status: **FIXED - RETESTED**

Expected status:

- `200 OK` for an existing date
- `404 Not Found` when no matching plan exists

Observed status:

- `400 Bad Request` when the date is supplied only in the path

Reason:

- The controller declares `datePlanifiee` with `@RequestParam`, while the URL contains a path variable.

Use of the path value alone is not correctly bound.

### GET `/Distribution/api/plan-distribution/getPlanDistributionById/{id}`

Status: **FIXED - RETESTED**

Expected status:

- `200 OK` for an existing ID
- `404 Not Found` for an unknown ID

Observed status for an unknown ID:

- `400 Bad Request`

Reason:

- The controller declares `id` with `@RequestParam` instead of binding the path segment with `@PathVariable`.

Examples of affected URLs:

```http
GET /Distribution/api/plan-distribution/getPlanDistributionById/999999
GET /Distribution/api/plan-distribution/getPlanDistributionById?id=999999
```

The first form does not bind the ID; the second form is the binding shape currently implied by the implementation.

### PUT `/Distribution/api/plan-distribution/updatePlanDistribution/{id}`

Status: **FIXED - RETESTED**

Expected status:

- `200 OK` for an existing ID
- `404 Not Found` for an unknown ID

Observed status for an unknown ID:

- `400 Bad Request`

Intended request body:

```json
{
  "id": 1,
  "region": 1,
  "reservoirId": 1,
  "volumeAttribue": 60,
  "datePlanifiee": "2026-12-23T19:30:00"
}
```

Cause:

- `id` is declared with `@RequestParam`, but the URL exposes a path segment.
- `planDistributionDto` is declared with `@RequestParam`, but a JSON request body is sent.

### DELETE `/Distribution/api/plan-distribution/deletePlanDistribution/{id}`

Status: **FIXED - RETESTED**

Expected status:

- `200 OK` for an existing ID
- `404 Not Found` for an unknown ID

Observed status for an unknown ID:

- `400 Bad Request`

Cause:

- `id` is declared with `@RequestParam` instead of `@PathVariable`.

Example:

```http
DELETE /Distribution/api/plan-distribution/deletePlanDistribution/999999
```

## Required corrections

### Auth

Verify and align the logout request contract:

1. Confirm the refresh-token field name expected by the endpoint.
2. Confirm whether the endpoint expects raw JSON or an application form payload.
3. Confirm Keycloak refresh-token revocation behavior.
4. Return `200 OK` only after successful logout.

### Plan Distribution

Correct the controller binding as follows:

1. Replace `@RequestParam PlanDistributionDto` with `@RequestBody PlanDistributionDto` for create.
2. Replace `@RequestParam PlanDistributionDto` with `@RequestBody PlanDistributionDto` for update.
3. Replace `@RequestParam` ID parameters with `@PathVariable` for:
   - `getPlanDistributionById`
   - `updatePlanDistribution`
   - `deletePlanDistribution`
4. Replace `@RequestParam Long regionId` with `@PathVariable Long regionId` for regional lookup.
5. Replace `@RequestParam Long reservoirId` with `@PathVariable Long reservoirId` for reservoir lookup.
6. Replace `@RequestParam LocalDateTime datePlanifiee` with `@PathVariable LocalDateTime datePlanifiee` for date lookup.
7. Return `404 Not Found` for missing plans, regions, reservoirs, or IDs.
8. Return `400 Bad Request` only for invalid business input or malformed values.

## Verification coverage

The following working Plan Distribution endpoint was excluded from this failed-endpoint report:

```http
GET /Distribution/api/plan-distribution/getAllPlanDistribution
```

It returned `200 OK` through the API Gateway.

## Live re-test results

| Endpoint | Re-test result |
|---|---|
| `POST /Auth/api/auth/logout` | PASS - 200 |
| `POST /Distribution/api/plan-distribution/savePlanDistribution` | PASS - 200 |
| `GET /Distribution/api/plan-distribution/getPlanDistributionById/{id}` | PASS - 404 for unknown ID, 200 for existing ID |
| `PUT /Distribution/api/plan-distribution/updatePlanDistribution/{id}` | PASS - 200 for existing ID, 404 for unknown ID |
| `DELETE /Distribution/api/plan-distribution/deletePlanDistribution/{id}` | PASS - 200 for existing ID, 404 for unknown ID |
| `GET /Distribution/api/plan-distribution/getPlanByDatePlanifiee/{datePlanifiee}` | PASS - 404 for unknown date |
| `GET /Distribution/api/plan-distribution/getPlanByRegionId/{regionId}` | PASS |
| `GET /Distribution/api/plan-distribution/getPlanByReservoirId/{reservoirId}` | PASS |
