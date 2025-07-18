# Terraform Azure Backend Setup Script (PowerShell)
# This script sets up Azure Storage for Terraform remote state management

param(
    [string]$SubscriptionId = $null,
    [switch]$Help
)

# Color functions for output
function Write-Status { param($Message) Write-Host "[INFO] $Message" -ForegroundColor Blue }
function Write-Success { param($Message) Write-Host "[SUCCESS] $Message" -ForegroundColor Green }
function Write-Warning { param($Message) Write-Host "[WARNING] $Message" -ForegroundColor Yellow }
function Write-Error { param($Message) Write-Host "[ERROR] $Message" -ForegroundColor Red }

function Show-Help {
    Write-Host "Terraform Azure Backend Setup" -ForegroundColor Cyan
    Write-Host "=============================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "This script sets up Azure Storage for Terraform remote state management."
    Write-Host ""
    Write-Host "Usage:"
    Write-Host "  .\setup-azure-backend.ps1 [-SubscriptionId <id>] [-Help]"
    Write-Host ""
    Write-Host "Parameters:"
    Write-Host "  -SubscriptionId    Azure subscription ID (optional, will use current if not specified)"
    Write-Host "  -Help             Show this help message"
    Write-Host ""
    Write-Host "Prerequisites:"
    Write-Host "  - Azure CLI installed and logged in (az login)"
    Write-Host "  - Terraform installed"
    Write-Host ""
}

if ($Help) {
    Show-Help
    exit 0
}

Write-Host "🚀 Setting up Terraform Azure Backend..." -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

# Check if Azure CLI is installed
try {
    $null = Get-Command az -ErrorAction Stop
} catch {
    Write-Error "Azure CLI is not installed. Please install it first:"
    Write-Host "https://docs.microsoft.com/en-us/cli/azure/install-azure-cli"
    exit 1
}

# Check if Terraform is installed
try {
    $null = Get-Command terraform -ErrorAction Stop
} catch {
    Write-Error "Terraform is not installed. Please install it first:"
    Write-Host "https://www.terraform.io/downloads.html"
    exit 1
}

# Check if user is logged in to Azure
Write-Status "Checking Azure authentication..."
try {
    $accountInfo = az account show --output json | ConvertFrom-Json
    if (-not $accountInfo) {
        Write-Error "Not logged in to Azure. Please run: az login"
        exit 1
    }
} catch {
    Write-Error "Not logged in to Azure. Please run: az login"
    exit 1
}

# Use provided subscription ID or get current one
if (-not $SubscriptionId) {
    $SubscriptionId = $accountInfo.id
}

$SubscriptionName = $accountInfo.name
Write-Success "Using Azure subscription: $SubscriptionName ($SubscriptionId)"

# Navigate to backend directory
$ScriptDir = Split-Path -Parent $PSCommandPath
$BackendDir = Join-Path $ScriptDir "..\terraform\backend"

if (-not (Test-Path $BackendDir)) {
    Write-Error "Backend directory not found: $BackendDir"
    exit 1
}

Set-Location $BackendDir

Write-Status "Initializing Terraform in backend directory..."
terraform init

Write-Status "Planning backend infrastructure..."
terraform plan -var="subscription_id=$SubscriptionId"

Write-Host ""
$confirm = Read-Host "Do you want to create the backend infrastructure? (y/N)"
if ($confirm -match "^[Yy]$") {
    Write-Status "Creating backend infrastructure..."
    terraform apply -var="subscription_id=$SubscriptionId" -auto-approve
    
    Write-Success "Backend infrastructure created successfully!"
    
    # Get outputs for backend configuration
    $StorageAccount = terraform output -raw storage_account_name
    $ContainerName = terraform output -raw storage_container_name
    $ResourceGroup = terraform output -raw resource_group_name
    
    Write-Success "Backend Configuration Details:"
    Write-Host "  Storage Account: $StorageAccount"
    Write-Host "  Container: $ContainerName"
    Write-Host "  Resource Group: $ResourceGroup"
    Write-Host "  Subscription ID: $SubscriptionId"
    
    # Create backend configuration file
    $BackendConfigFile = Join-Path $ScriptDir "..\terraform\azure\backend.conf"
    $BackendConfig = @"
storage_account_name = "$StorageAccount"
container_name       = "$ContainerName"
key                  = "healthcare-document-center.tfstate"
resource_group_name  = "$ResourceGroup"
subscription_id      = "$SubscriptionId"
"@
    
    Set-Content -Path $BackendConfigFile -Value $BackendConfig
    Write-Success "Backend configuration saved to: $BackendConfigFile"
    
    # Update the main Terraform configuration
    Write-Status "Updating main Terraform configuration..."
    $MainTfFile = Join-Path $ScriptDir "..\terraform\azure\main.tf"
    
    $content = Get-Content $MainTfFile -Raw
    $content = $content -replace '# storage_account_name = "tfstate<random-suffix>"', "storage_account_name = `"$StorageAccount`""
    $content = $content -replace '# container_name       = "tfstate"', "container_name       = `"$ContainerName`""
    $content = $content -replace '# key                  = "healthcare-document-center.tfstate"', 'key                  = "healthcare-document-center.tfstate"'
    $content = $content -replace '# resource_group_name  = "terraform-state-rg"', "resource_group_name  = `"$ResourceGroup`""
    $content = $content -replace '# subscription_id      = "<your-subscription-id>"', "subscription_id      = `"$SubscriptionId`""
    
    Set-Content -Path $MainTfFile -Value $content
    Write-Success "Main Terraform configuration updated!"
    
    Write-Host ""
    Write-Success "🎉 Azure Backend Setup Complete!" -ForegroundColor Green
    Write-Host "=========================================="
    Write-Host ""
    Write-Status "Next steps:"
    Write-Host "1. cd ..\azure"
    Write-Host "2. terraform init -reconfigure"
    Write-Host "3. terraform plan"
    Write-Host "4. terraform apply"
    Write-Host ""
    Write-Status "Your Terraform state will now be stored securely in Azure Storage!"
    
} else {
    Write-Warning "Backend setup cancelled."
}
