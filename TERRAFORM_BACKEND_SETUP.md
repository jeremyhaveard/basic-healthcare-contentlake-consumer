# Terraform Backend Setup Instructions

## 🚀 Quick Fix for GitHub Actions Issue

The GitHub Actions are stuck because they're missing required backend configuration secrets. Here's how to fix it:

### **Step 1: Set up GitHub Secrets**

You need to add these secrets to your GitHub repository:

1. Go to your GitHub repository
2. Navigate to **Settings** → **Secrets and variables** → **Actions**
3. Add these **Repository secrets**:

```
TF_BACKEND_STORAGE_ACCOUNT=tfstate<random-suffix>
TF_BACKEND_CONTAINER_NAME=tfstate
TF_BACKEND_KEY=healthcare-document-center.tfstate
TF_BACKEND_RESOURCE_GROUP=terraform-state-rg
```

### **Step 2: Option A - If you have an existing backend**

If you already have a Terraform state storage account, get these values:

```bash
# Find your storage account
az storage account list --query "[?contains(name, 'tfstate')].{name:name, resourceGroup:resourceGroup}" --output table

# Use those values in the GitHub secrets above
```

### **Step 2: Option B - Create a new backend**

If you need to create the backend storage first:

```bash
# 1. First, set up the backend infrastructure
cd terraform/backend
terraform init
terraform plan -var="subscription_id=YOUR_SUBSCRIPTION_ID"
terraform apply

# 2. Get the outputs
terraform output storage_account_name
terraform output container_name
terraform output resource_group_name

# 3. Use these values in your GitHub secrets
```

### **Step 3: Set Required GitHub Secrets**

Based on whether you used Option A or B, set these secrets in GitHub:

- `TF_BACKEND_STORAGE_ACCOUNT`: The storage account name (e.g., `tfstateabc12345`)
- `TF_BACKEND_CONTAINER_NAME`: Usually `tfstate`
- `TF_BACKEND_KEY`: `healthcare-document-center.tfstate`
- `TF_BACKEND_RESOURCE_GROUP`: Usually `terraform-state-rg`
- `AZURE_SUBSCRIPTION_ID`: Your Azure subscription ID
- `AZURE_CLIENT_ID`: Service principal client ID
- `AZURE_TENANT_ID`: Azure tenant ID

### **Step 4: Re-run the GitHub Actions**

Once the secrets are set, re-run the failed GitHub Actions workflow.

## 🔍 **Debugging the Current Issue**

The current error means one of these secrets is missing or empty:
- `TF_BACKEND_STORAGE_ACCOUNT`
- `TF_BACKEND_CONTAINER_NAME` 
- `TF_BACKEND_KEY`
- `TF_BACKEND_RESOURCE_GROUP`

The updated GitHub Actions workflow will now check for these and give you a clear error message about which one is missing.

## 🏃‍♂️ **Quick Solution for Right Now**

If you just want to get unblocked immediately, you can:

1. **Disable the backend temporarily** by commenting out the `backend "azurerm"` block in `terraform/azure/main.tf`
2. **Re-run the workflow** - this will use local state (not recommended for production)
3. **Set up proper backend later** using the steps above

```hcl
# Comment this out temporarily
# backend "azurerm" {
#   # Configuration will be provided via:
#   # - GitHub Actions: -backend-config parameters
#   # - Local development: backend.hcl file
# }
```
