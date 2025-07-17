# Azure Static Web App Manual Deployment Guide

This guide explains how to manually create an Azure Static Web App and import it into your Terraform state to resolve the "ResourceNotFound" error that occurs during Terraform deployment.

## Background

When deploying Azure Static Web Apps with Terraform, you may encounter this error:
```
Error: creating Static Site: ResourceNotFound: The Resource 'Microsoft.Web/staticSites/healthcare-document-center' under resource group 'healthcare-document-center-rg' was not found.
```

This is due to Azure API timing issues where the resource is created but not immediately available via API calls.

## Step 1: Create the Resource Group and Static Web App Manually

1. **Log in to the Azure Portal**: https://portal.azure.com

2. **Create a Resource Group** (if it doesn't exist):
   - Click "Resource groups" in the left navigation
   - Click "+ Create"
   - Enter "healthcare-document-center-rg" as the name
   - Select "eastus2" as the Region (must match your Terraform variables)
   - Click "Review + create", then "Create"

3. **Create a Static Web App**:
   - Click "+ Create a resource"
   - Search for "Static Web App" and select it
   - Click "Create"
   - Select your subscription
   - Select "healthcare-document-center-rg" as the Resource Group
   - Enter "healthcare-document-center" as the name
   - Select "Standard" as the plan type
   - Select "eastus2" as the Region
   - For deployment details, select "Other" (we'll use our GitHub Actions for actual deployment)
   - Click "Review + create", then "Create"

4. **Wait for the deployment to complete**

## Step 2: Get the Deployment Token

1. Navigate to your newly created Static Web App in the Azure Portal
2. Click on "Overview"
3. In the top menu, click on "Manage deployment token"
4. Copy the deployment token - you'll need it for GitHub Actions

## Step 3: Add the Token to GitHub Secrets

1. Go to your GitHub repository
2. Click on "Settings" tab
3. Click on "Secrets and variables" in the sidebar, then "Actions"
4. Click "New repository secret"
5. For the name, enter: `AZURE_STATIC_WEB_APPS_API_TOKEN`
6. For the value, paste the deployment token you copied
7. Click "Add secret"

## Step 4: Import the Resources into Terraform State

1. Open a terminal and navigate to your project directory
2. Get your Azure subscription ID:
   ```bash
   az account show --query id -o tsv
   ```

3. Import the resource group:
   ```bash
   cd terraform/azure
   terraform init
   terraform import azurerm_resource_group.healthcare_doc_center "/subscriptions/YOUR-SUBSCRIPTION-ID/resourceGroups/healthcare-document-center-rg"
   ```

4. Import the static web app:
   ```bash
   terraform import azurerm_static_web_app.healthcare_doc_center "/subscriptions/YOUR-SUBSCRIPTION-ID/resourceGroups/healthcare-document-center-rg/providers/Microsoft.Web/staticSites/healthcare-document-center"
   ```

## Step 5: Verify the Import Was Successful

Run a Terraform plan to confirm the resources are properly imported:
```bash
terraform plan -var="subscription_id=YOUR-SUBSCRIPTION-ID"
```

If successful, you should see: "No changes. Your infrastructure matches the configuration."

## Step 6: Run the GitHub Actions Workflow

1. Go to your GitHub repository
2. Click on the "Actions" tab
3. Find the "Deploy Infrastructure and Application" workflow
4. Click "Run workflow" and select the main branch
5. Wait for the workflow to complete

## What This Approach Does

By creating the resources manually first and importing them into Terraform:

1. We bypass the API timing issues that cause the ResourceNotFound error
2. Terraform will now manage these existing resources
3. The GitHub Actions workflow can use the proper deployment token
4. Future changes to the resources will still be managed through Terraform

If you need to update the Terraform configuration in the future, you can do so normally - Terraform will update the existing resources rather than trying to create them from scratch.
