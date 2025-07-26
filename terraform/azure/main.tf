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

  # Azure Backend Configuration
  # Backend configuration provided via GitHub Actions or backend.hcl file
  backend "azurerm" {
    # Configuration will be provided via:
    # - GitHub Actions: -backend-config parameters
    # - Local development: backend.hcl file
  }
}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
}

# Data source to check if resource group already exists
data "azurerm_resource_group" "existing_healthcare_rg" {
  count = var.use_existing_resource_group ? 1 : 0
  name  = var.existing_resource_group_name != "" ? var.existing_resource_group_name : "healthcare-document-center-rg"
}

# Create resource group only if not using existing one
resource "azurerm_resource_group" "healthcare_doc_center" {
  count    = var.use_existing_resource_group ? 0 : 1
  name     = "healthcare-document-center-rg"
  location = var.location
  tags     = var.tags

  lifecycle {
    # Prevent accidental deletion of resource group
    prevent_destroy = true
    # Ignore changes to tags if managed externally
    ignore_changes = [tags]
  }
}

# Local value to reference the correct resource group
locals {
  resource_group_name = var.use_existing_resource_group ? data.azurerm_resource_group.existing_healthcare_rg[0].name : azurerm_resource_group.healthcare_doc_center[0].name
  resource_group_location = var.use_existing_resource_group ? data.azurerm_resource_group.existing_healthcare_rg[0].location : azurerm_resource_group.healthcare_doc_center[0].location
}

# Storage Account for application data (separate from Terraform state)
resource "azurerm_storage_account" "healthcare_docs" {
  name                            = "healthcaredocs${random_string.suffix.result}"
  resource_group_name             = local.resource_group_name
  location                        = local.resource_group_location
  account_tier                    = "Standard"
  account_replication_type        = "LRS"
  enable_https_traffic_only       = true
  min_tls_version                 = "TLS1_2"
  allow_nested_items_to_be_public = false

  # Enable blob versioning and soft delete for data protection
  blob_properties {
    versioning_enabled = true

    delete_retention_policy {
      days = 90 # Longer retention for healthcare data
    }

    container_delete_retention_policy {
      days = 90
    }
  }

  tags = merge(var.tags, {
    purpose = "healthcare-document-storage"
  })
}

# Generate random suffix for storage account uniqueness
resource "random_string" "suffix" {
  length  = 8
  special = false
  upper   = false
}

# Container for healthcare documents
resource "azurerm_storage_container" "healthcare_documents" {
  name                  = "documents"
  storage_account_name  = azurerm_storage_account.healthcare_docs.name
  container_access_type = "private"
}

resource "azurerm_static_web_app" "healthcare_doc_center" {
  name                = "healthcare-document-center"
  resource_group_name = azurerm_resource_group.healthcare_doc_center.name
  location            = azurerm_resource_group.healthcare_doc_center.location
  sku_tier            = "Free"
  sku_size            = "Free"
  tags                = var.tags

  # Add increased timeouts for resource creation and API polling
  timeouts {
    create = "30m"
    read   = "5m"
    update = "30m"
    delete = "30m"
  }
}

# Output the Static Web App deployment token
output "static_web_app_deployment_token" {
  value     = azurerm_static_web_app.healthcare_doc_center.api_key
  sensitive = true
}

# API Management Service for Healthcare API
resource "azurerm_api_management" "healthcare_api" {
  name                = "healthcare-api-${random_string.suffix.result}"
  location            = azurerm_resource_group.healthcare_doc_center.location
  resource_group_name = azurerm_resource_group.healthcare_doc_center.name
  publisher_name      = "Healthcare Document Center"
  publisher_email     = "admin@healthcare-doc-center.com"

  sku_name = "Developer_1"

  tags = merge(var.tags, {
    purpose = "healthcare-api-management"
  })
}

# API Management API for Healthcare Operations
resource "azurerm_api_management_api" "healthcare_operations" {
  name                = "healthcare-operations"
  resource_group_name = azurerm_resource_group.healthcare_doc_center.name
  api_management_name = azurerm_api_management.healthcare_api.name
  revision            = "1"
  display_name        = "Healthcare Operations API"
  path                = "healthcare"
  protocols           = ["https"]

  service_url = var.healthcare_backend_url

  import {
    content_format = "swagger-json"
    content_value = jsonencode({
      swagger = "2.0"
      info = {
        title   = "Healthcare Operations API"
        version = "1.0"
      }
      paths = {
        "/test" = {
          get = {
            operationId = "testConnection"
            responses = {
              "200" = {
                description = "Success"
              }
            }
          }
        }
        "/upload" = {
          post = {
            operationId = "uploadDocument"
            responses = {
              "200" = {
                description = "Success"
              }
            }
          }
        }
      }
    })
  }
}

# CORS Policy for API Management
resource "azurerm_api_management_api_policy" "healthcare_cors" {
  api_name            = azurerm_api_management_api.healthcare_operations.name
  api_management_name = azurerm_api_management.healthcare_api.name
  resource_group_name = azurerm_resource_group.healthcare_doc_center.name

  xml_content = <<XML
<policies>
    <inbound>
        <cors allow-credentials="false">
            <allowed-origins>
                <origin>https://${azurerm_static_web_app.healthcare_doc_center.default_host_name}</origin>
                <origin>http://localhost:3000</origin>
                <origin>http://localhost:3001</origin>
            </allowed-origins>
            <allowed-methods>
                <method>GET</method>
                <method>POST</method>
                <method>PUT</method>
                <method>DELETE</method>
                <method>OPTIONS</method>
            </allowed-methods>
            <allowed-headers>
                <header>*</header>
            </allowed-headers>
            <expose-headers>
                <header>*</header>
            </expose-headers>
        </cors>
        <choose>
            <when condition="@(context.Request.Url.Path.EndsWith("/test"))">
                <return-response>
                    <set-status code="200" reason="OK" />
                    <set-header name="Content-Type" value="application/json" />
                    <set-body>@{
                        return JsonConvert.SerializeObject(new {
                            status = "success",
                            message = "Healthcare API connection successful",
                            timestamp = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ssZ"),
                            service = "Healthcare Document API",
                            version = "1.0.0",
                            environment = "mock"
                        });
                    }</set-body>
                </return-response>
            </when>
            <when condition="@(context.Request.Url.Path.EndsWith("/upload") && context.Request.Method == "POST")">
                <return-response>
                    <set-status code="200" reason="OK" />
                    <set-header name="Content-Type" value="application/json" />
                    <set-body>@{
                        return JsonConvert.SerializeObject(new {
                            status = "success",
                            message = "Document uploaded successfully (mock)",
                            documentId = Guid.NewGuid().ToString(),
                            uploadedAt = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ssZ"),
                            processingStatus = "completed",
                            environment = "mock"
                        });
                    }</set-body>
                </return-response>
            </when>
        </choose>
        <base />
    </inbound>
    <backend>
        <base />
    </backend>
    <outbound>
        <base />
    </outbound>
    <on-error>
        <base />
    </on-error>
</policies>
XML
}

# API Management Product for Healthcare API
resource "azurerm_api_management_product" "healthcare_product" {
  product_id            = "healthcare"
  api_management_name   = azurerm_api_management.healthcare_api.name
  resource_group_name   = azurerm_resource_group.healthcare_doc_center.name
  display_name          = "Healthcare API"
  description           = "API for healthcare document operations"
  subscription_required = true
  approval_required     = false
  published             = true
}

# Associate API with Product
resource "azurerm_api_management_product_api" "healthcare_product_api" {
  api_name            = azurerm_api_management_api.healthcare_operations.name
  product_id          = azurerm_api_management_product.healthcare_product.product_id
  api_management_name = azurerm_api_management.healthcare_api.name
  resource_group_name = azurerm_resource_group.healthcare_doc_center.name
}

# API Management Subscription
resource "azurerm_api_management_subscription" "healthcare_subscription" {
  api_management_name = azurerm_api_management.healthcare_api.name
  resource_group_name = azurerm_resource_group.healthcare_doc_center.name
  product_id          = azurerm_api_management_product.healthcare_product.id
  display_name        = "Healthcare API Subscription"
  state               = "active"
}

# Output the Static Web App URL
output "static_web_app_url" {
  value = "https://${azurerm_static_web_app.healthcare_doc_center.default_host_name}"
}

# Output storage account information for application configuration
output "storage_account_name" {
  description = "Name of the Azure Storage Account for healthcare documents"
  value       = azurerm_storage_account.healthcare_docs.name
}

output "storage_account_primary_key" {
  description = "Primary access key for the storage account"
  value       = azurerm_storage_account.healthcare_docs.primary_access_key
  sensitive   = true
}

output "storage_container_name" {
  description = "Name of the storage container for documents"
  value       = azurerm_storage_container.healthcare_documents.name
}

output "resource_group_name" {
  description = "Name of the main resource group"
  value       = azurerm_resource_group.healthcare_doc_center.name
}

# Environment variables for the application
output "env_variables" {
  description = "Environment variables to configure in the Static Web App"
  value = {
    NEXT_PUBLIC_AZURE_STORAGE_ACCOUNT = azurerm_storage_account.healthcare_docs.name
    NEXT_PUBLIC_AZURE_CONTAINER_NAME  = azurerm_storage_container.healthcare_documents.name
    AZURE_STORAGE_ACCESS_KEY          = azurerm_storage_account.healthcare_docs.primary_access_key
    NEXT_PUBLIC_API_BASE_URL          = "https://${azurerm_api_management.healthcare_api.gateway_url}/healthcare"
    AZURE_API_MANAGEMENT_KEY          = azurerm_api_management_subscription.healthcare_subscription.primary_key
  }
  sensitive = true
}

# API Management Outputs
output "api_management_name" {
  description = "Name of the API Management service"
  value       = azurerm_api_management.healthcare_api.name
}

output "api_management_gateway_url" {
  description = "Gateway URL of the API Management service"
  value       = azurerm_api_management.healthcare_api.gateway_url
}

output "api_management_subscription_key" {
  description = "Primary subscription key for the API Management service"
  value       = azurerm_api_management_subscription.healthcare_subscription.primary_key
  sensitive   = true
}

output "healthcare_api_endpoint" {
  description = "Full endpoint URL for the Healthcare API"
  value       = "https://${azurerm_api_management.healthcare_api.gateway_url}/healthcare"
}
