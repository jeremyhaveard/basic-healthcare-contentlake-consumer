# Deployment Verification Guide

This guide helps you verify the stat### Check for deployment issues
   - Look for errors in the "Deploy to Azure Static Web Apps" step
   - Verify the deployment token was correctly passed from Terraform to GitHub Actions

4. **Check for ResourceNotFound errors**
   - If you see a "ResourceNotFound" error during Static Web App creation, this could be due to Azure API timing issues
   - Check in the Azure Portal if the resource was actually created despite the error
   - If the resource exists, you can manually import it into Terraform state:
     ```bash
     cd terraform/azure
     terraform import azurerm_static_web_app.healthcare_doc_center /subscriptions/YOUR-SUBSCRIPTION-ID/resourceGroups/healthcare-document-center-rg/providers/Microsoft.Web/staticSites/healthcare-document-center
     ```

5. **Check for application build issues**
   - Review the "Build" step in the workflow for any errors
   - Verify the application builds successfully locally with `npm run build`our deployment and locate your deployed application URL after using GitHub Actions to deploy the Healthcare Document Center to Azure Static Web Apps.

## Finding Your Deployment URL

After a successful deployment, there are several ways to find your application URL:

### 1. From GitHub Actions Workflow Output

1. Go to your GitHub repository
2. Click on the "Actions" tab
3. Select the most recent workflow run (it should be named "Deploy Infrastructure and Application")
4. Scroll down to the "Build and Deploy Application" job
5. Find the "Display deployment URL" step which should show the URL if deployment was successful

Example message:
```
Your application has been deployed successfully!
Deployment URL: https://healthcare-document-center.azurestaticapps.net
It may take a few minutes for the deployment to be fully available.
```

### 2. From Azure Portal

1. Log into the [Azure Portal](https://portal.azure.com)
2. Navigate to your resource group (`healthcare-document-center-rg`)
3. Click on your Static Web App resource (named `healthcare-document-center`)
4. On the overview page, you'll see a URL field with your deployment URL

### 3. Using Terraform Output

If you have Terraform installed locally and have access to the state:

```bash
cd terraform/azure
terraform output static_web_app_url
```

This will display the URL of your deployed application.

## Verifying Deployment Success

### Check GitHub Actions Workflow Status

1. Go to the GitHub repository's "Actions" tab
2. Look at the most recent workflow run for "Deploy Infrastructure and Application"
3. A green checkmark indicates successful deployment
4. A red X indicates failure

### Common Deployment Success Indicators

1. ✅ "Terraform Apply" step completed successfully
2. ✅ "Deploy to Azure Static Web Apps" step completed without errors
3. ✅ "Display deployment URL" step shows a valid URL

### Troubleshooting Deployment Issues

If you don't see your deployed application:

1. **Check for region issues**
   - Azure Static Web Apps are only available in specific regions
   - The application uses `eastus2` for deployment as configured in `terraform/azure/variables.tf`
   - Verify you didn't change this value to an unsupported region

2. **Check for resource creation issues**
   - Verify in Azure Portal that the Static Web App was actually created
   - Look for any errors in the GitHub Actions logs related to resource creation

3. **Check for deployment issues**
   - Look for errors in the "Deploy to Azure Static Web Apps" step
   - Verify the deployment token was correctly passed from Terraform to GitHub Actions

4. **Check for application build issues**
   - Review the "Build" step in the workflow for any errors
   - Verify the application builds successfully locally with `npm run build`

## Wait for Propagation

Even after a successful deployment, it can take several minutes (usually 5-10 minutes) for the application to be fully available. If you get a 404 error or similar, wait a few minutes and try again.

## Access and Testing Tips

1. **Clear browser cache** if you're not seeing updated content
2. **Test in an incognito/private window** to avoid cached content
3. **Check different browsers** if you're experiencing issues
4. **Test basic functionality** like search and upload features
5. **Verify responsive design** by testing on different device sizes

## Need Additional Help?

If you still can't locate or access your deployed application:

1. Review the complete GitHub Actions workflow logs for any error messages
2. Check the [Azure Static Web Apps troubleshooting guide](https://docs.microsoft.com/en-us/azure/static-web-apps/troubleshooting)
3. Consult the [AZURE_STATIC_WEB_APPS_GUIDE.md](./AZURE_STATIC_WEB_APPS_GUIDE.md) for specific deployment issues
