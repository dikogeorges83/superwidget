# Dealership SMS & Trade-In Photo Widget (V1)

## Folder Structure
Place `get-upload-url.js` inside a `netlify/functions/` subfolder when deploying:
```text
ghl-sms-widget/
├── package.json
├── index.html
├── widget.js
├── README.md
└── netlify/
    └── functions/
        └── get-upload-url.js
```

## Quick Setup Steps
1. **AWS S3 Bucket:**
   - Create a bucket (e.g. `dealership-tradein-photos`) and enable public `s3:GetObject` read access.
   - Paste this CORS policy under **Permissions > Cross-origin resource sharing (CORS)**:
   ```json
   [
     {
       "AllowedHeaders": ["*"],
       "AllowedMethods": ["PUT", "POST", "GET"],
       "AllowedOrigins": ["*"],
       "ExposeHeaders": []
     }
   ]
   ```

2. **Netlify Deployment:**
   - Push the folder structure above to GitHub and connect it to Netlify (so `npm install` installs the AWS SDK dependencies).
   - Add these four environment variables under **Site Configuration > Environment Variables**:
     - `MY_AWS_REGION`
     - `MY_AWS_BUCKET_NAME`
     - `MY_AWS_ACCESS_KEY_ID`
     - `MY_AWS_SECRET_ACCESS_KEY`

3. **Widget Configuration:**
   - Open `widget.js` and update `webhookUrl`, `apiBaseUrl`, and `businessName` inside `WIDGET_CONFIG`.
   - Redeploy to Netlify and test using `index.html`.
