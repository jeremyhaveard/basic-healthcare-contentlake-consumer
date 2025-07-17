# Azure Static Web Apps Deployment Setup

This guide will help you set up deployment to Azure Static Web Apps using GitHub Actions.

## Prerequisites

- An Azure account (Sign up at [azure.com](https://azure.com) if you don't have one)
- Your project pushed to GitHub

## Setting up Azure Static Web Apps

### 1. Create a Static Web App in Azure

1. Log in to the [Azure Portal](https://portal.azure.com)
2. Click "Create a resource"
3. Search for "Static Web App" and select it
4. Click "Create"
5. Fill out the form:
   - Select your subscription
   - Create or select a resource group
   - Name your application
   - Select a region close to your users
   - Choose "Standard" as the SKU (or Free if it's just for testing)
   - Choose GitHub as your deployment source
   - Connect your GitHub account and select your repository
   - Select "main" as the branch
   - Build presets: Select "Next.js"
   - App location: "/"
   - Output location: ".next"

6. Review and create the resource

### 2. Retrieve the Deployment Token

Azure will automatically create a GitHub Action in your repository, but if you need the token manually:

1. Navigate to your Static Web App in the Azure Portal
2. Go to "Overview"
3. Click "Manage deployment token"
4. Copy the token

### 3. Setting up GitHub Repository Secret

1. Go to your GitHub repository
2. Click on "Settings" tab
3. Click on "Secrets and variables" in the sidebar, then "Actions"
4. Click "New repository secret" button
5. Add the following secret:
   - Name: `AZURE_STATIC_WEB_APPS_API_TOKEN`
   - Value: The deployment token you copied

## Using the Azure Deployment Workflow

To use the Azure deployment workflow instead of Vercel:

1. Rename the sample workflow file:
   ```
   mv .github/workflows/azure-deploy.yml.sample .github/workflows/azure-deploy.yml
   ```

2. Delete or rename the Vercel deployment workflow:
   ```
   mv .github/workflows/deploy.yml .github/workflows/vercel-deploy.yml.sample
   ```

## Testing the Deployment

1. Push a change to the main branch of your repository
2. Go to the "Actions" tab in your GitHub repository
3. You should see the deployment workflow running
4. Once completed, your site will be deployed to Azure Static Web Apps

## Troubleshooting

- If the deployment fails, check the workflow logs in the GitHub Actions tab
- Verify that the deployment token is correctly configured
- Check if your repository has the necessary permissions
- Ensure your Azure subscription is active and has available resources

## Additional Resources

- [Azure Static Web Apps Documentation](https://docs.microsoft.com/en-us/azure/static-web-apps/)
- [Next.js on Azure Static Web Apps](https://docs.microsoft.com/en-us/azure/static-web-apps/deploy-nextjs)
