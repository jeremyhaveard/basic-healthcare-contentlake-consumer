# Import blocks for existing resources
# This file handles importing existing Azure resources into Terraform state

# Import existing resource group if it exists
# Uncomment and modify the resource ID as needed
# import {
#   to = azurerm_resource_group.healthcare_doc_center
#   id = "/subscriptions/82ba81d8-2ee1-4c98-87ce-dc378bef4592/resourceGroups/healthcare-document-center-rg"
# }

# Import existing storage account if it exists
# import {
#   to = azurerm_storage_account.healthcare_docs
#   id = "/subscriptions/82ba81d8-2ee1-4c98-87ce-dc378bef4592/resourceGroups/healthcare-document-center-rg/providers/Microsoft.Storage/storageAccounts/EXISTING_STORAGE_ACCOUNT_NAME"
# }

# Import existing static web app if it exists
# import {
#   to = azurerm_static_web_app.healthcare_doc_center
#   id = "/subscriptions/82ba81d8-2ee1-4c98-87ce-dc378bef4592/resourceGroups/healthcare-document-center-rg/providers/Microsoft.Web/staticSites/healthcare-document-center"
# }
