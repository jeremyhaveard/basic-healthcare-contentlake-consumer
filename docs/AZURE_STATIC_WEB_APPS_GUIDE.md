# Azure Static Web Apps Deployment Guide

This guide provides step-by-step instructions for setting up Azure Static Web Apps deployment for the Healthcare Document Center application using Terraform.

> **IMPORTANT**: This guide explains how to use Terraform to provision and manage your Azure resources in an automated, consistent manner. The Terraform configuration will create and maintain the resources needed for the Healthcare Document Center application.

## Prerequisites

1. An Azure account (create one at [azure.com](https://azure.com) if you don't have one)
2. GitHub repository with your code (you're already here!)
3. Owner or contributor access to an Azure subscription
4. [Terraform](https://www.terraform.io/downloads.html) installed (version 1.0.0 or later)
5. [Azure CLI](https://docs.microsoft.com/en-us/cli/azure/install-azure-cli) installed

## Understanding the CI/CD Workflow with Terraform

When you commit code to the GitHub repository, the CI/CD pipeline automatically handles both the infrastructure provisioning (using Terraform) and application deployment (to Azure Static Web Apps).

### Terraform Infrastructure Files

The Terraform configurations for Azure resources are maintained in the repository at:

```
terraform/azure/
├── main.tf          # Main resource definitions
├── variables.tf     # Variable declarations 
```

These files define the Azure infrastructure needed for the application using the `azurerm_static_web_app` resource, which is the current recommended Azure resource type for static web applications. The configuration creates:

- A dedicated resource group
- The Azure Static Web App resource
- Configuration outputs including URLs and deployment tokens

### How the Automated CI/CD Works

1. **Code Pushed to GitHub**: When you commit and push code to the main branch
2. **GitHub Actions Workflow Triggered**: The workflow defined in `.github/workflows/` starts automatically
3. **Terraform Apply Stage**: The workflow runs `terraform apply` to ensure infrastructure exists
4. **Application Build Stage**: Next.js application is built
5. **Deployment Stage**: The built application is deployed to Azure Static Web Apps

The workflow retrieves any necessary secrets from GitHub repository secrets, so you don't need to manually run Terraform commands or manage the deployment token.

## Initial Setup of Deployment Token

The deployment token is normally handled automatically by the CI/CD pipeline. However, there may be an initial bootstrap process where the token needs to be manually added once:

### For CI/CD Administrators (One-time Setup)

If you're setting up the CI/CD pipeline for the first time:

1. **Run Terraform Once**: A CI/CD administrator may need to run Terraform once to initialize the infrastructure
2. **Extract the Token**: Get the deployment token from Terraform output or the Azure Portal
3. **Add to GitHub Secrets**: Add the token to GitHub repository secrets

This is typically a one-time setup done by the DevOps team.

### Retrieving the Token (if needed)

If you need to retrieve the token manually:

1. Go to your Static Web App in the Azure Portal
2. Click on "Overview" 
3. In the top bar, click on "Manage deployment token"
4. Copy the deployment token (this is your `AZURE_STATIC_WEB_APPS_API_TOKEN`)

## GitHub Secrets Configuration

1. Go to your GitHub repository
2. Click on "Settings" tab
3. Click on "Secrets and variables" in the sidebar, then "Actions"
4. Click "New repository secret"
5. For the name, enter: `AZURE_STATIC_WEB_APPS_API_TOKEN`
6. For the value, paste the deployment token you copied
7. Click "Add secret"

## Automated CI/CD Workflow

The GitHub Actions workflow is already set up to handle both infrastructure and application deployment. The deployment is triggered automatically when:

1. You push a commit to the `main` branch, or
2. You can manually trigger it from the "Actions" tab in your GitHub repository

### GitHub Actions Workflow Overview

The workflow file `.github/workflows/azure-deploy.yml` handles:

1. **Infrastructure Provisioning**:
   - Sets up Terraform
   - Initializes the Terraform backend
   - Runs Terraform plan and apply to ensure infrastructure is up-to-date

2. **Application Deployment**:
   - Checks out your code
   - Sets up Node.js and installs dependencies
   - Configures the `next.config.js` file for static export
   - Builds the application with `npm run build`
   - Deploys the static files to Azure Static Web App using the deployment token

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

### Azure Static Web App Configuration Issues

If you see an error about unsupported arguments like:
```
Error: Unsupported argument
│ 
│   on main.tf line 16, in resource "azurerm_static_web_app" "healthcare_doc_center":
│   16:   sku_name            = "Standard"
│ 
│ An argument named "sku_name" is not expected here.
```

This means you're using a property that doesn't match the resource type. For `azurerm_static_web_app`:
- Use `sku_tier` (not `sku_name`) for the pricing tier
- Valid values include "Free" or "Standard"

### Region Availability Error

If you see an error about location not being available:
```
Error: LocationNotAvailableForResourceType: The provided location 'eastus' is not available for resource type 'Microsoft.Web/staticSites'. List of available regions for the resource type is 'westus2,centralus,eastus2,westeurope,eastasia'.
```

This means Azure Static Web Apps aren't available in your selected region. You need to:

1. **Change the location variable** in `terraform/azure/variables.tf` to one of the supported regions:
   - westus2
   - centralus
   - eastus2
   - westeurope
   - eastasia

2. **If you've already created a resource group** in an unsupported region, you'll need to:
   - Delete the existing resource group
   - Create a new one in a supported region
   - Or create the Static Web App in a different resource group in a supported region

Or if you see an error about an incorrect attribute name:
```
Error: Unsupported attribute
│ 
│   on main.tf line 28, in output "static_web_app_url":
│   28:   value = "https://${azurerm_static_web_app.healthcare_doc_center.default_hostname}"
│ 
│ This object has no argument, nested block, or exported attribute named "default_hostname".
```

Pay close attention to the exact attribute names:
- Use `default_host_name` (with underscores) not `default_hostname`
- Terraform will often suggest the correct name in the error message



### Existing Resource Error

If you see an error like:
```
Error: A resource with the ID "/subscriptions/[SUBSCRIPTION_ID]/resourceGroups/healthcare-document-center-rg" already exists - to be managed via Terraform this resource needs to be imported into the State.
```

This means the Azure resource already exists but isn't tracked in your Terraform state. You need to import it:

1. **Import the existing resource group**:
   ```bash
   cd terraform/azure
   terraform import azurerm_resource_group.healthcare_doc_center /subscriptions/YOUR-SUBSCRIPTION-ID/resourceGroups/healthcare-document-center-rg
   ```

2. **Import the existing static web app** (if applicable):
   ```bash
   terraform import azurerm_static_web_app.healthcare_doc_center /subscriptions/YOUR-SUBSCRIPTION-ID/resourceGroups/healthcare-document-center-rg/providers/Microsoft.Web/staticSites/healthcare-document-center
   ```

3. **Run Terraform apply again** after importing the resources.

### ResourceNotFound Error During Creation

If you see an error like:
```
Error: creating Static Site: ResourceNotFound: The Resource 'Microsoft.Web/staticSites/healthcare-document-center' under resource group 'healthcare-document-center-rg' was not found.
```

This is a persistent issue with Azure Static Web Apps when created through Terraform. **The most reliable solution** is to follow our [Manual Deployment Guide](./MANUAL_DEPLOYMENT_GUIDE.md) which walks you through:

1. Creating the resources manually in the Azure Portal
2. Getting the deployment token
3. Importing the resources into your Terraform state

This approach ensures you bypass the API timing issues while still managing your infrastructure with Terraform.

If you prefer to try other approaches first, you can:

1. **Increase timeout for the Static Web App resource** in your Terraform configuration:
   ```hcl
   # In terraform/azure/main.tf, add a timeouts block to the resource:
   resource "azurerm_static_web_app" "healthcare_doc_center" {
     name                = "healthcare-document-center"
     resource_group_name = azurerm_resource_group.healthcare_doc_center.name
     location            = azurerm_resource_group.healthcare_doc_center.location
     sku_tier            = "Standard"
     tags                = var.tags
     
     # Add increased timeouts for resource creation and API polling
     timeouts {
       create = "30m"
       read   = "5m"
       update = "30m"
       delete = "30m"
     }
   }
   ```

2. **Check if the resource was actually created** despite the error:
   ```bash
   az staticwebapp list --resource-group healthcare-document-center-rg
   ```
   If it appears in the list, the resource might have been created successfully despite the error. In this case, you can import it into Terraform state and continue.


### Output Format Error (Successful Deployment)

If you see error messages like these:
```
Error: Unable to process file command 'output' successfully.
Error: Invalid format 'https://<your-app>.azurestaticapps.net::debug::Terraform exited with code 0.'
```
or
```
Error: Unable to process file command 'output' successfully.
Error: Invalid format '<deployment-token>::debug::Terraform exited with code 0.'
```

These are **not actual deployment failures**. They are cosmetic formatting errors in GitHub Actions. The important details are:

- The URL (e.g., `https://<your-app>.azurestaticapps.net`) is your deployed application.
- The long string is your deployment token (masked for security).
- `Terraform exited with code 0` means the deployment was successful.

**Action:**
- Visit the URL shown in the message to verify your app is live.
- Ignore the formatting error unless you need to clean up the workflow output (see below).

#### How to Fix Output Format Errors in GitHub Actions
Update your workflow to clean debug info from outputs:
```yaml
- name: Set Terraform Deployment Token Output
  id: token_output
  run: |
    cd terraform/azure
    DEPLOYMENT_TOKEN=$(terraform output -raw static_web_app_deployment_token || echo "")
    # Remove any debug info
    CLEAN_TOKEN=$(echo "$DEPLOYMENT_TOKEN" | cut -d ':' -f1)
    echo "::add-mask::$CLEAN_TOKEN"
    echo "deployment_token=$CLEAN_TOKEN" >> $GITHUB_OUTPUT
```

---

### Recovery Steps After Deleting Resource Group

If you have deleted the resource group in Azure, you must:

1. **Re-run your GitHub Actions workflow** (or run `terraform apply` locally) to recreate all resources from scratch.
2. **Check for any Terraform state files** (`terraform.tfstate`):
   - If the state file still references the deleted resources, run `terraform state rm <resource>` to remove them before re-applying.
3. **Verify Azure Portal** after deployment to confirm the resource group and Static Web App are recreated.
4. **If you see ResourceNotFound errors** after deletion, wait a few minutes and retry. Azure may take time to fully clean up deleted resources.
5. **If you use remote state (e.g., Azure Storage)**, ensure the backend is accessible and not referencing stale resources.

**Best Practice:**
- Always commit and push your latest Terraform files before running the workflow.
- If you manually delete resources, always clean up your Terraform state before re-deploying.

### Subscription ID Issues

If you see an error like:
```
Error: building account: unable to configure ResourceManagerAccount: subscription ID could not be determined and was not specified
```

This means Terraform couldn't find your Azure subscription ID. Fix it by:

1. **Option 1: Login to Azure CLI before running Terraform:**
   ```bash
   az login
   az account list --output table
   az account set --subscription "Your-Subscription-ID"
   ```

2. **Option 2: Add subscription_id to your Terraform command:**
   ```bash
   terraform apply -var="subscription_id=YOUR-SUBSCRIPTION-ID"
   ```

3. **Option 3: Set environment variables:**
   ```bash
   export ARM_SUBSCRIPTION_ID=YOUR-SUBSCRIPTION-ID
   terraform apply
   ```

## Infrastructure as Code with Terraform

### Benefits of Terraform for Azure Resources

Using Terraform to manage your Azure infrastructure provides several advantages:

1. **Version-Controlled Infrastructure**: Your infrastructure configuration is stored in code and can be versioned
2. **Reproducible Deployments**: Easily recreate your infrastructure in different environments
3. **Infrastructure Documentation**: The Terraform files serve as documentation for your infrastructure
4. **Automated Provisioning**: Resources are consistently created with the same configuration
5. **State Management**: Terraform tracks the state of your infrastructure, making updates safer

### Modifying Resources

To modify your Azure resources:

1. Update the Terraform configuration files
2. Run `terraform plan` to see what changes will be made
3. Run `terraform apply` to apply the changes

### Resource Group Best Practices with Terraform

- Use variables for reusable configuration values
- Apply tags for organization and billing
- Use modules for reusable infrastructure components
- Store Terraform state securely (consider using Terraform Cloud or Azure Storage)
- Use workspaces for managing multiple environments

## Additional Resources

- [Azure Static Web Apps Documentation](https://docs.microsoft.com/en-us/azure/static-web-apps/)
- [Terraform Azure Provider Documentation](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs)
- [Terraform Static Web App Resource](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/static_web_app)
- [Next.js Static Export Documentation](https://nextjs.org/docs/advanced-features/static-html-export)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Terraform Best Practices](https://www.terraform-best-practices.com/)
