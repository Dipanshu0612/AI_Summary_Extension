# Daily Report Generator - Chrome Extension

A Chrome extension that automatically generates daily progress reports by fetching timesheets from your CRM and summarizing them using AI.

## Features

- Fetch timesheets from your company's CRM API
- Filter by team members and date
- AI-powered summarization using OpenAI
- Generate reports in a consistent, professional format
- One-click copy to clipboard

## Installation

### 1. Set up OpenAI API Key

You will need an OpenAI API key to power the summary generation.

1. Get your OpenAI API key from https://platform.openai.com/api-keys
2. Enter this API key in the Extension Settings once installed.

### 2. Install the Extension

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" using the toggle in the top right
3. Click "Load unpacked"
4. Select the `dist` folder from this project
5. The extension should now appear in your extensions list

## Configuration

Click the extension icon in Chrome, then click the settings gear icon:

1. **Client Name**: Enter your client's name (e.g., "Sparissimo Team")
2. **OpenAI API Key**: Enter your OpenAI API Key (`sk-...`)
3. **OpenAI Model**: Enter the model to use (defaults to `gpt-4o-mini`)
4. **CRM API URL**: Enter your CRM's timesheet API endpoint
5. **API Headers**: Add required headers in JSON format
6. **Cookies**: Add any required cookies (format: `key1=value1; key2=value2`)
7. **Team Member IDs**: Enter comma-separated user IDs to include in reports

Click "Save Configuration" when done.

## Usage

1. Click the extension icon
2. Select the date for the report (defaults to today)
3. Click "Generate Report"
4. Wait for the AI to process the timesheets
5. Click "Copy" to copy the report to your clipboard
6. Paste into your email client and send!

## Report Format

The generated report follows this exact format:

```
Hello [Client Name],
Here's a summary of today's ([Date]) progress:

[4-5 summarized bullet points of work done]

As always, if you have any questions or need further details, feel free to reach out.

Thank you!
```

## Troubleshooting

### Extension not loading

- Make sure you've built the project: `npm run build`
- Verify you're loading the `dist` folder, not the project root

### API errors

- Check that your CRM API URL is correct
- Verify headers and cookies are properly formatted
- Ensure your API credentials are valid

### No timesheets found

- Verify the date is correct
- Check that team member IDs match your CRM's user IDs
- Confirm there are actual timesheet entries for the selected date

### AI summarization fails

- Verify the OpenAI API Key is set correctly in the Extension Settings
- Ensure you have credits remaining in your OpenAI account
- Check the browser developer console for error details

## Development

To modify and rebuild the extension:

```bash
npm install
npm run build
```

Then reload the extension in Chrome.

## Privacy & Security

- All API credentials are stored locally in Chrome's storage
- Timesheet data is only sent to your configured CRM API and directly to OpenAI
- No data is stored on any other servers

## Support

For issues or questions, check:

- Chrome extension console (right-click extension > Inspect)
- Browser developer console when using the extension
