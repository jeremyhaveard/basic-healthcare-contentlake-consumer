# Healthcare Document Center - Updated Deployment Guide

## Overview

This updated Terraform configuration now includes Azure API Management with proper CORS configuration for your healthcare document center application.

## New Components Added

### Azure API Management

- **API Management Service**: Provides a managed gateway for your healthcare APIs
- **CORS Policy**: Automatically configured to allow requests from your Static Web App
- **Healthcare API**: Configured with test and upload endpoints
- **Subscription Management**: API keys for secure access

### Key Features

- ✅ **Automated CORS Configuration**: No manual Azure portal configuration needed
- ✅ **Dynamic Origin Allowlist**: Automatically includes your Static Web App URL
- ✅ **Development Support**: Includes localhost origins for local development
- ✅ **Secure API Access**: Subscription-based API key management
- ✅ **Infrastructure as Code**: All configuration managed via Terraform

## Deployment Instructions

### Prerequisites

1. Azure CLI installed and authenticated
2. Terraform >= 1.0 installed
3. Your backend service URL ready

### Step 1: Configure Variables

```bash
# Copy the example variables file
cd terraform/azure
cp terraform.tfvars.example terraform.tfvars

# Edit terraform.tfvars with your values
# At minimum, update the healthcare_backend_url
```

### Step 2: Deploy Infrastructure

```bash
# Initialize Terraform (first time only)
terraform init

# Review the planned changes
terraform plan

# Deploy the infrastructure
terraform apply
```

### Step 3: Configure Application Environment

After deployment, Terraform will output environment variables. Configure these in your application:

```bash
# Get the output values
terraform output env_variables
terraform output healthcare_api_endpoint
terraform output api_management_subscription_key
```

### Step 4: Update Application Configuration

Update your environment configuration with the Terraform outputs:

```env
# .env.local or production environment
NEXT_PUBLIC_API_BASE_URL=https://your-api-management.azure-api.net/healthcare
AZURE_API_MANAGEMENT_KEY=your-subscription-key-here
```

## CORS Configuration Details

The Terraform configuration automatically sets up CORS with:

### Allowed Origins

- Your Static Web App URL (dynamically configured)
- `http://localhost:3000` (for local development)
- `http://localhost:3001` (for alternative local setups)

### Allowed Methods

- GET, POST, PUT, DELETE, OPTIONS

### Allowed Headers

- All headers (`*`)

### Example CORS Policy

```xml
<cors allow-credentials="false">
    <allowed-origins>
        <origin>https://your-static-web-app.azurestaticapps.net</origin>
        <origin>http://localhost:3000</origin>
        <origin>http://localhost:3001</origin>
    </allowed-origins>
    <allowed-methods>
        <method>GET</method>
        <method>POST</method>
        <method>PUT</method>
        <method>DELETE</method>
        <method>OPTIONS</method>
    </allowed-methods>
    <allowed-headers>
        <header>*</header>
    </allowed-headers>
</cors>
```

## Resource Outputs

After deployment, the following resources will be available:

### Static Web App

- **URL**: Available in `static_web_app_url` output
- **Deployment Token**: Available in `static_web_app_deployment_token` output (sensitive)

### API Management

- **Gateway URL**: Available in `api_management_gateway_url` output
- **API Endpoint**: Available in `healthcare_api_endpoint` output
- **Subscription Key**: Available in `api_management_subscription_key` output (sensitive)

### Storage Account

- **Name**: Available in `storage_account_name` output
- **Container**: Available in `storage_container_name` output
- **Access Key**: Available in `storage_account_primary_key` output (sensitive)

## Customization Options

### Adding New Allowed Origins

To add new domains to the CORS policy, update the `azurerm_api_management_api_policy` resource in `main.tf`:

```xml
<allowed-origins>
    <origin>https://${azurerm_static_web_app.healthcare_doc_center.default_host_name}</origin>
    <origin>http://localhost:3000</origin>
    <origin>https://your-custom-domain.com</origin>
</allowed-origins>
```

### Updating API Operations

The API is configured with basic test and upload endpoints. To add more operations, update the `import` block in the `azurerm_api_management_api` resource.

### Environment-Specific Configurations

Use Terraform workspaces or different variable files for different environments:

```bash
# Development environment
terraform apply -var-file="dev.tfvars"

# Production environment
terraform apply -var-file="prod.tfvars"
```

## Troubleshooting

### CORS Issues

1. Verify the Static Web App URL in the CORS policy matches your actual domain
2. Check that all required HTTP methods are included
3. Ensure the API Management service is properly deployed

### API Connectivity

1. Test the API Management gateway URL directly
2. Verify the subscription key is correctly configured
3. Check that the backend service URL is accessible

### Terraform Issues

1. Ensure you have proper Azure permissions
2. Verify your Azure CLI authentication
3. Check that resource names don't conflict with existing resources

## Next Steps

1. **Deploy the Infrastructure**: Run `terraform apply` to create all resources
2. **Configure Your App**: Update environment variables with Terraform outputs
3. **Test CORS**: Verify that API calls work from your Static Web App domain
4. **Monitor Usage**: Use Azure Monitor to track API usage and performance

## Security Considerations

- API Management subscription keys are marked as sensitive in Terraform
- Storage account keys are encrypted and access-controlled
- CORS is configured with specific allowed origins (not wildcards)
- All resources use HTTPS/TLS encryption
- Resource access follows Azure security best practices

## Cost Optimization

The configuration uses:

- **API Management Developer Tier**: Lowest cost option for development/testing
- **Static Web Apps Free Tier**: No cost for basic hosting
- **Standard Storage LRS**: Cost-effective storage with local redundancy

For production, consider upgrading to higher tiers based on your requirements.
