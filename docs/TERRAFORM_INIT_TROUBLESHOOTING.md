# Terraform Init Troubleshooting Guide

## Common Issues and Solutions

### 1. **Slow Provider Downloads**

**Problem**: Each run downloads providers from scratch

```
Initializing provider plugins...
- Finding hashicorp/azurerm versions matching "~> 3.0"...
- Installing hashicorp/azurerm v3.80.0...
```

**Solution**: ✅ **Already implemented** - Plugin caching

- GitHub Actions cache stores providers between runs
- 80-90% faster on subsequent runs

### 2. **Backend Connectivity Issues**

**Problem**: Timeout connecting to Azure Storage backend

```
Error: Failed to get existing workspaces: storage account not found
```

**Solutions**:

```bash
# Verify backend configuration
terraform init -backend-config="debug=true"

# Check Azure authentication
az storage account show --name <storage-account> --resource-group <rg>

# Validate storage account access
az storage container list --account-name <storage-account>
```

### 3. **Module Download Delays**

**Problem**: External modules downloading slowly

```
Downloading git::https://github.com/...
```

**Solutions**:

- Use local modules when possible
- Pin module versions: `source = "git::https://github.com/example/module.git?ref=v1.0.0"`
- Consider vendoring critical modules

### 4. **Provider Version Conflicts**

**Problem**: Terraform upgrading providers unnecessarily

```
Upgrading modules and providers...
```

**Solution**: ✅ **Already implemented** - `upgrade=false` flag

```bash
terraform init -upgrade=false
```

### 5. **Network Latency**

**Problem**: Slow downloads due to geographic distance

**Solutions**:

- Use same Azure region as GitHub Actions runners (typically East US)
- Consider self-hosted runners in your Azure region
- Implement provider binary caching

## Performance Monitoring

### Check Init Performance

```bash
# Time the init process
time terraform init

# Enable debug logging
TF_LOG=DEBUG terraform init 2>&1 | grep -E "(Downloading|Installing|Cache)"
```

### Validate Cache Effectiveness

```bash
# Check cache directory
ls -la ~/.terraform.d/plugin-cache/

# Verify cache configuration
cat ~/.terraformrc
```

### Monitor GitHub Actions

1. Go to Actions tab in your repository
2. Select a workflow run
3. Expand "Terraform Init" step
4. Look for cache hit/miss messages:
   ```
   Cache restored from key: terraform-Linux-abc123
   Cache saved with key: terraform-Linux-def456
   ```

## Expected Performance Benchmarks

| Scenario                 | Before Optimization | After Optimization |
| ------------------------ | ------------------- | ------------------ |
| Fresh install (no cache) | 3-5 minutes         | 1-2 minutes        |
| Cache hit                | 3-5 minutes         | 10-30 seconds      |
| Provider updates         | 5-8 minutes         | 2-3 minutes        |
| Module updates           | 2-4 minutes         | 30-60 seconds      |

## Advanced Optimizations

### 1. Provider Binary Cache

```hcl
# terraform/providers.tf
terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "= 3.80.0"  # Exact version for better caching
    }
  }
}
```

### 2. Module Vendoring

```bash
# Download modules locally for faster access
terraform get -update
git add .terraform/modules/
```

### 3. Custom Runner with Pre-installed Tools

```yaml
# Use self-hosted runner with pre-cached providers
runs-on: [self-hosted, terraform-optimized]
```

## Emergency Workarounds

If init is still extremely slow:

### 1. Skip Unnecessary Steps

```yaml
# Skip init on documentation-only changes
- name: Terraform Init
  if: contains(github.event.head_commit.message, '[skip-terraform]') == false
```

### 2. Parallel Workflows

```yaml
# Split infrastructure into smaller, parallel deploys
strategy:
  matrix:
    component: [networking, compute, storage]
```

### 3. Terraform Cloud Backend

```hcl
# Use Terraform Cloud for remote operations
terraform {
  cloud {
    organization = "your-org"
    workspaces {
      name = "healthcare-infra"
    }
  }
}
```

## Getting Help

If issues persist:

1. **Check GitHub Actions logs** for specific error messages
2. **Enable debug logging**: `TF_LOG=DEBUG terraform init`
3. **Validate Azure connectivity**: Run `az account show`
4. **Test locally**: Reproduce the issue on your local machine
5. **Review provider documentation** for known issues

## Performance Validation

Run this script to validate your optimizations:

```bash
./scripts/validate-project.sh
```

Look for: ✅ **"Terraform performance optimizations detected"**
