# Deployment Guide

## Recommended: Render + MongoDB Atlas

Render is the simplest way to deploy this Node.js service. It provides HTTPS, automatic restarts, logs, and Git-based deployments.

### 1. Push the project to GitHub

Make sure the repository contains:

- `package.json`
- `package-lock.json`
- `index.js`
- `src/`

Do not commit `.env`. It is already listed in `.gitignore`.

### 2. Create a Render Web Service

In Render:

1. Select **New > Web Service**.
2. Connect the GitHub repository.
3. Use these settings:

```text
Build command: npm install
Start command: npm start
```

Render provides the `PORT` environment variable automatically.

### 3. Add environment variables

Add these variables in the Render service settings:

```text
NODE_ENV=production
MONGODB_URI=your-new-mongodb-connection-string
JWT_SECRET=your-long-random-secret
FRONTEND_URL=https://your-frontend-url.com
```

Use the same variable names as `.env.example`.

Never commit real credentials or print `MONGODB_URI` in application logs.

### 4. Configure MongoDB Atlas

In MongoDB Atlas:

1. Confirm the cluster is running.
2. Create a database user.
3. Add the Render service's connection access under **Network Access**.
4. Use the resulting connection string as `MONGODB_URI`.

If the MongoDB password was previously exposed in source code or logs, rotate it before deployment.

### 5. Configure the frontend

Set `FRONTEND_URL` to the exact deployed frontend origin, for example:

```text
https://devtinder-frontend.example.com
```

Because authentication uses cookies, frontend requests must include credentials. For example, with `fetch`:

```js
fetch(`${API_URL}/profile/view`, {
  credentials: 'include'
});
```

The production authentication cookie is configured for HTTPS and cross-origin requests.

### 6. Deploy and test

After deployment, test:

- `POST /auth/signup`
- `POST /auth/login`
- An authenticated profile endpoint
- `GET /auth/logout`

Check the Render logs if the service does not start.

## AWS Alternative: App Runner

If AWS is required, use **AWS App Runner** instead of EC2 for this service.

Configure:

```text
Build command: npm install
Start command: npm start
Port: 8080
```

Add the same environment variables in App Runner. The service already reads `process.env.PORT`, so it can use AWS's assigned port.

EC2 is possible, but requires manually managing Linux updates, Node.js, PM2, Nginx, HTTPS certificates, firewall rules, and deployments.

## Future Services

The project requirements mention Redis and Elasticsearch, but they are not currently used by the application. Add them later through managed services such as:

- Redis Cloud or AWS ElastiCache
- Elastic Cloud or Amazon OpenSearch Service

Add their connection strings as environment variables rather than hard-coding them.
