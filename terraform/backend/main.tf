# Terraform Backend Infrastructure for Azure
# This configuration creates the Azure Storage Account and Container for storing Terraform state
# Run this FIRST before applying the main infrastructure

terraform {
  required_version = ">= 1.0"
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.0"
    }
  }
}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
}

# Generate a random suffix for globally unique storage account name
resource "random_string" "storage_suffix" {
  length  = 8
  special = false
  upper   = false
}

# Resource group for Terraform state management
resource "azurerm_resource_group" "terraform_state" {
  name     = "terraform-state-rg"
  location = var.location
  tags = {
    purpose     = "terraform-state-management"
    environment = "shared"
    managed_by  = "terraform"
  }
}

# Storage account for Terraform state
resource "azurerm_storage_account" "terraform_state" {
  name                            = "tfstate${random_string.storage_suffix.result}"
  resource_group_name             = azurerm_resource_group.terraform_state.name
  location                        = azurerm_resource_group.terraform_state.location
  account_tier                    = "Standard"
  account_replication_type        = "LRS" # Local redundancy for cost efficiency
  enable_https_traffic_only       = true
  min_tls_version                 = "TLS1_2"
  allow_nested_items_to_be_public = false

  # Enable versioning for state file backup
  blob_properties {
    versioning_enabled = true

    delete_retention_policy {
      days = 30
    }

    container_delete_retention_policy {
      days = 30
    }
  }

  tags = {
    purpose     = "terraform-state-storage"
    environment = "shared"
    managed_by  = "terraform"
  }
}

# Storage container for Terraform state files
resource "azurerm_storage_container" "terraform_state" {
  name                  = "tfstate"
  storage_account_name  = azurerm_storage_account.terraform_state.name
  container_access_type = "private"
}

# Key Vault for storing sensitive Terraform state access keys (optional but recommended)
resource "azurerm_key_vault" "terraform_state" {
  name                       = "kv-tfstate-${random_string.storage_suffix.result}"
  location                   = azurerm_resource_group.terraform_state.location
  resource_group_name        = azurerm_resource_group.terraform_state.name
  tenant_id                  = data.azurerm_client_config.current.tenant_id
  sku_name                   = "standard"
  soft_delete_retention_days = 7
  purge_protection_enabled   = false

  access_policy {
    tenant_id = data.azurerm_client_config.current.tenant_id
    object_id = data.azurerm_client_config.current.object_id

    secret_permissions = [
      "Get",
      "List",
      "Set",
      "Delete",
      "Purge"
    ]
  }

  tags = {
    purpose     = "terraform-state-secrets"
    environment = "shared"
    managed_by  = "terraform"
  }
}

# Store storage account access key in Key Vault
resource "azurerm_key_vault_secret" "storage_account_key" {
  name         = "terraform-state-storage-key"
  value        = azurerm_storage_account.terraform_state.primary_access_key
  key_vault_id = azurerm_key_vault.terraform_state.id

  tags = {
    purpose = "terraform-state-access"
  }
}

# Get current Azure configuration
data "azurerm_client_config" "current" {}

# Outputs for backend configuration
output "storage_account_name" {
  description = "Name of the storage account for Terraform state"
  value       = azurerm_storage_account.terraform_state.name
}

output "storage_container_name" {
  description = "Name of the storage container for Terraform state"
  value       = azurerm_storage_container.terraform_state.name
}

output "resource_group_name" {
  description = "Name of the resource group containing the storage account"
  value       = azurerm_resource_group.terraform_state.name
}

output "storage_account_key" {
  description = "Primary access key for the storage account (sensitive)"
  value       = azurerm_storage_account.terraform_state.primary_access_key
  sensitive   = true
}

output "key_vault_name" {
  description = "Name of the Key Vault storing secrets"
  value       = azurerm_key_vault.terraform_state.name
}

output "backend_config" {
  description = "Backend configuration for main Terraform files"
  value = {
    storage_account_name = azurerm_storage_account.terraform_state.name
    container_name       = azurerm_storage_container.terraform_state.name
    resource_group_name  = azurerm_resource_group.terraform_state.name
    subscription_id      = data.azurerm_client_config.current.subscription_id
  }
}

# Instructions output
output "next_steps" {
  description = "Instructions for setting up the backend in main Terraform configuration"
  value       = <<-EOT
    
    🎯 NEXT STEPS TO CONFIGURE TERRAFORM BACKEND:
    
    1. Copy the backend configuration to your main Terraform files:
       
       terraform {
         backend "azurerm" {
           storage_account_name = "${azurerm_storage_account.terraform_state.name}"
           container_name       = "${azurerm_storage_container.terraform_state.name}"
           key                  = "healthcare-document-center.tfstate"
           resource_group_name  = "${azurerm_resource_group.terraform_state.name}"
           subscription_id      = "${data.azurerm_client_config.current.subscription_id}"
         }
       }
    
    2. Initialize the backend in your main Terraform directory:
       cd ../
       terraform init -reconfigure
    
    3. Migrate existing state (if any):
       terraform init -migrate-state
    
    4. Store the storage account key securely:
       Storage Account: ${azurerm_storage_account.terraform_state.name}
       Key Vault: ${azurerm_key_vault.terraform_state.name}
    
    ✅ Your Terraform state will now be stored securely in Azure!
    
  EOT
}
