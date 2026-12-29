/*
 * The MIT License (MIT)
 *
 * Copyright (c) 2015 - present Instructure, Inc.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
import { useState } from 'react'
import { fireEvent } from '@testing-library/dom'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
  MockInstance
} from 'vitest'
import { HeartInstUIIcon } from '@instructure/ui-icons'

import { DateInput2 } from '@instructure/ui-date-input/latest'
import { TextInput } from '@instructure/ui-text-input/v11_6'

const LABEL_TEXT = 'Choose a date'

const DateInputExample = () => {
  const [inputValue, setInputValue] = useState('')

  return (
    <DateInput2
      renderLabel={LABEL_TEXT}
      screenReaderLabels={{
        calendarIcon: 'Calendar',
        nextMonthButton: 'Next month',
        prevMonthButton: 'Previous month'
      }}
      value={inputValue}
      onChange={(_e, inputValue, _dateString) => {
        setInputValue(inputValue)
      }}
    />
  )
}

describe('<DateInput2 />', () => {
  let consoleWarningMock: MockInstance<typeof console.error>
  let consoleErrorMock: MockInstance<typeof console.error>

  beforeEach(() => {
    // Mocking console to prevent test output pollution
    consoleWarningMock = vi.spyOn(console, 'warn').mockImplementation(() => {})
    consoleErrorMock = vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    consoleWarningMock.mockRestore()
    consoleErrorMock.mockRestore()
  })

  it('should render an input', async () => {
    const { container } = await render(<DateInputExample />)
    const dateInput = container.querySelector('input')

    expect(dateInput).toBeInTheDocument()
    expect(dateInput).toHaveAttribute('type', 'text')
  })

  it('should render an input label', async () => {
    const { container } = await render(<DateInputExample />)

    const label = container.querySelector('label')

    expect(label).toBeInTheDocument()
    expect(label).toMatchTextContent(LABEL_TEXT)
  })

  it('should render an input placeholder', async () => {
    const placeholder = 'Placeholder'
    await render(
      <DateInput2
        renderLabel="Choose a date"
        screenReaderLabels={{
          calendarIcon: 'Calendar',
          nextMonthButton: 'Next month',
          prevMonthButton: 'Previous month'
        }}
        placeholder={placeholder}
        value=""
      />
    )
    const dateInput = page.getByLabelText('Choose a date').element()

    expect(dateInput).toHaveAttribute('placeholder', placeholder)
  })

  it('should render a calendar icon with screen reader label', async () => {
    const iconLabel = 'Calendar icon Label'
    const { container } = await render(
      <DateInput2
        renderLabel="Choose a date"
        screenReaderLabels={{
          calendarIcon: iconLabel,
          nextMonthButton: 'Next month',
          prevMonthButton: 'Previous month'
        }}
        value=""
      />
    )
    const calendarIcon = container.querySelector('svg[name="Calendar"]')
    const calendarLabel = page.getByText(iconLabel).element()

    expect(calendarIcon).toBeInTheDocument()
    expect(calendarLabel).toBeInTheDocument()
  })

  it('refs should return the underlying component', async () => {
    const inputRef = vi.fn()
    const ref: React.Ref<TextInput> = { current: null }
    const { container } = await render(
      <DateInput2
        id="dateInput2"
        inputRef={inputRef}
        ref={ref}
        renderLabel={LABEL_TEXT}
        screenReaderLabels={{
          calendarIcon: 'Calendar',
          nextMonthButton: 'Next month',
          prevMonthButton: 'Previous month'
        }}
      />
    )
    const dateInput = container.querySelector('input')
    expect(inputRef).toHaveBeenCalledWith(dateInput)
    expect(ref.current!.props.id).toBe('dateInput2')
    expect(dateInput).toBeInTheDocument()
  })

  it('should render a custom calendar icon with screen reader label', async () => {
    const iconLabel = 'Calendar icon Label'
    const { container } = await render(
      <DateInput2
        renderLabel="Choose a date"
        screenReaderLabels={{
          calendarIcon: iconLabel,
          nextMonthButton: 'Next month',
          prevMonthButton: 'Previous month'
        }}
        value=""
        renderCalendarIcon={<HeartInstUIIcon />}
      />
    )
    const calendarIcon = container.querySelector('svg[name="Heart"]')
    const calendarLabel = page.getByText(iconLabel).element()

    expect(calendarIcon).toBeInTheDocument()
    expect(calendarLabel).toBeInTheDocument()
  })

  it('should not show calendar table by default', async () => {
    await render(<DateInputExample />)
    const calendarTable = page.getByRole('table').query()

    expect(calendarTable).not.toBeInTheDocument()
  })

  it('should show calendar table when calendar button is clicked', async () => {
    await render(<DateInputExample />)
    const calendarButton = page.getByRole('button').element()

    expect(calendarButton).toBeInTheDocument()

    await userEvent.click(calendarButton)

    await vi.waitFor(() => {
      const calendarTable = page.getByRole('table').query()
      expect(calendarTable).toBeInTheDocument()
    })
  })

  it('should render navigation arrow buttons with screen reader labels', async () => {
    const nextMonthLabel = 'Next month'
    const prevMonthLabel = 'Previous month'

    await render(
      <DateInput2
        renderLabel="Choose a date"
        screenReaderLabels={{
          calendarIcon: 'Calendar',
          nextMonthButton: nextMonthLabel,
          prevMonthButton: prevMonthLabel
        }}
        value=""
      />
    )
    const calendarButton = page.getByRole('button').element()

    await userEvent.click(calendarButton)

    await vi.waitFor(() => {
      const prevMonthButton = page
        .getByRole('button', {
          name: prevMonthLabel
        })
        .element()
      const nextMonthButton = page
        .getByRole('button', {
          name: nextMonthLabel
        })
        .element()

      expect(prevMonthButton).toBeInTheDocument()
      expect(nextMonthButton).toBeInTheDocument()

      const prevButtonLabel = page.getByText(prevMonthLabel).element()
      const nextButtonLabel = page.getByText(nextMonthLabel).element()

      expect(prevButtonLabel).toBeInTheDocument()
      expect(nextButtonLabel).toBeInTheDocument()

      const prevMonthIcon = prevMonthButton.querySelector(
        'svg[name="ChevronLeft"]'
      )
      const nextMonthIcon = nextMonthButton.querySelector(
        'svg[name="ChevronRight"]'
      )

      expect(prevMonthIcon).toBeInTheDocument()
      expect(nextMonthIcon).toBeInTheDocument()
    })
  })

  it('should programmatically set and render the initial value', async () => {
    const value = '26/03/2024'
    await render(
      <DateInput2
        renderLabel="Choose a date"
        screenReaderLabels={{
          calendarIcon: 'Calendar',
          nextMonthButton: 'Next month',
          prevMonthButton: 'Previous month'
        }}
        locale="en-GB"
        timezone="UTC"
        value={value}
      />
    )
    const dateInput = page.getByLabelText('Choose a date').element()

    expect(dateInput).toHaveValue(value)
    expect(dateInput).toBeInTheDocument()
  })

  it('should set interaction type to disabled', async () => {
    const interactionDisabled = 'disabled'
    const { container } = await render(
      <DateInput2
        renderLabel="Choose a date"
        screenReaderLabels={{
          calendarIcon: 'Calendar',
          nextMonthButton: 'Next month',
          prevMonthButton: 'Previous month'
        }}
        value=""
        interaction={interactionDisabled}
      />
    )
    const dateInput = container.querySelector('input')

    expect(dateInput).toHaveAttribute(interactionDisabled)
  })

  it('should set interaction type to readonly', async () => {
    const interactionReadOnly = 'readonly'
    const { container } = await render(
      <DateInput2
        renderLabel="Choose a date"
        screenReaderLabels={{
          calendarIcon: 'Calendar',
          nextMonthButton: 'Next month',
          prevMonthButton: 'Previous month'
        }}
        value=""
        interaction={interactionReadOnly}
      />
    )
    const dateInput = container.querySelector('input')
    const calendarButton = page.getByRole('button').element()

    expect(dateInput).toHaveAttribute(interactionReadOnly)
    expect(calendarButton).toBeInTheDocument()

    // `force` because Playwright refuses to click the disabled trigger
    await userEvent.click(calendarButton, { force: true })

    await vi.waitFor(() => {
      const calendarTable = page.getByRole('table').query()

      expect(calendarTable).not.toBeInTheDocument()
    })
  })

  it('should set required', async () => {
    const { container } = await render(
      <DateInput2
        renderLabel="Choose a date"
        screenReaderLabels={{
          calendarIcon: 'Calendar',
          nextMonthButton: 'Next month',
          prevMonthButton: 'Previous month'
        }}
        value=""
        isRequired
      />
    )
    const dateInput = container.querySelector('input')

    expect(dateInput).toHaveAttribute('required')
  })

  it('should call onBlur', async () => {
    const onBlur = vi.fn()
    await render(
      <DateInput2
        renderLabel="Choose a date"
        screenReaderLabels={{
          calendarIcon: 'Calendar',
          nextMonthButton: 'Next month',
          prevMonthButton: 'Previous month'
        }}
        value=""
        onBlur={onBlur}
      />
    )
    const dateInput = page.getByLabelText('Choose a date').element()

    fireEvent.focusOut(dateInput)

    await vi.waitFor(() => {
      expect(onBlur).toHaveBeenCalled()
    })
  })

  it('should validate if the invalidDateErrorMessage prop is provided', async () => {
    const errorMsg = 'errorMsg'
    const Example = () => {
      const [inputValue, setInputValue] = useState('')

      return (
        <DateInput2
          renderLabel={LABEL_TEXT}
          screenReaderLabels={{
            calendarIcon: 'Calendar',
            nextMonthButton: 'Next month',
            prevMonthButton: 'Previous month'
          }}
          value={inputValue}
          onChange={(_e, inputValue, _dateString) => {
            setInputValue(inputValue)
          }}
          invalidDateErrorMessage={errorMsg}
        />
      )
    }

    await render(<Example />)

    expect(page.getByText(errorMsg).query()).not.toBeInTheDocument()

    const dateInput = page.getByLabelText(LABEL_TEXT).element()

    await userEvent.click(dateInput)
    await userEvent.type(dateInput, 'Not a date')

    dateInput.blur()

    await vi.waitFor(() => {
      expect(page.getByText(errorMsg).element()).toBeInTheDocument()
    })
  })

  it('should not accept a date that does not exist', async () => {
    const onChange = vi.fn()
    const Example = () => {
      const [inputValue, setInputValue] = useState('')

      return (
        <DateInput2
          renderLabel={LABEL_TEXT}
          screenReaderLabels={{
            calendarIcon: 'Calendar',
            nextMonthButton: 'Next month',
            prevMonthButton: 'Previous month'
          }}
          value={inputValue}
          locale="en-US"
          timezone="UTC"
          onChange={(_e, inputValue, dateString) => {
            setInputValue(inputValue)
            onChange(dateString)
          }}
        />
      )
    }

    await render(<Example />)
    const dateInput = page.getByLabelText(LABEL_TEXT).element()

    await userEvent.fill(dateInput, '2/31/2027')
    fireEvent.focusOut(dateInput)

    expect(dateInput).toHaveValue('2/31/2027')
    expect(onChange).toHaveBeenLastCalledWith('')
  })

  it.each([
    // clocks go forward in the early hours of the typed day
    ['Australia/Sydney', '10/3/2027', '2027-10-02T14:00:00.000Z'],
    // clocks go back in the early hours of the typed day
    ['Australia/Sydney', '4/4/2027', '2027-04-03T13:00:00.000Z'],
    // clocks skip midnight, so the day starts at 1 AM
    ['Asia/Beirut', '3/28/2027', '2027-03-27T22:00:00.000Z'],
    ['America/Santiago', '9/5/2027', '2027-09-05T04:00:00.000Z'],
    // clocks change after midnight, behind UTC
    ['America/New_York', '3/14/2027', '2027-03-14T05:00:00.000Z']
  ])(
    'should start the typed day at the right time when the clocks change in %s on %s',
    async (timezone, newValue, expectedDateIsoString) => {
      const onChange = vi.fn()
      const Example = () => {
        const [inputValue, setInputValue] = useState('')

        return (
          <DateInput2
            renderLabel={LABEL_TEXT}
            screenReaderLabels={{
              calendarIcon: 'Calendar',
              nextMonthButton: 'Next month',
              prevMonthButton: 'Previous month'
            }}
            value={inputValue}
            locale="en-US"
            timezone={timezone}
            onChange={(_e, inputValue, dateString) => {
              setInputValue(inputValue)
              onChange(dateString)
            }}
          />
        )
      }

      await render(<Example />)
      const dateInput = page.getByLabelText(LABEL_TEXT).element()

      await userEvent.fill(dateInput, newValue)
      fireEvent.focusOut(dateInput)

      expect(dateInput).toHaveValue(newValue)
      expect(onChange).toHaveBeenLastCalledWith(expectedDateIsoString)
    }
  )

  it('should show form field messages', async () => {
    const messages: any = [
      { text: 'TypeLess' },
      { type: 'error', text: 'Error' },
      { type: 'success', text: 'Success' },
      { type: 'hint', text: 'Hint' },
      { type: 'screenreader-only', text: 'Screenreader' }
    ]

    await render(
      <DateInput2
        renderLabel="Choose a date"
        screenReaderLabels={{
          calendarIcon: 'Calendar',
          nextMonthButton: 'Next month',
          prevMonthButton: 'Previous month'
        }}
        value=""
        messages={messages}
      />
    )

    expect(page.getByText('TypeLess').element()).toBeVisible()
    expect(page.getByText('Error').element()).toBeVisible()
    expect(page.getByText('Success').element()).toBeVisible()
    expect(page.getByText('Hint').element()).toBeVisible()

    const screenreaderMessage = page.getByText('Screenreader').element()
    expect(screenreaderMessage).toBeInTheDocument()
    expect(screenreaderMessage).toHaveClass(/screenReaderContent/)
  })

  it('should render date picker dialog with proper role and ARIA label', async () => {
    const datePickerLabel = 'Date picker'

    await render(
      <DateInput2
        renderLabel="Choose a date"
        screenReaderLabels={{
          calendarIcon: 'Calendar',
          nextMonthButton: 'Next month',
          prevMonthButton: 'Previous month',
          datePickerDialog: datePickerLabel
        }}
        value=""
      />
    )

    const calendarButton = page
      .getByRole('button', { name: 'Calendar' })
      .element()
    await userEvent.click(calendarButton)

    await vi.waitFor(() => {
      const dialog = page
        .getByRole('dialog', { name: datePickerLabel })
        .element()
      expect(dialog).toBeInTheDocument()
      expect(dialog).toHaveAttribute('aria-label', datePickerLabel)
    })
  })
})
