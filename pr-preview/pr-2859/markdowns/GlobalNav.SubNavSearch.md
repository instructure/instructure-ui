# SubNavSearch



### Props

| Component | Prop | Type | Required | Default | Description |
|-----------|------|------|----------|---------|-------------|
| SubNavSearch | search | `{ /** * The accessible name of the search field, for example "Search courses". */ label: string /** * The text in the empty field. */ placeholder?: string /** * The text in the field. */ value: string /** * Called when the user types. */ onChange: (event: ChangeEvent<HTMLInputElement>, value: string) => void /** * Read by screen readers when the user stops typing, for example "3 courses found". */ resultsLabel?: string }` | Yes | - | The label, text and callbacks of the field. |
| SubNavSearch | inputRef | `(element: HTMLInputElement \| null) => void` | No | - | Returns a reference to the input element, so `SubNavLevel` can move focus to it. |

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

