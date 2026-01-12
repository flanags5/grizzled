---
description: Configure CORS for Firebase Storage to allow image uploads
---

# Fix Firebase Storage CORS Issues

The "Preflight response is not successful. Status code: 404" error indicates that Cross-Origin Resource Sharing (CORS) is not configured for your Firebase Storage bucket. You need to set a CORS policy to allow your localhost to upload files.

## Step 1: Install gsutil
You need the Google Cloud SDK (gcloud) installed, which includes `gsutil`.
If you don't have it, you can install it via Homebrew:
```bash
brew install --cask google-cloud-sdk
```

## Step 2: Login
Run this command and follow the browser prompts to log in with your Google account:
```bash
gcloud auth login
```

## Step 3: Create CORS Configuration File
Create a file named `cors.json` in your project root with the following content:
```json
[
  {
    "origin": ["http://localhost:3000", "https://your-production-domain.com"],
    "method": ["GET", "POST", "PUT", "DELETE", "HEAD", "OPTIONS"],
    "responseHeader": ["Content-Type", "x-goog-resumable"],
    "maxAgeSeconds": 3600
  }
]
```

## Step 4: Apply CORS Configuration
Run the following command, replacing `YOUR_BUCKET_NAME` with your actual storage bucket name (found in `.env.local` as `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`):

```bash
gsutil cors set cors.json gs://blog-8b4c5.appspot.com
```
*(Note: I used the bucket name from your error logs: `blog-8b4c5.appspot.com`)*

## Step 5: Verify
After running the command, wait a minute and try uploading again.
