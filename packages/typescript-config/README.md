# @waypoint/typescript-config

Shared TypeScript settings.

| File                 | For            | Notes                           |
| -------------------- | -------------- | ------------------------------- |
| `base.json`          | Any package    | Strict mode, `NodeNext` modules |
| `nextjs.json`        | Next.js apps   | `Bundler` resolution, no emit   |
| `react-library.json` | React packages | Adds the `react-jsx` transform  |

## Usage

```json
{
  "extends": "@waypoint/typescript-config/base.json"
}
```

The `@waypoint/*` packages extend `react-library.json` and override it to use `ESNext` modules with `Bundler` resolution and no emit.
