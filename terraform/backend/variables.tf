variable "subscription_id" {
  description = "The Azure subscription ID where the Terraform state storage will be created"
  type        = string
  default     = null # Will be populated from environment variables or Azure CLI authentication
}

variable "location" {
  description = "The Azure region where the Terraform state storage will be created"
  type        = string
  default     = "eastus2"

  validation {
    condition = contains([
      "eastus", "eastus2", "westus", "westus2", "westus3",
      "centralus", "northcentralus", "southcentralus",
      "westcentralus", "canadacentral", "canadaeast",
      "brazilsouth", "northeurope", "westeurope",
      "uksouth", "ukwest", "francecentral", "germanywestcentral",
      "norwayeast", "switzerlandnorth", "uaenorth",
      "southafricanorth", "australiaeast", "australiasoutheast",
      "australiacentral", "japaneast", "japanwest",
      "koreacentral", "koreasouth", "southeastasia",
      "eastasia", "centralindia", "southindia", "westindia"
    ], var.location)
    error_message = "The location must be a valid Azure region."
  }
}

variable "environment" {
  description = "Environment name (e.g., dev, staging, prod)"
  type        = string
  default     = "shared"

  validation {
    condition     = contains(["dev", "staging", "prod", "shared"], var.environment)
    error_message = "Environment must be one of: dev, staging, prod, shared."
  }
}
