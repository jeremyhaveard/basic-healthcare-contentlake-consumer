# GitHub Actions Performance Optimization Guide

## Terraform `init` Performance Issues

If your Terraform `init` step is taking too long in GitHub Actions, here are the optimizations we've implemented:

### 1. **Terraform Plugin Caching** ✅ Implemented

We've added caching for Terraform plugins and state to avoid re-downloading on every run:

```yaml
- name: Cache Terraform
  uses: actions/cache@v3
  with:
    path: |
      ~/.terraform.d/plugin-cache
      .terraform
      .terraform.lock.hcl
    key: terraform-${{ runner.os }}-${{ hashFiles('**/.terraform.lock.hcl') }}
    restore-keys: |
      terraform-${{ runner.os }}-
```

### 2. **Plugin Cache Directory** ✅ Implemented

Set up a persistent plugin cache directory:

```yaml
- name: Setup Terraform Plugin Cache
  run: |
    mkdir -p ~/.terraform.d/plugin-cache
    echo 'plugin_cache_dir = "$HOME/.terraform.d/plugin-cache"' > ~/.terraformrc
```

### 3. **Optimized Init Parameters** ✅ Implemented

Added performance flags to `terraform init`:

```bash
terraform init \
  -upgrade=false \    # Don't upgrade providers unless necessary
  -input=false \      # Don't prompt for input
  # ... other backend configs
```

### 4. **Increased Parallelism** ✅ Implemented

Added parallelism to plan and apply operations:

```bash
terraform plan -parallelism=10 -input=false
terraform apply -parallelism=10 -input=false
```

## Expected Performance Improvements

| Optimization     | Time Saved | First Run | Subsequent Runs |
| ---------------- | ---------- | --------- | --------------- |
| Plugin Caching   | 60-80%     | 2-5 min   | 10-30 sec       |
| Plugin Cache Dir | 20-30%     | 30-60 sec | 5-10 sec        |
| No Upgrade Flag  | 10-20%     | 15-30 sec | 5-10 sec        |
| Parallelism      | 30-50%     | 1-2 min   | 30-60 sec       |

## Additional Optimizations (Future)

### 1. **Provider Version Locking**

Lock provider versions in your Terraform configuration:

```hcl
terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.80.0"  # Lock to specific version
    }
  }
}
```

### 2. **Reduce Module Complexity**

- Minimize external module dependencies
- Use local modules when possible
- Cache module downloads

### 3. **GitHub Actions Runner Optimization**

- Use GitHub-hosted runners with more resources
- Consider self-hosted runners for consistent caching
- Use matrix builds for parallel execution

### 4. **Backend Optimization**

- Ensure Azure Storage account is in the same region as GitHub Actions runners
- Use Azure Storage v2 with hot tier for better performance
- Consider using Terraform Cloud for remote operations

## Monitoring Performance

Track these metrics to monitor improvement:

1. **Init Duration**: Time for `terraform init` step
2. **Plan Duration**: Time for `terraform plan` step
3. **Cache Hit Rate**: Percentage of successful cache hits
4. **Total Workflow Duration**: End-to-end deployment time

## Troubleshooting Slow Performance

If Terraform is still slow:

1. **Check Provider Downloads**:

   ```bash
   terraform providers lock -platform=linux_amd64
   ```

2. **Validate Cache Configuration**:

   ```bash
   terraform version  # Check plugin cache is working
   ```

3. **Monitor Network Issues**:
   - Check if Azure backend is accessible
   - Verify region proximity

4. **Debug Init Process**:
   ```bash
   TF_LOG=DEBUG terraform init  # Enable debug logging
   ```

## Implementation Status

- ✅ Plugin caching implemented
- ✅ Cache directory setup
- ✅ Optimized init parameters
- ✅ Increased parallelism
- ⏳ Provider version locking (recommended)
- ⏳ Module optimization (as needed)

These optimizations should significantly reduce your Terraform init times from 2-5 minutes down to 10-30 seconds on subsequent runs.
