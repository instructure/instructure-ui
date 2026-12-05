# SubNavSearch



### Props

| Component | Prop | Type | Required | Default | Description |
|-----------|------|------|----------|---------|-------------|
| SubNavSearch | search | `{ /** * The accessible name of the search field, for example "Search courses". */ label: string /** * The text in the empty field. */ placeholder?: string /** * The text in the field. */ value: string /** * Called when the user types, and with an empty string when Escape clears the field. */ onChange: (event: SyntheticEvent, value: string) => void /** * Read by screen readers when the user stops typing, for example "3 courses found". */ resultsLabel?: string }` | Yes | - | The label, text and callbacks of the field. |
| SubNavSearch | onClose | `(event: SyntheticEvent) => void` | Yes | - | Called when the user presses Escape in the empty field. |

### Usage

Install the package:

```shell
npm install @instructure/ui-global-nav
```

Import the component:

```javascript
/*** ES Modules (with tree shaking) ***/
import { SubNavSearch } from '@instructure/ui-global-nav/v11_7'
```

