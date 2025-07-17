# Azure Static Web Apps Deployment Guide

This guide provides step-by-step instructions for setting up Azure Static Web Apps deployment for the Healthcare Document Center application.

## Prerequisites

1. An Azure account (create one at [azure.com](https://azure.com) if you don't have one)
2. GitHub repository with your code (you're already here!)
3. Owner or contributor access to an Azure subscription

## Step 1: Create a Dedicated Resource Group

1. Go to the [Azure Portal](https://portal.azure.com)
2. Click on "Resource groups" in the left navigation
3. Click the "+ Create" button
4. Fill in the following information:
   - **Subscription**: Select your Azure subscription
   - **Resource group**: Enter `healthcare-document-center-rg` (or your preferred name)
   - **Region**: Choose a region close to your users
5. Click "Review + create" and then "Create"

## Step 2: Create an Azure Static Web App in the New Resource Group

1. In the Azure Portal, click "Create a resource"
2. Search for "Static Web App" and select it
3. Click "Create"
4. Fill in the following information:
   - **Subscription**: Select your Azure subscription
   - **Resource Group**: Select the `healthcare-document-center-rg` you just created
   - **Name**: `healthcare-document-center` (or your preferred name)
   - **Region**: Choose the closest region to your users (same as resource group)
   - **SKU**: Standard (for production) or Free (for testing)
   - **GitHub Source**:
     - **Organization**: Your GitHub username or organization
     - **Repository**: Select `basic-healthcare-contentlake-consumer`
     - **Branch**: `main`

5. Click "Review + create" and then "Create" after validation passes

## Step 3: Get the Deployment Token

1. After the resource is created, go to your Static Web App in the Azure Portal
2. Click on "Overview" 
3. In the top bar, click on "Manage deployment token"
4. Copy the deployment token (this is your `AZURE_STATIC_WEB_APPS_API_TOKEN`)

## Step 4: Add the Token to GitHub Secrets

1. Go to your GitHub repository
2. Click on "Settings" tab
3. Click on "Secrets and variables" in the sidebar, then "Actions"
4. Click "New repository secret"
5. For the name, enter: `AZURE_STATIC_WEB_APPS_API_TOKEN`
6. For the value, paste the deployment token you copied
7. Click "Add secret"

## Step 5: Trigger the Deployment

The GitHub Actions workflow is already set up. To trigger a deployment:

1. Push a commit to the `main` branch, or
2. Go to the "Actions" tab in your GitHub repository
3. Select the "Deploy to Azure Static Web Apps" workflow
4. Click "Run workflow" and select the `main` branch

## What Happens During Deployment

1. GitHub Actions checks out your code
2. Node.js is set up and dependencies are installed
3. The `next.config.js` file is configured for static export
4. The application is built with `npm run build`
5. The static files are deployed to Azure Static Web Apps

## Troubleshooting

### Missing Deployment Token Error

If you see an error like this:
```
DeploymentId: 54600671-7c36-4a5b-a2ee-0dcc397e3b93
deployment_token was not provided.
The deployment_token is required for deploying content.
```

Follow these steps:

1. Create an Azure Static Web App in the Azure Portal first (see Step 1 above)
2. Get the deployment token from your Azure Static Web App (see Step 2 above)
3. Add the token to your GitHub repository secrets as `AZURE_STATIC_WEB_APPS_API_TOKEN` (see Step 3 above)
4. Run the workflow again

### Other Common Issues

1. Ensure the `AZURE_STATIC_WEB_APPS_API_TOKEN` is correctly set in GitHub secrets
2. Check the GitHub Actions logs for specific error messages
3. Verify that your Next.js application builds successfully locally with `npm run build`
4. Check if the Azure Static Web App resource is properly created in Azure Portal
5. If you created the Azure Static Web App through the portal with GitHub integration, you may need to disable that integration to avoid conflicts

## Resource Group Management

### Benefits of Using a Dedicated Resource Group

Using a dedicated resource group for your Healthcare Document Center application provides several advantages:

1. **Organized Resource Management**: Group all related resources in one logical container
2. **Simplified Access Control**: Apply permissions at the resource group level
3. **Easier Cost Tracking**: Monitor and manage expenses for the application as a whole
4. **Streamlined Lifecycle Management**: Deploy, update, and delete related resources together

### Moving an Existing Static Web App to a New Resource Group

If you already deployed the application to a different resource group and want to move it:

1. Go to the Azure Portal and locate your Static Web App
2. In the top menu, click on "Move" and then "Move to another resource group"
3. Select your `healthcare-document-center-rg` resource group
4. Click "OK" to confirm the move
5. The move operation may take a few minutes to complete

### Resource Group Best Practices

- Use consistent naming conventions for your resource groups
- Apply appropriate tags for organization and billing
- Consider using Azure Policy to enforce standards
- Regularly review resource group permissions

## Additional Resources

- [Azure Static Web Apps Documentation](https://docs.microsoft.com/en-us/azure/static-web-apps/)
- [Azure Resource Groups Documentation](https://docs.microsoft.com/en-us/azure/azure-resource-manager/management/manage-resource-groups-portal)
- [Next.js Static Export Documentation](https://nextjs.org/docs/advanced-features/static-html-export)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
