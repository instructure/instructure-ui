# SubNavStatus



### Props

| Component | Prop | Type | Required | Default | Description |
|-----------|------|------|----------|---------|-------------|
| SubNavStatus | status | `\| { type: 'loading' /** * The text under the spinner, also read by screen readers. */ label: string /** * Read by screen readers when the app removes the loading status. */ loadedLabel?: string } \| { type: 'error' title: string message?: string retry?: { label: string onClick: (event: MouseEvent<HTMLElement>) => void } }` | Yes | - | The screen to show. |
| SubNavStatus | loadingVisible | `boolean` | Yes | - | Whether the loading delay has passed, so the loading screen and its announcement show. |

### Usage

Install the package:

```shell
npm install @instructure/ui-global-nav
```

Import the component:

```javascript
/*** ES Modules (with tree shaking) ***/
import { SubNavStatus } from '@instructure/ui-global-nav/v11_7'
```

