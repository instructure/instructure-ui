# GlobalNav


The main navigation of an app. Work in progress: the API will change, don't use it in production yet.

The app passes the navigation as data (`items` and `logo`). `GlobalNav` is controlled: the app keeps `collapsed` and `openSubNav` in its state and updates them in `onCollapse` and `onSubNavChange`.

`GlobalNav` fills the height of its container. An open SubNav makes it wider and pushes the page. While no SubNav is open, it keeps room for the strip of the current section, so the strip widening on hover doesn't move the page. A page with no current section gets no extra space.

### Minimal example

A starting point to copy.

```js
---
type: example
---
const Example = () => {
  const [collapsed, setCollapsed] = React.useState(false)
  const [openSubNav, setOpenSubNav] = React.useState()

  return (
    <View as="div" height="24rem">
      <GlobalNav
        label="Main navigation"
        collapsed={collapsed}
        onCollapse={(_e, isCollapsed) => setCollapsed(isCollapsed)}
        collapseLabel="Collapse navigation"
        expandLabel="Expand navigation"
        backLabel={(title) => `Back to ${title}`}
        closeSubNavLabel="Close sub navigation"
        collapseSubNavLabel="Collapse sub navigation"
        expandSubNavLabel="Open sub navigation"
        openSubNav={openSubNav}
        onSubNavChange={(_e, itemID) => setOpenSubNav(itemID)}
        logo={{ name: 'My app', href: '#GlobalNav' }}
        items={[
          {
            itemID: 'dashboard',
            icon: <LayoutDashboardInstUIIcon />,
            label: 'Dashboard',
            href: '#GlobalNav',
            current: true
          },
          {
            itemID: 'courses',
            icon: <BookOpenInstUIIcon />,
            label: 'Courses',
            subNav: {
              title: 'Courses',
              items: [
                {
                  itemID: 'all-courses',
                  label: 'All courses',
                  href: '#GlobalNav'
                }
              ]
            }
          }
        ]}
      />
    </View>
  )
}

render(<Example />)
```

### Example app

A mock app with pages. The navigation switches between them, and the current page is marked in the rail and in the SubNav. It starts on a course page with the Courses SubNav open. Close it to see the strip that opens it again. On Dashboard, closing a SubNav removes it completely. Help shows custom content, and the account item at the bottom opens the account panel.

```js
---
type: example
---
const courses = [
  { id: 'biology', name: 'Biology 101' },
  { id: 'history', name: 'World history' },
  { id: 'algebra', name: 'Algebra II' }
]
const coursePages = ['Home', 'Modules', 'Grades']
const pageTitles = {
  dashboard: 'Dashboard',
  courses: 'All courses',
  calendar: 'Calendar',
  inbox: 'Inbox',
  'account/profile': 'Profile',
  'account/settings': 'Settings'
}

const Example = () => {
  // the current page, for example 'dashboard' or 'courses/biology/Modules'
  const [page, setPage] = React.useState('courses/biology/Home')
  const [collapsed, setCollapsed] = React.useState(false)
  // a course page loads with the Courses SubNav open
  const [openSubNav, setOpenSubNav] = React.useState('courses')
  const [darkMode, setDarkMode] = React.useState(false)
  const [dyslexiaFont, setDyslexiaFont] = React.useState(false)

  // a real app navigates with its router, this example only switches the mock page
  const link = (path) => ({
    href: '#GlobalNav',
    current: page === path,
    onClick: (event) => {
      event.preventDefault()
      setPage(path)
    }
  })

  // the light theme has a white rail, the other themes a dark one
  const onLightRail = useTheme().key === 'light'
  const wordmark = onLightRail ? canvasWordmarkDark : canvasWordmarkWhite
  const mark = onLightRail ? canvasMarkDark : canvasMarkWhite

  const items = [
    {
      itemID: 'dashboard',
      icon: <LayoutDashboardInstUIIcon />,
      label: 'Dashboard',
      ...link('dashboard')
    },
    {
      itemID: 'courses',
      icon: <BookOpenInstUIIcon />,
      label: 'Courses',
      // the section of the current page, so its SubNav collapses to a strip
      current: page.startsWith('courses'),
      subNav: {
        title: 'Courses',
        items: [
          { itemID: 'all-courses', label: 'All courses', ...link('courses') },
          ...courses.map((course) => ({
            itemID: course.id,
            label: course.name,
            subNav: {
              title: course.name,
              items: coursePages.map((coursePage) => ({
                itemID: `${course.id}-${coursePage}`,
                label: coursePage,
                // a page that students can't see, as a teacher sees it
                ...(coursePage === 'Modules' && {
                  endIcon: <EyeOffInstUIIcon />,
                  endIconLabel: 'Not visible to students'
                }),
                ...link(`courses/${course.id}/${coursePage}`)
              }))
            }
          }))
        ]
      }
    },
    {
      itemID: 'calendar',
      icon: <CalendarInstUIIcon />,
      label: 'Calendar',
      ...link('calendar')
    },
    {
      itemID: 'inbox',
      icon: <InboxInstUIIcon />,
      label: 'Inbox',
      badgeCount: 9,
      badgeLabel: (count) => `${count} unread messages`,
      ...link('inbox')
    },
    {
      itemID: 'help',
      icon: <CircleHelpInstUIIcon />,
      label: 'Help',
      subNav: {
        title: 'Help',
        renderContent: () => (
          <View as="div" padding="0 small">
            <Text as="p" size="small">
              Find answers to common questions.
            </Text>
            <List isUnstyled itemSpacing="small">
              <List.Item>
                <Link href="#GlobalNav">Search the guides</Link>
              </List.Item>
              <List.Item>
                <Link href="#GlobalNav">Ask your instructor a question</Link>
              </List.Item>
              <List.Item>
                <Link href="#GlobalNav">Report a problem</Link>
              </List.Item>
            </List>
          </View>
        )
      }
    }
  ]

  const account = {
    itemID: 'account',
    label: 'Account',
    name: 'Sam Lee',
    userType: 'Student',
    institution: 'Example University',
    // the account pages are a section too, so closing the panel there leaves the strip
    current: page.startsWith('account'),
    verification: {
      badgeLabel: 'Verification needed',
      linkLabel: 'Reverify account',
      href: '#GlobalNav'
    },
    switcher: {
      label: 'Switch account',
      accounts: [
        { itemID: 'teacher', label: 'Sam Lee | Teacher', href: '#GlobalNav' },
        { itemID: 'admin', label: 'Sam Lee | Admin', href: '#GlobalNav' }
      ]
    },
    renderContent: () => (
      <View as="div" padding="0 x-small">
        <Text size="small">
          Content from the app, above the account links.
        </Text>
      </View>
    ),
    items: [
      {
        itemID: 'profile',
        icon: <UserInstUIIcon />,
        label: 'Profile',
        ...link('account/profile')
      },
      {
        itemID: 'settings',
        icon: <SettingsInstUIIcon />,
        label: 'Settings',
        ...link('account/settings')
      }
    ],
    toggles: {
      label: 'User interface',
      items: [
        {
          itemID: 'dark-mode',
          icon: <MoonInstUIIcon />,
          label: 'Dark mode',
          checked: darkMode,
          onChange: (_e, checked) => setDarkMode(checked)
        },
        {
          itemID: 'dyslexia-font',
          icon: <ALargeSmallInstUIIcon />,
          label: 'Dyslexia friendly font',
          checked: dyslexiaFont,
          onChange: (_e, checked) => setDyslexiaFont(checked)
        },
        {
          itemID: 'high-contrast',
          icon: <ContrastInstUIIcon />,
          label: 'High contrast mode',
          checked: false,
          // a setting the user can't change, for example one the institution sets
          disabled: true,
          onChange: () => {}
        }
      ]
    },
    // a real app logs the user out here
    logout: { label: 'Log out', onClick: () => {} }
  }

  const [, courseID, coursePage] = page.split('/')
  const course = courses.find((c) => c.id === courseID)

  return (
    <View as="div" display="flex" height="36rem">
      <GlobalNav
        label="Main navigation"
        collapsed={collapsed}
        onCollapse={(_e, isCollapsed) => setCollapsed(isCollapsed)}
        collapseLabel="Collapse navigation"
        expandLabel="Expand navigation"
        backLabel={(title) => `Back to ${title}`}
        closeSubNavLabel="Close sub navigation"
        collapseSubNavLabel="Collapse sub navigation"
        expandSubNavLabel="Open sub navigation"
        openSubNav={openSubNav}
        onSubNavChange={(_e, itemID) => setOpenSubNav(itemID)}
        logo={{
          src: collapsed ? mark : wordmark,
          name: 'Canvas',
          showName: false,
          href: '#GlobalNav'
        }}
        items={items}
        account={account}
      />
      <View as="div" width="100%" padding="medium" background="secondary">
        {course && <Text size="small">{course.name}</Text>}
        <Heading level="h2" margin="0 0 small">
          {course ? coursePage : pageTitles[page]}
        </Heading>
        <Text>A mock page. Use the navigation to switch pages.</Text>
      </View>
    </View>
  )
}

render(<Example />)
```

### Loading and errors

For a SubNav whose content the app loads, set `status` while there is nothing to show. `GlobalNav` shows a loading or error screen in place of `items` or `renderContent`, and reads it to screen readers. It works on deeper levels too. An empty list is the app's own content, shown with `renderContent`.

`onRequestSubNavContent` is called when the user opens a SubNav, and earlier when the pointer or focus stays on its item for a moment or the user touches it, so loading can start before the click. It can be called more than once for the same item, so skip a load that already started or finished. `renderFooter` stays under the scrolling area, for example for a link to all items or pagination.

Courses load in about a second and a half. Groups fail on the first try and load on the next.

```js
---
type: example
---
const Example = () => {
  const [collapsed, setCollapsed] = React.useState(false)
  const [openSubNav, setOpenSubNav] = React.useState()
  // undefined until requested, then 'loading', 'error' or the loaded names
  const [courses, setCourses] = React.useState()
  const [groups, setGroups] = React.useState()
  const groupTries = React.useRef(0)

  // a real app fetches here, the example only waits
  const loadCourses = () => {
    if (courses) return
    setCourses('loading')
    setTimeout(
      () => setCourses(['Biology 101', 'World history', 'Algebra II']),
      1500
    )
  }
  const loadGroups = () => {
    groupTries.current += 1
    const fails = groupTries.current === 1
    setGroups('loading')
    setTimeout(
      () => setGroups(fails ? 'error' : ['Lab partners', 'Study group']),
      1500
    )
  }
  const load = (itemID) => {
    if (itemID === 'courses') loadCourses()
    if (itemID === 'groups' && groups === undefined) loadGroups()
  }

  const isLoading = (data) => data === undefined || data === 'loading'

  const items = [
    {
      itemID: 'courses',
      icon: <BookOpenInstUIIcon />,
      label: 'Courses',
      subNav: {
        title: 'Courses',
        status: isLoading(courses)
          ? {
              type: 'loading',
              label: 'Loading courses',
              loadedLabel: 'Courses loaded'
            }
          : undefined,
        items: Array.isArray(courses)
          ? courses.map((name) => ({
              itemID: name,
              label: name,
              href: '#GlobalNav'
            }))
          : [],
        renderFooter: () => <Link href="#GlobalNav">All courses</Link>
      }
    },
    {
      itemID: 'groups',
      icon: <UsersInstUIIcon />,
      label: 'Groups',
      subNav: {
        title: 'Groups',
        status: isLoading(groups)
          ? { type: 'loading', label: 'Loading groups' }
          : groups === 'error'
          ? {
              type: 'error',
              title: "Groups didn't load",
              message: 'Check your connection and try again.',
              retry: { label: 'Try again', onClick: loadGroups }
            }
          : undefined,
        items: Array.isArray(groups)
          ? groups.map((name) => ({
              itemID: name,
              label: name,
              href: '#GlobalNav'
            }))
          : []
      }
    }
  ]

  return (
    <View as="div" height="24rem">
      <GlobalNav
        label="Main navigation"
        collapsed={collapsed}
        onCollapse={(_e, isCollapsed) => setCollapsed(isCollapsed)}
        collapseLabel="Collapse navigation"
        expandLabel="Expand navigation"
        backLabel={(title) => `Back to ${title}`}
        closeSubNavLabel="Close sub navigation"
        expandSubNavLabel="Open sub navigation"
        openSubNav={openSubNav}
        onSubNavChange={(_e, itemID) => setOpenSubNav(itemID)}
        onRequestSubNavContent={(_e, itemID) => load(itemID)}
        logo={{ name: 'My app', href: '#GlobalNav' }}
        items={items}
      />
    </View>
  )
}

render(<Example />)
```

### Search

Set `search` on the SubNav of a rail item with a long list of `items`. `GlobalNav` shows a search field above the items and calls `onChange` as the user types. The app filters the items, in the browser or on its server, and passes them back. While a search runs, keep passing the current items with a loading `status`, so a fast search doesn't empty the list. `resultsLabel` tells screen readers how many items match. With server search, leave `resultsLabel` unset until the results arrive, and leave out `loadedLabel`, because `resultsLabel` already tells the result. Show "no results", a count or a "Show more" button with `renderAfterItems`, which scrolls with the items. Clear `value` when the SubNav closes.

Courses has a link to all courses and 30 made-up courses, shown 10 at a time. The search answers in about a second. The icon stands in for an illustration.

```js
---
type: example
---
const Example = () => {
  const courses = ['Biology', 'Chemistry', 'History', 'Algebra', 'Literature', 'Physics']
    .flatMap((subject) => [101, 201, 301, 401, 501].map((level) => `${subject} ${level}`))

  const [collapsed, setCollapsed] = React.useState(false)
  const [openSubNav, setOpenSubNav] = React.useState()
  const [query, setQuery] = React.useState('')
  // the last finished search, which stays in the list while the next one runs
  const [result, setResult] = React.useState({ query: '', matches: courses })
  const searching = query !== result.query
  const [shown, setShown] = React.useState(10)

  // a real app searches on its server here, the example only waits, except for an empty field
  React.useEffect(() => {
    const search = query.trim().toLowerCase()
    const timeout = setTimeout(
      () => setResult({ query, matches: courses.filter((name) => name.toLowerCase().includes(search)) }),
      search ? 1000 : 0
    )
    return () => clearTimeout(timeout)
  }, [query])

  const visible = result.matches.slice(0, shown)

  // a layout effect runs before GlobalNav moves focus from the removed "Show more" button to the search field
  React.useLayoutEffect(() => {
    if (shown > 10) {
      document.getElementById(`course-${shown - 10}`)?.focus()
    }
  }, [shown])

  const noResults = () => (
    <Flex direction="column" alignItems="center" textAlign="center" gap="general.spaceSm">
      <SearchXInstUIIcon size="illu-md" />
      <Heading variant="label" level="h3">
        No courses found
      </Heading>
      <Text variant="legend" color="secondary">
        Nothing matches “{result.query}”. Check the spelling or try another name.
      </Text>
    </Flex>
  )

  const showMore = () => (
    <View as="div">
      <View as="div" margin="0 0 small">
        <Text size="small" color="secondary">
          Showing {visible.length} of {result.matches.length} courses
        </Text>
      </View>
      <Button
        color="secondary"
        size="small"
        display="block"
        onClick={() => setShown(shown + 10)}
      >
        Show 10 more courses
      </Button>
    </View>
  )

  const items = [
    {
      itemID: 'courses',
      icon: <BookOpenInstUIIcon />,
      label: 'Courses',
      subNav: {
        title: 'Courses',
        search: {
          label: 'Search courses',
          placeholder: 'Search',
          value: query,
          onChange: (_e, value) => {
            setQuery(value)
            setShown(10)
          },
          resultsLabel:
            query && !searching
              ? `${result.matches.length} ${result.matches.length === 1 ? 'course' : 'courses'} found`
              : undefined
        },
        status: searching
          ? { type: 'loading', label: 'Loading search results' }
          : undefined,
        items: [
          { itemID: 'all-courses', label: 'All courses', href: '#GlobalNav' },
          ...visible.map((name, index) => ({
            itemID: name,
            label: name,
            href: '#GlobalNav',
            elementProps: { id: `course-${index}` }
          }))
        ],
        renderAfterItems:
          result.matches.length === 0
            ? noResults
            : result.matches.length > shown
              ? showMore
              : undefined
      }
    }
  ]

  return (
    <View as="div" height="24rem">
      <GlobalNav
        label="Main navigation"
        collapsed={collapsed}
        onCollapse={(_e, isCollapsed) => setCollapsed(isCollapsed)}
        collapseLabel="Collapse navigation"
        expandLabel="Expand navigation"
        backLabel={(title) => `Back to ${title}`}
        closeSubNavLabel="Close sub navigation"
        expandSubNavLabel="Open sub navigation"
        openSubNav={openSubNav}
        onSubNavChange={(_e, itemID) => {
          setOpenSubNav(itemID)
          setQuery('')
          setShown(10)
        }}
        logo={{ name: 'My app', href: '#GlobalNav' }}
        items={items}
      />
    </View>
  )
}

render(<Example />)
```

### How it behaves

- One SubNav is open at a time. Clicking its rail item again, its close handle or a rail item without a `subNav` closes it. A click with a modifier key, for example to open a link in a new tab, keeps it open.
- Opening a SubNav or a deeper level moves focus to its search field, to its first item, to the first focusable element of custom content, or else to the close handle. Back returns focus to the item that opened the level, and closing returns it to the rail item. Focus doesn't move when the app sets `openSubNav` itself.
- A SubNav opens on the level of its deepest `current` item.
- Set `current` on the rail item of the current page's section. Closing its SubNav then leaves a narrow strip that opens it again on click. Other SubNavs close completely.
- The SubNav of the current page's section has a collapse handle, named by `collapseSubNavLabel`. Other SubNavs have a close button, named by `closeSubNavLabel`.
- The account item at the bottom of the rail opens the account panel by the same rules. Set `current` on the account on account pages, so closing the panel there leaves the strip.
- The back button shows the title of the level it returns to, and `backLabel` gets that title for the screen reader text, for example "Back to Courses".
- `renderContent` shows any content in place of `items`, inside the panel frame. Use it for content that can't be navigation items yet, for example while migrating an existing product.
- `account.renderContent` shows any content above the account `items`, inside the panel.
- A SubNav with a `status` opens at once. The loading screen shows only after 400 ms, and the items or content stay until then, so a fast load doesn't flicker. When the app removes the status, the content takes its place without moving focus, and screen readers hear `loadedLabel` if it is set.
- Focus that was on an element the new content removed, for example the retry button, moves to the search field, else to the first item, else to the close handle.
- Hover, focus and touch don't call `onRequestSubNavContent` for an item whose SubNav is already open, or when `GlobalNav` moves focus back to the item after closing its SubNav.
- The search field stays in view above the list and the loading and error screens, so the user can keep typing.
- `resultsLabel` is read 400 ms after the text or the label last changes, not when the panel opens.
- `account.elementProps` sets HTML attributes on the account item's button, for example an `id` that existing selectors and analytics look for.
- `endIcon` shows an icon after the label of a SubNav item, for example on a page that students can't see. `endIconLabel` gives it screen reader text and a tooltip.
- The rail collapses and expands, and a SubNav opens and closes, with an animation as long as the `toggleTransition` theme variable. Moving between levels and switching to another SubNav don't animate.
- When the user asks for reduced motion in the operating system (`prefers-reduced-motion`), nothing animates.


### Props

| Component | Prop | Type | Required | Default | Description |
|-----------|------|------|----------|---------|-------------|
| GlobalNav | label | `string` | Yes | - | Accessible name of the navigation landmark, read by screen readers. |
| GlobalNav | collapsed | `boolean` | Yes | - | Whether the rail is collapsed, a state that the app updates in `onCollapse`. |
| GlobalNav | onCollapse | `(event: SyntheticEvent, collapsed: boolean) => void` | Yes | - | Called when the user clicks the collapse button, with the new `collapsed` value. |
| GlobalNav | collapseLabel | `string` | Yes | - | Screen reader text of the collapse button when the rail is expanded. |
| GlobalNav | expandLabel | `string` | Yes | - | Screen reader text of the collapse button when the rail is collapsed. |
| GlobalNav | backLabel | `(parentTitle: string) => string` | Yes | - | Screen reader text of the back button in a deeper SubNav level, from the title of the level it returns to. |
| GlobalNav | closeSubNavLabel | `string` | Yes | - | Screen reader text of the button that closes a SubNav. |
| GlobalNav | collapseSubNavLabel | `string` | No | - | Screen reader text of the handle that collapses the current page's SubNav to the strip, `closeSubNavLabel` if not set. |
| GlobalNav | expandSubNavLabel | `string` | Yes | - | Screen reader text of the button that opens the SubNav of the current page again. |
| GlobalNav | openSubNav | `string` | No | - | The `itemID` of the item or account whose SubNav is open, or `undefined` when none is open. |
| GlobalNav | onSubNavChange | `(event: SyntheticEvent, itemID: string \| undefined) => void` | No | - | Called when the user opens or closes a SubNav, with the `itemID` of the item or `undefined`. |
| GlobalNav | onRequestSubNavContent | `(event: SyntheticEvent, itemID: string) => void` | No | - | Called when the user opens the SubNav of a rail item or the account, and earlier when the pointer or focus stays on the item for 200 ms or the user touches it, so the app can load the content. |
| GlobalNav | items | `GlobalNavMainNavItem[]` | Yes | - | The rail items, top to bottom. |
| GlobalNav | logo | `{ /** * The URL of the logo image. */ src?: string /** * The name of the institution or product, shown next to the image or used as the alternative text of a wordmark. */ name: string /** * Whether to show `name` as text. Set it to `false` when `src` is a wide logo that already shows the name, for example a product wordmark. Defaults to `true`. */ showName?: boolean /** * The URL that the logo links to. */ href?: string }` | Yes | - | The institution logo at the top of the rail. |
| GlobalNav | account | `{ /** * Identifies the account panel in `openSubNav`. */ itemID: string /** * The heading of the account panel. */ label: string /** * The user's name, shown on the rail item and in the panel. */ name: string /** * The URL of the user's avatar. */ avatarSrc?: string /** * The text of the role pill. */ userType?: string /** * The name of the user's institution. */ institution?: string /** * Whether the current page belongs to the account, for example the profile. */ current?: boolean /** * The number in the badge of the rail item, which is hidden when it is 0 or missing. */ badgeCount?: number /** * Screen reader text of the badge. */ badgeLabel?: GlobalNavCountLabel /** * A reminder to verify the account, shown as a badge on the avatar and a link under the institution. */ verification?: { badgeLabel: string linkLabel: string href?: string onClick?: (event: MouseEvent<HTMLElement>) => void } /** * The other accounts of the user, which the button next to the name lists in a menu. */ switcher?: { label: string accounts: GlobalNavAccountOption[] } /** * Any content above `items`, for content that can't be account items. */ renderContent?: Renderable /** * The links of the panel. */ items?: GlobalNavAccountItem[] /** * A section of toggles with a heading, for example user interface settings. */ toggles?: { label: string items: GlobalNavToggle[] } /** * The log out button at the end of the panel. */ logout?: { label: string href?: string onClick?: (event: MouseEvent<HTMLElement>) => void } /** * HTML attributes for the account item's button: `id`, `className` and `data-*`. */ elementProps?: Pick< GlobalNavElementProps, 'id' \| 'className' \| `data-${string}` > }` | No | - | The account item of the rail and its panel. |

### Usage

Install the package:

```shell
npm install @instructure/ui-global-nav
```

Import the component:

```javascript
/*** ES Modules (with tree shaking) ***/
import { GlobalNav } from '@instructure/ui-global-nav/v11_7'
```

