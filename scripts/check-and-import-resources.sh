#!/bin/bash
# check-and-import-resources.sh
# A simple script to check if Azure resources exist and import them into Terraform

# Color codes for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Get subscription ID from Azure CLI
echo -e "${YELLOW}Checking your Azure login status...${NC}"
SUBSCRIPTION_ID=$(az account show --query id -o tsv 2>/dev/null)

if [ -z "$SUBSCRIPTION_ID" ]; then
  echo -e "${RED}Error: Not logged into Azure. Please run 'az login' first.${NC}"
  exit 1
else
  echo -e "${GREEN}Successfully authenticated with Azure! Using subscription: $SUBSCRIPTION_ID${NC}"
fi

# Check for resource group
echo -e "\n${YELLOW}Checking if resource group exists...${NC}"
RESOURCE_GROUP=$(az group show --name healthcare-document-center-rg --query id -o tsv 2>/dev/null)

if [ -z "$RESOURCE_GROUP" ]; then
  echo -e "${RED}Resource group 'healthcare-document-center-rg' does not exist.${NC}"
  echo "Please create it manually in the Azure Portal or through Terraform."
else
  echo -e "${GREEN}Resource group exists: $RESOURCE_GROUP${NC}"
fi

# Check for static web app
echo -e "\n${YELLOW}Checking if Static Web App exists...${NC}"
STATIC_WEB_APP=$(az staticwebapp list --resource-group healthcare-document-center-rg --query "[?name=='healthcare-document-center'].id" -o tsv 2>/dev/null)

if [ -z "$STATIC_WEB_APP" ]; then
  echo -e "${RED}Static Web App 'healthcare-document-center' does not exist.${NC}"
  echo "Please create it manually in the Azure Portal or through Terraform."
else
  echo -e "${GREEN}Static Web App exists: $STATIC_WEB_APP${NC}"
  
  # Get the app URL
  URL=$(az staticwebapp show --name healthcare-document-center --resource-group healthcare-document-center-rg --query "defaultHostname" -o tsv 2>/dev/null)
  if [ -n "$URL" ]; then
    echo -e "${GREEN}Deployment URL: https://$URL${NC}"
  fi
fi

# Check if we should import resources
if [ -n "$RESOURCE_GROUP" ] || [ -n "$STATIC_WEB_APP" ]; then
  echo -e "\n${YELLOW}Would you like to import these resources into Terraform? (y/n)${NC}"
  read -r IMPORT_RESOURCES
  
  if [[ $IMPORT_RESOURCES == "y" || $IMPORT_RESOURCES == "Y" ]]; then
    echo -e "\n${YELLOW}Importing resources into Terraform...${NC}"
    
    # Check if we're in the right directory
    if [ ! -f "./terraform/azure/main.tf" ]; then
      echo -e "${RED}Error: main.tf not found in ./terraform/azure/${NC}"
      echo "Please run this script from the project root directory."
      exit 1
    fi
    
    # Initialize Terraform
    cd terraform/azure || exit 1
    echo -e "\n${YELLOW}Initializing Terraform...${NC}"
    terraform init
    
    # Import resource group if it exists
    if [ -n "$RESOURCE_GROUP" ]; then
      echo -e "\n${YELLOW}Importing resource group...${NC}"
      terraform import -var="subscription_id=$SUBSCRIPTION_ID" azurerm_resource_group.healthcare_doc_center "/subscriptions/$SUBSCRIPTION_ID/resourceGroups/healthcare-document-center-rg"
    fi
    
    # Import static web app if it exists
    if [ -n "$STATIC_WEB_APP" ]; then
      echo -e "\n${YELLOW}Importing static web app...${NC}"
      terraform import -var="subscription_id=$SUBSCRIPTION_ID" azurerm_static_web_app.healthcare_doc_center "/subscriptions/$SUBSCRIPTION_ID/resourceGroups/healthcare-document-center-rg/providers/Microsoft.Web/staticSites/healthcare-document-center"
    fi
    
    # Run terraform plan to verify imports
    echo -e "\n${YELLOW}Running terraform plan to verify imports...${NC}"
    terraform plan -var="subscription_id=$SUBSCRIPTION_ID"
    
    cd ../.. || exit 1
    echo -e "\n${GREEN}Import process completed. See output above for any issues.${NC}"
  else
    echo -e "\n${YELLOW}Skipping import process.${NC}"
  fi
fi

echo -e "\n${GREEN}Resource check completed!${NC}"
