# Manifest

See how many PRs a GitHub org, person, or repo ships. Pick a range from 1 month to 3 years, flip
between merged and opened, and download the chart as an image.

## Run it

```sh
bun install
cp .env.example .env.local   # add a GitHub token, `gh auth token` works
bun dev
```

Then open http://localhost:3000 and type something like `vercel` or `vercel/next.js`.

## Good to know

- Orgs count PRs in their repos. People count PRs they wrote anywhere. Repos count just that repo.
- Private repos show up if your token can see them, so don't host it publicly with that token.
- It uses GitHub's API (5,000 requests an hour). A chart costs a handful, and results are cached, so
  you won't hit the limit.
- The contributor leaderboard only loads when you click, since it costs more requests.
