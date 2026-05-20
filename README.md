# Conversation Web App Template
This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Config App
Copy `config/apps.example.yaml` to `config/apps.yaml`, then update it with one or more runtime app entries:
```
defaultApp: demo
apps:
  - code: demo
    appId: your-app-id
    apiKey: your-app-api-key
    apiBaseUrl: https://api.dify.ai/v1
    info:
      title: Chat APP
      description: ''
      copyright: ''
      privacy_policy: ''
      default_language: en
      disable_session_same_site: false
```

- `defaultApp` controls where `/` redirects.
- Each configured app is available under `/<code>`, for example `/demo`.
- `apiKey` stays on the server; keep `config/apps.yaml` untracked and inject real values locally or at deploy time.
- Valid `code` values must be a single safe path segment such as `demo-app`; reserved values like `api` and `_next` are rejected.

## Getting Started
First, install dependencies:
```bash
npm install
# or
yarn
# or
pnpm install
```

Then, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Using Docker

```
docker build . -t <DOCKER_HUB_REPO>/webapp-conversation:latest
# now you can access it in port 3000
docker run -p 3000:3000 <DOCKER_HUB_REPO>/webapp-conversation:latest
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

> ⚠️ If you are using [Vercel Hobby](https://vercel.com/pricing), your message will be truncated due to the limitation of vercel.


The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.
