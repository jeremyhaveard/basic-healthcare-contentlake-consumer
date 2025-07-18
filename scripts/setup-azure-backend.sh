#!/bin/bash

# Terraform Azure Backend Setup Script
# This script sets up Azure Storage for Terraform remote state management

set -e

echo "🚀 Setting up Terraform Azure Backend..."
echo "========================================="

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Azure CLI is installed
if ! command -v az &> /dev/null; then
    print_error "Azure CLI is not installed. Please install it first:"
    echo "https://docs.microsoft.com/en-us/cli/azure/install-azure-cli"
    exit 1
fi

# Check if Terraform is installed
if ! command -v terraform &> /dev/null; then
    print_error "Terraform is not installed. Please install it first:"
    echo "https://www.terraform.io/downloads.html"
    exit 1
fi

# Check if user is logged in to Azure
print_status "Checking Azure authentication..."
if ! az account show &> /dev/null; then
    print_warning "Not logged in to Azure. Please run: az login"
    exit 1
fi

# Get current subscription info
SUBSCRIPTION_ID=$(az account show --query id -o tsv)
SUBSCRIPTION_NAME=$(az account show --query name -o tsv)

print_success "Using Azure subscription: $SUBSCRIPTION_NAME ($SUBSCRIPTION_ID)"

# Navigate to backend directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/../terraform/backend"

if [ ! -d "$BACKEND_DIR" ]; then
    print_error "Backend directory not found: $BACKEND_DIR"
    exit 1
fi

cd "$BACKEND_DIR"

print_status "Initializing Terraform in backend directory..."
terraform init

print_status "Planning backend infrastructure..."
terraform plan -var="subscription_id=$SUBSCRIPTION_ID"

echo ""
read -p "Do you want to create the backend infrastructure? (y/N): " confirm
if [[ $confirm =~ ^[Yy]$ ]]; then
    print_status "Creating backend infrastructure..."
    terraform apply -var="subscription_id=$SUBSCRIPTION_ID" -auto-approve
    
    print_success "Backend infrastructure created successfully!"
    
    # Get outputs for backend configuration
    STORAGE_ACCOUNT=$(terraform output -raw storage_account_name)
    CONTAINER_NAME=$(terraform output -raw storage_container_name)
    RESOURCE_GROUP=$(terraform output -raw resource_group_name)
    
    print_success "Backend Configuration Details:"
    echo "  Storage Account: $STORAGE_ACCOUNT"
    echo "  Container: $CONTAINER_NAME"
    echo "  Resource Group: $RESOURCE_GROUP"
    echo "  Subscription ID: $SUBSCRIPTION_ID"
    
    # Create backend configuration file
    BACKEND_CONFIG_FILE="$SCRIPT_DIR/../terraform/azure/backend.conf"
    cat > "$BACKEND_CONFIG_FILE" << EOF
storage_account_name = "$STORAGE_ACCOUNT"
container_name       = "$CONTAINER_NAME"
key                  = "healthcare-document-center.tfstate"
resource_group_name  = "$RESOURCE_GROUP"
subscription_id      = "$SUBSCRIPTION_ID"
EOF
    
    print_success "Backend configuration saved to: $BACKEND_CONFIG_FILE"
    
    # Update the main Terraform configuration
    print_status "Updating main Terraform configuration..."
    MAIN_TF_FILE="$SCRIPT_DIR/../terraform/azure/main.tf"
    
    # Create a temporary file with the updated backend configuration
    sed "s|# storage_account_name = \"tfstate<random-suffix>\"|storage_account_name = \"$STORAGE_ACCOUNT\"|g" "$MAIN_TF_FILE" | \
    sed "s|# container_name       = \"tfstate\"|container_name       = \"$CONTAINER_NAME\"|g" | \
    sed "s|# key                  = \"healthcare-document-center.tfstate\"|key                  = \"healthcare-document-center.tfstate\"|g" | \
    sed "s|# resource_group_name  = \"terraform-state-rg\"|resource_group_name  = \"$RESOURCE_GROUP\"|g" | \
    sed "s|# subscription_id      = \"<your-subscription-id>\"|subscription_id      = \"$SUBSCRIPTION_ID\"|g" > "$MAIN_TF_FILE.tmp"
    
    mv "$MAIN_TF_FILE.tmp" "$MAIN_TF_FILE"
    
    print_success "Main Terraform configuration updated!"
    
    echo ""
    print_success "🎉 Azure Backend Setup Complete!"
    echo "=========================================="
    echo ""
    print_status "Next steps:"
    echo "1. cd ../azure"
    echo "2. terraform init -reconfigure"
    echo "3. terraform plan"
    echo "4. terraform apply"
    echo ""
    print_status "Your Terraform state will now be stored securely in Azure Storage!"
    
else
    print_warning "Backend setup cancelled."
fi
