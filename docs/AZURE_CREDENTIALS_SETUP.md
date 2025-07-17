# Azure Credentials Setup for GitHub Actions

This guide explains how to set up Azure credentials for the GitHub Actions workflow to deploy infrastructure using Terraform.

## Prerequisites

- An Azure account with an active subscription
- Azure CLI installed on your local machine
- Owner or Contributor access to your Azure subscription
- Administrator access to your GitHub repository

## Creating Azure Service Principal

The GitHub Actions workflow uses a service principal to authenticate with Azure. Here's how to create it:

1. **Install Azure CLI** if you haven't already:
   - Follow the [official installation guide](https://docs.microsoft.com/en-us/cli/azure/install-azure-cli)

2. **Sign in to Azure**:
   ```bash
   az login
   ```

3. **List your subscriptions** (if you have multiple):
   ```bash
   az account list --output table
   ```

4. **Set your active subscription** (if needed):
   ```bash
   az account set --subscription "Your-Subscription-ID"
   ```

5. **Create the service principal** with Contributor role:
   ```bash
   # Save your subscription ID to a variable
   SUBSCRIPTION_ID=$(az account show --query id -o tsv)
   
   # Create the service principal
   az ad sp create-for-rbac \
     --name "healthcare-doc-center-ci" \
     --role "Contributor" \
     --scopes "/subscriptions/$SUBSCRIPTION_ID" \
     --sdk-auth
   ```

6. **Copy the output JSON**, which looks like:
   ```json
   {
     "clientId": "YOUR-CLIENT-ID",
     "clientSecret": "YOUR-CLIENT-SECRET",
     "subscriptionId": "YOUR-SUBSCRIPTION-ID",
     "tenantId": "YOUR-TENANT-ID",
     "activeDirectoryEndpointUrl": "https://login.microsoftonline.com",
     "resourceManagerEndpointUrl": "https://management.azure.com/",
     "activeDirectoryGraphResourceId": "https://graph.windows.net/",
     "sqlManagementEndpointUrl": "https://management.core.windows.net:8443/",
     "galleryEndpointUrl": "https://gallery.azure.com/",
     "managementEndpointUrl": "https://management.core.windows.net/"
   }
   ```

   > **Important**: Note the `subscriptionId` field in the JSON output. This will be used by the GitHub Actions workflow to properly authenticate with Azure and ensure Terraform can identify which subscription to use.

## Adding Azure Credentials to GitHub

1. **Navigate to your GitHub repository**

2. **Go to Settings > Secrets and Variables > Actions**

3. **Click "New repository secret"**
   - Name: `AZURE_CREDENTIALS`
   - Value: Paste the JSON output from the Azure CLI command
   - Click "Add secret"

## Verifying the Credentials

After setting up the credentials, you can verify them by:

1. **Pushing a commit to your main branch** or manually triggering the GitHub Actions workflow
2. **Checking the workflow logs** to ensure the Azure login step succeeds

## Troubleshooting

If the workflow fails with authentication errors:

1. **Check the service principal expiration**: Service principals can expire. Create a new one if necessary.
2. **Verify permissions**: Make sure the service principal has Contributor access to your subscription.
3. **Secret formatting**: Ensure the entire JSON output (including brackets) is saved as the secret.

## Security Considerations

- The service principal has Contributor access to your entire Azure subscription. Consider limiting its scope for production environments.
- Rotate the service principal credentials regularly according to your security policies.
- Consider using Azure Key Vault for managing sensitive information in production environments.

## Further Reading

- [Azure Authentication for GitHub Actions](https://docs.microsoft.com/en-us/azure/developer/github/connect-from-azure)
- [Terraform Azure Provider Authentication](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/guides/service_principal_client_secret)
- [GitHub Actions Secrets](https://docs.github.com/en/actions/security-guides/encrypted-secrets)
