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
