# Vercel Deployment Setup

This guide will help you set up the required Vercel credentials for GitHub Actions deployment.

## Prerequisites

- A Vercel account (Sign up at [vercel.com](https://vercel.com) if you don't have one)
- Your project pushed to GitHub

## Getting Vercel Credentials

### 1. Generate a Vercel API Token

1. Log in to your Vercel account
2. Go to [Account Settings](https://vercel.com/account/tokens)
3. Click on "Tokens" tab
4. Click "Create" to generate a new token
5. Give it a name like "GitHub Actions Deployment"
6. Copy the generated token (you will only see it once)

### 2. Get Vercel Organization ID and Project ID

#### Option 1: Using Vercel CLI (recommended)

1. Install Vercel CLI globally:
   ```
   npm install -g vercel
   ```

2. Link your local project to Vercel:
   ```
   vercel link
   ```

3. After linking, the Organization ID and Project ID will be stored in the `.vercel/project.json` file in your project directory:
   ```json
   {
     "orgId": "your-org-id",
     "projectId": "your-project-id"
   }
   ```

#### Option 2: From the Vercel Dashboard

1. Go to your Vercel dashboard
2. Select your project
3. In the project settings, find your project ID
4. The organization ID can be found in the URL when viewing your organization settings

## Setting up GitHub Repository Secrets

1. Go to your GitHub repository
2. Click on "Settings" tab
3. Click on "Secrets and variables" in the sidebar, then "Actions"
4. Click "New repository secret" button
5. Add the following secrets:
   - Name: `VERCEL_TOKEN` - Value: Your Vercel API token
   - Name: `VERCEL_ORG_ID` - Value: Your Vercel organization ID
   - Name: `VERCEL_PROJECT_ID` - Value: Your Vercel project ID

## Testing the Deployment

1. Push a change to the main branch of your repository
2. Go to the "Actions" tab in your GitHub repository
3. You should see the deployment workflow running
4. Once completed, your site will be deployed to Vercel

## Troubleshooting

- If the deployment fails, check the workflow logs in the GitHub Actions tab
- Verify that all secrets are correctly configured
- Ensure your Vercel API token has the necessary permissions
