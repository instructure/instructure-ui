---
title: Forms
category: Guides
order: 5
relevantForAI: true
---

## Required Fields

InstUI form components display an asterisk (`*`) next to labels when the `isRequired` (or `required`) prop is set. Whenever a form contains required fields, you **must include a note** explaining what the asterisk means — typically "Fields marked with an asterisk (\*) are required."

> **Exception:** You can omit this note when the form's purpose is entirely self-evident — for example, a standard login screen where it is obvious that both the email and password fields are required.

```ts
---
type: example
---
const RequiredFieldsExample = () => {
  return (
    <FormFieldGroup description="Contact Information" rowSpacing="small" layout="stacked">
      <Text>Fields marked with an asterisk <span aria-hidden="true">(*)</span> are required.</Text>
      <TextInput renderLabel="Full Name" isRequired />
      <TextInput renderLabel="Email Address" isRequired />
      <TextInput renderLabel="Phone Number" />
    </FormFieldGroup>
  )
}

render(<RequiredFieldsExample />)
```

## Error Messages

InstUI offers a range of form elements and all of them have a similar API to handle error/hint/success messages. These components use the `messages` prop with the following type definition:

```ts
---
type: code
---
type FormMessages = {
  type:
    | 'error'
    | 'hint'
    | 'success'
    | 'screenreader-only'
  text: React.ReactNode
}[]
```

So a basic example would look something like this:

```ts
---
type: example
---
const PasswordExample = () => {
  const [password, setPassword] = useState('')
  const messages = password.length < 6
    ? [{type: 'error', text: 'Password have to be at least 6 characters long!'}]
    : []
  return (
    <TextInput
      renderLabel="Password"
      type="password"
      messages={messages}
      onChange={(event, value) => { setPassword(value) }}
    />
  )
}

render(<PasswordExample/>)
```

The `error` type has been updated to meet accessibility requirements with proper icons and visual styling. Previously, there was a `newError` type that provided this enhanced behavior, but it has been consolidated into the standard `error` type for consistency. `newError` has been deprecated.

We also introduced the "required asterisk" which displays an `*` character next to field labels that are required. This update applies to **all** InstUI form components, so if you were relying on a custom solution for this feature before, you need to remove that to avoid having double asterisks.

Here are examples with different form components:

```ts
---
type: example
---
const Example = () => {
  const [showError, setShowError] = useState(true)
  const [showSuccess, setShowSuccess] = useState(false)
  const [showLongError, setShowLongError] = useState(false)
  const [isRequired, setIsRequired] = useState(true)
  const [isReadOnly, setIsReadOnly] = useState(false)
  const [forceMessages, setForceMessages] = useState(false)
  const [isDark, setIsDark] = useState(false)

  const interaction = isReadOnly ? 'readonly' : 'enabled'

  const messages = [
    ...(showError
      ? [{type: 'error', text: showLongError ? 'Long error. Lorem ipsum dolor sit amet consectetur adipisicing elit. Dignissimos voluptas, esse commodi eos facilis voluptatibus harum exercitationem. Et magni est consectetur, eveniet veniam unde! Molestiae labore libero sapiente ad ratione.' : 'Short error message'}]
      : []),
    ...(showSuccess ? [{type: 'success', text: 'Success message'}] : [])
  ]

  return (
    <div>
      <FormFieldGroup description="Example options" rowSpacing="small">
        <div style={{display: 'flex', gap: '2rem'}}>
          <Checkbox label="Show error message" checked={showError} onChange={(e) => setShowError(e.target.checked)}/>
          <Checkbox label="Show success message" checked={showSuccess} onChange={(e) => setShowSuccess(e.target.checked)}/>
          <Checkbox label="Use long error message" checked={showLongError} onChange={(e) => setShowLongError(e.target.checked)}/>
        </div>
        <div style={{display: 'flex', gap: '2rem'}}>
          <Checkbox label="Make fields required" checked={isRequired} onChange={(e) => setIsRequired(e.target.checked)}/>
          <Checkbox label="Make fields read-only" checked={isReadOnly} onChange={(e) => setIsReadOnly(e.target.checked)}/>
          <Checkbox label="Force messages on read-only TextInput" checked={forceMessages} onChange={(e) => setForceMessages(e.target.checked)}/>
          <Checkbox label="Use dark theme" checked={isDark} onChange={(e) => setIsDark(e.target.checked)}/>
        </div>
      </FormFieldGroup>
      <hr style={{width: '100%', margin: '2rem 0'}}/>
      <InstUISettingsProvider theme={isDark ? dark : light}>
      <View as="div" background="primary" padding="medium">
      <div style={{display: 'flex', gap: '2rem', flexDirection: 'column'}}>

        {isRequired && <Text>Fields marked with an asterisk <span aria-hidden="true">(*)</span> are required.</Text>}

        <TextInput renderLabel="TextInput" messages={messages} isRequired={isRequired} interaction={interaction} forceMessages={forceMessages}/>

        <NumberInput renderLabel="NumberInput" messages={messages} isRequired={isRequired} interaction={interaction}/>

        <SimpleSelect renderLabel="SimpleSelect" messages={messages} isRequired={isRequired} interaction={interaction}>
          <SimpleSelect.Option id="simpleSelectOption1" value="option1">Option 1</SimpleSelect.Option>
          <SimpleSelect.Option id="simpleSelectOption2" value="option2">Option 2</SimpleSelect.Option>
          <SimpleSelect.Option id="simpleSelectOption3" value="option3">Option 3</SimpleSelect.Option>
        </SimpleSelect>

        <TextArea messages={messages} label="TextArea" required={isRequired} readOnly={isReadOnly}/>

        <Checkbox label="Checkbox" isRequired={isRequired} messages={messages} readOnly={isReadOnly}/>

        <Checkbox label={`Checkbox (variant="toggle")`} variant="toggle" isRequired={isRequired} messages={messages} readOnly={isReadOnly}/>

        <CheckboxGroup
          name="CheckboxGroup"
          messages={messages}
          description="CheckboxGroup"
          readOnly={isReadOnly}
        >
          <Checkbox label="Checkbox 1" value="checkbox1"/>
          <Checkbox label="Checkbox 2"  value="checkbox2"/>
          <Checkbox label="Checkbox 3" value="checkbox3"/>
        </CheckboxGroup>

        <RadioInputGroup name="radioInputGroup" description="RadioInputGroup" messages={messages} isRequired={isRequired} readOnly={isReadOnly}>
          <RadioInput
            label="RadioInput 1"
            value="radioInput1"
          />
          <RadioInput
            label="RadioInput 2"
            value="radioInput2"
          />
          <RadioInput
            label="RadioInput 3"
            value="radioInput3"
          />
        </RadioInputGroup>

        <FileDrop messages={messages} renderLabel="FileDrop" interaction={interaction}/>

        <ColorPicker
          label="ColorPicker"
          placeholderText="Enter HEX"
          isRequired={isRequired}
          renderMessages={() => messages}
        />

        <DateTimeInput
          description={`DateTimeInput (layout="column")`}
          datePlaceholder="Choose a date"
          dateRenderLabel="Date"
          timeRenderLabel="Time"
          invalidDateTimeMessage="Invalid date!"
          prevMonthLabel="Previous month"
          nextMonthLabel="Next month"
          screenReaderLabels={{
            calendarIcon: 'Open calendar',
            prevMonthButton: 'Previous month',
            nextMonthButton: 'Next month'
          }}
          defaultValue="2018-01-18T13:30"
          layout="columns"
          isRequired={isRequired}
          messages={messages}
          interaction={interaction}
        />

        <DateTimeInput
          description={`DateTimeInput (layout="stacked")`}
          datePlaceholder="Choose a date"
          dateRenderLabel="Date"
          timeRenderLabel="Time"
          invalidDateTimeMessage="Invalid date!"
          prevMonthLabel="Previous month"
          nextMonthLabel="Next month"
          screenReaderLabels={{
            calendarIcon: 'Open calendar',
            prevMonthButton: 'Previous month',
            nextMonthButton: 'Next month'
          }}
          defaultValue="2018-01-18T13:30"
          layout="stacked"
          isRequired={isRequired}
          messages={messages}
          interaction={interaction}
        />

      </div>
      </View>
      </InstUISettingsProvider>
    </div>
  )
}

render(<Example/>)
```
