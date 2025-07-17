#!/bin/bash
# verify-and-import-resources.sh
# This script checks if Azure resources exist and imports them into Terraform state if needed

# Set colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${YELLOW}====== Azure Static Web App Verification Tool ======${NC}"
echo "This script will check for existing resources and import them into Terraform state if needed."
echo ""

# Get subscription ID
echo "Checking Azure login status..."
SUBSCRIPTION_ID=$(az account show --query id -o tsv 2>/dev/null)

if [ -z "$SUBSCRIPTION_ID" ]; then
  echo -e "${RED}Error: Not logged into Azure. Please run 'az login' first.${NC}"
  exit 1
else
  echo -e "${GREEN}Successfully logged into Azure subscription: $SUBSCRIPTION_ID${NC}"
fi

# Check for resource group
echo "Checking for resource group..."
RESOURCE_GROUP=$(az group show --name healthcare-document-center-rg --query id -o tsv 2>/dev/null)

if [ -z "$RESOURCE_GROUP" ]; then
  echo -e "${YELLOW}Resource group 'healthcare-document-center-rg' not found.${NC}"
  echo "It will be created during Terraform apply."
else
  echo -e "${GREEN}Found existing resource group: $RESOURCE_GROUP${NC}"
  
  # Prompt for import
  read -p "Would you like to import this resource group into Terraform state? (y/n): " IMPORT_RG
  
  if [[ $IMPORT_RG == "y" || $IMPORT_RG == "Y" ]]; then
    echo "Importing resource group into Terraform state..."
    cd terraform/azure 2>/dev/null
    if [ $? -ne 0 ]; then
      echo -e "${RED}Error: Could not navigate to terraform/azure directory. Please run this script from the project root.${NC}"
      exit 1
    fi
    terraform init
    terraform import -var="subscription_id=$SUBSCRIPTION_ID" azurerm_resource_group.healthcare_doc_center "/subscriptions/$SUBSCRIPTION_ID/resourceGroups/healthcare-document-center-rg" || echo -e "${RED}Import failed. You might need to run Terraform apply first or check for errors.${NC}"
    cd ../..
  fi
fi

# Check for static web app
echo "Checking for static web app..."
STATIC_WEB_APP=$(az staticwebapp list --resource-group healthcare-document-center-rg --query "[?name=='healthcare-document-center'].id" -o tsv 2>/dev/null)

if [ -z "$STATIC_WEB_APP" ]; then
  echo -e "${YELLOW}Static web app 'healthcare-document-center' not found.${NC}"
  echo "It will be created during Terraform apply."
else
  echo -e "${GREEN}Found existing static web app: $STATIC_WEB_APP${NC}"
  
  # Prompt for import
  read -p "Would you like to import this static web app into Terraform state? (y/n): " IMPORT_SWA
  
  if [[ $IMPORT_SWA == "y" || $IMPORT_SWA == "Y" ]]; then
    echo "Importing static web app into Terraform state..."
    cd terraform/azure 2>/dev/null
    if [ $? -ne 0 ]; then
      echo -e "${RED}Error: Could not navigate to terraform/azure directory. Please run this script from the project root.${NC}"
      exit 1
    fi
    terraform init
    terraform import -var="subscription_id=$SUBSCRIPTION_ID" azurerm_static_web_app.healthcare_doc_center "/subscriptions/$SUBSCRIPTION_ID/resourceGroups/healthcare-document-center-rg/providers/Microsoft.Web/staticSites/healthcare-document-center" || echo -e "${RED}Import failed. You might need to run Terraform apply first or check for errors.${NC}"
    cd ../..
  fi
  
  # Check and display the URL
  URL=$(az staticwebapp show --name healthcare-document-center --resource-group healthcare-document-center-rg --query "defaultHostname" -o tsv 2>/dev/null)
  if [ -n "$URL" ]; then
    echo -e "${GREEN}Deployment URL: https://$URL${NC}"
  fi
fi

echo -e "${YELLOW}====== Verification Complete ======${NC}"
echo "If resources exist but are not in Terraform state, you can manually import them:"
echo "cd terraform/azure"
echo "terraform init"
echo "terraform import -var=\"subscription_id=$SUBSCRIPTION_ID\" azurerm_resource_group.healthcare_doc_center \"/subscriptions/$SUBSCRIPTION_ID/resourceGroups/healthcare-document-center-rg\""
echo "terraform import -var=\"subscription_id=$SUBSCRIPTION_ID\" azurerm_static_web_app.healthcare_doc_center \"/subscriptions/$SUBSCRIPTION_ID/resourceGroups/healthcare-document-center-rg/providers/Microsoft.Web/staticSites/healthcare-document-center\""
