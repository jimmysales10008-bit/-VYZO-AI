# VYZO AI — Full Starter

A starter project for an ad-supported AI image/video creation platform.

## Included
- Text to Image interface
- Text to Video interface
- Image to Video interface
- Video duration choices: 10, 15, 20, 30, 35, 60 seconds
- Node.js + Express backend scaffold
- Server-side API-key configuration pattern
- Health/config endpoints and guarded generation endpoint

## Run locally
1. Install Node.js (LTS).
2. Extract this ZIP.
3. Open a terminal in this folder.
4. Run `npm install`
5. Copy `.env.example` to `.env` and add a provider key after selecting a provider.
6. Run `npm start`
7. Open `http://localhost:3000`

## Important: real generation is not active yet
The UI and backend scaffold are ready, but actual AI generation requires choosing an image/video provider and connecting its official API. The `/api/generate` route intentionally returns a clear setup message until that provider adapter is implemented.

No unlimited free AI generation should be promised: image/video inference, storage, bandwidth and moderation may cost money. Ad revenue is variable and may not cover those costs. Ads require an approved ad-network integration and must follow its policies. Do not force users to click ads or show deceptive ads.

## Before public launch
- Add real provider adapter and asynchronous job polling/webhooks.
- Add authentication, rate limits, abuse prevention and moderation.
- Add secure storage and deletion controls for user media.
- Add ad network only after policy review/approval.
- Add privacy policy, terms, age-appropriate safeguards and support contact.
- Test provider pricing against expected ad revenue.
