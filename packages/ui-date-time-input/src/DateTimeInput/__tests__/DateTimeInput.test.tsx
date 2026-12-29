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

import { fireEvent } from '@testing-library/dom'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { DateTimeInput } from '@instructure/ui-date-time-input/latest'
import { ApplyLocale, DateTime } from '@instructure/ui-i18n'

// the id prefixes keep these unambiguous
const dateInputElement = () =>
  document.querySelector<HTMLInputElement>('input[id^="TextInput_"]')!

const timeInputElement = () =>
  document.querySelector<HTMLInputElement>('input[id^="Select_"]')!

// the day number is rendered twice (visible + screen reader label), so match
// on the button's text
const dayButton = (day: string) =>
  Array.from(
    document.querySelectorAll<HTMLButtonElement>(
      'button[class*="-calendarDay"]'
    )
  ).find((button) => button.textContent?.includes(day))!

describe('<DateTimeInput />', () => {
  let consoleWarningMock: ReturnType<typeof vi.spyOn>
  let consoleErrorMock: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    // Mocking console to prevent test output pollution and expect for messages
    consoleWarningMock = vi
      .spyOn(console, 'warn')
      .mockImplementation(() => {}) as any
    consoleErrorMock = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {}) as any
  })

  afterEach(() => {
    consoleWarningMock.mockRestore()
    consoleErrorMock.mockRestore()
  })

  it('should use the default value', async () => {
    const locale = 'en-US'
    const timezone = 'US/Eastern'
    const dateTime = DateTime.parse('2017-05-01T17:30Z', locale, timezone)

    await render(
      <DateTimeInput
        description="date_time"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        dateRenderLabel="date-input"
        timeRenderLabel="time-input"
        invalidDateTimeMessage="whoops"
        locale={locale}
        timezone={timezone}
        defaultValue={dateTime.toISOString()}
      />
    )
    const dateInput = page.getByLabelText('date-input').element()
    const timeInput = page.getByLabelText('time-input').element()

    expect(dateInput).toHaveValue('5/1/2017')
    expect(timeInput).toHaveValue('1:30 PM')
  })

  it('should use the value', async () => {
    const onChange = vi.fn()
    const locale = 'en-US'
    const timezone = 'US/Eastern'
    const dateTime = DateTime.parse('2017-05-01T23:30Z', locale, timezone)

    await render(
      <DateTimeInput
        description="date_time"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        dateRenderLabel="date-input"
        timeRenderLabel="time-input"
        invalidDateTimeMessage="whoops"
        locale={locale}
        timezone={timezone}
        value={dateTime.toISOString()}
        onChange={onChange}
      />
    )
    const dateInput = page.getByLabelText('date-input').element()
    const timeInput = page.getByLabelText('time-input').element()

    expect(dateInput).toHaveValue('5/1/2017')
    expect(timeInput).toHaveValue('7:30 PM')
  })

  it('should prefer value to defaultValue', async () => {
    const locale = 'en-US'
    const timezone = 'US/Eastern'
    const value = DateTime.parse('2017-05-01T17:30Z', locale, timezone)
    const defaultValue = DateTime.parse('2016-04-01T17:00Z', locale, timezone)
    const onChange = vi.fn()

    await render(
      <DateTimeInput
        description="date_time"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        dateRenderLabel="date-input"
        timeRenderLabel="time-input"
        invalidDateTimeMessage="whoops"
        locale={locale}
        timezone={timezone}
        value={value.toISOString()}
        defaultValue={defaultValue.toISOString()}
        onChange={onChange}
      />
    )
    const dateInput = page.getByLabelText('date-input').element()
    const timeInput = page.getByLabelText('time-input').element()

    expect(dateInput).toHaveValue('5/1/2017')
    expect(timeInput).toHaveValue('1:30 PM')
  })

  it('should set time to local midnight when only date is set', async () => {
    const locale = 'en-US'
    const timezone = 'US/Eastern'
    const dateObj = DateTime.parse('2017-04-01T18:30Z', locale, timezone)
    const date = dateObj.toISOString().split('T')[0]

    await render(
      <DateTimeInput
        description="date_time"
        dateRenderLabel="date-input"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        timeRenderLabel="time-input"
        invalidDateTimeMessage="whoops"
        locale={locale}
        timezone={timezone}
        defaultValue={date}
      />
    )
    const dateInput = page.getByLabelText('date-input').element()
    const timeInput = page.getByLabelText('time-input').element()

    expect(dateInput).toHaveValue('4/1/2017')
    expect(timeInput).toHaveValue('12:00 AM')
  })

  it('should call invalidDateTimeMessage if time is set w/o a date and is required', async () => {
    const invalidDateTimeMessage = vi.fn((_rawd) => 'whoops')

    const { container } = await render(
      <DateTimeInput
        description="date_time"
        dateRenderLabel="date-input"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        timeRenderLabel="time-input"
        locale="en-US"
        timezone="US/Eastern"
        isRequired
        invalidDateTimeMessage={invalidDateTimeMessage}
      />
    )
    const timeInput = page.getByLabelText('time-input *').element()

    await userEvent.type(timeInput, '1:00 PM')
    fireEvent.focusOut(timeInput)

    await vi.waitFor(() => {
      expect(container).toMatchTextContent('whoops')
      expect(invalidDateTimeMessage).toHaveBeenCalled()
    })
  })

  it('should not call invalidDateTimeMessage if time is set w/o a date', async () => {
    const invalidDateTimeMessage = vi.fn((_rawd) => 'whoops')

    await render(
      <DateTimeInput
        description="date_time"
        dateRenderLabel="date-input"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        timeRenderLabel="time-input"
        locale="en-US"
        timezone="US/Eastern"
        invalidDateTimeMessage={invalidDateTimeMessage}
      />
    )
    const timeInput = page.getByLabelText('time-input').element()

    await userEvent.type(timeInput, '1:00 PM{enter}')

    await vi.waitFor(() => {
      const errorMessages = page.getByText('whoops').query()

      expect(errorMessages).not.toBeInTheDocument()
      expect(invalidDateTimeMessage).not.toHaveBeenCalled()
    })
  })

  it('should fire the onChange event when TimeInput value changes', async () => {
    const onChange = vi.fn()

    const locale = 'en-US'
    const timezone = 'US/Eastern'
    const defaultValue = DateTime.parse('2017-05-01T17:00', locale, timezone)

    await render(
      <DateTimeInput
        description="date_time"
        dateRenderLabel="date-input"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        timeRenderLabel="time-input"
        invalidDateTimeMessage="whoops"
        locale={locale}
        timezone={timezone}
        onChange={onChange}
        defaultValue={defaultValue.toISOString()}
      />
    )
    const timeInput = page.getByLabelText('time-input').element()

    fireEvent.change(timeInput, { target: { value: '3:00 AM' } })
    fireEvent.keyDown(timeInput, { key: 'Enter', code: 'Enter' })
    fireEvent.focusOut(timeInput)

    await vi.waitFor(() => {
      expect(onChange).toHaveBeenCalled()
      expect(onChange.mock.calls[0][0].target.value).toMatch('3:00 AM')
    })
  })

  it('should show correct message when TimeInput value changes', async () => {
    const { container } = await render(
      <DateTimeInput
        description="date_time"
        dateRenderLabel="date-input"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        timeRenderLabel="time-input"
        invalidDateTimeMessage="whoops"
        locale="en-US"
        timezone="US/Eastern"
        defaultValue="2018-01-18T13:00"
      />
    )
    const timeInput = page.getByLabelText('time-input').element()

    fireEvent.change(timeInput, { target: { value: '5:00 PM' } })
    fireEvent.keyDown(timeInput, { key: 'Enter', code: 'Enter' })
    fireEvent.focusOut(timeInput)

    await vi.waitFor(() => {
      expect(container).toMatchTextContent('Thursday, January 18, 2018 5:00 PM')
    })
  })

  it('should show the formatted date-time message', async () => {
    const locale = 'en-US'
    const timezone = 'US/Eastern'
    const defaultValue = DateTime.parse('2017-05-01T17:30Z', locale, timezone)

    const { container } = await render(
      <DateTimeInput
        description="date_time"
        dateRenderLabel="date-input"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        timeRenderLabel="time-input"
        invalidDateTimeMessage="whoops"
        locale={locale}
        timezone={timezone}
        defaultValue={defaultValue.toISOString()}
      />
    )

    expect(container).toMatchTextContent('Monday, May 1, 2017 1:30 PM')
  })

  it('should show the formatted date-time message in the proper locale', async () => {
    const timezone = 'US/Eastern'
    const locale = 'fr'
    const defaultValue = DateTime.parse('2017-05-01T17:30Z', locale, timezone)

    const { container } = await render(
      <DateTimeInput
        description="date_time"
        dateRenderLabel="date-input"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        timeRenderLabel="time-input"
        invalidDateTimeMessage="whoops"
        locale={locale}
        timezone={timezone}
        defaultValue={defaultValue.toISOString()}
      />
    )
    expect(container).toMatchTextContent('1 mai 2017 13:30')
  })

  it('should provide the html elements for date and time input', async () => {
    let dref
    let tref

    await render(
      <DateTimeInput
        description="date_time"
        dateRenderLabel="date-input"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        timeRenderLabel="time-input"
        invalidDateTimeMessage="whoops"
        locale="en-US"
        timezone="US/Eastern"
        dateInputRef={(el) => {
          dref = el
        }}
        timeInputRef={(el) => {
          tref = el
        }}
      />
    )
    const dateInput = page.getByLabelText('date-input').element()
    const timeInput = page.getByLabelText('time-input').element()

    expect(dateInput).toEqual(dref)
    expect(timeInput).toEqual(tref)
  })

  it('should update message when value prop changes', async () => {
    const onChange = vi.fn()
    const locale = 'en-US'
    const timezone = 'US/Eastern'
    const dateTime = DateTime.parse('2017-05-01T17:30Z', locale, timezone)

    const props = {
      description: 'date_time',
      screenReaderLabels: {
        calendarIcon: 'Open calendar',
        prevMonthButton: 'Previous month',
        nextMonthButton: 'Next month',
        datePickerDialog: 'Date picker dialog',
        selectedLabel: 'Selected date'
      },
      dateRenderLabel: 'date',
      timeRenderLabel: 'time',
      invalidDateTimeMessage: 'whoops',
      locale,
      timezone,
      value: dateTime.toISOString(),
      onChange
    }

    const { container, rerender } = await render(<DateTimeInput {...props} />)
    expect(container).toMatchTextContent('May 1, 2017 1:30 PM')

    await rerender(<DateTimeInput {...props} value="2018-03-29T16:30Z" />)
    expect(container).toMatchTextContent('March 29, 2018 12:30 PM')
  })

  it('should update message when locale changed', async () => {
    const onChange = vi.fn()
    const locale = 'en-US'
    const timezone = 'US/Eastern'
    const dateTime = DateTime.parse('2017-05-01T17:30Z', locale, timezone)

    const props = {
      description: 'date_time',
      dateRenderLabel: 'date-input',
      screenReaderLabels: {
        calendarIcon: 'Open calendar',
        prevMonthButton: 'Previous month',
        nextMonthButton: 'Next month',
        datePickerDialog: 'Date picker dialog',
        selectedLabel: 'Selected date'
      },
      timeRenderLabel: 'time-input',
      invalidDateTimeMessage: 'whoops',
      locale,
      timezone,
      onChange,
      value: dateTime.toISOString()
    }

    const { container, rerender } = await render(<DateTimeInput {...props} />)
    expect(container).toMatchTextContent('May 1, 2017 1:30 PM')

    await rerender(<DateTimeInput {...props} locale="fr" />)
    expect(container).toMatchTextContent('1 mai 2017 13:30')
  })

  it('should update message when timezone changed', async () => {
    const onChange = vi.fn()
    const locale = 'en-US'
    const timezone = 'US/Eastern'
    const dateTime = DateTime.parse('2017-05-01T17:30Z', locale, timezone)
    const props = {
      description: 'date_time',
      dateRenderLabel: 'date-input',
      screenReaderLabels: {
        calendarIcon: 'Open calendar',
        prevMonthButton: 'Previous month',
        nextMonthButton: 'Next month',
        datePickerDialog: 'Date picker dialog',
        selectedLabel: 'Selected date'
      },
      timeRenderLabel: 'time-input',
      invalidDateTimeMessage: 'whoops',
      locale,
      timezone,
      onChange,
      value: dateTime.toISOString()
    }

    const { container, rerender } = await render(<DateTimeInput {...props} />)
    expect(container).toMatchTextContent('May 1, 2017 1:30 PM')

    await rerender(<DateTimeInput {...props} timezone="Europe/Paris" />)
    expect(container).toMatchTextContent('May 1, 2017 7:30 PM')
  })

  it('should show error message if initial value is invalid', async () => {
    const { container } = await render(
      <DateTimeInput
        description="date_time"
        dateRenderLabel="date-input"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        timeRenderLabel="time-input"
        invalidDateTimeMessage="whoops"
        value="totally not a date"
      />
    )
    const dateInput = page.getByLabelText('date-input').element()
    fireEvent.focusOut(dateInput)

    await vi.waitFor(() => {
      expect(container).toMatchTextContent('whoops')
    })
  })

  it('should show error message if initial defaultValue is invalid', async () => {
    const { container } = await render(
      <DateTimeInput
        description="date_time"
        dateRenderLabel="date-input"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        timeRenderLabel="time-input"
        invalidDateTimeMessage="whoops"
        defaultValue="totally not a date"
      />
    )
    const dateInput = page.getByLabelText('date-input').element()
    fireEvent.focusOut(dateInput)

    await vi.waitFor(() => {
      expect(container).toMatchTextContent('whoops')
    })
  })

  it('should update error message when value is invalid', async () => {
    const locale = 'en-US'
    const timezone = 'US/Eastern'
    const dateTime = DateTime.parse('2017-05-01T17:30Z', locale, timezone)
    const props = {
      description: 'date_time',
      dateRenderLabel: 'date-input',
      screenReaderLabels: {
        calendarIcon: 'Open calendar',
        prevMonthButton: 'Previous month',
        nextMonthButton: 'Next month',
        datePickerDialog: 'Date picker dialog',
        selectedLabel: 'Selected date'
      },
      timeRenderLabel: 'time-input',
      invalidDateTimeMessage: 'whoops',
      locale,
      timezone,
      value: dateTime.toISOString()
    }
    const { container, rerender } = await render(<DateTimeInput {...props} />)
    expect(container).toMatchTextContent('May 1, 2017 1:30 PM')

    await rerender(<DateTimeInput {...props} value="A very invalid date" />)
    const dateInput = page.getByLabelText('date-input').element()
    fireEvent.focusOut(dateInput)

    await vi.waitFor(() => {
      expect(container).toMatchTextContent('whoops')
    })
  })

  it('should show supplied message', async () => {
    const locale = 'en-US'
    const timezone = 'US/Eastern'
    const dateTime = DateTime.parse('2017-05-01T17:30Z', locale, timezone)
    const props = {
      description: 'date_time',
      dateRenderLabel: 'date-input',
      screenReaderLabels: {
        calendarIcon: 'Open calendar',
        prevMonthButton: 'Previous month',
        nextMonthButton: 'Next month',
        datePickerDialog: 'Date picker dialog',
        selectedLabel: 'Selected date'
      },
      timeRenderLabel: 'time-input',
      invalidDateTimeMessage: 'whoops',
      locale,
      timezone,
      value: dateTime.toISOString()
    }
    const { container, rerender } = await render(<DateTimeInput {...props} />)
    expect(container).toMatchTextContent('May 1, 2017 1:30 PM')

    await rerender(
      <DateTimeInput
        {...props}
        messages={[{ text: 'message_text', type: 'success' }]}
      />
    )
    const dateInput = page.getByLabelText('date-input').element()
    fireEvent.focusOut(dateInput)

    await vi.waitFor(() => {
      expect(container).toMatchTextContent('May 1, 2017 1:30 PM')
      expect(container).toMatchTextContent('message_text')
    })
  })

  it('should not show built in message when `showMessages` is false', async () => {
    const locale = 'en-US'
    const timezone = 'US/Eastern'
    const dateTime = DateTime.parse('2017-05-01T17:30Z', locale, timezone)
    const props = {
      description: 'date_time',
      dateRenderLabel: 'date-input',
      screenReaderLabels: {
        calendarIcon: 'Open calendar',
        prevMonthButton: 'Previous month',
        nextMonthButton: 'Next month',
        datePickerDialog: 'Date picker dialog',
        selectedLabel: 'Selected date'
      },
      timeRenderLabel: 'time-input',
      invalidDateTimeMessage: 'whoops',
      locale,
      timezone,
      value: dateTime.toISOString()
    }
    const { container, rerender } = await render(
      <DateTimeInput {...props} showMessages={false} />
    )
    expect(container).not.toMatchTextContent('2017')

    await rerender(
      <DateTimeInput
        {...props}
        showMessages={false}
        messages={[{ text: 'message_text', type: 'success' }]}
      />
    )
    const dateInput = page.getByLabelText('date-input').element()

    fireEvent.focusOut(dateInput)

    await vi.waitFor(() => {
      expect(container).not.toMatchTextContent('2017')
      expect(container).toMatchTextContent('message_text')
    })

    await rerender(
      <DateTimeInput
        {...props}
        messages={[{ text: 'message_text', type: 'success' }]}
        showMessages={true}
      />
    )

    fireEvent.focusOut(page.getByLabelText('date-input').element())

    await vi.waitFor(() => {
      expect(container).toMatchTextContent('2017')
      expect(container).toMatchTextContent('message_text')
    })
  })

  it('should read locale and timezone from context', async () => {
    const onChange = vi.fn()
    const dateTime = DateTime.parse('2017-05-01T17:30Z', 'en-US', 'GMT')
    const { container } = await render(
      // Africa/Nairobi is GMT +3
      <ApplyLocale locale="fr" timezone="Africa/Nairobi">
        <DateTimeInput
          description="date_time"
          dateRenderLabel="date-input"
          screenReaderLabels={{
            calendarIcon: 'Open calendar',
            prevMonthButton: 'Previous month',
            nextMonthButton: 'Next month',
            datePickerDialog: 'Date picker dialog',
            selectedLabel: 'Selected date'
          }}
          timeRenderLabel="time-input"
          invalidDateTimeMessage="whoops"
          value={dateTime.toISOString()}
          onChange={onChange}
        />
      </ApplyLocale>
    )

    expect(container).toMatchTextContent('lundi 1 mai 2017 20:30')
  })

  it('should format date according to dateFormat', async () => {
    const onChange = vi.fn()
    const dateTime = DateTime.parse('2017-05-01T17:30Z', 'en-US', 'GMT')
    const props = {
      description: 'date_time',
      dateRenderLabel: 'date-input',
      screenReaderLabels: {
        calendarIcon: 'Open calendar',
        prevMonthButton: 'Previous month',
        nextMonthButton: 'Next month',
        datePickerDialog: 'Date picker dialog',
        selectedLabel: 'Selected date'
      },
      timeRenderLabel: 'time-input',
      invalidDateTimeMessage: 'whoops',
      value: dateTime.toISOString(),
      onChange
    }

    // locale string: French format gives DD/MM/YYYY
    const { rerender } = await render(
      <DateTimeInput {...props} dateFormat="fr" />
    )
    const dateInput = page.getByLabelText('date-input').element()
    expect(dateInput).toHaveValue('01/05/2017')

    // custom { parser, formatter } object
    await rerender(
      <DateTimeInput
        {...props}
        dateFormat={{
          parser: (input) => {
            const [y, m, d] = input.split('/').map(Number)
            return isNaN(y) ? null : new Date(Date.UTC(y, m - 1, d))
          },
          formatter: (date) =>
            `${date.getUTCFullYear()}/${String(date.getUTCMonth() + 1).padStart(
              2,
              '0'
            )}/${String(date.getUTCDate()).padStart(2, '0')}`
        }}
      />
    )

    await vi.waitFor(() => {
      expect(dateInput).toHaveValue('2017/05/01')
    })
  })

  it('should format bottom message according to messageFormat', async () => {
    const onChange = vi.fn()
    const dateTime = DateTime.parse('2017-05-01T17:30Z', 'en-US', 'GMT')
    const props = {
      description: 'date_time',
      dateRenderLabel: 'date-input',
      screenReaderLabels: {
        calendarIcon: 'Open calendar',
        prevMonthButton: 'Previous month',
        nextMonthButton: 'Next month',
        datePickerDialog: 'Date picker dialog',
        selectedLabel: 'Selected date'
      },
      timeRenderLabel: 'time-input',
      invalidDateTimeMessage: 'whoops',
      value: dateTime.toISOString(),
      onChange,
      locale: 'en-US',
      timezone: 'US/Eastern'
    }

    const { container, rerender } = await render(<DateTimeInput {...props} />)
    expect(container).toMatchTextContent('Monday, May 1, 2017 1:30 PM')

    await rerender(<DateTimeInput {...props} messageFormat="l, LT" />)
    fireEvent.focusOut(page.getByLabelText('date-input').element())

    await vi.waitFor(() => {
      expect(container).toMatchTextContent('5/1/2017, 1:30 PM')
    })
  })

  it('should update Date and Time inputs when value prop changes', async () => {
    const locale = 'en-US'
    const timezone = 'US/Eastern'
    const dateTime = DateTime.parse('2017-05-01T17:30Z', locale, timezone)
    const props = {
      description: 'date_time',
      dateRenderLabel: 'date-input',
      screenReaderLabels: {
        calendarIcon: 'Open calendar',
        prevMonthButton: 'Previous month',
        nextMonthButton: 'Next month',
        datePickerDialog: 'Date picker dialog',
        selectedLabel: 'Selected date'
      },
      timeRenderLabel: 'time-input',
      invalidDateTimeMessage: 'whoops',
      locale,
      timezone,
      value: dateTime.toISOString()
    }
    const { container, rerender } = await render(<DateTimeInput {...props} />)
    expect(container).toMatchTextContent('May 1, 2017 1:30 PM')

    const newDateStr = '2022-03-29T19:00Z'

    await rerender(<DateTimeInput {...props} value={newDateStr} />)
    const dateInput = page.getByLabelText('date-input').element()
    const timeInput = page.getByLabelText('time-input').element()

    fireEvent.focusOut(dateInput)

    await vi.waitFor(() => {
      expect(dateInput).toHaveValue('3/29/2022')
      expect(timeInput).toHaveValue('3:00 PM')
    })
  })

  it("should throw warning if date select and initialTimeForNewDate prop's value is not HH:MM", async () => {
    const initialTimeForNewDate = 'WRONG_FORMAT'

    await render(
      <DateTimeInput
        description="date_time"
        dateRenderLabel="date-input"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        timeRenderLabel="time-input"
        invalidDateTimeMessage="whoops"
        locale={'en-US'}
        timezone={'US/Eastern'}
        initialTimeForNewDate={initialTimeForNewDate}
      />
    )

    const dateInput = page.getByLabelText('date-input').element()

    fireEvent.change(dateInput, { target: { value: 'May 1, 2017' } })
    fireEvent.keyDown(dateInput, { key: 'Enter', code: 'Enter' })
    fireEvent.focusOut(dateInput)

    await vi.waitFor(() => {
      expect(consoleErrorMock.mock.calls[0][0]).toBe(
        `Warning: [DateTimeInput] initialTimeForNewDate prop is not in the correct format. Please use HH:MM format.`
      )
    })
  })

  it('should throw warning if initialTimeForNewDate prop hour and minute values are not in interval', async () => {
    const initialTimeForNewDate = '99:99'

    await render(
      <DateTimeInput
        description="date_time"
        dateRenderLabel="date-input"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        timeRenderLabel="time-input"
        invalidDateTimeMessage="whoops"
        locale={'en-US'}
        timezone={'US/Eastern'}
        initialTimeForNewDate={initialTimeForNewDate}
      />
    )
    const dateInput = page.getByLabelText('date-input').element()

    fireEvent.change(dateInput, { target: { value: 'May 1, 2017' } })
    fireEvent.keyDown(dateInput, { key: 'Enter', code: 'Enter' })
    fireEvent.focusOut(dateInput)

    await vi.waitFor(() => {
      expect(consoleErrorMock.mock.calls[0][0]).toEqual(
        expect.stringContaining(
          `Warning: [DateTimeInput] 0 <= hour < 24 and 0 <= minute < 60 for initialTimeForNewDate prop.`
        )
      )
    })
  })

  it('should initial render prefer defaultValue time over initialTimeForNewDate', async () => {
    const locale = 'en-US'
    const timezone = 'US/Eastern'
    const initialTimeForNewDate = '16:16'
    const defaultValue = '2018-01-18T13:30'

    const { container } = await render(
      <DateTimeInput
        description="date_time"
        dateRenderLabel="date-input"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        timeRenderLabel="time-input"
        invalidDateTimeMessage="whoops"
        defaultValue={defaultValue}
        locale={locale}
        timezone={timezone}
        initialTimeForNewDate={initialTimeForNewDate}
      />
    )
    const timeInput = page.getByLabelText('time-input').element()

    expect(timeInput).toHaveValue('1:30 PM')
    expect(container).toMatchTextContent('Thursday, January 18, 2018 1:30 PM')
  })

  it('should parse ISO format date typed into the date input', async () => {
    // In v1, DateTimeInput parsed typed text using moment with the full default format
    // list which included ISO_8601. In v2 the parser only uses [this.props.dateFormat]
    // ("LL" by default) as a hint. This test verifies that typing an ISO date string
    // still works correctly after the switch to DateInput v2.
    const onChange = vi.fn()
    await render(
      <DateTimeInput
        description="date_time"
        dateRenderLabel="date-input"
        timeRenderLabel="time-input"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        invalidDateTimeMessage="whoops"
        locale="en-US"
        timezone="US/Eastern"
        onChange={onChange}
      />
    )
    const dateInput = page.getByLabelText('date-input').element()

    await userEvent.type(dateInput, '2017-05-01')
    fireEvent.focusOut(dateInput)

    await vi.waitFor(() => {
      expect(onChange).toHaveBeenCalled()
      expect(onChange.mock.calls[0][1]).toContain('2017-05-01')
      expect(dateInput).toHaveValue('5/1/2017')
    })
  })

  it('should preserve the selected time when a new date is picked from the calendar', async () => {
    // In v1, calendar day clicks went through handleDayClick which called
    // recalculateState directly in a single setState. In v2, DateInput fires
    // onChange (→ handleDateTextChange) then onRequestValidateDate (→ handleDateValidated)
    // synchronously, resulting in two setState calls. This means handleDateValidated
    // reads this.state.timeSelectValue from the pre-update state. This test verifies
    // that React 18 batching keeps the state consistent and the existing time is
    // correctly preserved when the user picks a new date from the calendar.
    const onChange = vi.fn()
    const locale = 'en-US'
    const timezone = 'US/Eastern'

    await render(
      <DateTimeInput
        description="date_time"
        dateRenderLabel="date-input"
        timeRenderLabel="time-input"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        invalidDateTimeMessage="whoops"
        locale={locale}
        timezone={timezone}
        defaultValue="2017-05-01T17:30Z"
        onChange={onChange}
      />
    )

    const calendarButton = page
      .getByRole('button', { name: 'Open calendar' })
      .element()
    await userEvent.click(calendarButton)

    await vi.waitFor(() => {
      expect(
        page.getByRole('button', { name: '15 May 2017' }).element()
      ).toBeInTheDocument()
    })
    await userEvent.click(page.getByRole('button', { name: '15 May 2017' }))

    await vi.waitFor(() => {
      expect(page.getByLabelText('date-input').element()).toHaveValue(
        '5/15/2017'
      )
      expect(page.getByLabelText('time-input').element()).toHaveValue('1:30 PM')
      expect(onChange).toHaveBeenCalled()
      expect(onChange.mock.calls[0][1]).toContain('2017-05-15')
    })
  })

  it('should normalize the typed date and emit the correct ISO on blur', async () => {
    // DateInput v2 introduced input normalization on blur, which did not exist in v1.
    // If the user types a valid but non-canonical string (e.g. "May 1 2017" without
    // comma), DateInput v2 fires an extra onChange with the normalized form ("May 1, 2017")
    // before onRequestValidateDate. DateTimeInput must handle this correctly: the
    // displayed value should be normalized and onChange should fire with the correct ISO.
    const onChange = vi.fn()
    await render(
      <DateTimeInput
        description="date_time"
        dateRenderLabel="date-input"
        timeRenderLabel="time-input"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        invalidDateTimeMessage="whoops"
        locale="en-US"
        timezone="US/Eastern"
        onChange={onChange}
      />
    )
    const dateInput = page.getByLabelText('date-input').element()

    await userEvent.type(dateInput, 'May 1 2017')
    fireEvent.focusOut(dateInput)

    await vi.waitFor(() => {
      expect(dateInput).toHaveValue('5/1/2017')
      expect(onChange).toHaveBeenCalled()
      expect(onChange.mock.calls[0][1]).toContain('2017-05-01')
    })
  })

  it('should show an error when the typed date does not exist', async () => {
    const onChange = vi.fn()
    await render(
      <DateTimeInput
        description="date_time"
        dateRenderLabel="date-input"
        timeRenderLabel="time-input"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        invalidDateTimeMessage="whoops"
        locale="en-US"
        timezone="US/Eastern"
        onChange={onChange}
      />
    )
    const dateInput = page.getByLabelText('date-input').element()

    await userEvent.type(dateInput, '2/31/2027')
    fireEvent.focusOut(dateInput)

    await vi.waitFor(() => {
      expect(page.getByText('whoops').query()).toBeInTheDocument()
    })
    expect(dateInput).toHaveValue('2/31/2027')
    expect(onChange).not.toHaveBeenCalled()
  })

  it.each([
    ['Australia/Sydney', '10/3/2027', '2027-10-02T14:00:00.000Z'],
    ['Asia/Beirut', '3/28/2027', '2027-03-27T22:00:00.000Z']
  ])(
    'should keep the typed day when the clocks change in %s on %s',
    async (timezone, typedDate, expectedDateIsoString) => {
      const onChange = vi.fn()
      await render(
        <DateTimeInput
          description="date_time"
          dateRenderLabel="date-input"
          timeRenderLabel="time-input"
          screenReaderLabels={{
            calendarIcon: 'Open calendar',
            prevMonthButton: 'Previous month',
            nextMonthButton: 'Next month',
            datePickerDialog: 'Date picker dialog',
            selectedLabel: 'Selected date'
          }}
          invalidDateTimeMessage="whoops"
          locale="en-US"
          timezone={timezone}
          onChange={onChange}
        />
      )
      const dateInput = page.getByLabelText('date-input').element()

      await userEvent.type(dateInput, typedDate)
      fireEvent.focusOut(dateInput)

      await vi.waitFor(() => {
        expect(onChange).toHaveBeenCalledWith(
          expect.anything(),
          expectedDateIsoString
        )
      })
      expect(dateInput).toHaveValue(typedDate)
    }
  )

  describe('dateFormat parsing regression from v1: formats v1 accepted but v2 rejects', () => {
    // DateTimeInput v1 used DateInput v1 which tried many moment formats:
    // [ISO, 'llll', 'LLLL', 'lll', 'LLL', 'll', 'LL', 'l', 'L'].
    // DateTimeInput v2 uses a custom parser that only tries [momentISOFormat, dateFormat]
    // (default 'LL'). The tests below document the regression: these inputs were
    // accepted in v1 but are currently rejected in v2. They should pass once fixed.
    const renderComponent = (onChange = vi.fn()) =>
      render(
        <DateTimeInput
          description="date_time"
          dateRenderLabel="date-input"
          timeRenderLabel="time-input"
          screenReaderLabels={{
            calendarIcon: 'Open calendar',
            prevMonthButton: 'Previous month',
            nextMonthButton: 'Next month',
            datePickerDialog: 'Date picker dialog',
            selectedLabel: 'Selected date'
          }}
          invalidDateTimeMessage="whoops"
          locale="en-US"
          timezone="US/Eastern"
          onChange={onChange}
        />
      )

    it('should accept abbreviated month name (ll format: "Sep 4, 1986")', async () => {
      const onChange = vi.fn()
      await renderComponent(onChange)
      const dateInput = page.getByLabelText('date-input').element()

      await userEvent.type(dateInput, 'Sep 4, 1986')
      fireEvent.focusOut(dateInput)

      await vi.waitFor(() => {
        expect(page.getByText('whoops').query()).not.toBeInTheDocument()
        expect(onChange).toHaveBeenCalled()
        expect(onChange.mock.calls[0][1]).toContain('1986-09-04')
      })
    })

    it('should accept numeric date with leading zeros (L format: "09/04/1986")', async () => {
      const onChange = vi.fn()
      await renderComponent(onChange)
      const dateInput = page.getByLabelText('date-input').element()

      await userEvent.type(dateInput, '09/04/1986')
      fireEvent.focusOut(dateInput)

      await vi.waitFor(() => {
        expect(page.getByText('whoops').query()).not.toBeInTheDocument()
        expect(onChange).toHaveBeenCalled()
        expect(onChange.mock.calls[0][1]).toContain('1986-09-04')
      })
    })

    it('should accept numeric date without leading zeros (l format: "9/4/1986")', async () => {
      const onChange = vi.fn()
      await renderComponent(onChange)
      const dateInput = page.getByLabelText('date-input').element()

      await userEvent.type(dateInput, '9/4/1986')
      fireEvent.focusOut(dateInput)

      await vi.waitFor(() => {
        expect(page.getByText('whoops').query()).not.toBeInTheDocument()
        expect(onChange).toHaveBeenCalled()
        expect(onChange.mock.calls[0][1]).toContain('1986-09-04')
      })
    })

    it('should accept date with time component (LLL format: "September 4, 1986 8:30 PM")', async () => {
      const onChange = vi.fn()
      await renderComponent(onChange)
      const dateInput = page.getByLabelText('date-input').element()

      await userEvent.type(dateInput, 'September 4, 1986 8:30 PM')
      fireEvent.focusOut(dateInput)

      await vi.waitFor(() => {
        expect(page.getByText('whoops').query()).not.toBeInTheDocument()
        expect(onChange).toHaveBeenCalled()
        expect(onChange.mock.calls[0][1]).toContain('1986-09-05')
      })
    })
  })

  it('should render the year picker in the calendar when withYearPicker is set', async () => {
    await render(
      <DateTimeInput
        description="date_time"
        dateRenderLabel="date-input"
        timeRenderLabel="time-input"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        invalidDateTimeMessage="whoops"
        locale="en-US"
        timezone="US/Eastern"
        defaultValue="2017-05-01T00:00Z"
        withYearPicker={{
          screenReaderLabel: 'Pick a year',
          startYear: 2000,
          endYear: 2030
        }}
      />
    )

    const calendarButton = page
      .getByRole('button', { name: 'Open calendar' })
      .element()
    await userEvent.click(calendarButton)

    await vi.waitFor(() => {
      // The year picker is looked up through its screen reader description
      const description = Array.from(
        document.querySelectorAll<HTMLElement>('[id$="-description"]')
      ).find((el) => el.textContent === 'Pick a year')!
      const yearPicker = document.querySelector<HTMLInputElement>(
        `input[aria-describedby~="${description?.id}"]`
      )
      expect(yearPicker).toBeInTheDocument()
      expect(yearPicker).toHaveValue('2017')
    })
  })

  it('should call consumer onChange exactly once when typing a short-format date and blurring', async () => {
    const onChange = vi.fn()
    await render(
      <DateTimeInput
        description="date_time"
        screenReaderLabels={{
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker dialog',
          selectedLabel: 'Selected date'
        }}
        dateRenderLabel="date-input"
        timeRenderLabel="time-input"
        invalidDateTimeMessage="whoops"
        locale="en-US"
        timezone="US/Eastern"
        onChange={onChange}
      />
    )
    const dateInput = page.getByLabelText('date-input').element()

    await userEvent.type(dateInput, '9/1/2017')
    fireEvent.focusOut(dateInput)

    await vi.waitFor(() => {
      expect(dateInput).toHaveValue('9/1/2017')
      expect(onChange).toHaveBeenCalledTimes(1)
      expect(onChange.mock.calls[0][1]).toContain('2017-09-01')
    })
  })

  describe('date input placeholder', () => {
    const defaultProps = {
      description: 'date_time',
      screenReaderLabels: {
        calendarIcon: 'Open calendar',
        prevMonthButton: 'Previous month',
        nextMonthButton: 'Next month',
        datePickerDialog: 'Date picker dialog',
        selectedLabel: 'Selected date'
      },
      dateRenderLabel: 'date-input',
      timeRenderLabel: 'time-input',
      invalidDateTimeMessage: 'whoops'
    } as const

    it('uses datePlaceholder when provided', async () => {
      await render(
        <DateTimeInput
          {...defaultProps}
          locale="en-US"
          timezone="US/Eastern"
          datePlaceholder="Pick a date"
        />
      )
      expect(page.getByLabelText('date-input').element()).toHaveAttribute(
        'placeholder',
        'Pick a date'
      )
    })

    it('shows built-in format hint when datePlaceholder is omitted', async () => {
      await render(
        <DateTimeInput {...defaultProps} locale="en-US" timezone="US/Eastern" />
      )
      expect(
        page.getByLabelText('date-input').element().getAttribute('placeholder')
      ).toBeTruthy()
    })
  })

  describe('Component tests', () => {
    it('should merge defaultValue and initialTimeForNewDate and handle onChange when the user clears date input and select another one', async () => {
      const onChange = vi.fn()
      const locale = 'en-US'
      const timezone = 'US/Eastern'
      const initialTimeForNewDate = '16:16'
      const defaultValue = '2018-01-18T13:30'

      const { container } = await render(
        <DateTimeInput
          description="date time description"
          screenReaderLabels={{
            calendarIcon: 'Choose date',
            prevMonthButton: 'Previous month',
            nextMonthButton: 'Next month',
            datePickerDialog: 'Date picker',
            selectedLabel: 'selected'
          }}
          dateRenderLabel="date-input label"
          timeRenderLabel="time-input label"
          invalidDateTimeMessage="whoops"
          defaultValue={defaultValue}
          locale={locale}
          timezone={timezone}
          initialTimeForNewDate={initialTimeForNewDate}
          onChange={onChange}
        />
      )
      expect(container).toMatchTextContent('date time description')
      expect(container).toMatchTextContent('date-input label')
      expect(container).toMatchTextContent('time-input label')
      expect(container).toMatchTextContent('Thursday, January 18, 2018 1:30 PM')

      const dateInput = dateInputElement()
      const timeInput = timeInputElement()

      expect(dateInput).toHaveValue('1/18/2018')
      expect(timeInput).toHaveValue('1:30 PM')

      await userEvent.clear(dateInput)
      dateInput.blur()

      await vi.waitFor(() => {
        expect(timeInput).toHaveValue('')
        expect(onChange).toHaveBeenCalled()
      })

      await userEvent.click(page.getByRole('button', { name: 'Choose date' }))

      await vi.waitFor(() => {
        expect(dayButton('22')).toBeInTheDocument()
      })
      await userEvent.click(dayButton('22'))

      await vi.waitFor(() => {
        expect(onChange).toHaveBeenCalled()
      })

      const selectedDateId: string = onChange.mock.lastCall![1]
      const selectedDateValue = new Date(selectedDateId).toLocaleDateString(
        'en-US',
        {
          timeZone: 'US/Eastern',
          calendar: 'gregory',
          numberingSystem: 'latn'
        }
      )

      await vi.waitFor(() => {
        expect(dateInput).toHaveValue(selectedDateValue)
        expect(timeInput).toHaveValue('4:16 PM')
      })

      expect(selectedDateId.split('T')[0]).toContain('-22')
    })

    it('should not fire the onDateChange event when DateInput value change is not a date change', async () => {
      const onChange = vi.fn()

      await render(
        <DateTimeInput
          description="date_time"
          dateRenderLabel="date-input"
          screenReaderLabels={{
            calendarIcon: 'Open calendar',
            prevMonthButton: 'Previous month',
            nextMonthButton: 'Next month',
            datePickerDialog: 'Date picker',
            selectedLabel: 'selected'
          }}
          timeRenderLabel="time-input"
          invalidDateTimeMessage="whoops"
          locale="en-US"
          timezone="US/Eastern"
          onChange={onChange}
        />
      )
      const dateInput = dateInputElement()

      await userEvent.click(dateInput)
      await userEvent.type(dateInput, 'Not a date{Enter}')
      dateInput.blur()

      expect(onChange).not.toHaveBeenCalled()
    })

    it('should show an error message when setting a disabled date array', async () => {
      const locale = 'en-US'
      const timezone = 'US/Eastern'
      const dateTime = DateTime.parse('2017-05-01T17:30Z', locale, timezone)
      const errorMsg = 'Disabled date selected!'

      const { container } = await render(
        <DateTimeInput
          description="date_time"
          screenReaderLabels={{
            calendarIcon: 'Open calendar',
            prevMonthButton: 'Previous month',
            nextMonthButton: 'Next month',
            datePickerDialog: 'Date picker',
            selectedLabel: 'selected'
          }}
          dateRenderLabel="date-input"
          timeRenderLabel="time-input"
          invalidDateTimeMessage="whoops"
          locale={locale}
          timezone={timezone}
          defaultValue={dateTime.toISOString()}
          disabledDates={[dateTime.toISOString()]}
          disabledDateTimeMessage={errorMsg}
        />
      )
      const dateInput = dateInputElement()

      expect(container).toMatchTextContent(errorMsg)

      await userEvent.fill(dateInput, '05/18/2017')
      dateInput.blur()

      await vi.waitFor(() => {
        expect(container).not.toMatchTextContent(errorMsg)
      })
    })

    it('should show an error message when setting a disabled date function', async () => {
      const locale = 'en-US'
      const timezone = 'US/Eastern'
      const dateTime = DateTime.parse('2017-05-01T17:30Z', locale, timezone)
      const errorMsgText = 'Disabled date selected!'
      const errorMsg = (_rawDate?: string) => errorMsgText
      const checker = (toCheck: string) => {
        return toCheck.includes('2017')
      }

      const { container } = await render(
        <DateTimeInput
          description="date_time"
          screenReaderLabels={{
            calendarIcon: 'Open calendar',
            prevMonthButton: 'Previous month',
            nextMonthButton: 'Next month',
            datePickerDialog: 'Date picker',
            selectedLabel: 'selected'
          }}
          dateRenderLabel="date-input"
          timeRenderLabel="time-input"
          invalidDateTimeMessage="whoops"
          locale={locale}
          timezone={timezone}
          defaultValue={dateTime.toISOString()}
          disabledDates={checker}
          disabledDateTimeMessage={errorMsg}
        />
      )
      const dateInput = dateInputElement()

      expect(container).toMatchTextContent(errorMsgText)

      await userEvent.fill(dateInput, 'May 18, 2022')
      dateInput.blur()

      await vi.waitFor(() => {
        expect(container).not.toMatchTextContent(errorMsgText)
      })
    })

    it('should clear TimeSelect when DateInput is cleared', async () => {
      const locale = 'en-US'
      const timezone = 'US/Eastern'
      const dateTime = DateTime.parse('2017-05-01T17:30Z', locale, timezone)
      const invalidDateTimeMessage = 'invalidDateTimeMessage'
      const props = {
        description: 'date_time',
        dateRenderLabel: 'date-input',
        screenReaderLabels: {
          calendarIcon: 'Open calendar',
          prevMonthButton: 'Previous month',
          nextMonthButton: 'Next month',
          datePickerDialog: 'Date picker',
          selectedLabel: 'selected'
        },
        timeRenderLabel: 'time-input',
        invalidDateTimeMessage: 'whoops',
        locale,
        timezone
      }

      const { container, rerender } = await render(
        <DateTimeInput {...props} value={dateTime.toISOString()} />
      )

      const dateInput = dateInputElement()
      const timeInput = timeInputElement()

      expect(dateInput).toHaveValue('5/1/2017')
      expect(timeInput).toHaveValue('1:30 PM')
      expect(container).toMatchTextContent('May 1, 2017 1:30 PM')

      // 1. clear programmatically
      await rerender(<DateTimeInput {...props} value={undefined} />)

      await vi.waitFor(() => {
        expect(dateInput).toHaveValue('')
        expect(timeInput).toHaveValue('')
        expect(container).not.toMatchTextContent('May 1, 2017 1:30 PM')
      })

      // 2. clear via keyboard input
      const newDateStr = '2022-03-29T19:00Z'
      await rerender(<DateTimeInput {...props} value={newDateStr} />)

      await vi.waitFor(() => {
        expect(dateInput).toHaveValue('3/29/2022')
        expect(timeInput).toHaveValue('3:00 PM')
        expect(container).toMatchTextContent('March 29, 2022 3:00 PM')
      })

      await userEvent.clear(dateInput)
      dateInput.blur()

      await vi.waitFor(() => {
        expect(dateInput).toHaveValue('')
        expect(timeInput).toHaveValue('')
        expect(container).not.toMatchTextContent('March 29, 2022 3:00 PM')
        expect(container).not.toMatchTextContent(invalidDateTimeMessage)
      })
    })

    it('should allow the user to enter any time value if allowNonStepInput is true', async () => {
      const onChange = vi.fn()

      await render(
        <DateTimeInput
          description="date_time"
          dateRenderLabel="date-input"
          screenReaderLabels={{
            calendarIcon: 'Open calendar',
            prevMonthButton: 'Previous month',
            nextMonthButton: 'Next month',
            datePickerDialog: 'Date picker',
            selectedLabel: 'selected'
          }}
          timeRenderLabel="time-input"
          invalidDateTimeMessage="whoops"
          locale="en-US"
          timezone="US/Eastern"
          onChange={onChange}
          allowNonStepInput={true}
        />
      )
      const dateInput = dateInputElement()
      const timeInput = timeInputElement()

      await userEvent.fill(timeInput, '7:34 PM')

      await userEvent.fill(dateInput, 'May 1, 2017')
      dateInput.blur()

      await vi.waitFor(() => {
        expect(onChange).toHaveBeenCalled()
        expect(onChange.mock.lastCall![1]).toBe('2017-05-01T23:34:00.000Z')
      })
    })

    it("should change value of TimeSelect to initialTimeForNewDate prop's value", async () => {
      const locale = 'en-US'
      const timezone = 'US/Eastern'

      await render(
        <DateTimeInput
          description="date_time"
          dateRenderLabel="date-input"
          screenReaderLabels={{
            calendarIcon: 'Open calendar',
            prevMonthButton: 'Previous month',
            nextMonthButton: 'Next month',
            datePickerDialog: 'Date picker',
            selectedLabel: 'selected'
          }}
          timeRenderLabel="time-input"
          invalidDateTimeMessage="whoops"
          locale={locale}
          timezone={timezone}
          initialTimeForNewDate="05:05"
        />
      )
      const dateInput = dateInputElement()
      const timeInput = timeInputElement()

      await userEvent.fill(dateInput, 'May 1, 2017')
      dateInput.blur()

      await vi.waitFor(() => {
        expect(timeInput).toHaveValue('5:05 AM')
      })
    })
  })
})
