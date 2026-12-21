# Pulse

Pulse is a monorepo containing the mobile app and its future API:

| Project | Location | Stack |
| --- | --- | --- |
| Mobile app | Repository root | Expo / React Native |
| API | `api/` | .NET 10 / ASP.NET Core / Aspire |

## Mobile app

Install dependencies and start the Expo development server:

```bash
npm ci
npm start
```

Run the app checks with:

```bash
npm run lint
```

### Keycloak login

Create a public OpenID Connect client in Keycloak with Standard Flow enabled
and PKCE S256 required. Set these public Expo environment variables before
starting the app:

```bash
EXPO_PUBLIC_KEYCLOAK_ISSUER=https://keycloak.example.com/realms/pulse
EXPO_PUBLIC_KEYCLOAK_CLIENT_ID=pulse
```

The issuer is the realm URL, including any Keycloak base path. Use HTTPS and
do not put a client secret in the app. Register `pulse:///` as a valid redirect
URI for native development and production builds. Use a development build
(`npm run android` or `npm run ios`), not Expo Go, for this custom scheme.
For web, also register the exact app URL (for example `http://localhost:8081`)
as a redirect URI and its origin in Keycloak's Web Origins. Web PKCE requires
a secure browser context (HTTPS or localhost).

The app opens the system authentication browser and returns to Pulse after
sign-in. Refresh tokens are stored in the native secure store, or in the
browser's session storage on web. A session without a refresh token lasts only
until the app is restarted or the access token expires.

The workout screen still accesses Supabase directly. Set
`EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` for that integration;
Keycloak login does not authenticate Supabase requests or migrate existing
Supabase users and row-level security policies.

## API

The API solution requires the .NET SDK specified in `api/global.json`. From the
API directory, build and test the solution with:

```bash
cd api
dotnet build
dotnet test
```

Run the Aspire host and its services with:

```bash
dotnet run --project src/AppHost
```

### Local HTTPS certificates

The Aspire AppHost dashboard and the API's HTTPS launch profile use the
ASP.NET Core development certificate. On each developer machine, create and
trust it with:

```bash
dotnet dev-certs https --trust
```

Verify that the certificate is trusted with:

```bash
dotnet dev-certs https --check --trust
```

The operating system may ask you to confirm trusting the certificate. The
AppHost uses `localhost` for its HTTPS launch URL, and Aspire manages the
service endpoints; no checked-in PFX file or custom local domain is required.

## Backend transition

The API is now part of this repository, but the mobile app has not yet been
connected to it. Supabase remains the app's active data backend. The API still
uses its own Identity tokens and does not yet accept Keycloak tokens.
