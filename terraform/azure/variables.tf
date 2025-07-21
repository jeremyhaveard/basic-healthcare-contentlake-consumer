variable "subscription_id" {
  description = "The Azure subscription ID where resources will be created"
  type        = string
  default     = null # Will be populated from environment variables or Azure CLI authentication
}

variable "location" {
  description = "The Azure region where resources will be created"
  type        = string
  default     = "eastus2" # Changed from eastus to eastus2 which is supported for Static Web Apps
}

variable "tags" {
  description = "Tags to apply to all resources"
  type        = map(string)
  default = {
    environment = "production"
    application = "healthcare-document-center"
    managed_by  = "terraform"
  }
}

variable "healthcare_backend_url" {
  description = "The backend service URL for the healthcare API"
  type        = string
  default     = "https://api.healthcare-backend.com" # Replace with your actual backend service URL
}
