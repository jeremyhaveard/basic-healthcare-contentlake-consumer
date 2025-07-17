# Pull Request

## Description
<!-- Describe the changes you're proposing in detail -->

## Type of change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation update
- [ ] Refactoring
- [ ] Infrastructure change

## Related Issues
<!-- Link to any related issues using #issue-number format -->

## Deployment Impact
This pull request:
- [ ] Modifies Terraform infrastructure (review carefully!)
- [ ] Changes Next.js application code
- [ ] Updates CI/CD pipeline configuration

## Region Compatibility
If modifying Terraform infrastructure:
- [ ] I've verified any location changes use a [supported region for Azure Static Web Apps](https://docs.microsoft.com/en-us/azure/static-web-apps/overview#locations)
  - Supported regions: westus2, centralus, eastus2, westeurope, eastasia

## Testing
- [ ] Builds successfully locally
- [ ] Tested on multiple browsers (Chrome, Firefox, Safari, Edge)
- [ ] Responsive design verified (mobile & desktop)
- [ ] Accessibility tested
- [ ] Unit tests pass
- [ ] Integration tests pass

## Additional Context
<!-- Add any other context about the PR here -->

## Reviewer Guidelines
- Check for infrastructure compatibility with Azure Static Web Apps
- Verify region compatibility if Terraform files are modified
- Ensure code quality and proper error handling
- Confirm TypeScript type safety is maintained
