#!/bin/bash

# Terraform Management Script for Healthcare Document Center
# This script provides common Terraform operations with Azure backend

set -e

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

# Help function
show_help() {
    echo "Healthcare Document Center - Terraform Management"
    echo "================================================="
    echo ""
    echo "Usage: $0 [COMMAND] [OPTIONS]"
    echo ""
    echo "Commands:"
    echo "  init          Initialize Terraform with Azure backend"
    echo "  plan          Create an execution plan"
    echo "  apply         Apply the configuration"
    echo "  destroy       Destroy the infrastructure"
    echo "  output        Show output values"
    echo "  state         Manage Terraform state"
    echo "  validate      Validate the configuration"
    echo "  fmt           Format Terraform files"
    echo "  help          Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 init                    # Initialize Terraform"
    echo "  $0 plan                    # Create execution plan"
    echo "  $0 apply                   # Apply configuration"
    echo "  $0 output                  # Show outputs"
    echo "  $0 state list              # List state resources"
    echo ""
}

# Check prerequisites
check_prerequisites() {
    # Check if Azure CLI is installed
    if ! command -v az &> /dev/null; then
        print_error "Azure CLI is not installed. Please install it first."
        exit 1
    fi

    # Check if Terraform is installed
    if ! command -v terraform &> /dev/null; then
        print_error "Terraform is not installed. Please install it first."
        exit 1
    fi

    # Check if user is logged in to Azure
    if ! az account show &> /dev/null; then
        print_error "Not logged in to Azure. Please run: az login"
        exit 1
    fi
}

# Navigate to Terraform directory
navigate_to_terraform() {
    SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    TERRAFORM_DIR="$SCRIPT_DIR/../terraform/azure"
    
    if [ ! -d "$TERRAFORM_DIR" ]; then
        print_error "Terraform directory not found: $TERRAFORM_DIR"
        exit 1
    fi
    
    cd "$TERRAFORM_DIR"
    print_status "Working in: $(pwd)"
}

# Initialize Terraform
terraform_init() {
    print_status "Initializing Terraform with Azure backend..."
    
    # Check if backend configuration exists
    if [ -f "backend.conf" ]; then
        print_status "Using backend configuration from backend.conf"
        terraform init -reconfigure -backend-config="backend.conf"
    else
        print_warning "No backend.conf found. Running standard init..."
        print_warning "You may need to run the backend setup script first."
        terraform init -reconfigure
    fi
    
    print_success "Terraform initialized successfully!"
}

# Plan Terraform changes
terraform_plan() {
    print_status "Creating Terraform execution plan..."
    
    # Get current subscription ID
    SUBSCRIPTION_ID=$(az account show --query id -o tsv 2>/dev/null || echo "")
    
    if [ -n "$SUBSCRIPTION_ID" ]; then
        terraform plan -var="subscription_id=$SUBSCRIPTION_ID" "$@"
    else
        terraform plan "$@"
    fi
}

# Apply Terraform changes
terraform_apply() {
    print_status "Applying Terraform configuration..."
    
    # Get current subscription ID
    SUBSCRIPTION_ID=$(az account show --query id -o tsv 2>/dev/null || echo "")
    
    echo ""
    print_warning "This will create/modify Azure resources."
    read -p "Do you want to continue? (y/N): " confirm
    
    if [[ $confirm =~ ^[Yy]$ ]]; then
        if [ -n "$SUBSCRIPTION_ID" ]; then
            terraform apply -var="subscription_id=$SUBSCRIPTION_ID" "$@"
        else
            terraform apply "$@"
        fi
        print_success "Infrastructure deployed successfully!"
        
        # Show important outputs
        echo ""
        print_status "Important outputs:"
        terraform output static_web_app_url 2>/dev/null || echo "Static Web App URL: Not available"
        
    else
        print_warning "Apply cancelled."
    fi
}

# Destroy infrastructure
terraform_destroy() {
    print_error "⚠️  WARNING: This will destroy ALL infrastructure!"
    print_error "This action cannot be undone."
    echo ""
    read -p "Are you sure you want to destroy the infrastructure? (type 'yes' to confirm): " confirm
    
    if [ "$confirm" = "yes" ]; then
        # Get current subscription ID
        SUBSCRIPTION_ID=$(az account show --query id -o tsv 2>/dev/null || echo "")
        
        if [ -n "$SUBSCRIPTION_ID" ]; then
            terraform destroy -var="subscription_id=$SUBSCRIPTION_ID" "$@"
        else
            terraform destroy "$@"
        fi
        print_success "Infrastructure destroyed."
    else
        print_warning "Destroy cancelled."
    fi
}

# Show outputs
terraform_output() {
    print_status "Terraform outputs:"
    terraform output "$@"
}

# Manage state
terraform_state() {
    print_status "Managing Terraform state..."
    terraform state "$@"
}

# Validate configuration
terraform_validate() {
    print_status "Validating Terraform configuration..."
    terraform validate
    print_success "Configuration is valid!"
}

# Format Terraform files
terraform_fmt() {
    print_status "Formatting Terraform files..."
    terraform fmt -recursive
    print_success "Files formatted!"
}

# Main script logic
main() {
    if [ $# -eq 0 ]; then
        show_help
        exit 0
    fi
    
    check_prerequisites
    navigate_to_terraform
    
    case "$1" in
        init)
            shift
            terraform_init "$@"
            ;;
        plan)
            shift
            terraform_plan "$@"
            ;;
        apply)
            shift
            terraform_apply "$@"
            ;;
        destroy)
            shift
            terraform_destroy "$@"
            ;;
        output)
            shift
            terraform_output "$@"
            ;;
        state)
            shift
            terraform_state "$@"
            ;;
        validate)
            shift
            terraform_validate "$@"
            ;;
        fmt)
            shift
            terraform_fmt "$@"
            ;;
        help|--help|-h)
            show_help
            ;;
        *)
            print_error "Unknown command: $1"
            echo ""
            show_help
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
