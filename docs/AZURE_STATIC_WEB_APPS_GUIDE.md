# Azure Static Web Apps Deployment Guide

This guide provides step-by-step instructions for setting up Azure Static Web Apps deployment for the Healthcare Document Center application using Terraform.

> **IMPORTANT**: This guide explains how to use Terraform to provision and manage your Azure resources in an automated, consistent manner. The Terraform configuration will create and maintain the resources needed for the Healthcare Document Center application.

## Prerequisites

1. An Azure account (create one at [azure.com](https://azure.com) if you don't have one)
2. GitHub repository with your code (you're already here!)
3. Owner or contributor access to an Azure subscription
4. [Terraform](https://www.terraform.io/downloads.html) installed (version 1.0.0 or later)
5. [Azure CLI](https://docs.microsoft.com/en-us/cli/azure/install-azure-cli) installed

## Step 1: Set Up Terraform Configuration

Create a new directory in your project for Terraform configurations:

```bash
mkdir -p terraform/azure
```

### Create Terraform Files

Create the following Terraform configuration files:

#### `terraform/azure/main.tf`

```terraform
provider "azurerm" {
  features {}
}

resource "azurerm_resource_group" "healthcare_doc_center" {
  name     = "healthcare-document-center-rg"
  location = var.location
  tags     = var.tags
}

resource "azurerm_static_site" "healthcare_doc_center" {
  name                = "healthcare-document-center"
  resource_group_name = azurerm_resource_group.healthcare_doc_center.name
  location            = azurerm_resource_group.healthcare_doc_center.location
  sku_tier            = "Standard"
  sku_size            = "Standard"
  tags                = var.tags
}

# Output the Static Web App deployment token
output "static_web_app_deployment_token" {
  value     = azurerm_static_site.healthcare_doc_center.api_key
  sensitive = true
}

# Output the Static Web App URL
output "static_web_app_url" {
  value = azurerm_static_site.healthcare_doc_center.default_host_name
}
```

#### `terraform/azure/variables.tf`

```terraform
variable "location" {
  description = "The Azure region where resources will be created"
  type        = string
  default     = "eastus"
}

variable "tags" {
  description = "Tags to apply to all resources"
  type        = map(string)
  default = {
    environment = "production"
    application = "healthcare-document-center"
    managed_by  = "terraform"
  }
}
```

## Step 2: Initialize and Apply Terraform Configuration

Navigate to the terraform directory and initialize Terraform:

```bash
cd terraform/azure
terraform init
```

Preview the changes that will be made:

```bash
terraform plan
```

Apply the configuration to create the resources:

```bash
terraform apply
```

When prompted, type `yes` to confirm the creation of the resources.

After the resources are created, Terraform will output the Static Web App URL and deployment token. Save the deployment token securely as you'll need it for GitHub Actions.

## Step 3: Get the Deployment Token

### Option A: From Terraform Output

After applying the Terraform configuration, the deployment token is available as an output:

```bash
terraform output static_web_app_deployment_token
```

This token is your `AZURE_STATIC_WEB_APPS_API_TOKEN`.

### Option B: From Azure Portal (if needed)

If you need to retrieve the token later:

1. Go to your Static Web App in the Azure Portal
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
- [Terraform Static Site Resource](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/static_site)
- [Next.js Static Export Documentation](https://nextjs.org/docs/advanced-features/static-html-export)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Terraform Best Practices](https://www.terraform-best-practices.com/)
