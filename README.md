# JobClarity test site

[Try the sample callback](https://claimclarityai.com/#callback). The roofing, HVAC and septic jobs use fictional data. Nothing in the demo calls a customer or books an appointment.

[Request a walkthrough](https://claimclarityai.com/walkthrough) is a separate form. On the live site, pressing **Send my request** submits a name, work email, trade, optional note and reference to Netlify Forms. The roofing page can carry preset choices to the form or copy a note locally. It never submits the request itself.

## Publishing

Netlify serves `website/` from `main` without a build or package install. Keep the test domain out of search. Use a reviewed branch and check its deploy preview. The send button stays disabled on preview hosts, local files and builds missing Netlify’s registration marker. JavaScript is required to send.

- Check that Netlify detected `jobclarity-walkthrough` and its fields. Confirm that only the intended form-specific notification receives those requests. Keep recipients and submission data out of Git.
- Check the form on a phone and desktop. Confirm that the demo still works without submitting anything. A successful page response alone cannot establish email delivery. For an authorized delivery test, compare the reference in the verified submission and the actual recipient inbox.
- Use the reference and contact to recognize retries. Multiple taps during one pending request are blocked. If the connection drops after the server accepts a request, a manual retry may create a second submission.
- Check both Verified and Spam before retrying. A submission can be accepted and held for review without notifying the inbox. Verifying a held request can trigger notifications, so check the form’s recipients first. Restore the last known good revision if necessary. Preserve existing submissions for follow-up.

## Local checks

Open `website/index.html` or run `python3 -m http.server --bind 127.0.0.1 --directory website`. Check the trade selector, roofing note, calculator and walkthrough on a phone and desktop. Use the separate browser suite with intercepted requests to test errors, retries and the receipt. Never enter real contact details in a preview.

The artwork uses Instrument Sans. Its license is in [website/assets/OFL.txt](website/assets/OFL.txt).
