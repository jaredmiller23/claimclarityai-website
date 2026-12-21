# JobClarity test site

[Try the sample callback](https://claimclarityai.com/#callback). Reconnect Sam’s phone, decide who calls the homeowner and try a missed call. Try the roofing, HVAC and septic examples with fictional job details.

This is a public demonstration. The walkthrough uses sample names and addresses ending in `@example.com`. It has no delivery service. The roofing page can copy a draft to the clipboard when requested. Nothing on the site sends a message or creates a real job.

## Publish a reviewed update

Netlify serves the contents of `website/` from `main`. Keep this repository limited to public assets, these instructions and the hosting configuration. There is no build or package install. Use the same directory for local testing and preview deployments.

Open `website/index.html` or run `python3 -m http.server --bind 127.0.0.1 --directory website`. Check every page, confirm that no real contact form is enabled and keep the no-index setting for the test domain. Anyone can visit the site.

The artwork uses Instrument Sans. Its license is in [website/assets/OFL.txt](website/assets/OFL.txt).
