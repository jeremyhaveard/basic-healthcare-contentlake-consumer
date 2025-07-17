provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
}

resource "azurerm_resource_group" "healthcare_doc_center" {
  name     = "healthcare-document-center-rg"
  location = var.location
  tags     = var.tags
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

# Output the Static Web App URL
output "static_web_app_url" {
  value = "https://${azurerm_static_web_app.healthcare_doc_center.default_host_name}"
}
