# Terraform Azure Backend Setup Guide

This guide explains how to set up Azure Storage as the backend for Terraform state management for the Healthcare Document Center project.

## 🎯 Overview

Azure Backend for Terraform provides:

- **Remote State Storage**: Centralized state storage in Azure Storage
- **State Locking**: Prevents concurrent modifications
- **Team Collaboration**: Shared state across team members
- **State Versioning**: Backup and recovery capabilities
- **Security**: Encrypted storage with access controls

## 📋 Prerequisites

Before setting up the Azure backend, ensure you have:

1. **Azure CLI** installed and configured

   ```bash
   # Install Azure CLI (macOS)
   brew install azure-cli

   # Login to Azure
   az login

   # Set subscription (if needed)
   az account set --subscription "your-subscription-id"
   ```

2. **Terraform** installed (version >= 1.0)

   ```bash
   # Install Terraform (macOS)
   brew install terraform

   # Verify installation
   terraform version
   ```

3. **Appropriate Azure permissions**
   - Contributor or Owner role on the subscription
   - Ability to create resource groups and storage accounts

## 🚀 Quick Setup

### Option 1: Automated Setup (Recommended)

Use the provided setup script to automatically configure the Azure backend:

```bash
# Make script executable
chmod +x scripts/setup-azure-backend.sh

# Run the setup script
./scripts/setup-azure-backend.sh
```

For Windows PowerShell:

```powershell
# Run the PowerShell setup script
.\scripts\setup-azure-backend.ps1
```

### Option 2: Manual Setup

1. **Create Backend Infrastructure**

   ```bash
   cd terraform/backend
   terraform init
   terraform plan
   terraform apply
   ```

2. **Configure Main Terraform**
   - Copy the storage account details from the backend output
   - Update `terraform/azure/main.tf` with the backend configuration
   - Run `terraform init -reconfigure` in the main terraform directory

## 🗂️ Directory Structure

```
terraform/
├── backend/           # Backend infrastructure setup
│   ├── main.tf       # Backend storage account and container
│   └── variables.tf  # Backend configuration variables
├── azure/            # Main application infrastructure
│   ├── main.tf       # Main Terraform configuration
│   ├── variables.tf  # Application variables
│   └── backend.conf  # Backend configuration (generated)
└── scripts/          # Management scripts
    ├── setup-azure-backend.sh    # Bash setup script
    ├── setup-azure-backend.ps1   # PowerShell setup script
    └── terraform-manage.sh       # Terraform management script
```

## 🔧 Backend Configuration

The Azure backend configuration includes:

```hcl
terraform {
  backend "azurerm" {
    storage_account_name = "tfstate<random-suffix>"
    container_name       = "tfstate"
    key                  = "healthcare-document-center.tfstate"
    resource_group_name  = "terraform-state-rg"
    subscription_id      = "<your-subscription-id>"
  }
}
```

### Backend Resources Created

1. **Resource Group**: `terraform-state-rg`
   - Contains all backend-related resources
   - Separate from application resources

2. **Storage Account**: `tfstate<random-suffix>`
   - Standard LRS (locally redundant storage)
   - HTTPS-only traffic
   - Blob versioning enabled
   - 30-day retention policy

3. **Storage Container**: `tfstate`
   - Private access level
   - Contains Terraform state files

4. **Key Vault**: `kv-tfstate-<random-suffix>`
   - Stores storage account access keys
   - Additional security layer

## 🛠️ Management Commands

Use the provided management script for common operations:

```bash
# Initialize Terraform with backend
./scripts/terraform-manage.sh init

# Plan infrastructure changes
./scripts/terraform-manage.sh plan

# Apply infrastructure changes
./scripts/terraform-manage.sh apply

# Show outputs
./scripts/terraform-manage.sh output

# Manage state
./scripts/terraform-manage.sh state list

# Validate configuration
./scripts/terraform-manage.sh validate

# Format Terraform files
./scripts/terraform-manage.sh fmt

# Show help
./scripts/terraform-manage.sh help
```

## 🔒 Security Considerations

### State File Security

- State files contain sensitive information
- Storage account uses private access only
- HTTPS encryption in transit
- Access keys stored in Key Vault

### Access Control

- Use Azure RBAC for storage account access
- Implement least privilege principles
- Consider using service principals for CI/CD

### Backup and Recovery

- Blob versioning enabled (30-day retention)
- Container soft delete (30-day retention)
- Regular state backups recommended

## 🔄 CI/CD Integration

### GitHub Actions Example

```yaml
name: Terraform

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  terraform:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Terraform
        uses: hashicorp/setup-terraform@v2
        with:
          terraform_version: 1.0.0

      - name: Azure Login
        uses: azure/login@v1
        with:
          creds: ${{ secrets.AZURE_CREDENTIALS }}

      - name: Terraform Init
        run: terraform init
        working-directory: terraform/azure

      - name: Terraform Plan
        run: terraform plan
        working-directory: terraform/azure

      - name: Terraform Apply
        if: github.ref == 'refs/heads/main'
        run: terraform apply -auto-approve
        working-directory: terraform/azure
```

### Azure DevOps Pipeline

```yaml
trigger:
  - main

pool:
  vmImage: 'ubuntu-latest'

variables:
  - group: terraform-vars

steps:
  - task: TerraformInstaller@0
    displayName: 'Install Terraform'
    inputs:
      terraformVersion: '1.0.0'

  - task: AzureCLI@2
    displayName: 'Terraform Init'
    inputs:
      azureSubscription: 'Azure Service Connection'
      scriptType: 'bash'
      scriptLocation: 'inlineScript'
      inlineScript: |
        cd terraform/azure
        terraform init

  - task: AzureCLI@2
    displayName: 'Terraform Plan'
    inputs:
      azureSubscription: 'Azure Service Connection'
      scriptType: 'bash'
      scriptLocation: 'inlineScript'
      inlineScript: |
        cd terraform/azure
        terraform plan

  - task: AzureCLI@2
    displayName: 'Terraform Apply'
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    inputs:
      azureSubscription: 'Azure Service Connection'
      scriptType: 'bash'
      scriptLocation: 'inlineScript'
      inlineScript: |
        cd terraform/azure
        terraform apply -auto-approve
```

## 🧪 Testing and Validation

### Pre-deployment Validation

```bash
# Validate configuration
terraform validate

# Check formatting
terraform fmt -check

# Security scan (if using tools like tfsec)
tfsec .

# Plan and review changes
terraform plan
```

### Post-deployment Verification

```bash
# Verify outputs
terraform output

# Check resource status
az resource list --resource-group healthcare-document-center-rg

# Test Static Web App
curl -I $(terraform output -raw static_web_app_url)
```

## 🔧 Troubleshooting

### Common Issues

1. **Authentication Errors**

   ```bash
   # Re-authenticate with Azure
   az login
   az account set --subscription "your-subscription-id"
   ```

2. **Backend Initialization Fails**

   ```bash
   # Remove backend configuration temporarily
   terraform init

   # Reconfigure with backend
   terraform init -reconfigure
   ```

3. **State Lock Issues**

   ```bash
   # Force unlock (use with caution)
   terraform force-unlock <lock-id>
   ```

4. **Storage Account Access Issues**
   ```bash
   # Check storage account permissions
   az storage account show --name <storage-account> --resource-group terraform-state-rg
   ```

### Debug Commands

```bash
# Enable Terraform debug logging
export TF_LOG=DEBUG
terraform plan

# Check Azure CLI configuration
az account show
az account list-locations
```

## 📚 Additional Resources

- [Terraform Azure Backend Documentation](https://www.terraform.io/docs/language/settings/backends/azurerm.html)
- [Azure Storage Security Guide](https://docs.microsoft.com/en-us/azure/storage/common/storage-security-guide)
- [Terraform Best Practices](https://www.terraform.io/docs/cloud/guides/recommended-practices/index.html)
- [Azure CLI Reference](https://docs.microsoft.com/en-us/cli/azure/)

## 📞 Support

For issues with the backend setup:

1. Check the troubleshooting section above
2. Review Azure CLI and Terraform logs
3. Verify Azure permissions and subscription access
4. Check network connectivity to Azure services

---

**Note**: This backend setup is designed for the Healthcare Document Center project and follows enterprise-grade security and reliability practices.
