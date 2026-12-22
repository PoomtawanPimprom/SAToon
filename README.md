# sa-project

## Backend settings

Environment variables, all optional:

| Name | Purpose | Default |
| --- | --- | --- |
| `SATOON_TOKEN_SECRET` | Signs the login tokens. At least 32 random characters. | Random: everyone has to log in again after a restart |
| `SATOON_CORS_ORIGIN` | The only origin allowed to call the API. | `http://localhost:3000` |
| `PORT` | Port of the API. | `8080` |
