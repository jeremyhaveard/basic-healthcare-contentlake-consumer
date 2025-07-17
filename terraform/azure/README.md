# Terraform Configuration for Healthcare Document Center

This directory contains Terraform configurations for provisioning the Azure infrastructure required for the Healthcare Document Center application. The infrastructure is automatically deployed through GitHub Actions as part of the CI/CD pipeline.

## Directory Structure

- `main.tf` - Main Terraform configuration file that defines the Azure resources
- `variables.tf` - Variable definitions for the Terraform configuration

## Resources Created

- **Resource Group**: `healthcare-document-center-rg` - A dedicated resource group for all application resources
- **Static Web App**: `healthcare-document-center` - An Azure Static Web App for hosting the application
  - Uses Standard tier for production workloads (`sku_tier = "Standard"`)
  - Configured with proper API key outputs for deployment
  
## Working with Existing Resources

If you've already created resources manually or they exist from a previous deployment:

1. **Import the resource group**:
   ```bash
   terraform import azurerm_resource_group.healthcare_doc_center /subscriptions/YOUR-SUBSCRIPTION-ID/resourceGroups/healthcare-document-center-rg
   ```

2. **Import the static web app**:
   ```bash
   terraform import azurerm_static_web_app.healthcare_doc_center /subscriptions/YOUR-SUBSCRIPTION-ID/resourceGroups/healthcare-document-center-rg/providers/Microsoft.Web/staticSites/healthcare-document-center
   ```

After importing, Terraform will manage these existing resources. The GitHub Actions workflow will automatically attempt to import existing resources if they're detected.

## Important Resource Attributes

For `azurerm_static_web_app`, common attributes include:
- `name` - The name of the Static Web App resource
- `sku_tier` - The pricing tier ("Free" or "Standard")
- `api_key` - The deployment token for GitHub Actions
- `default_host_name` - The hostname where the app is deployed

## Automated Deployment

The infrastructure is automatically provisioned when code is pushed to the main branch:

1. GitHub Actions workflow runs the Terraform configuration
2. Azure resources are created or updated
3. The deployment token is passed to the next job for application deployment
4. The application is built and deployed to Azure Static Web Apps

## Manual Usage

You can also run Terraform commands manually for testing or special cases:

```bash
# Initialize Terraform
terraform init

# Preview changes
terraform plan

# Apply changes
terraform apply
```

After applying, Terraform will output:
- `static_web_app_deployment_token`: The deployment token for GitHub Actions (sensitive)
- `static_web_app_url`: The URL where your application is deployed

## Required Azure Credentials

To run Terraform, either through GitHub Actions or locally, you need Azure credentials:

- For GitHub Actions: Add your service principal credentials as `AZURE_CREDENTIALS` secret
- For local use: Authenticate using `az login` or environment variables

## State Management

Currently, the Terraform state is managed locally. For production environments, consider:

1. Adding a remote backend configuration to `main.tf`
2. Using Azure Storage for state management
3. Implementing state locking

## Additional Configuration

You can modify the following variables in `variables.tf`:
- `location`: The Azure region where resources will be created (default: eastus)
- `tags`: Tags to apply to all resources

For more advanced configurations, see the [Terraform Azure Provider Documentation](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs).
