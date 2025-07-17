# Terraform Configuration for Healthcare Document Center

This directory contains Terraform configurations for provisioning the Azure infrastructure required for the Healthcare Document Center application.

## Directory Structure

- `main.tf` - Main Terraform configuration file that defines the Azure resources
- `variables.tf` - Variable definitions for the Terraform configuration

## Resources Created

- **Resource Group**: `healthcare-document-center-rg` - A dedicated resource group for all application resources
- **Static Web App**: `healthcare-document-center` - An Azure Static Web App for hosting the application

## Usage

Navigate to this directory and run:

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

## Important Notes

- The deployment token is sensitive and should be kept secure
- Add the deployment token to GitHub repository secrets as `AZURE_STATIC_WEB_APPS_API_TOKEN`
- The Terraform state file contains sensitive information and should not be committed to version control

## Additional Configuration

You can modify the following variables in `variables.tf`:
- `location`: The Azure region where resources will be created
- `tags`: Tags to apply to all resources

For more advanced configurations, see the [Terraform Azure Provider Documentation](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs).
