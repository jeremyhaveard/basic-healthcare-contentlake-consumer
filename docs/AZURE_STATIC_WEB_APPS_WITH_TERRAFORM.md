# Azure Static Web Apps Deployment Guide with Terraform

This document explains how the Healthcare Document Center application is deployed to Azure Static Web Apps using GitHub Actions and Terraform for infrastructure provisioning.

## Deployment Architecture

The deployment process uses a CI/CD pipeline implemented with GitHub Actions that:

1. Provisions infrastructure using Terraform
2. Builds the Next.js application
3. Deploys the built application to Azure Static Web Apps

## Required GitHub Secrets

To enable the CI/CD pipeline, you need to add the following secret to your GitHub repository:

- `AZURE_CREDENTIALS`: A JSON object containing service principal credentials for Azure authentication

### Creating Azure Credentials

1. Install Azure CLI and login:
   ```bash
   az login
   ```

2. Create a service principal with contributor role:
   ```bash
   # Replace with your subscription ID
   SUBSCRIPTION_ID=$(az account show --query id -o tsv)
   
   # Create service principal with Contributor role
   az ad sp create-for-rbac --name "healthcare-doc-center-ci" \
     --role "Contributor" \
     --scopes "/subscriptions/$SUBSCRIPTION_ID" \
     --sdk-auth
   ```

3. Copy the JSON output and add it as the `AZURE_CREDENTIALS` secret in your GitHub repository.

## CI/CD Workflow

The CI/CD workflow is defined in `.github/workflows/azure-deploy.yml` and includes the following jobs:

### 1. Terraform Infrastructure Job

- Initializes Terraform
- Plans infrastructure changes
- Applies infrastructure changes (on push to main)
- Outputs the deployment token and app URL to be used by the next job

### 2. Build and Deploy Job

- Builds the Next.js application as a static export
- Uses the deployment token from Terraform to deploy the application
- Displays the URL where the application is deployed

## Infrastructure Resources

The Terraform configuration creates:

1. A resource group dedicated to the Healthcare Document Center
2. An Azure Static Web App to host the application

## How It Works

1. When code is pushed to the main branch or a PR is created:
   - GitHub Actions workflow is triggered
   - Terraform provisions or updates the infrastructure
   - The application is built and deployed to the Azure Static Web App
   - The deployment URL is printed in the workflow output

2. When a PR is closed:
   - The PR preview environment is automatically cleaned up

## Troubleshooting

If the deployment fails, check:

1. GitHub Actions workflow logs for specific errors
2. Azure Portal to verify that resources were created
3. Make sure the `AZURE_CREDENTIALS` secret is correctly set up with the necessary permissions

## Local Development

For local development, you can use the Terraform configuration to provision the infrastructure manually:

```bash
cd terraform/azure
terraform init
terraform plan
terraform apply
```

After provisioning, you'll need to copy the deployment token from the Terraform output to deploy your application manually.
