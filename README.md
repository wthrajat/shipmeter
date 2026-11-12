<img src="src/app/icon.svg" width="72" alt="" />

# Shipmeter

See how many PRs a GitHub org, person, or repo ships. Pick a range from 1 month to 3 years, flip
between merged and opened, switch to weekly bars if you want, and download the chart as an image.

![A year of merged PRs for an org, one bar per month](docs/report.png)

![The top contributors leaderboard](docs/contributors.png)

## Run it

```sh
bun install
cp .env.example .env.local   # add a GitHub token, `gh auth token` works
bun dev
```

Then open http://localhost:3000 and type something like `vercel` or `vercel/next.js`.

## Good to know

- Orgs count PRs in their repos. People count PRs they wrote anywhere. Repos count just that repo.
- Bars are months by default. Weekly bars are there for ranges up to 6 months.
- Private repos show up if your token can see them, so don't host it publicly with that token.
- It uses GitHub's API (5,000 requests an hour). A chart costs a handful, and results are cached, so
  you won't hit the limit.
- The contributor leaderboard only loads when you click, since it costs more requests.

## Heads up

This is a fun tool, not a performance review. PR count says nothing about how good or how hard the
work was. One PR can be a typo fix or three weeks of work, and lots of real work (reviews, design,
debugging, helping people) never shows up as a PR at all. Please don't use it to rank people.
